# DAB HRMS — Human Resource Management System

A full-stack HRMS built for **DAB Enterprise LTD** to manage employees, departments, positions, and user access with session-based authentication and password recovery.

---

## System Architecture

```
┌─────────────────────────────────────────────────────────┐
│                      Frontend (Vite + React)            │
│  Port 5173                                              │
│  src/                                                   │
│   ├── main.jsx           ← Entry point                  │
│   ├── App.jsx            ← Routes & ThemeProvider       │
│   ├── index.css          ← Global styles & CSS vars     │
│   ├── context/                                          │
│   │   ├── AuthContext.jsx  ← Auth state (login/logout)  │
│   │   └── ThemeContext.jsx ← Theme customization (8 colors)│
│   ├── components/                                       │
│   │   ├── Layout.jsx       ← Navbar + page outlet       │
│   │   ├── Footer.jsx                                    │
│   │   ├── Modal.jsx                                     │
│   │   ├── ConfirmModal.jsx                              │
│   │   ├── Pagination.jsx                                │
│   │   └── ThemeSwitcher.jsx ← Color picker dropdown     │
│   └── pages/                                            │
│       ├── Landing.jsx      ← Public home page           │
│       ├── Login.jsx                                     │
│       ├── Register.jsx                                  │
│       ├── Forgot.jsx       ← Password recovery          │
│       ├── Dashboard.jsx    ← Stats overview             │
│       ├── Employees.jsx    ← CRUD with search           │
│       ├── Departments.jsx  ← CRUD                       │
│       ├── Positions.jsx    ← CRUD                       │
│       └── Report.jsx       ← On-leave report + search   │
└──────────────────────┬──────────────────────────────────┘
                       │  HTTP (axios → /api/*)
                       ▼
┌─────────────────────────────────────────────────────────┐
│                     Backend (Express.js)                 │
│  Port 5000                                              │
│  server.js  ← Main entry                                │
│   └── middleware/auth.js ← Session guard                │
│   └── routes/index.js   ← All API routes                │
│        ├── POST /api/auth/register                      │
│        ├── POST /api/auth/login                         │
│        ├── POST /api/auth/logout                        │
│        ├── GET  /api/auth/me                            │
│        ├── GET  /api/auth/secret-question/:username     │
│        ├── POST /api/auth/reset-password                │
│        ├── GET  /api/stats                              │
│        ├── CRUD /api/departments                        │
│        ├── CRUD /api/positions                          │
│        ├── CRUD /api/employees                          │
│        └── GET  /api/reports/on-leave                   │
│   └── controllers/                                      │
│        ├── authController.js   ← Auth logic             │
│        └── crudController.js   ← CRUD + stats + reports │
│   └── models/index.js         ← SQL query layer         │
│   └── config/                                           │
│        ├── db.js              ← MySQL connection pool   │
│        └── migrate.js         ← Table creation          │
│   └── seed.js                ← Initial data             │
└──────────────────────┬──────────────────────────────────┘
                       │  mysql2/promise
                       ▼
┌─────────────────────────────────────────────────────────┐
│              MySQL Database (HRMS)                      │
│  Tables:                                                │
│   ├── Department   (DepartID, DepartName)               │
│   ├── Position     (PosID, PosName, RequiredQual)       │
│   ├── Employee     (EmpID, names, email, status,        │
│   │                 FK → Department, Position)          │
│   └── Users        (UserID, UserName, Password hash,    │
│                     SecretQuestion, SecretAnswer hash,  │
│                     FK → Employee)                      │
└─────────────────────────────────────────────────────────┘
```

---

## Data Flow (from `db.js`)

### 1. Database Connection — `backend/config/db.js`

Creates a **MySQL connection pool** using `mysql2/promise`:

```js
const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'HRMS',
  connectionLimit: 10,
});
```

Environment variables are loaded from `.env` via `dotenv`.

### 2. Migration — `backend/config/migrate.js`

Creates the database and all 4 tables if they don't exist:
- `Department`, `Position`, `Employee`, `Users`
- Foreign keys: `Employee.DepartID → Department.DepartID`, `Employee.PosID → Position.PosID`, `Users.EmpID → Employee.EmpID`

### 3. Seed — `backend/seed.js`

Calls `migrate()` first, then inserts:
- 5 departments (Sales, Procurement, Finance, Warehouse, Human Resources)
- 5 positions with required qualifications
- 5 employees (some active, some on leave)
- 1 admin user: `admin` / `Admin@123`

Run with: `npm run seed`

### 4. Model Layer — `backend/models/index.js`

Thin wrapper that exports `Department`, `Position`, `Employee`, `User` objects. Each has methods like `.all()`, `.create()`, `.update()`, `.remove()` that execute raw SQL via the pool from `db.js`.

### 5. Controllers — `backend/controllers/`

- **authController.js**: Handles register, login (session-based), logout, `GET /me`, secret question retrieval, and password reset.
- **crudController.js**: Handles CRUD for departments/positions/employees, dashboard stats, and on-leave report.

### 6. Routes — `backend/routes/index.js`

All routes are prefixed with `/api`. Public routes (auth) come first, then a `auth` middleware guards the protected routes (stats, CRUD, reports).

### 7. Server — `backend/server.js`

Configures Express with CORS, JSON body parser, and express-session. Mounts routes at `/api` and listens on port 5000.

### 8. Frontend Request Flow

```
User action → React component → axios.get/post('/api/...')
  → Vite proxy (port 5173 → 5000) → Express route
  → Controller → Model → db.js pool → MySQL
  → Response → JSON → React state → UI update
```

The Vite dev server proxies `/api` requests to `http://localhost:5000` (configured in `vite.config.js`).

---

## Key Features

| Feature | Details |
|---------|---------|
| **Session Auth** | Login creates a session. Protected routes check `req.session.user` |
| **Password Recovery** | Via secret question/answer (bcrypt-hashed) |
| **Employee CRUD** | Create, read, update, delete with search |
| **Department CRUD** | Manage departments |
| **Position CRUD** | Manage positions with required qualifications |
| **Dashboard Stats** | Employee counts by status (active, on leave, left, etc.) and gender |
| **On-Leave Report** | Grouped by department, with CSV export and search |
| **Theme Customization** | 8 professional color schemes (Dark Blue, Orange, Royal Blue, Forest Green, Plum, Teal, Rose, Slate) persisting in localStorage |
| **Rwandan Validation** | Phone numbers validated against local formats (079, 078, 072, 073) |

---

## Quick Start

### Backend
```bash
cd backend
cp .env.example .env        # Edit if needed
npm install
npm run seed                # Creates tables + sample data
npm run dev                 # Starts on port 5000
```

### Frontend
```bash
cd frontend
npm install
npm run dev                 # Starts on port 5173
```

### Login
Open `http://localhost:5173` and login with: **admin** / **Admin@123**

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, Vite, React Router 6, Tailwind CSS 4, Axios, Lucide React |
| Backend | Node.js, Express 4, express-session, bcryptjs |
| Database | MySQL via mysql2/promise |
| Theme | CSS variables injected dynamically via React context |
