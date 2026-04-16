#!/usr/bin/env bash
set -euo pipefail
ROOT="$(cd "$(dirname "$0")" && pwd)"
cd "$ROOT"

echo "=== VALION System Scan ==="

echo "1) Checking .gitignore for secure env handling"
if git rev-parse --is-inside-work-tree >/dev/null 2>&1; then
  if git check-ignore -q .env; then
    echo "  .env is ignored by git"
  else
    echo "  WARNING: .env is not ignored by git. Add .env to .gitignore."
  fi

  if git check-ignore -q backend/laravel/.env; then
    echo "  backend/laravel/.env is ignored by git"
  else
    echo "  WARNING: backend/laravel/.env is not ignored by git. Add backend/laravel/.env to .gitignore."
  fi
else
  if grep -qE '^\\.env$' .gitignore; then
    echo "  .env is ignored by git"
  else
    echo "  WARNING: .env is not ignored by git. Add .env to .gitignore."
  fi
  if grep -qE '^backend/laravel/\\.env$' .gitignore; then
    echo "  backend/laravel/.env is ignored by git"
  else
    echo "  WARNING: backend/laravel/.env is not ignored by git. Add backend/laravel/.env to .gitignore."
  fi
fi

printf "\n2) Inspecting environment files\n"
for file in .env .env.example backend/laravel/.env backend/laravel/.env.example; do
  if [ -f "$file" ]; then
    echo "  $file: present"
  else
    echo "  WARNING: $file missing"
  fi
done

if git rev-parse --is-inside-work-tree >/dev/null 2>&1; then
  for file in .env backend/laravel/.env; do
    if [ -f "$file" ]; then
      if git ls-files --error-unmatch "$file" >/dev/null 2>&1; then
        echo "  WARNING: $file is tracked in git. Remove it and add it to .gitignore."
      else
        echo "  $file is not tracked by git. Good."
      fi
    fi
done
fi

printf "\n3) Running development environment check\n"
check_output=$(bash scripts/setup-dev.sh --check)
echo "$check_output"

if echo "$check_output" | grep -qE 'MISSING|Missing extension:'; then
  printf "\n4) Missing tools or extensions detected; installing required components\n"
  bash scripts/setup-dev.sh --all
else
  printf "\n4) No missing tools detected. Skipping package install.\n"
  bash scripts/setup-dev.sh --copy-env
fi

printf "\n5) Validating env files\n"
bash scripts/validate-env.sh

printf "\n6) Starting local backend and validating API endpoints\n"
bash start.sh >/tmp/valion-start.log 2>&1 &
# Give the backend a short moment to start
sleep 8
bash scripts/validate-api.sh

printf "\nSystem scan, install, and validation complete. Review output above for warnings.\n"
