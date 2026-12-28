#!/usr/bin/env bash
# Loads a backup made by the shop into a MySQL database, for example on a new server.
# It REPLACES the shop's tables in that database.
#
#   ./restore-db.sh jstore-latest.sql.gz                                  a file you downloaded from S3
#   ./restore-db.sh s3://your-backup-bucket/backups/jstore-prod/jstore-latest.sql.gz   needs the AWS CLI
#
# Stop the backend first. Optional settings: DB_HOST, DB_PORT, DB_NAME, DB_USER.
# The password is asked for, or taken from MYSQL_PWD.
set -euo pipefail

SOURCE="${1:-}"
DB_HOST="${DB_HOST:-127.0.0.1}"
DB_PORT="${DB_PORT:-3306}"
DB_NAME="${DB_NAME:-jstore}"
DB_USER="${DB_USER:-root}"

fail() { echo "Error: $*" >&2; exit 1; }

[[ -n "$SOURCE" ]] || fail "say which backup to load, for example: $0 jstore-latest.sql.gz"
[[ "$DB_NAME" =~ ^[A-Za-z0-9_]+$ ]] || fail "DB_NAME may only have letters, numbers and _"
command -v mysql >/dev/null || fail "the mysql client is not installed"

if [[ -z "${MYSQL_PWD:-}" ]]; then
  read -rsp "MySQL password for ${DB_USER}: " MYSQL_PWD; echo
fi
export MYSQL_PWD
CONNECTION=(--protocol=TCP -h "$DB_HOST" -P "$DB_PORT" -u "$DB_USER")

umask 077
WORK="$(mktemp -d)"
trap 'rm -rf "$WORK"' EXIT

FILE="$SOURCE"
if [[ "$SOURCE" == s3://* ]]; then
  FILE="$WORK/backup.sql.gz"
  aws s3 cp "$SOURCE" "$FILE"
fi
[[ -f "$FILE" ]] || fail "file not found: $FILE"

gunzip -c "$FILE" > "$WORK/backup.sql" || fail "the backup file is damaged"
tail -n 3 "$WORK/backup.sql" | grep -q -- "-- Dump completed" || fail "the backup file is incomplete"
echo "Backup: $(tail -n 3 "$WORK/backup.sql" | grep -- '-- Dump completed')"

mysql "${CONNECTION[@]}" -e "CREATE DATABASE IF NOT EXISTS \`$DB_NAME\` CHARACTER SET utf8mb4"
TABLES="$(mysql "${CONNECTION[@]}" -N -e "SELECT COUNT(*) FROM information_schema.tables WHERE table_schema='$DB_NAME'")"

if [[ "$TABLES" -gt 0 ]]; then
  echo "Database '$DB_NAME' on $DB_HOST already has $TABLES tables. Their data will be replaced."
  read -rp "Type the database name to continue: " ANSWER
  [[ "$ANSWER" == "$DB_NAME" ]] || fail "cancelled, nothing was changed"
  SAFETY="$PWD/before-restore-$DB_NAME-$(date +%Y%m%d-%H%M%S).sql.gz"
  mysqldump "${CONNECTION[@]}" --single-transaction --routines --triggers --hex-blob --no-tablespaces \
    --set-gtid-purged=OFF "$DB_NAME" | gzip > "$SAFETY"
  echo "Saved the current data first: $SAFETY"
fi

mysql "${CONNECTION[@]}" --default-character-set=utf8mb4 "$DB_NAME" < "$WORK/backup.sql"

echo "Restored into '$DB_NAME'. Rows:"
for TABLE in $(mysql "${CONNECTION[@]}" -N -e "SELECT table_name FROM information_schema.tables WHERE table_schema='$DB_NAME' ORDER BY table_name"); do
  printf '  %-32s %s\n' "$TABLE" "$(mysql "${CONNECTION[@]}" -N -e "SELECT COUNT(*) FROM \`$DB_NAME\`.\`$TABLE\`")"
done
