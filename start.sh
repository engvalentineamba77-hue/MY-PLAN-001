#!/bin/bash
# VALION STRATEGY — Start all servers
# Usage:
#   bash start.sh          → dev mode (Vite HMR, fast reload)
#   bash start.sh --prod   → production mode (optimized build, mobile-ready)

ROOT="$(cd "$(dirname "$0")" && pwd)"
MODE="${1:-dev}"

echo "🚀 Starting VALION STRATEGY ($MODE mode)..."
echo ""

# Kill any existing servers
pkill -f "artisan serve" 2>/dev/null
pkill -f "vite" 2>/dev/null
pkill -f "serve.*3001" 2>/dev/null
sleep 1

# ── Backend ──────────────────────────────────────────────────────────────────
echo "▶ Starting Laravel backend on port 8000..."
cd "$ROOT/backend/laravel"

php artisan config:clear --quiet
php artisan cache:clear --quiet
php artisan route:clear --quiet

setsid bash -c "php artisan serve --host=0.0.0.0 --port=8000" > /tmp/laravel.log 2>&1 < /dev/null &

echo -n "  Waiting for backend"
for i in $(seq 1 15); do
  sleep 1
  if curl -s http://localhost:8000/api/v1/test > /dev/null 2>&1; then
    echo " ✅"
    break
  fi
  echo -n "."
done

# ── Frontend ─────────────────────────────────────────────────────────────────
cd "$ROOT/frontend"

if [ ! -f "node_modules/.bin/vite" ]; then
  echo "  Installing dependencies..."
  npm install --include=dev --legacy-peer-deps
fi

if [ "$MODE" = "--prod" ]; then
  # ── PRODUCTION MODE — optimized build, served statically ─────────────────
  echo "▶ Building optimized production bundle..."
  npm run build 2>&1 | tail -5

  echo "▶ Serving production build on port 3001 (mobile-ready)..."
  # Use npx serve for static file serving with SPA support
  setsid bash -c "npx serve -s dist -l 3001 --no-clipboard" > /tmp/serve.log 2>&1 < /dev/null &

  sleep 2
  echo ""
  echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
  echo "  ✅ Backend  → http://localhost:8000"
  echo "  ✅ Frontend → http://localhost:3001 (PRODUCTION BUILD)"
  HOST_IP=$(ip route get 1 2>/dev/null | awk '{print $7; exit}' || hostname -I 2>/dev/null | awk '{print $1}')
  echo "  📱 Mobile   → http://${HOST_IP}:3001"
  echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
  echo ""
  echo "  To run Flutter mobile app:"
  echo "  API_HOST=http://${HOST_IP}:3001 bash valion_mobile/run.sh"
  echo ""
  echo "  Logs: tail -f /tmp/laravel.log"
  echo "        tail -f /tmp/serve.log"

else
  # ── DEV MODE — Vite HMR for fast development ─────────────────────────────
  echo "▶ Starting Vite dev server on port 3001..."
  setsid bash -c "node_modules/.bin/vite --config vite.config.ts --port 3001 --host" > /tmp/vite.log 2>&1 < /dev/null &

  sleep 3
  echo ""
  echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
  echo "  ✅ Backend  → http://localhost:8000"
  echo "  ✅ Frontend → http://localhost:3001 (DEV — hot reload)"
  echo "  ✅ API test → $(curl -s http://localhost:8000/api/v1/test 2>/dev/null | python3 -c 'import json,sys; d=json.load(sys.stdin); print(d["message"])' 2>/dev/null || echo 'starting...')"
  echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
  echo ""
  echo "  Login: valentine@valionstrategy.com / password"
  echo ""
  echo "  For mobile: bash start.sh --prod"
  echo ""
  echo "  Logs: tail -f /tmp/laravel.log"
  echo "        tail -f /tmp/vite.log"
fi
