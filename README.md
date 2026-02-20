# SecureBank - Production-Ready Banking Application

A full-stack banking application built with React, Node.js, Express, and Supabase (Lovable Cloud compatible).

## Tech Stack

**Frontend:** React (Vite), TailwindCSS, React Router, Axios  
**Backend:** Node.js, Express, Supabase (PostgreSQL), JWT, bcrypt  
**Database:** Supabase / Lovable Cloud (PostgreSQL)

## Project Structure

```
bank143/
├── backend/
│   ├── config/          # Database config
│   ├── controllers/     # Auth & User controllers
│   ├── middleware/      # JWT auth
│   ├── models/          # User model
│   ├── routes/          # API routes
│   ├── utils/           # Validators
│   ├── server.js
│   └── .env
├── frontend/
│   └── src/
│       ├── components/  # ProtectedRoute
│       ├── pages/       # Register, Login, Dashboard
│       ├── services/    # API client
│       └── App.jsx
├── database/
│   └── schema.sql       # Users table
└── README.md
```

## API Routes

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/api/auth/register` | No | Register new customer |
| POST | `/api/auth/login` | No | Login, returns JWT |
| GET | `/api/users/balance` | Yes | Get current balance |
| POST | `/api/chat` | Yes | AI chat (20 req/15 min) |
| GET | `/api/health` | No | Health check |
| GET | `/api/health?db=1` | No | Health check + database connectivity |

## Setup

### 1. Database (Supabase / Lovable Cloud)

**New projects:** Run `database/schema.sql`

**Existing projects (adding transfer):** Run `database/migration_transfer.sql` to add account numbers and transactions table.

1. Create a project at [Supabase](https://supabase.com) (Lovable Cloud uses Supabase PostgreSQL)
2. Go to **SQL Editor** and run `database/schema.sql`
3. Get your **Project URL** and **service_role key** from Settings → API

### 2. Backend

```bash
cd backend
cp .env.example .env
# Edit .env with your SUPABASE_URL, SUPABASE_SERVICE_KEY, JWT_SECRET
npm install
npm run dev
```

Backend runs on `http://localhost:5000`

### 3. Frontend

```bash
cd frontend
npm install
npm run dev
```

Frontend runs on `http://localhost:5173`

### 4. Troubleshooting "Registration failed" / "Database tables missing"

**Option A – Automated setup (recommended):**

1. Get your **database connection string** from Supabase Dashboard → Settings → Database → **Connection string** → URI.
2. Add to `backend/.env`: `DATABASE_URL="postgresql://postgres:[PASSWORD]@db.xxx.supabase.co:5432/postgres"` (replace `[PASSWORD]` and `xxx` with your values).
3. Run: `cd backend && npm run setup-db`

**Option B – Manual setup via SQL Editor:**

1. Go to [Supabase SQL Editor](https://supabase.com/dashboard) → your project → SQL Editor.
2. Paste and run the contents of `database/schema.sql`.

**Verify:** Open `http://localhost:5000/api/health?db=1` – it should show `"database":"connected"`.

### 5. Environment Variables

**Backend (.env):**
```
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_SERVICE_KEY=your-service-role-key
# Or: SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
GROQ_API_KEY=your_groq_key
# HF_API_KEY=your_huggingface_token  # optional fallback
JWT_SECRET=your-secret-key
PORT=5000
FRONTEND_URL=http://localhost:5173
```

**Frontend (.env):** (optional, uses proxy by default)
```
VITE_API_URL=http://localhost:5000/api
```

## Features

- **Registration:** Name, email, strong password, initial balance. Email uniqueness, bcrypt hashing.
- **Login:** JWT (1h expiry), stored in localStorage.
- **Dashboard:** Protected route. Check Balance, Transfer Money (Coming Soon), AI Chat Assistant.
- **Security:** Helmet, CORS, bcrypt, JWT, input validation.

## Production Deployment

1. Set strong `JWT_SECRET`
2. Configure `FRONTEND_URL` for your domain
3. Use environment variables for all secrets
4. Run database migrations before deploy
