#!/usr/bin/env bash
set -Eeuo pipefail

readonly APP_DIR="/var/www/xuannhadev-repo"
readonly ENV_FILE="/etc/xuannhadev/blog.env"
readonly NODE_BIN="/root/.nvm/versions/node/v24.19.0/bin"
export PATH="$NODE_BIN:$PATH"

if [[ ! -f "$ENV_FILE" ]]; then
  echo "Thiếu file cấu hình $ENV_FILE" >&2
  exit 1
fi

set -a
# shellcheck disable=SC1090
source "$ENV_FILE"
set +a

cd "$APP_DIR"
git fetch origin main
git reset --hard origin/main

npm ci --no-audit --no-fund
npm run build:blog

pm2 startOrReload "$APP_DIR/infra/pm2/ecosystem.config.cjs" --update-env
pm2 save --force

for attempt in {1..15}; do
  if curl --fail --silent --max-time 4 http://127.0.0.1:3001/api/health >/dev/null; then
    echo "Health check OK: http://127.0.0.1:3001/api/health"
    exit 0
  fi
  sleep 2
done

echo "Health check thất bại sau khi khởi động lại PM2." >&2
exit 1
