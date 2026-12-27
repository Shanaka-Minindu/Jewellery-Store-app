#!/usr/bin/env bash
set -euo pipefail

BUCKET="${AWS_S3_BACKUP_BUCKET:-jewellery-store-image}"
REGION="${AWS_S3_BACKUP_REGION:-us-east-1}"
PREFIX="${BACKUP_S3_PREFIX:-backups/jstore-local}"
LATEST_KEY="${BACKUP_LATEST_KEY:-${PREFIX}/jstore-latest.sql.gz}"

DB_HOST="${DB_HOST:-127.0.0.1}"
DB_PORT="${DB_PORT:-3306}"
DB_NAME="${DB_NAME:-jstore}"
DB_USER="${SPRING_DATASOURCE_USERNAME:-root}"
DB_PASS="${SPRING_DATASOURCE_PASSWORD:-Shanaka1}"

TIMESTAMP="$(date -u +%Y-%m-%dT%H-%M-%SZ)"
DAY="$(date -u +%Y-%m-%d)"
TMP_FILE="/tmp/jstore-local-${TIMESTAMP}.sql.gz"

MYSQL_PWD="${DB_PASS}" mysqldump \
  -h "${DB_HOST}" -P "${DB_PORT}" \
  -u "${DB_USER}" \
  --single-transaction --routines --triggers \
  "${DB_NAME}" | gzip -9 > "${TMP_FILE}"

aws s3 cp "${TMP_FILE}" "s3://${BUCKET}/${PREFIX}/${DAY}/jstore-${TIMESTAMP}.sql.gz" --region "${REGION}"
aws s3 cp "${TMP_FILE}" "s3://${BUCKET}/${LATEST_KEY}" --region "${REGION}"

rm -f "${TMP_FILE}"
echo "Uploaded local backup ${TIMESTAMP}"
