# 🏠 Roommate App — Backend

Production-quality shared household management API for 3 roommates.
Built with **Node.js + Express + PostgreSQL + Prisma**, using a clean layered architecture and an event-driven activity log.

---

## Table of Contents

- [Quick Start](#quick-start)
- [Architecture](#architecture)
- [Event System](#event-system)
- [API Reference](#api-reference)
- [Example Requests & Responses](#example-requests--responses)
- [Activity Log Outputs](#activity-log-outputs)
- [Business Rules](#business-rules)

---

## Quick Start

```bash
# 1. Clone and install
npm install

# 2. Copy env file and fill in values
cp .env.example .env

# 3. Start PostgreSQL (Docker)
docker compose up -d postgres

# 4. Run migrations
npm run db:migrate

# 5. Seed development data (3 roommates + sample needs)
npx ts-node prisma/seed.ts

# 6. Start development server
npm run dev
```

Or run everything with Docker:

```bash
docker compose up
```

---

## Architecture

```
src/
├── index.ts                   # Entry point, bootstrap, graceful shutdown
├── app.ts                     # App factory: DI wiring, middleware, routes
│
├── common/
│   ├── events/
│   │   ├── event-bus.ts       # Typed EventEmitter3 singleton
│   │   └── activity.listener.ts  # Subscribes to all domain events → writes Activity rows
│   ├── middleware/
│   │   ├── auth.middleware.ts  # JWT verification, augments req.user
│   │   └── validate.middleware.ts  # express-validator error formatter
│   └── utils/
│       ├── prisma.client.ts   # Prisma singleton (dev hot-reload safe)
│       └── avatar.util.ts     # Deterministic DiceBear avatar URL generator
│
└── modules/
    ├── auth/
    │   ├── controller/auth.controller.ts   # POST /auth/register, /auth/login
    │   ├── service/auth.service.ts         # bcrypt hash, JWT sign, event emit
    │   └── repository/auth.repository.ts  # Prisma user lookups
    │
    ├── users/
    │   ├── controller/users.controller.ts  # GET /users/me, /users
    │   ├── service/users.service.ts
    │   └── repository/users.repository.ts
    │
    ├── needs/
    │   ├── controller/needs.controller.ts  # Full CRUD + complete/undo
    │   ├── service/needs.service.ts        # Business rules + event emit
    │   └── repository/needs.repository.ts # Filtering, sorting, completion
    │
    └── activity/
        ├── controller/activity.controller.ts  # Paginated feed
        ├── service/activity.service.ts         # Human-readable message formatting
        └── repository/activity.repository.ts  # Paginated queries
```

### Layer responsibilities

| Layer | Responsibility |
|---|---|
| **Controller** | HTTP: parse request, call service, send response. No business logic. |
| **Service** | Business rules, orchestration, event emission. No HTTP/DB details. |
| **Repository** | All Prisma queries. Returns domain objects. No business logic. |
| **Listener** | Subscribes to events from the bus. Writes Activity records only. |

---

## Event System

The activity log is **completely decoupled** from business logic.

```
AuthService.register()
    │
    └──► eventBus.emit("USER_REGISTERED", { userId, firstName, lastName })
                │
                └──► activity.listener.ts
                         │
                         └──► activityRepo.create({ type: "USER_REGISTERED", ... })
                                  │
                                  └──► PostgreSQL activities table
```

Business logic never imports or calls `ActivityRepository` directly.
If you disable or replace the listener, zero business logic changes.

### Event types

| Event | Emitted by | Payload |
|---|---|---|
| `USER_REGISTERED` | AuthService.register | userId, firstName, lastName |
| `USER_LOGGED_IN` | AuthService.login | userId, firstName |
| `NEED_CREATED` | NeedsService.createNeed | needId, title, createdById |
| `NEED_COMPLETED` | NeedsService.completeNeed | needId, title, completedById |
| `NEED_COMPLETION_UNDONE` | NeedsService.undoCompletion | needId, title, undonById |

---

## API Reference

All protected routes require: `Authorization: Bearer <token>`

### Auth

| Method | Path | Auth | Description |
|---|---|---|---|
| POST | `/api/auth/register` | ✗ | Register new user |
| POST | `/api/auth/login` | ✗ | Login, receive JWT |

### Users

| Method | Path | Auth | Description |
|---|---|---|---|
| GET | `/api/users/me` | ✓ | Get own profile |
| GET | `/api/users` | ✓ | List all roommates |

### Needs

| Method | Path | Auth | Description |
|---|---|---|---|
| GET | `/api/needs` | ✓ | List needs (filterable, sortable) |
| GET | `/api/needs/stats` | ✓ | Completion stats + percentage |
| GET | `/api/needs/:id` | ✓ | Get single need |
| POST | `/api/needs` | ✓ | Create need |
| POST | `/api/needs/:id/complete` | ✓ | Mark need as completed |
| DELETE | `/api/needs/:id/complete` | ✓ | Undo completion |

#### Needs query params

| Param | Values | Default |
|---|---|---|
| `scope` | `all`, `mine` | `all` |
| `filter` | `all`, `completed`, `pending` | `all` |
| `sort` | `newest`, `oldest` | `newest` |

### Activity

| Method | Path | Auth | Description |
|---|---|---|---|
| GET | `/api/activity` | ✓ | Paginated full feed |
| GET | `/api/activity/recent` | ✓ | Recent N activities (Home page) |
| GET | `/api/activity/mine` | ✓ | Current user's activities |

#### Activity query params

| Param | Default | Max |
|---|---|---|
| `page` | 1 | — |
| `pageSize` | 20 | 100 |
| `limit` (recent only) | 10 | 50 |

---

## Example Requests & Responses

### Register

```http
POST /api/auth/register
Content-Type: application/json

{
  "firstName": "Burak",
  "lastName": "Yilmaz",
  "password": "securepassword"
}
```

```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "a1b2c3d4-...",
    "firstName": "Burak",
    "lastName": "Yilmaz",
    "avatar": "https://api.dicebear.com/8.x/fun-emoji/svg?seed=Burak.Yilmaz",
    "createdAt": "2025-03-15T10:30:00.000Z"
  }
}
```

### Login

```http
POST /api/auth/login
Content-Type: application/json

{ "firstName": "Burak", "password": "securepassword" }
```

```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": { "id": "a1b2c3d4-...", "firstName": "Burak", ... }
}
```

### Create need

```http
POST /api/needs
Authorization: Bearer <token>
Content-Type: application/json

{ "title": "Buy milk" }
```

```json
{
  "id": "f1e2d3c4-...",
  "title": "Buy milk",
  "createdAt": "2025-03-15T11:00:00.000Z",
  "createdById": "a1b2c3d4-...",
  "createdBy": {
    "id": "a1b2c3d4-...",
    "firstName": "Burak",
    "lastName": "Yilmaz",
    "avatar": "https://api.dicebear.com/8.x/..."
  },
  "completion": null
}
```

### Complete a need

```http
POST /api/needs/f1e2d3c4-.../complete
Authorization: Bearer <token>
```

```json
{
  "id": "f1e2d3c4-...",
  "title": "Buy milk",
  "createdBy": { "firstName": "Burak", ... },
  "completion": {
    "id": "cc112233-...",
    "completedAt": "2025-03-15T14:22:00.000Z",
    "completedBy": {
      "id": "bb445566-...",
      "firstName": "Ahmet",
      "lastName": "Kaya",
      "avatar": "https://api.dicebear.com/8.x/..."
    }
  }
}
```

### Attempting to complete an already-completed need

```http
POST /api/needs/f1e2d3c4-.../complete
Authorization: Bearer <token>
```

```json
HTTP 409 Conflict

{ "error": "This need has already been completed" }
```

### Needs stats

```http
GET /api/needs/stats
Authorization: Bearer <token>
```

```json
{
  "total": 5,
  "completed": 2,
  "pending": 3,
  "completionPercentage": 40
}
```

### Recent activity (Home page feed)

```http
GET /api/activity/recent?limit=5
Authorization: Bearer <token>
```

```json
[
  {
    "id": "act-001",
    "type": "NEED_COMPLETED",
    "message": "Ahmet completed 'Trash Bags'",
    "user": { "firstName": "Ahmet", "lastName": "Kaya", "avatar": "..." },
    "relatedNeed": { "id": "...", "title": "Trash Bags" },
    "createdAt": "2025-03-15T14:55:00.000Z"
  },
  {
    "id": "act-002",
    "type": "NEED_CREATED",
    "message": "Burak created 'Milk'",
    "user": { "firstName": "Burak", "lastName": "Yilmaz", "avatar": "..." },
    "relatedNeed": { "id": "...", "title": "Milk" },
    "createdAt": "2025-03-15T11:00:00.000Z"
  },
  {
    "id": "act-003",
    "type": "USER_REGISTERED",
    "message": "Selin Demir joined the household",
    "user": { "firstName": "Selin", "lastName": "Demir", "avatar": "..." },
    "relatedNeed": null,
    "createdAt": "2025-03-14T09:00:00.000Z"
  }
]
```

### Paginated feed

```http
GET /api/activity?page=1&pageSize=10
```

```json
{
  "activities": [...],
  "total": 47,
  "page": 1,
  "pageSize": 10,
  "totalPages": 5,
  "hasNextPage": true,
  "hasPrevPage": false
}
```

---

## Activity Log Outputs

Every important action generates a human-readable message:

| Action | Message |
|---|---|
| Register | `"Selin Demir joined the household"` |
| Login | `"Burak logged in"` |
| Create need | `"Burak created 'Milk'"` |
| Complete need | `"Ahmet completed 'Trash Bags'"` |
| Undo completion | `"Selin marked 'Electricity Bill' as incomplete"` |

---

## Business Rules

1. **A need can only be completed once** — `409 Conflict` if already completed
2. **Any user can complete any need** — no ownership restriction
3. **Any user can undo completion** — not restricted to the completer
4. **Activity log is always consistent** — written via event listener, never manually
5. **Passwords are hashed with bcrypt** — 12 rounds in production
6. **JWT tokens expire in 7 days** — configurable via `JWT_EXPIRES_IN`
7. **Login uses firstName only** — first match wins (unique by firstName+lastName at registration)
