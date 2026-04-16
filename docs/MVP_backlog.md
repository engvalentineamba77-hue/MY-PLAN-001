# VALION STRATEGY — Active Development Backlog

**Version**: 4.0 (Post Phase 4 Complete)  
**Updated**: April 14, 2026  
**Owner**: Valentine Amba

---

## System Status

All 6 phases complete. The backlog below covers **active improvements, new features, and production readiness** tasks only.

---

## 🔴 CRITICAL (Do First)

### Production Deployment
- [ ] Switch from SQLite to MySQL in production
- [ ] Configure Nginx + PHP-FPM on production server
- [ ] Set up SSL certificate (Let's Encrypt)
- [ ] Replace Paystack test keys with live keys
- [ ] Set `APP_ENV=production` and `APP_DEBUG=false`
- [ ] Configure proper CORS for production domain
- [ ] **Environment Audit**: Ensure all `.env` variables are moved to a secure Secrets Manager (e.g., GCP Secret Manager).
- [ ] **Database Migration Integrity**: Run `migrate:status` to ensure production schema matches local exactly.

### Security Hardening
- [ ] Enable rate limiting on auth endpoints
- [ ] Add CSRF protection verification
- [ ] Implement API request logging
- [ ] Set up database backups (daily automated)
- [ ] Review and restrict CORS origins

---

## 🟡 HIGH PRIORITY (Professional Optimization)

### Infrastructure & DevOps
- [x] **CI/CD Pipeline**: Implement GitHub Actions or Cloud Build to auto-deploy to App Engine on merge to `main`. ✅
- [ ] **Logging & Monitoring**: Integrate Laravel Telescope for dev and Sentry for production error tracking.
- [ ] **Cloud SQL Configuration**: (Based on `sqladmin_v1beta4_messages.py`) Configure High Availability (HA) for the production MySQL instance.

### Life Operating System (New Features)
- [x] **Trading Journal** — Daily trade log with P&L tracking ✅
- [x] **Daily Routine Tracker** — Morning/midday/night checklist ✅
- [x] **Habit Tracker** — Streak tracking for key habits ✅
- [x] **Job Application Tracker** — Marine engineering applications log ✅
- [x] **Weekly Review** — Sunday review & planning system ✅
- [ ] **Financial Tracker** — Monthly income/expense breakdown (use Finance Console)

### Roar Arena — School Pilot
- [ ] School registration system (secondary schools)
- [ ] Student talent profile (simplified)
- [ ] School admin dashboard
- [ ] Voting/engagement system for school events
- [ ] School leaderboard

### Mobile App (Flutter)
- [ ] Accept Android SDK licenses (`flutter doctor --android-licenses`)
- [ ] Test WebView on Android device
- [ ] Build release APK
- [ ] Configure deep links for ticket QR codes

---

## 🟢 MEDIUM PRIORITY

### Platform Improvements
- [ ] Push notifications (Firebase FCM)
- [ ] Email notifications (Laravel Mail + Mailgun)
- [ ] Advanced search with filters
- [ ] Talent verification document upload (actual file storage)
- [ ] Event image upload (S3 or local storage)

### Analytics & Reporting
- [ ] Revenue analytics dashboard (charts)
- [ ] Talent performance metrics
- [ ] Event attendance trends
- [ ] Export to Excel (XLSX format)

### User Experience
- [ ] Dark mode (ThemeContext already built)
- [ ] Onboarding tour for new users
- [ ] Keyboard shortcuts
- [ ] Bulk actions in admin panel

---

## 🔵 LOW PRIORITY (Future)

### Scaling Features
- [ ] Multi-venue management
- [ ] Franchise portal
- [ ] White-label option
- [ ] API public documentation (Swagger UI)
- [ ] Webhook system for integrations

### Integrations
- [ ] Google Calendar sync
- [ ] WhatsApp notifications
- [ ] Social media sharing
- [ ] Accounting software export (QuickBooks)

---

## Completed Features Reference

All features below are **DONE** — do not re-implement:

### Phase 1 (Complete)
✅ Auth (register, login, logout, forgot/reset password)  
✅ Talent CRUD + verification  
✅ Event CRUD + ticket booking  
✅ Sponsor CRUD  
✅ Phase tracker (6 phases, deliverable toggles)  
✅ Finance console (income, expenses, fund tracking)  
✅ Document hub  

### Phase 2 (Complete)
✅ Admin dashboard (users, talents, revenue)  
✅ Messaging system (conversations, unread badge)  
✅ City Feasibility Hub (Akwa Ibom + Ibadan)  
✅ Monetization Blueprint  
✅ Partner LOI Tracker  
✅ Advisory Board management  
✅ Export & Reports (CSV, JSON, TXT)  
✅ My Tickets page  
✅ Paystack payment integration  
✅ Reviews (events + talents)  

### Phase 3 (Complete)
✅ Phase 3 Dashboard  
✅ Venue Site Scouting  
✅ Financing Tracker  
✅ Venue Ops Playbook  
✅ Venue Fund Plan  

### Phase 4 (Complete)
✅ Phase 4 Dashboard  
✅ Term Sheets  
✅ Renovation Plan  
✅ Due Diligence  
✅ Revenue Streams (7 streams, ₦10.275M/mo)  

### Phase 5 (Complete)
✅ Phase 5 Dashboard  
✅ Governance Charter  
✅ Scaling Blueprint  
✅ Education Fund  
✅ Financial Audits  

---

## Sprint Planning

### Completed Sprint (April 14, 2026)
1. ✅ Trading Journal page
2. ✅ Daily Routine Tracker
3. ✅ Habit Tracker (backend-connected)
4. ✅ Job Application Tracker / Career Tracker
5. ✅ Life Goals page (backend-connected)
6. ✅ Life OS Dashboard (backend-connected)
7. ✅ Weekly Review page
8. ✅ Phase Tracker — shows only active/pending work (completed phases hidden)
9. ✅ EnhancedDashboard — active phases only in Phase Gate Status
10. ✅ AnalyticsDashboard — incomplete phases only in Phase Progress

### Next Sprint (April 28 – May 12, 2026)
1. Production deployment setup (MySQL + Nginx)
2. Paystack live keys
3. School pilot features (basic registration + talent profile)
4. Push notifications (Firebase FCM)

---

*Update this backlog weekly. Move completed items to the "Completed" section. Never delete — archive instead.*
