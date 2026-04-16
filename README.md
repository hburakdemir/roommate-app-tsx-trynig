# 🏠 Homebase — Roommate Management App

Full-stack household management app for 3 roommates.

**Stack:** React 18 + Vite + TypeScript · Node.js + Express + Prisma · PostgreSQL

---

## Project structure

```
roommate-app/
├── backend/          Node.js + Express API
│   ├── prisma/       Schema + seed
│   └── src/
│       ├── modules/  auth · users · needs · activity
│       └── common/   events · middleware · utils
└── frontend/         React + Vite SPA
    └── src/
        ├── pages/    Home · Needs · Profile · Auth
        ├── components/
        ├── hooks/
        ├── context/
        └── lib/      API client
```

---

## Quick start

### 1. PostgreSQL

You need a running PostgreSQL instance. Options:

**Local install (macOS):**
```bash
brew install postgresql@16
brew services start postgresql@16
createdb roommate_db
```

**Local install (Ubuntu/Debian):**
```bash
sudo apt install postgresql
sudo -u postgres createdb roommate_db
```

**Neon / Supabase / Railway (free cloud):**
Just copy the connection string they give you.

---

### 2. Backend

```bash
cd backend
cp .env.example .env
# Edit .env — set DATABASE_URL and JWT_SECRET

npm install
npm run db:generate     # generate Prisma client
npm run db:migrate      # run migrations (creates tables)
npm run db:seed         # seed 3 roommates + sample data
npm run dev             # starts on http://localhost:3001
```

---

### 3. Frontend

```bash
cd frontend
npm install
npm run dev             # starts on http://localhost:5173
```

Open **http://localhost:5173**

Demo credentials (after seeding):
- **Burak** / password123
- **Ahmet** / password123
- **Selin** / password123

---

## Architecture

### Event-driven activity log

Activity records are **never** written directly by controllers or services.
Every important action emits a typed domain event. The `activity.listener.ts`
subscribes once at startup and converts events → database records.

```
AuthService.register()
  └─► eventBus.emit("USER_REGISTERED", { ... })
            └─► activity.listener.ts
                      └─► activityRepo.create(...)
                                └─► PostgreSQL
```

This means: zero coupling between business logic and logging. Add Slack
notifications, websockets, or analytics — add a second listener, touch nothing else.

### Layered backend

Each module: `controller` (HTTP) → `service` (business logic + events) → `repository` (Prisma queries).

### React frontend

- `AuthContext` — JWT storage, login/register/logout
- `useNeeds` hook — all CRUD with optimistic local state updates
- CSS Modules throughout — no external UI library
- Vite proxy — frontend `/api/*` routes proxy to backend on `:3001`

---

## API reference

All protected routes: `Authorization: Bearer <token>`

| Method | Path | Auth | Description |
|---|---|---|---|
| POST | `/api/auth/register` | ✗ | Register |
| POST | `/api/auth/login` | ✗ | Login |
| GET | `/api/users/me` | ✓ | Own profile |
| GET | `/api/users` | ✓ | All roommates |
| GET | `/api/needs` | ✓ | List needs (filter/sort/scope) |
| GET | `/api/needs/stats` | ✓ | Progress stats |
| POST | `/api/needs` | ✓ | Create need |
| POST | `/api/needs/:id/complete` | ✓ | Complete need |
| DELETE | `/api/needs/:id/complete` | ✓ | Undo completion |
| GET | `/api/activity/recent` | ✓ | Recent activity feed |
| GET | `/api/activity` | ✓ | Paginated activity |

### Needs query params
```
GET /api/needs?scope=mine&filter=pending&sort=oldest
```
- `scope`: `all` | `mine`
- `filter`: `all` | `pending` | `completed`
- `sort`: `newest` | `oldest`

---

## Production build

```bash
# Backend
cd backend && npm run build && node dist/index.js

# Frontend
cd frontend && npm run build
# Serve dist/ with nginx, Vercel, Netlify, etc.
# Set VITE_API_URL or update vite.config.ts proxy target for prod
```
