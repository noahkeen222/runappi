#!/bin/bash
set -euo pipefail

APP_DIR="${APP_DIR:-/opt/runappi}"
API_DIR="$APP_DIR/api"
FRONTEND_DIR="$APP_DIR/frontend"
DEPLOY_DIR="$APP_DIR/deploy"
SERVICE_USER="${SERVICE_USER:-runappi}"
DATABASE_URL="${DATABASE_URL:-}"

if [[ -z "$DATABASE_URL" ]]; then
  echo "DATABASE_URL must be set"
  exit 1
fi

if [[ ! -d "$API_DIR" ]]; then
  echo "API directory not found: $API_DIR"
  exit 1
fi

if [[ ! -d "$FRONTEND_DIR/dist" ]]; then
  echo "Frontend dist directory not found: $FRONTEND_DIR/dist"
  echo "Please build the frontend locally first: cd frontend && npm run build"
  exit 1
fi

apt-get update -q
apt-get install -y -q nginx libpq-dev python3 python3-pip python3-venv

if ! id "$SERVICE_USER" >/dev/null 2>&1; then
  useradd --system --create-home --home-dir "/home/$SERVICE_USER" --shell /bin/bash "$SERVICE_USER"
fi

mkdir -p "$APP_DIR"
chown -R "$SERVICE_USER:$SERVICE_USER" "$APP_DIR"

runuser -u "$SERVICE_USER" -- bash -c "
  cd '$API_DIR'
  python3 -m venv .venv
  .venv/bin/pip install --upgrade pip
  .venv/bin/pip install -r requirements.txt
"

cat >"$API_DIR/.env" <<EOF
DATABASE_URL=$DATABASE_URL
EOF
chown "$SERVICE_USER:$SERVICE_USER" "$API_DIR/.env"
chmod 600 "$API_DIR/.env"

install -m 644 "$DEPLOY_DIR/runappi-api.service" /etc/systemd/system/runappi-api.service
install -m 644 "$DEPLOY_DIR/nginx-runappi.conf" /etc/nginx/sites-available/runappi

ln -sf /etc/nginx/sites-available/runappi /etc/nginx/sites-enabled/runappi
rm -f /etc/nginx/sites-enabled/default

systemctl daemon-reload
systemctl enable runappi-api
systemctl restart runappi-api
systemctl enable nginx
systemctl restart nginx

echo "Runappi deployed with API and frontend."
