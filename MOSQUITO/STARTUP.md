# 🦟 MOSQUITO STORY ENGINE - STARTUP GUIDE

✅ **System is fully implemented and ready to run**

## 🚀 QUICK START

### Option 1: FULL DOCKER STACK (Recommended)
```bash
# One command to start everything
./start-all.sh
```

### Option 2: LOCAL DEVELOPMENT MODE
```bash
# Start backend + frontend locally
./start-all.sh local
```

### Other Commands:
```bash
# Stop all services
./start-all.sh stop

# Check running status
./start-all.sh status
```

---

## 📋 MANUAL STARTUP

### 1. Docker Full Stack:
```bash
# Stop any existing containers
docker-compose down -v

# Build and start all services
docker-compose up --build --remove-orphans
```

### 2. Local Development:
```bash
# Start Backend
cd backend
php artisan serve --port=8000

# Start Frontend (in new terminal)
cd web-app
npm run dev -- --port=3000
```

---

## ✅ SERVICES STARTED:

| Service | Address |
|---------|---------|
| ✅ MySQL Database | `localhost:3306` |
| ✅ Redis Cache | `localhost:6379` |
| ✅ Laravel Backend API | `http://localhost:8000` |
| ✅ Next.js Frontend | `http://localhost:3000` |
| ✅ Story Generator Engine | Automatic |
| ✅ Daily Scheduler | Automatic |
| ✅ Whisper Detection | Automatic |
| ✅ Audio Generation | Automatic |
| ✅ Translation Engine | Automatic |

---

## 📊 VERIFY SYSTEM STATUS:
```bash
# Check engine operational status
cd backend && php artisan mosquito:status

# Run end-to-end test
cd backend && php artisan mosquito:stories-test
```

---

## 🔧 CONFIGURATION:
Add your OpenAI API Key to `backend/.env`:
```env
OPENAI_API_KEY=sk-xxxxxxxxxxxxxxxxxxxx
```

---

✅ **System is ready for production**