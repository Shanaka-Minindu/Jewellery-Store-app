#!/usr/bin/env bash
# Prepares a fresh Ubuntu server for the shop. Run once as root. Running it again is safe:
# existing passwords and settings are kept.
#
#   SUPER_ADMINS=a@x.com,b@x.com ADMINS=c@x.com GOOGLE_CLIENT_ID=... ./server-setup.sh
set -euo pipefail

DOMAIN="${DOMAIN:-rubyandrue.com}"
REPO="${REPO:-https://github.com/Shanaka-Minindu/Jewellery-Store-app.git}"
APP=/opt/rubyandrue
CONF=/etc/rubyandrue
HERE="$(cd "$(dirname "$0")" && pwd)"

[[ $EUID -eq 0 ]] || { echo "Run this as root." >&2; exit 1; }
if [[ ! -f $CONF/frontend.env ]]; then
  : "${GOOGLE_CLIENT_ID:?set GOOGLE_CLIENT_ID to the Google sign-in client ID}"
fi

echo "== 1. Programs"
export DEBIAN_FRONTEND=noninteractive
apt-get update -q
apt-get install -y -q ca-certificates curl git gnupg openssl ufw fail2ban unattended-upgrades \
  openjdk-21-jdk-headless mysql-server nginx certbot python3-certbot-nginx
if ! node -v 2>/dev/null | grep -q '^v22\.'; then
  install -d -m 755 /etc/apt/keyrings
  curl -fsSL https://deb.nodesource.com/gpgkey/nodesource.gpg.key | gpg --dearmor --yes -o /etc/apt/keyrings/nodesource.gpg
  echo "deb [signed-by=/etc/apt/keyrings/nodesource.gpg] https://deb.nodesource.com/node_22.x nodistro main" \
    > /etc/apt/sources.list.d/nodesource.list
  apt-get update -q
  apt-get install -y -q nodejs
fi

# Order times are saved in the server's time zone
timedatectl set-timezone "${TIMEZONE:-Asia/Colombo}"

echo "== 2. Firewall: only SSH and web traffic"
ufw allow OpenSSH
ufw allow 'Nginx Full'
ufw --force enable
systemctl enable --now fail2ban unattended-upgrades

echo "== 3. Memory reserve, so a build can't stop the shop"
if ! swapon --show | grep -q .; then
  fallocate -l 2G /swapfile
  chmod 600 /swapfile
  mkswap /swapfile
  swapon /swapfile
  grep -q '^/swapfile ' /etc/fstab || echo '/swapfile none swap sw 0 0' >> /etc/fstab
fi

echo "== 4. A user without admin rights that runs the shop"
id shop &>/dev/null || useradd --system --create-home --shell /bin/bash shop
install -d -o shop -g shop $APP $APP/releases
install -d -o root -g shop -m 750 $CONF

echo "== 5. Database and private settings"
if [[ ! -f $CONF/backend.env ]]; then
  DB_PASSWORD="$(openssl rand -hex 24)"
  mysql <<SQL
CREATE DATABASE IF NOT EXISTS jstore CHARACTER SET utf8mb4;
CREATE USER IF NOT EXISTS 'jstore'@'localhost';
ALTER USER 'jstore'@'localhost' IDENTIFIED BY '$DB_PASSWORD';
GRANT ALL PRIVILEGES ON jstore.* TO 'jstore'@'localhost';
SQL
  (
    umask 077
    cat > $CONF/backend.env <<ENV
# Settings here win over application-prod.yml, which holds the AWS, Google, email and WhatsApp keys.
SPRING_PROFILES_ACTIVE=prod
SPRING_CONFIG_ADDITIONAL_LOCATION=optional:file:$CONF/
SERVER_ADDRESS=127.0.0.1
SERVER_PORT=8080
SPRING_DATASOURCE_URL=jdbc:mysql://localhost:3306/jstore
SPRING_DATASOURCE_USERNAME=jstore
SPRING_DATASOURCE_PASSWORD=$DB_PASSWORD
JWT_SECRET=$(openssl rand -base64 48)
APP_FRONTEND_URL=https://$DOMAIN
APP_CORS_ALLOWED_ORIGINS=https://$DOMAIN
APP_BACKUP_PREFIX=backups/jstore-prod
APP_STAFF_SUPER_ADMINS=${SUPER_ADMINS:-}
APP_STAFF_ADMINS=${ADMINS:-}
ENV
  )
fi
if [[ ! -f $CONF/frontend.env ]]; then
  cat > $CONF/frontend.env <<ENV
NEXT_PUBLIC_API_BASE_URL=https://api.$DOMAIN/api
NEXT_PUBLIC_API_URL=https://api.$DOMAIN/api
NEXT_PUBLIC_AUTH_BASE_URL=https://api.$DOMAIN
NEXT_PUBLIC_GOOGLE_CLIENT_ID=$GOOGLE_CLIENT_ID
NEXT_PUBLIC_STORAGE_SECRET=$(openssl rand -hex 24)
NEXT_TELEMETRY_DISABLED=1
ENV
fi
chown root:shop $CONF/*
chmod 640 $CONF/*

echo "== 6. Services"
cp "$HERE"/systemd/* /etc/systemd/system/
cat > /etc/sudoers.d/rubyandrue <<'SUDO'
shop ALL=(root) NOPASSWD: /usr/bin/systemctl restart rubyandrue-backend, /usr/bin/systemctl restart rubyandrue-frontend
SUDO
chmod 440 /etc/sudoers.d/rubyandrue
visudo -cf /etc/sudoers.d/rubyandrue
systemctl daemon-reload
systemctl enable rubyandrue-backend rubyandrue-frontend

echo "== 7. Web server"
if [[ ! -f /etc/nginx/sites-available/rubyandrue ]]; then
  sed "s/__DOMAIN__/$DOMAIN/g" "$HERE/nginx.conf" > /etc/nginx/sites-available/rubyandrue
fi
ln -sfn /etc/nginx/sites-available/rubyandrue /etc/nginx/sites-enabled/rubyandrue
rm -f /etc/nginx/sites-enabled/default
nginx -t
systemctl reload nginx

echo "== 8. Code"
[[ -d $APP/repo/.git ]] || sudo -u shop git clone -q "$REPO" $APP/repo

echo
echo "Done. Next: put application-prod.yml in $CONF, then run:"
echo "  chown root:shop $CONF/application-prod.yml && chmod 640 $CONF/application-prod.yml"
echo "  systemctl start rubyandrue-deploy && systemctl enable --now rubyandrue-deploy.timer"
