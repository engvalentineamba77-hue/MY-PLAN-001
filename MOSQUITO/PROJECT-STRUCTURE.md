# MOSQUITO PROJECT STRUCTURE

```
MOSQUITO/
├── backend/                    # Laravel API Backend
│   ├── app/
│   │   ├── Http/Controllers/
│   │   │   ├── AuthController.php
│   │   │   ├── StoryController.php
│   │   │   └── WhisperController.php
│   │   ├── Models/
│   │   │   ├── Story.php
│   │   │   ├── Whisper.php
│   │   │   └── WhisperLog.php
│   │   └── Services/
│   │       └── WhisperDetector.php    # Core Pattern Detection Engine
│   ├── routes/api.php
│   └── .env
│
├── web-app/                    # Next.js Web Application
│   ├── app/
│   ├── public/
│   └── tailwind.config.ts
│
├── mobile-app/                 # React Native Mobile App Starter
├── design-system.md
├── PROJECT-STRUCTURE.md
└── docker-compose.yml          # Coming Soon
```

## RUNNING THE SYSTEM

### Backend (Laravel API)
```bash
cd backend && php artisan serve
```
Server running on: `http://127.0.0.1:8000`

### API ENDPOINTS

#### Authentication
```
POST /api/register          Register new user
POST /api/login             Login user
POST /api/logout            Logout user (authenticated)
GET  /api/user              Get current user (authenticated)
```

#### Whisper System
```
POST /api/whisper/log       Log user activity for pattern detection
GET  /api/whisper/alerts    Get active whisper alerts
POST /api/whisper/{id}/read Mark whisper as read
```

#### Stories
```
GET  /api/stories           List stories
POST /api/stories           Create new story
GET  /api/stories/{id}      Get single story
```

## CORE FEATURES

✅ **WHISPER PATTERN DETECTION ENGINE**
- Stress pattern detection (3+ logs → medium alert)
- Inactivity detection (3 days → soft whisper)
- Repetitive behavior detection
- Emotional pattern analysis
- 3 alert levels: soft / medium / urgent
- Automatic whisper triggering with deduplication

## CURRENT STATUS
✅ Backend complete and running
✅ Database fully migrated
✅ Whisper detection system operational
✅ API endpoints implemented
✅ Next.js project initialized
✅ Design system defined

---

**It whispers before problems grow…**