# EduTrack — Student Management System

A complete, portfolio-ready **Student Management System** built with **React.js (Vite)**, **Node.js**, **Express.js**, and **MySQL** — designed with clean MVC architecture and **one-project Vercel deployment** (frontend + serverless Express API in one repo).

---

## Features

- **Dashboard Overview**
  - Live KPI cards: Total Students, Active Enrolled, Graduated, and Courses Offered
  - Course distribution horizontal bar chart
  - Recently enrolled students quick-view list
- **Full CRUD Management**
  - Add & edit students via a responsive modal form with inline client + server validation
  - View full student profile details modal
  - Delete with custom confirmation dialog (no browser `alert()` / `confirm()`)
- **Advanced Search, Filter & Export**
  - Debounced live search across Name, Roll Number, Email, Phone, Course, and City
  - Filter by Course and Status (`Active`, `Inactive`, `Graduated`)
  - Whitelisted SQL sorting (newest, oldest, name, roll number, semester, enrollment date)
  - Server-side pagination
  - CSV export (with spreadsheet formula-injection protection)
- **Production-Friendly Database Handling**
  - `mysql2/promise` connection pooling (reused across Vercel serverless invocations)
  - Supports both `DB_*` env variables **and** single `DATABASE_URL` URI with optional SSL (`DB_SSL=true`)
  - Live `/api/health` check running `SELECT 1` against MySQL
  - Honest connection status badge — never silently hides database failures (with an optional explicit **Offline Demo Mode** button if you want to preview the UI without a DB)

---

## Folder Structure

```text
student-management-pro/
├── api/
│   └── index.js                 # Vercel Serverless entry (exports Express app)
├── backend/
│   ├── config/
│   │   ├── db.js                # MySQL2 pool (DB_* vars, DATABASE_URL, SSL)
│   │   └── initDb.js            # Creates DB, table & seeds sample data
│   ├── controllers/
│   │   └── studentController.js # Stats, CRUD, search, filter, sort, pagination, CSV
│   ├── middleware/
│   │   ├── errorHandler.js      # 404 & MySQL-aware centralized error handler
│   │   └── validateStudent.js   # Field-level validation & ID checks
│   ├── routes/
│   │   └── studentRoutes.js     # REST API router
│   ├── tests/
│   │   └── validation.test.js   # Built-in node:test unit tests
│   ├── utils/
│   │   └── queryHelpers.js      # Safe sorting whitelist, filters & CSV escaping
│   ├── app.js                   # Express app setup
│   └── server.js                # Local HTTP server entry point
├── database/
│   ├── schema.sql               # Table schema, unique constraints & indexes
│   └── seed.sql                 # 12 sample Indian student records
├── frontend/
│   ├── public/favicon.svg
│   ├── src/
│   │   ├── components/          # Modular React UI components
│   │   ├── constants/           # Course/status options & formatters
│   │   ├── data/                # Demo records (used ONLY if user enables Demo Mode)
│   │   ├── services/api.js      # Axios client & API helpers
│   │   ├── styles/index.css     # Responsive dashboard design system
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── .env.example
│   ├── index.html
│   ├── package.json
│   └── vite.config.js           # Proxies /api -> localhost:5000 in dev
├── .env.example
├── .gitignore
├── package.json                 # Backend deps & convenient full-stack scripts
├── vercel.json                  # Single-project Vercel build & rewrite config
└── README.md
```

---

## REST API Endpoints

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/api/health` | Checks server and live MySQL connection (`SELECT 1`) |
| `GET` | `/api/students/stats` | Summary KPIs, course breakdown, available courses & recent 5 |
| `GET` | `/api/students/export` | Export filtered students as CSV |
| `GET` | `/api/students` | List students (`?search=&course=&status=&sort=&page=&limit=`) |
| `GET` | `/api/students/:id` | Get a single student by ID |
| `POST` | `/api/students` | Create a new student |
| `PUT` | `/api/students/:id` | Update an existing student |
| `DELETE` | `/api/students/:id` | Delete a student |

---

## Run Locally (Step-by-Step)

### 1. Install dependencies
```bash
npm run install:all
```

### 2. Configure MySQL environment variables
Copy `.env.example` to `.env` and update your MySQL password:
```bash
cp .env.example .env
```
```env
PORT=5000
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=student_management
DB_SSL=false
```

### 3. Create database, table & seed sample data
```bash
npm run db:init
```
*(Or run `database/schema.sql` and `database/seed.sql` manually in MySQL Workbench / CLI.)*

### 4. Start backend & frontend
Terminal 1 (Express API on `http://localhost:5000`):
```bash
npm run dev
```
Terminal 2 (React Vite on `http://localhost:5173`):
```bash
npm run frontend:dev
```
Vite automatically proxies `/api/*` requests to `http://localhost:5000`.

### 5. Run checks
```bash
npm run test:backend
npm run build
```

---

## Easy Vercel Deployment (Single Project — Frontend + Backend Together!)

Because this project includes `api/index.js` and `vercel.json`, you deploy **both** React and Express in **one single Vercel project** — no CORS headaches and no need to set `VITE_API_URL`!

### Step 1: Create a Free Cloud MySQL Database
Choose any cloud MySQL host:
- **Aiven** (free MySQL tier), **TiDB Cloud Serverless**, or **Railway**
- Copy the connection details (Host, Port, User, Password, Database name — or `DATABASE_URL`)
- Run `database/schema.sql` and `database/seed.sql` on that database (or set `DATABASE_URL` in `.env` and run `npm run db:init`)

### Step 2: Push Code to GitHub
```bash
git init
git add .
git commit -m "Initial commit: Student Management System"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/student-management-pro.git
git push -u origin main
```

### Step 3: Deploy on Vercel
1. Go to [vercel.com](https://vercel.com/) → **Add New Project** → Import your GitHub repo.
2. Keep **Root Directory** as `./` (the repo root). Vercel automatically reads `vercel.json`.
3. Add **Environment Variables** in Vercel Project Settings:
   - Either `DATABASE_URL` (recommended if your provider gives a connection URL)
   - OR `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME`
   - Set `DB_SSL=true` (required by most cloud MySQL providers like Aiven / TiDB Cloud)
4. Click **Deploy**.
5. After deployment completes, visit:
   - `https://your-project.vercel.app/` → Live React Dashboard
   - `https://your-project.vercel.app/api/health` → Confirms `"database": "connected"`!

> **Optional Frontend-Only Preview:** If you want recruiters to browse the app before setting up MySQL, set `VITE_DEMO_MODE=true` in Vercel Environment Variables. It will launch cleanly with the 12 sample records in `localStorage`.
