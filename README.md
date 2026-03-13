# 🏥 MediCore — Hospital Management System

Full-stack HMS built with **Next.js 14 + Neon PostgreSQL**, deployable on **Vercel**.

---

## ⚡ Quick Start (Local)

### Step 1 — Install dependencies
```bash
npm install
```

### Step 2 — Set up Database (Free on Neon)
1. Go to https://neon.tech and create a free account
2. Create a new project → name it `hms_db`
3. Copy the **Connection String** (looks like `postgresql://user:pass@ep-xxx.neon.tech/hms_db?sslmode=require`)

### Step 3 — Set up Pusher (Free real-time)
1. Go to https://pusher.com and create a free account
2. Create a new **Channels** app
3. Note your: App ID, Key, Secret, Cluster

### Step 4 — Configure environment
```bash
# Copy the example file
copy .env.example .env.local   # Windows
cp .env.example .env.local     # Mac/Linux
```

Edit `.env.local` and fill in:
```env
DATABASE_URL=postgresql://your-neon-connection-string
JWT_SECRET=any-random-string-min-32-chars
PUSHER_APP_ID=your_pusher_app_id
PUSHER_KEY=your_pusher_key
PUSHER_SECRET=your_pusher_secret
PUSHER_CLUSTER=ap2
NEXT_PUBLIC_PUSHER_KEY=your_pusher_key
NEXT_PUBLIC_PUSHER_CLUSTER=ap2
```

### Step 5 — Create database tables
```bash
npx drizzle-kit push
```

### Step 6 — Seed demo data
```bash
node --env-file=.env.local scripts/seed.js
```

### Step 7 — Run the app
```bash
npm run dev
```

Open http://localhost:3000

**Demo login:** `admin@hms.com` / `admin123`

---

## 🚀 Deploy to Vercel

### Option A — Via GitHub (Recommended)
1. Push this folder to a GitHub repo
2. Go to https://vercel.com → New Project → Import your repo
3. Add all environment variables from `.env.local` in Vercel dashboard
4. Click Deploy ✅

### Option B — Via Vercel CLI
```bash
npm install -g vercel
vercel
# Follow the prompts, add env vars when asked
```

---

## 📁 Project Structure

```
hospital-management-system/
├── pages/
│   ├── api/
│   │   ├── auth/
│   │   │   ├── login.js        POST /api/auth/login
│   │   │   └── register.js     POST /api/auth/register
│   │   ├── patients/
│   │   │   ├── index.js        GET, POST /api/patients
│   │   │   └── [id].js         GET, PUT, DELETE /api/patients/:id
│   │   ├── doctors/
│   │   │   ├── index.js        GET, POST /api/doctors
│   │   │   └── [id].js         GET, PUT, DELETE /api/doctors/:id
│   │   ├── appointments/
│   │   │   ├── index.js        GET, POST /api/appointments
│   │   │   └── [id].js         PUT, DELETE /api/appointments/:id
│   │   ├── treatments/
│   │   │   └── index.js        GET, POST /api/treatments
│   │   ├── departments/
│   │   │   ├── index.js        GET, POST /api/departments
│   │   │   └── [id].js         PUT, DELETE /api/departments/:id
│   │   └── dashboard/
│   │       └── stats.js        GET /api/dashboard/stats
│   ├── dashboard.js            Dashboard with charts
│   ├── patients.js             Patient CRUD
│   ├── doctors.js              Doctor management
│   ├── appointments.js         Appointment booking
│   ├── treatments.js           Treatment records
│   ├── departments.js          Department management
│   ├── login.js                Auth
│   └── register.js             Auth
├── components/
│   └── layout/
│       ├── Layout.js           Main layout wrapper
│       └── Sidebar.js          Navigation sidebar
├── lib/
│   ├── db.js                   Neon DB connection
│   ├── schema.js               Drizzle ORM schema
│   ├── jwt.js                  JWT auth helpers
│   ├── auth.js                 Client-side auth utils
│   └── pusher.js               Real-time events
├── styles/
│   └── globals.css             Dark theme styles
├── scripts/
│   └── seed.js                 Demo data seeder
├── .env.example                Environment template
├── next.config.js
├── tailwind.config.js
└── package.json
```

---

## 🔐 API Authentication

All routes (except `/api/auth/*`) require a Bearer token:
```
Authorization: Bearer <your_jwt_token>
```

Token is returned on login/register and stored in cookies automatically.

---

## 👥 Roles

| Role    | Access |
|---------|--------|
| ADMIN   | Full access to everything |
| DOCTOR  | View patients, manage appointments, add treatments |
| STAFF   | Manage patients and appointments |
| PATIENT | View own appointments |

---

## 🛠 Tech Stack

| Layer      | Technology |
|------------|-----------|
| Framework  | Next.js 14 (Pages Router) |
| Database   | PostgreSQL on Neon (serverless) |
| ORM        | Drizzle ORM |
| Auth       | JWT + bcryptjs |
| Real-time  | Pusher Channels |
| UI         | Tailwind CSS + Recharts |
| Fonts      | Syne + DM Sans + JetBrains Mono |
| Deployment | Vercel |
