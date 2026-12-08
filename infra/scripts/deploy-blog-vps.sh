#!/usr/bin/env bash
set -Eeuo pipefail

readonly APP_DIR="/var/www/xuannhadev-repo"
readonly ENV_FILE="/etc/xuannhadev/blog.env"

if [[ ! -f "$ENV_FILE" ]]; then
  echo "Thiếu file cấu hình $ENV_FILE" >&2
  exit 1
fi

su -s /bin/bash xuannha -c "
  set -Eeuo pipefail
  export PATH='/opt/node24/bin:/usr/bin:/bin'
  export NODE_PATH='$APP_DIR/node_modules'
  cd '$APP_DIR'
  git fetch origin main --depth 1
  git reset --hard origin/main
  npm ci --include=dev --no-audit --no-fund
  set -a
  source '$ENV_FILE'
  set +a
  npm run build:blog
"

systemctl restart xuannhadev-blog

for attempt in {1..15}; do
  if curl --fail --silent --max-time 4 http://127.0.0.1:3001/api/health >/dev/null; then
    echo "Health check OK: http://127.0.0.1:3001/api/health"
    exit 0
  fi
  sleep 2
done

echo "Health check thất bại sau khi khởi động lại xuannhadev-blog." >&2
exit 1
