# MOSQUITO

This repository contains a full MOSQUITO application with:

- `backend/` — Laravel API backend
- `web-app/` — Next.js frontend
- `mobile-app/` — React Native Expo starter mobile app

## Backend (Laravel)

```bash
cd backend
composer install
cp .env.example .env
php artisan key:generate
touch database/database.sqlite
php artisan migrate
php artisan serve
```

Backend URL:

- `http://127.0.0.1:8000`

Mosquito API endpoints:

- `GET /api/mosquito/health` — checks configured external service health
- `POST /api/mosquito/flow` — sends a request through the Mosquito service flow manager

## Frontend (Next.js)

```bash
cd web-app
npm install
npm run dev
```

Open:

- `http://localhost:3000`

If you need to change the backend URL, create `web-app/.env.local`:

```env
NEXT_PUBLIC_API_URL=http://127.0.0.1:8000/api
```

## Mobile App (Expo)

```bash
cd mobile-app
npm install
npm run start
npm run android
```

For Android emulator, Expo uses `http://10.0.2.2:8000/api` to reach the Laravel backend.

To open in Android Studio:

1. Run `npx expo prebuild -p android`
2. Open the generated `mobile-app/android` folder in Android Studio
3. Build and run on emulator or device

## Docker Compose

A `docker-compose.yml` is included for local container development.

```bash
docker compose up --build
```

This starts:

- `mysql` on port `3306`
- `redis` on port `6379`
- `backend` on port `8000`
- `web-app` on port `3000`

## One-command startup

From the repository root, run one of these:

```bash
./start-all.sh local
```

- Starts the Laravel backend at `http://127.0.0.1:8000`
- Starts the Next.js frontend at `http://localhost:3000`

```bash
./start-all.sh docker
```

- Starts the full Docker stack with `docker compose up --build`

## Notes

- The web frontend now loads public story data from the Laravel API.
- The mobile app starter shows story cards and works with Android emulator host translation.
- The backend story API controller and comment/like migrations were implemented.
