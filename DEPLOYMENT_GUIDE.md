# VALION STRATEGY — Deployment Guide

**Project**: VALION_STRATEGY_LIFES  
**Owner**: Valentine Amba · Roar Arena

---

## Quick Start (Local Development)

```bash
# One command to start everything
bash start.sh

# Access
Frontend: http://localhost:3001
Backend:  http://localhost:8000
API:      http://localhost:8000/api/v1

# Login
Email:    valentine@valionstrategy.com
Password: password
```

---

## Manual Setup

### Backend (Laravel 9 + PHP 8.3)

```bash
cd backend/laravel

# 1. Install PHP dependencies
composer install

# 2. Environment
cp .env.example .env
php artisan key:generate

# 3. Database (SQLite — no setup needed for dev)
php artisan migrate:fresh --seed

# 4. Start server
php artisan serve --host=0.0.0.0 --port=8000
```

### Frontend (React 18 + TypeScript + Vite)

```bash
cd frontend

# 1. Install dependencies
npm install

# 2. Start dev server
npm run dev
# → http://localhost:3001
```

---

## Environment Variables

### Backend `.env` (key settings)

```env
APP_NAME="VALION STRATEGY"
APP_ENV=local
APP_KEY=base64:...
APP_DEBUG=true
APP_URL=http://localhost:8000

DB_CONNECTION=sqlite
DB_DATABASE=/absolute/path/to/backend/laravel/database/database.sqlite

SANCTUM_STATEFUL_DOMAINS=localhost:3001
SESSION_DOMAIN=localhost

# Paystack (replace with live keys for production)
PAYSTACK_SECRET_KEY=sk_test_...
PAYSTACK_PUBLIC_KEY=pk_test_...
```

### Frontend `.env`

```env
VITE_API_URL=http://localhost:8000/api/v1
```

---

## Production Deployment (Nginx + PHP-FPM)

### 1. Server Requirements
- Ubuntu 20.04+ / Debian 11+
- PHP 8.3 + php-fpm
- Nginx
- MySQL 8.x (switch from SQLite)
- Node.js 18+ (for build only)
- Composer 2.x

### 2. Backend Setup

```bash
# Clone/upload project
cd /var/www/valion

# Install dependencies
composer install --no-dev --optimize-autoloader

# Environment
cp .env.production .env
# Edit .env: set APP_ENV=production, DB_CONNECTION=mysql, etc.

# Database
php artisan migrate --force
php artisan db:seed --force

# Optimize
php artisan config:cache
php artisan route:cache
php artisan view:cache

# Permissions
chown -R www-data:www-data storage bootstrap/cache
chmod -R 775 storage bootstrap/cache
```

### 3. Frontend Build

```bash
cd /var/www/valion/frontend

# Set production API URL
echo "VITE_API_URL=https://api.roararena.com/api/v1" > .env.production

# Build
npm ci
npm run build
# Output: frontend/dist/
```

### 4. Nginx Configuration

```nginx
# /etc/nginx/sites-available/valion

# Frontend
server {
    listen 80;
    server_name roararena.com www.roararena.com;
    root /var/www/valion/frontend/dist;
    index index.html;

    location / {
        try_files $uri $uri/ /index.html;
    }

    location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg|woff2)$ {
        expires 1y;
        add_header Cache-Control "public, immutable";
    }
}

# Backend API
server {
    listen 80;
    server_name api.roararena.com;
    root /var/www/valion/backend/laravel/public;
    index index.php;

    location / {
        try_files $uri $uri/ /index.php?$query_string;
    }

    location ~ \.php$ {
        fastcgi_pass unix:/var/run/php/php8.3-fpm.sock;
        fastcgi_index index.php;
        fastcgi_param SCRIPT_FILENAME $realpath_root$fastcgi_script_name;
        include fastcgi_params;
    }
}
```

### 5. SSL (Let's Encrypt)

```bash
apt install certbot python3-certbot-nginx
certbot --nginx -d roararena.com -d www.roararena.com -d api.roararena.com
```

### 6. MySQL Setup (Production)

```bash
# Create database
mysql -u root -p
CREATE DATABASE valion_strategy CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER 'valion'@'localhost' IDENTIFIED BY 'strong_password_here';
GRANT ALL PRIVILEGES ON valion_strategy.* TO 'valion'@'localhost';
FLUSH PRIVILEGES;

# Update .env
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=valion_strategy
DB_USERNAME=valion
DB_PASSWORD=strong_password_here
```

---

## Docker Deployment

```bash
cd docker

# Copy and configure environment
cp .env.example .env
# Edit .env with production values

# Start all services
docker-compose up -d

# Run migrations
docker-compose exec app php artisan migrate --seed
```

See `docker/docker-compose.yml` for service definitions.

---

## Paystack Live Keys

When ready for production payments:

1. Log in to [Paystack Dashboard](https://dashboard.paystack.com)
2. Go to Settings → API Keys & Webhooks
3. Copy Live Secret Key and Live Public Key
4. Update `backend/laravel/.env`:
   ```env
   PAYSTACK_SECRET_KEY=sk_live_...
   PAYSTACK_PUBLIC_KEY=pk_live_...
   ```
5. Set webhook URL: `https://api.roararena.com/api/v1/payments/callback`

---

## Troubleshooting

| Issue | Solution |
|-------|----------|
| Backend won't start | `php artisan config:clear && php artisan serve` |
| Frontend blank page | Check `VITE_API_URL` in `.env`, check browser console |
| 401 Unauthorized | Token expired — log out and log back in |
| Database errors | `php artisan migrate:fresh --seed` |
| Port conflict | `pkill -f "artisan serve" && pkill -f "vite"` |
| CORS errors | Check `SANCTUM_STATEFUL_DOMAINS` in `.env` |

---

## Monitoring

```bash
# Backend logs
tail -f backend/laravel/storage/logs/laravel.log
tail -f /tmp/laravel.log

# Frontend logs
tail -f /tmp/vite.log

# System stats (via API)
curl -H "Authorization: Bearer TOKEN" http://localhost:8000/api/v1/system/stats
```
