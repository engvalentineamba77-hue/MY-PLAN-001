#!/usr/bin/env bash
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
export PORT_CHECK_DELAY=2

# Port management
check_port() {
  local port=$1
  if lsof -Pi :$port -sTCP:LISTEN -t >/dev/null 2>&1; then
    return 0 # Port is in use
  else
    return 1 # Port is free
  fi
}

kill_port() {
  local port=$1
  if check_port $port; then
    echo "⚠️  Port $port is busy. Stopping process..."
    lsof -Pi :$port -sTCP:LISTEN -t | xargs -r kill -9
    sleep $PORT_CHECK_DELAY
  fi
}

usage() {
  cat <<'EOF'
🦟 MOSQUITO STORY ENGINE STARTER

Usage:
  ./start-all.sh          # Start FULL STACK with Docker
  ./start-all.sh local    # Start backend + frontend locally
  ./start-all.sh stop     # Stop all services
  ./start-all.sh status   # Show running status
EOF
  exit 1
}

# Stop all services
if [[ "${1:-}" == "stop" ]]; then
  echo "🛑 Stopping all MOSQUITO services..."
  cd "$ROOT"
  docker-compose down -v 2>/dev/null || true
  kill_port 8000
  kill_port 3000
  kill_port 3306
  kill_port 6379
  echo "✅ All services stopped"
  exit 0
fi

# Status check
if [[ "${1:-}" == "status" ]]; then
  echo "📊 MOSQUITO SERVICE STATUS:"
  echo ""
  for port in 3306 6379 8000 3000; do
    if check_port $port; then
      echo "✅ Port $port: ACTIVE"
    else
      echo "❌ Port $port: STOPPED"
    fi
  done
  echo ""
  docker-compose ps 2>/dev/null || true
  exit 0
fi

# Local development mode
if [[ "${1:-}" == "local" ]]; then
  echo "🧟 Starting local development stack..."
  echo ""

  # Cleanup any existing processes
  kill_port 8000
  kill_port 3000

  # Start backend
  echo "🔵 Starting Backend (Laravel) on port 8000"
  cd "$ROOT/backend"
  php artisan serve --host=127.0.0.1 --port=8000 >/dev/null 2>&1 &
  BACKEND_PID=$!

  # Start frontend
  echo "🔵 Starting Frontend (Next.js) on port 3000"
  cd "$ROOT/web-app"
  npm run dev -- --port 3000 &
  FRONTEND_PID=$!

  cleanup() {
    echo ""
    echo "🛑 Stopping services..."
    kill "$BACKEND_PID" 2>/dev/null || true
    kill "$FRONTEND_PID" 2>/dev/null || true
    echo "✅ All services stopped"
  }
  trap cleanup EXIT

  echo ""
  echo "✅ MOSQUITO Local Development Stack Running:"
  echo "  Backend:  http://localhost:8000"
  echo "  Frontend: http://localhost:3000"
  echo ""
  echo "Press Ctrl+C to stop"

  # Wait forever
  wait

else
  # DEFAULT: FULL DOCKER STACK
  echo "🦟 Starting FULL MOSQUITO STORY ENGINE with Docker"
  echo ""

  echo "🔵 Checking ports..."
  kill_port 3306
  kill_port 6379
  kill_port 8000
  kill_port 3000

  cd "$ROOT"

  echo "🔵 Building and starting Docker containers..."
  docker-compose up --build --remove-orphans
fi
