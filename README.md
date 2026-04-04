# Lavish Gupta — Portfolio (v2)

Full-stack portfolio: Vite + React frontend, Spring Boot + PostgreSQL backend.
Features: contact form (Resend email), real-time likes & comments (WebSocket/STOMP), admin panel.

## Stack
- Frontend:  Vite + React, CSS, @stomp/stompjs, SockJS
- Backend:   Spring Boot 3.3, Java 17, PostgreSQL (H2 in local dev)
- Email:     Resend REST API (free: 3000/month, no credit card)
- Real-time: WebSocket (STOMP over SockJS)

## Quick Start — Local Dev (NO env vars needed to boot)

### Backend
  cd backend
  cp .env.example .env          # fill in RESEND_API_KEY and ADMIN_PASSWORD
  ./mvnw spring-boot:run        # starts on :8080, uses H2 in-memory automatically

### Frontend
  cd frontend
  npm install
  npm run dev                   # starts on :5173, proxies /api -> :8080

Open http://localhost:5173     — portfolio
Open http://localhost:5173/admin — admin panel (password from .env)

## Why it starts without env vars now
application.properties uses fallback defaults:
  spring.datasource.url = jdbc:h2:mem:portfoliodb  (H2 in-memory for local)
  resend.api.key = RESEND_KEY_NOT_SET              (email is skipped gracefully)
  admin.password = changeme123                     (override in .env!)

## Deploy

### Backend -> Railway
1. Push repo to GitHub
2. railway.app -> New Project -> Deploy from GitHub (set Root Directory = backend)
3. Add PostgreSQL plugin (Railway gives DATABASE_URL automatically)
4. Variables tab — add:
   DATABASE_URL       <- auto-set by Railway Postgres plugin
   DB_DRIVER          = org.postgresql.Driver
   DB_USERNAME        <- from Railway Postgres
   DB_PASSWORD        <- from Railway Postgres
   JPA_DIALECT        = org.hibernate.dialect.PostgreSQLDialect
   RESEND_API_KEY     <- from resend.com
   RESEND_FROM_EMAIL  <- verified email (e.g. noreply@lavishgupta.dev)
   CONTACT_RECIPIENT_EMAIL = guptalavish011@gmail.com
   ADMIN_PASSWORD     <- strong password (protects /admin API)
   CORS_ALLOWED_ORIGINS = https://your-vercel-app.vercel.app
5. Deploy. Test: curl https://your-app.railway.app/api/health

### Frontend -> Vercel
1. vercel.com -> New Project -> import frontend/ folder
2. Framework: Vite
3. Env var: VITE_API_URL = https://your-app.railway.app
4. Deploy -> https://your-app.vercel.app

### Admin Panel
Visit https://your-app.vercel.app/admin
Enter your ADMIN_PASSWORD to:
- See all comments (including hidden)
- Delete any comment (broadcasts delete to all live visitors instantly)
- Toggle comments section on/off globally (broadcasts to all live visitors)

## Real-time Flow
Visitor likes/comments -> POST /api/likes/toggle or POST /api/comments
Spring Boot -> saves to PostgreSQL -> broadcasts WsMessage via STOMP /topic/likes or /topic/comments
All connected browsers receive update instantly via WebSocket

## Resend Setup (free email)
1. resend.com -> sign up (free, no credit card)
2. Settings -> API Keys -> Create API Key
3. Domains -> Add Domain (or use onboarding@resend.dev for testing only)
4. Set RESEND_API_KEY and RESEND_FROM_EMAIL in your .env / Railway vars

## Customise Checklist
- [ ] Change ADMIN_PASSWORD before deploying
- [ ] Update GitHub project links in Projects.jsx
- [ ] Verify sender domain in Resend before prod email
- [ ] Add real blog posts in Blog.jsx
- [ ] Update CORS_ALLOWED_ORIGINS in Railway once Vercel URL is known
