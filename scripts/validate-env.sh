#!/usr/bin/env bash
set -euo pipefail
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT"

check_file() {
  local file="$1"
  if [ ! -f "$file" ]; then
    echo "WARNING: $file not found"
    return
  fi

  echo "Validating $file"
  local line var value
  local missing=0
  local placeholders=0

  while IFS= read -r line || [ -n "$line" ]; do
    [[ "$line" =~ ^# ]] && continue
    [[ "$line" =~ ^[[:space:]]*$ ]] && continue
    if [[ "$line" =~ ^([A-Za-z_][A-Za-z0-9_]*)=(.*)$ ]]; then
      var="${BASH_REMATCH[1]}"
      value="${BASH_REMATCH[2]}"
      if [[ -z "$value" ]]; then
        echo "  MISSING: $var"
        missing=$((missing+1))
      elif [[ "$value" =~ (REPLACE|replace|YOUR|your|TOKEN|token|SECRET|secret|API_KEY|api_key|ACCESS_KEY|ACCESS_KEY_ID|PASSWORD|PASSWORD|null|NULL) ]]; then
        echo "  PLACEHOLDER: $var=$value"
        placeholders=$((placeholders+1))
      fi
    fi
  done < "$file"

  if [ "$missing" -eq 0 ] && [ "$placeholders" -eq 0 ]; then
    echo "  OK: no missing or placeholder values found."
  else
    echo "  Summary: $missing missing, $placeholders placeholders."
  fi
}

check_file ".env"
if git rev-parse --is-inside-work-tree >/dev/null 2>&1; then
  if git ls-files --error-unmatch .env >/dev/null 2>&1; then
    echo "WARNING: .env is tracked in git. Remove it from the repository and add it to .gitignore."
  else
    echo "  .env is not tracked by git. Good."
  fi
fi

check_file "backend/laravel/.env"
if git rev-parse --is-inside-work-tree >/dev/null 2>&1; then
  if git ls-files --error-unmatch backend/laravel/.env >/dev/null 2>&1; then
    echo "WARNING: backend/laravel/.env is tracked in git. Remove it from the repository and add it to .gitignore."
  else
    echo "  backend/laravel/.env is not tracked by git. Good."
  fi
fi

if [ ! -f "backend/laravel/.env" ]; then
  echo "backend/laravel/.env is missing. Copy backend/laravel/.env.example to backend/laravel/.env and update it for your local database and Paystack settings."
fi
