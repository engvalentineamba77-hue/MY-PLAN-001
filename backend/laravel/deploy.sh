#!/bin/bash
set -euo pipefail

cd "$(dirname "$0")"

if [ ! -f .env ]; then
  cp .env.example .env
fi

composer install --optimize-autoloader --no-dev
php artisan key:generate --force
php artisan migrate --force
php artisan config:cache
php artisan route:cache
php artisan view:cache

cat <<'EOF'
Backend deployment setup complete.
Run `vendor/bin/phpunit --filter ApiSmokeTest` to verify the API smoke test.
EOF
