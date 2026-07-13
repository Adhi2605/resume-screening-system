# ATS AI — Resume Screening System

A full-stack, AI-powered Applicant Tracking System. Recruiters upload resumes, the backend parses
them with Apache PDFBox, Google Gemini extracts structured candidate data, and every resume can be
matched against a job description to produce a match score, recommendation, strengths, and gaps.

**Stack:** React + Tailwind CSS (frontend) · Spring Boot + Spring Security/JWT (backend) · MySQL ·
Google Gemini API · Apache PDFBox.

---

## 1. Project Structure

```
resume-screening-system/
├── backend/                 Spring Boot REST API (Java 17, Maven)
├── frontend/                React + Vite + Tailwind SPA
├── database/schema.sql      MySQL schema + seed admin user
├── docs/                    API documentation
├── sample-resumes/          Sample PDFs for testing uploads
├── scripts/                 Build / dev helper scripts
├── docker-compose.yml       Local full-stack orchestration
└── .env.example             All environment variables, documented
```

## 2. Prerequisites

- Java 17+, Maven 3.9+
- Node.js 20+, npm
- MySQL 8+
- A Google Gemini API key ([Google AI Studio](https://aistudio.google.com/app/apikey))
- Docker + Docker Compose (optional, for containerized local runs)

## 3. Local Setup (without Docker)

### 3.1 Database

```bash
mysql -u root -p < database/schema.sql
```

This creates `resume_screening_db`. No manual `INSERT` is needed or included — the backend
automatically seeds one default admin account the first time it starts against an empty
`admin_users` table (see §8 for details). Anyone can also self-register a `USER` account from the
app's Register page.

### 3.2 Backend

Spring Boot auto-loads `backend/.env` on startup (no shell environment variables required):

```bash
cd backend
cp .env.example .env      # then edit .env with your real DB password + Gemini key
mvn spring-boot:run
```

`backend/.env` uses simple `KEY=VALUE` lines (see `.env.example`). This is the recommended
approach on Windows/PowerShell, since manually exporting shell environment variables per-session
is easy to get wrong. If you prefer real environment variables instead (e.g. in CI, Docker, or
Render), those still take priority over `.env` automatically.

API runs on `http://localhost:8080`. Swagger UI: `http://localhost:8080/swagger-ui.html`.

### 3.3 Frontend

```bash
cd frontend
cp .env.example .env   # or set VITE_API_BASE_URL directly
npm install
npm run dev
```

App runs on `http://localhost:5173`.

## 4. Local Setup with Docker Compose

```bash
cp .env.example .env   # fill in JWT_SECRET, GEMINI_API_KEY, DB_PASSWORD, etc.
./scripts/dev.sh        # or: docker compose up --build
```

This starts MySQL (auto-seeded from `database/schema.sql`), the backend on `:8080`, and the
frontend (served by nginx) on `:5173`.

## 5. Build Scripts

| Script | Purpose |
|---|---|
| `scripts/build-backend.sh` | Builds `backend/target/*.jar` |
| `scripts/build-frontend.sh` | Builds `frontend/dist` static assets |
| `scripts/docker-build.sh` | Builds both Docker images locally |
| `scripts/dev.sh` | Starts the full stack via docker-compose |

## 6. Environment Variables

See `.env.example` for the full, documented list. Key ones:

| Variable | Used by | Description |
|---|---|---|
| `DB_USERNAME` / `DB_PASSWORD` / `DB_URL` | backend | MySQL credentials/connection |
| `JWT_SECRET` | backend | HMAC signing key for JWTs — must be long and random |
| `ALLOWED_ORIGINS` | backend | Comma-separated CORS allow-list (your frontend URL) |
| `AI_PROVIDER` | backend | `gemini` or `openai` |
| `GEMINI_API_KEY` | backend | Google Gemini API key — **server-side only, never sent to the browser** |
| `VITE_API_BASE_URL` | frontend | Base URL the React app calls, e.g. `https://your-api.onrender.com/api` |

The Settings page's **AI Configuration** panel reports whether the key is configured (`configured: true/false`) without ever exposing its value.

---

## 7. Deployment

### 7.1 Frontend → Vercel

1. Push this repo to GitHub/GitLab/Bitbucket.
2. In Vercel: **New Project** → import the repo → set **Root Directory** to `frontend`.
3. Framework preset: **Vite**. Build command `npm run build`, output directory `dist` (Vercel
   auto-detects these).
4. Add an environment variable: `VITE_API_BASE_URL` = your deployed backend URL + `/api`
   (e.g. `https://ats-backend.onrender.com/api`).
5. Deploy. `frontend/vercel.json` already includes the SPA rewrite rule so client-side routes
   (`/dashboard`, `/resumes/:id`, etc.) don't 404 on refresh.
6. After the backend is live, update `ALLOWED_ORIGINS` on the backend to include your Vercel
   domain, then redeploy the backend.

### 7.2 Backend → Render

1. In Render: **New** → **Web Service** → connect the repo, set **Root Directory** to `backend`.
2. Runtime: **Docker** (Render will use `backend/Dockerfile` automatically).
3. Set environment variables under the service's **Environment** tab:
   - `SPRING_PROFILES_ACTIVE=prod`
   - `DB_URL` (see §7.3), `DB_USERNAME`, `DB_PASSWORD`
   - `JWT_SECRET` (long random string)
   - `ALLOWED_ORIGINS` = your Vercel frontend URL
   - `AI_PROVIDER=gemini`, `GEMINI_API_KEY`
   - Render sets `PORT` automatically; `application-prod.yml` already reads it.
4. Health check path: `/actuator/health` (already public/permitted in `SecurityConfig`).
5. Deploy. First boot requires the schema to already exist (see §7.3) since `ddl-auto: validate`
   never auto-creates tables in production.
6. File uploads/reports are written to local disk inside the container, which is **ephemeral on
   Render**. For production durability, attach a Render Disk mounted at `/app/uploads`, or swap
   `FileStorageService`/`ReportPdfService` for an object-storage backend (S3-compatible) later.

### 7.3 MySQL Database

Use any managed MySQL 8 instance (Render's managed MySQL/PlanetScale/AWS RDS/etc.):

1. Create the database, then run `database/schema.sql` against it (via the provider's console, or
   `mysql -h <host> -u <user> -p < database/schema.sql`).
2. Build the JDBC URL for `DB_URL`:
   ```
   jdbc:mysql://<host>:3306/resume_screening_db?useSSL=true&serverTimezone=UTC
   ```
3. Set `DB_USERNAME` / `DB_PASSWORD` to the credentials the provider gives you.
4. Change the seeded admin password immediately after first login in production.

### 7.4 Gemini API Key

1. Generate a key at [Google AI Studio](https://aistudio.google.com/app/apikey).
2. Set it as `GEMINI_API_KEY` on the **backend** host only (Render env var) — it must never be
   set on the frontend or committed to source control.
3. The backend's `GeminiAiService` calls
   `https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent`. Model name
   is configurable via `app.ai.gemini.model` (default `gemini-2.0-flash`).
4. Verify connectivity anytime from **Settings → AI Configuration** in the app.

---

## 8. Default Login

The backend automatically creates one default admin account the first time it starts, **only if
no ADMIN account exists yet** (checked by role, not just an empty table — see
`AdminSeedRunner`). The password is hashed at runtime using the app's own `BCryptPasswordEncoder`,
so there's no hard-coded hash anywhere in `schema.sql` to fall out of sync.

| Field | Value |
|---|---|
| Email | `admin@atsapp.com` |
| Password | `Admin@123` |

Change this immediately in any shared or production environment (Settings → Change Password).

Anyone else can self-register from the app's **Register** page (linked from Login). Self-registered
accounts always get role `USER` — `ADMIN` can never be assigned through registration.

## 9. API Documentation

- Interactive Swagger UI: `<backend-url>/swagger-ui.html`
- OpenAPI JSON: `<backend-url>/v3/api-docs`
- Written reference: `docs/API.md`

## 10. Security Notes

- JWTs are stateless HMAC-SHA256, signed with `JWT_SECRET` — rotate this secret to invalidate all
  sessions.
- Passwords are hashed with BCrypt; never logged or returned by any endpoint.
- The Gemini API key lives only in backend environment variables and is never returned to the
  client — the `/settings/ai-status` endpoint reports a boolean only.
- CORS is locked to `ALLOWED_ORIGINS`; update it whenever you add a new frontend domain.
