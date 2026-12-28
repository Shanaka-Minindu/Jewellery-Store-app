#!/usr/bin/env bash
# Puts the newest commit on GitHub's main branch online. Runs every minute as the "shop" user.
# A commit goes live only if it builds, passes the backend tests and starts. Otherwise the shop stays on the last good one.
#
#   systemctl start rubyandrue-deploy          deploy now
#   journalctl -u rubyandrue-deploy -n 100     see what happened
set -euo pipefail

APP=/opt/rubyandrue
CONF=/etc/rubyandrue
KEEP=3

restart() {
  sudo /usr/bin/systemctl restart rubyandrue-backend
  sudo /usr/bin/systemctl restart rubyandrue-frontend
}

answers() { # url, seconds
  for _ in $(seq "$2"); do
    curl -fsS -o /dev/null -m 5 "$1" 2>/dev/null && return 0
    sleep 1
  done
  echo "No answer from $1"
  return 1
}

healthy() {
  answers http://127.0.0.1:8080/api/categories 90 && answers http://127.0.0.1:3000/ 60
}

build() { # release folder
  local out="$1"
  mkdir -p "$out/backend"

  cd "$APP/repo/Jewellery_store"
  # JewelleryStoreApplicationTests needs a real database
  sh ./mvnw -q -B clean package '-Dtest=!JewelleryStoreApplicationTests'
  cp target/Jewellery_store-*.jar "$out/backend/app.jar"
  cp application.yml "$out/backend/"

  cd "$APP/repo/jewellery-store-frontend"
  npm ci --no-audit --no-fund
  rm -rf .next
  (set -a; . "$CONF/frontend.env"; set +a; npm run build)
  cp -r .next/standalone "$out/frontend"
  cp -r .next/static "$out/frontend/.next/static"
  cp -r public "$out/frontend/public"
}

main() {
  cd "$APP/repo"
  git fetch -q origin main
  local commit previous new
  commit="$(git rev-parse origin/main)"
  previous="$(readlink "$APP/current" || true)"
  new="$APP/releases/$commit"

  [[ "$previous" != "$new" ]] || return 0
  # Don't rebuild a commit that already failed, unless started with --retry
  if [[ "$(cat "$APP/failed" 2>/dev/null || true)" == "$commit" && "${1:-}" != --retry ]]; then return 0; fi

  echo "Deploying $(git log -1 --format='%h %s' "$commit")"
  echo "$commit" > "$APP/failed"
  git reset -q --hard "$commit"
  rm -rf "${new:?}"
  # A subshell with its own -e, because -e is ignored inside "if" conditions
  set +e
  (set -e; build "$new")
  local result=$?
  set -e
  if [[ $result -ne 0 ]]; then
    rm -rf "${new:?}"
    echo "BUILD FAILED. The shop was not changed."
    return 1
  fi

  ln -sfn "$new" "$APP/current.new"
  mv -T "$APP/current.new" "$APP/current"
  restart
  if ! healthy; then
    echo "START FAILED."
    if [[ -n "$previous" && -d "$previous" ]]; then
      ln -sfn "$previous" "$APP/current.new"
      mv -T "$APP/current.new" "$APP/current"
      restart
      echo "Went back to $(basename "$previous")."
    fi
    return 1
  fi

  rm -f "$APP/failed"
  # grep finds nothing on the first deploy, which is fine
  ls -1dt "$APP"/releases/* | { grep -vxF "$new" || true; } | tail -n +"$KEEP" | xargs -r rm -rf --
  echo "LIVE: $commit"
}

# Read completely before running, because deploying can replace this file
main "$@"; exit
