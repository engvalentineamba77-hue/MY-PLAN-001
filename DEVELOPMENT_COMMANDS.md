# VALION STRATEGY — Development Commands

**Project**: VALION_STRATEGY_LIFES  
**Owner**: Valentine Amba · Roar Arena

---

## Quick Start

```bash
# Start everything (backend + frontend)
bash start.sh

# Login credentials
Email:    valentine@valionstrategy.com
Password: password
```

---

## Local Setup Helpers

```bash
# Run a full local environment scan, install missing tools, and validate the app
bash system-scan.sh

# Validate required tools and VS Code extensions
bash scripts/setup-dev.sh --check

# Install Ubuntu packages, recommended extensions, and sample env files
bash scripts/setup-dev.sh --all

# Copy sample env files to working envs if missing
bash scripts/setup-dev.sh --copy-env

# Validate .env files
bash scripts/validate-env.sh

# Validate API endpoints and frontend type checking
bash scripts/validate-api.sh
```

---

## Backend (Laravel)

```bash
# Navigate to backend
cd backend/laravel

# Install dependencies
composer install

# Environment setup
cp .env.example .env
php artisan key:generate

# Database — fresh install with all seed data
php artisan migrate:fresh --seed

# Database — run new migrations only
php artisan migrate

# Start development server
php artisan serve --host=0.0.0.0 --port=8000

# Clear all caches (run after route/config changes)
php artisan config:clear && php artisan cache:clear && php artisan route:clear

# View all API routes
php artisan route:list

# Run tests
php artisan test

# Tinker (interactive REPL)
php artisan tinker
```

---

## Frontend (React + TypeScript)

```bash
# Navigate to frontend
cd frontend

# Install dependencies
npm install

# Start development server (port 3001)
npm run dev

# Type check (zero errors required)
npm run type-check

# Build for production
npm run build

# Lint
npm run lint
npm run lint:fix

# Preview production build
npm run preview
```

---

## Database Operations

```bash
# Fresh install (wipes all data, re-seeds)
cd backend/laravel
php artisan migrate:fresh --seed

# Check migration status
php artisan migrate:status

# Check record counts
php artisan tinker --execute="
echo 'Users: ' . DB::table('users')->count() . PHP_EOL;
echo 'Talents: ' . DB::table('talents')->count() . PHP_EOL;
echo 'Events: ' . DB::table('events')->count() . PHP_EOL;
echo 'Phases: ' . DB::table('phases')->count() . PHP_EOL;
echo 'Settings: ' . DB::table('settings')->count() . PHP_EOL;
"

# Check finance settings
php artisan tinker --execute="DB::table('settings')->get(['key','value'])->each(function(\$s){ echo \$s->key . ': ' . \$s->value . PHP_EOL; });"
```

---

## Seeder Reference

| Seeder | Data |
|--------|------|
| `UserSeeder` | 3 users (admin, test, valentineamba77) |
| `VenueSeeder` | 4 venues (2 Akwa Ibom, 2 Ibadan) |
| `PhaseSeeder` | 6 phases (0–5) with 31 deliverables |
| `SponsorSeeder` | 2 sponsors |
| `TalentSeeder` | 5 talents (DJ Roar, Laughter King, etc.) |
| `EventSeeder` | 5 events |
| `FullDataSeeder` | Partners, Advisory Board, Venue Sites, Financing LOIs, Term Sheets, Renovation Milestones, Reviews, Messages, Tickets, Settings, Governance Items, Revenue Streams |

---

## API Testing

```bash
# Health check
curl http://localhost:8000/api/v1/test

# Login
curl -X POST http://localhost:8000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"valentine@valionstrategy.com","password":"password"}'

# Get talents (public)
curl http://localhost:8000/api/v1/talents

# Get finance summary (public)
curl http://localhost:8000/api/v1/finance/summary

# Get phases (public)
curl http://localhost:8000/api/v1/phases
```

---

## Logs

```bash
# Backend logs
tail -f /tmp/laravel.log

# Frontend logs
tail -f /tmp/vite.log

# Laravel application log
tail -f backend/laravel/storage/logs/laravel.log
```

---

## Production Deployment

See `docs/deployment_guide.md` for full production setup.

```bash
# Docker (production)
cd docker
cp .env.example .env   # fill in secrets
docker-compose up -d

# Manual (Nginx + PHP-FPM)
# See docs/deployment_guide.md
```

---

## Mobile (Flutter)

```bash
cd valion_mobile

# Install dependencies
flutter pub get

# Run on device/emulator
flutter run

# Accept Android licenses (first time)
flutter doctor --android-licenses

# Build APK
flutter build apk --release
```

---

## Project Structure

```
VALION_STRATEGY_LIFES/
├── backend/laravel/          # Laravel 9 API (101 routes, 25 controllers)
├── frontend/                 # React 18 + TypeScript (36 pages)
├── valion_mobile/            # Flutter native companion app
├── docs/                     # Documentation
│   ├── master_plan.md        # 10-year strategy
│   ├── api_openapi.yaml      # OpenAPI 3.0 spec
│   ├── database_schema.md    # 26-table schema
│   ├── ERD.md                # Entity relationships
│   └── deployment_guide.md   # Production setup
├── phase_gate_app/           # Phase gate cards (phase0–phase5)
├── templates/                # Business templates
├── docker/                   # Docker configuration
├── color_palette.md          # Design tokens
├── changelog.md              # Phase-by-phase changelog
├── TODO_IMPLEMENTATION_FIXES.md
└── start.sh                  # One-command startup
```
