#!/usr/bin/env bash
set -euo pipefail
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT"

if ! command -v curl >/dev/null 2>&1; then
  echo "ERROR: curl is required for API validation. Install curl and rerun."
  exit 1
fi

BASE_URL="${1:-http://localhost:8000/api/v1}"
declare -a CHECKS=(
  "GET /test"
  "GET /phases"
  "GET /talents"
  "POST /auth/login"
)

printf "Validating API endpoints against %s\n" "$BASE_URL"
for check in "${CHECKS[@]}"; do
  method=${check%% *}
  endpoint=${check#* }
  target="${BASE_URL}${endpoint}"
  printf "  Checking %s %s ... " "$method" "$endpoint"

  if [ "$method" = "POST" ]; then
    status=$(curl -sS -o /tmp/validate-api-response.json -w "%{http_code}" -H "Accept: application/json" -H "Content-Type: application/json" -X POST -d '{"email":"valentine@valionstrategy.com","password":"password"}' "$target" || true)
  else
    status=$(curl -sS -o /tmp/validate-api-response.json -w "%{http_code}" -H "Accept: application/json" -X "$method" "$target" || true)
  fi

  if [ "$status" = "000" ]; then
    echo "FAILED (no response)"
  else
    echo "$status"
  fi

  if [[ "$status" != "200" && "$status" != "201" && "$status" != "401" && "$status" != "422" ]]; then
    echo "    WARN: unexpected status code for $endpoint"
  fi
 done

if [ -d "frontend/node_modules" ]; then
  echo "Running frontend type-check..."
  cd frontend
  npm run type-check
else
  echo "NOTE: frontend dependencies are not installed. Run 'cd frontend && npm install' to validate the frontend."
fi

echo "API validation completed. If the backend is not running, start it with 'bash start.sh' and try again."
