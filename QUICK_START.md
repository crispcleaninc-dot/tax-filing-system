# Quick Start Guide - Tax Middleware Dashboard System

## Prerequisites

Before running the application, you need to install:

1. **Node.js 18+** - [Download from nodejs.org](https://nodejs.org/)
2. **PostgreSQL 14+** - [Download from postgresql.org](https://www.postgresql.org/download/)

## Installation Steps

### 1. Install Node.js (Required)

**Download and Install:**
- Visit: https://nodejs.org/
- Download the LTS (Long Term Support) version
- Run the installer
- Verify installation:
  ```bash
  node --version
  npm --version
  ```

### 2. Install PostgreSQL

**Windows:**
- Download installer from postgresql.org
- Run installer and set password for `postgres` user
- Remember your password!

**After Installation:**
```bash
# Create database
psql -U postgres
CREATE DATABASE tax_app_db;
\q
```

### 3. Set Up Backend

```bash
cd "c:\Users\crisp\OneDrive\Desktop\TAX APP\backend"

# Install dependencies
npm install

# Create .env file
copy .env.example .env

# Edit .env with your settings:
# - Set DATABASE_URL with your PostgreSQL password
# - Generate ENCRYPTION_KEY: node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
notepad .env

# Run migrations
npm run migrate

# Run second migration
psql -U postgres -d tax_app_db -f migrations/002_add_role_based_access.sql

# Seed test data
npm run seed

# Start development server
npm run dev
```

**Expected Output:**
```
╔════════════════════════════════════════════════════════════╗
║                                                            ║
║         Tax Filing System - Backend API Server            ║
║                                                            ║
╚════════════════════════════════════════════════════════════╝

🚀 Server running on: http://localhost:3001
🌍 Environment: development
📊 Health check: http://localhost:3001/health
🔐 API endpoints: http://localhost:3001/api/v1

Ready to accept connections...
```

### 4. Set Up Frontend

Open a **new terminal** window:

```bash
cd "c:\Users\crisp\OneDrive\Desktop\TAX APP\tax-app-frontend"

# Install dependencies
npm install

# Create .env file (optional - has defaults)
copy .env.example .env

# Start development server
npm run dev
```

**Expected Output:**
```
VITE v5.0.0  ready in 500 ms

➜  Local:   http://localhost:5173/
➜  Network: use --host to expose
```

### 5. Access the Application

**Open in browser:** http://localhost:5173

**Login with demo accounts:**

| Email | Password | Role | Dashboard |
|-------|----------|------|-----------|
| taxpayer@tax.com | taxpayer123 | Taxpayer | Personal tax overview |
| business@tax.com | business123 | Business Owner | Multi-entity payroll & taxes |
| preparer@tax.com | preparer123 | Tax Professional | Client portfolio |
| admin@tax.com | admin123 | Admin | System analytics |

---

## Quick Test (API Only)

If you just want to test the backend API without the frontend:

### Test Health Check
```bash
curl http://localhost:3001/health
```

### Test Login
```bash
curl -X POST http://localhost:3001/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d "{\"email\":\"taxpayer@tax.com\",\"password\":\"taxpayer123\"}"
```

### Test Dashboard (Copy token from login response)
```bash
curl http://localhost:3001/api/v1/dashboard/taxpayer?year=2024 \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

---

## What You'll See

### Taxpayer Dashboard
- Tax return status with progress bar
- Total income from all sources (W-2, 1099)
- Tax withheld vs estimated liability
- Optimization recommendations with savings
- Document upload status
- Important deadlines

### Business Owner Dashboard
- Revenue, expenses, profit metrics
- Payroll overview with YTD totals
- Employee directory with earnings
- Quarterly tax deadlines
- Compliance checklist
- Multi-entity switcher (if you own multiple businesses)

### Tax Professional Dashboard
- All clients in one view
- Work pipeline (documents needed → ready to file)
- Upcoming client deadlines
- Task management
- Billable hours tracking
- Revenue analytics

### Admin Dashboard
- Total users, connections, returns filed
- System health (uptime, latency, errors)
- Integration status (Finch, QuickBooks, Plaid)
- Revenue metrics (MRR, ARR, churn)
- User management
- Billing analytics

---

## Troubleshooting

### Issue: npm not found

**Solution:** Install Node.js from nodejs.org

### Issue: Database connection failed

**Solution:**
1. Ensure PostgreSQL is running
2. Check DATABASE_URL in `.env` matches your PostgreSQL password
3. Test connection: `psql -U postgres -d tax_app_db`

### Issue: Port already in use

**Backend (3001):**
```bash
# Windows
netstat -ano | findstr :3001
taskkill /PID <PID> /F
```

**Frontend (5173):**
```bash
netstat -ano | findstr :5173
taskkill /PID <PID> /F
```

### Issue: Migration errors

**Solution:**
```bash
# Drop and recreate database
psql -U postgres
DROP DATABASE tax_app_db;
CREATE DATABASE tax_app_db;
\q

# Run migrations again
cd backend
npm run migrate
psql -U postgres -d tax_app_db -f migrations/002_add_role_based_access.sql
npm run seed
```

---

## Project Structure

```
TAX APP/
├── backend/                    # Node.js + Express API
│   ├── migrations/            # Database schemas
│   ├── scripts/               # Migration & seed scripts
│   ├── src/
│   │   ├── config/           # Database connection
│   │   ├── controllers/      # Business logic
│   │   ├── middleware/       # Auth, CORS, etc.
│   │   ├── routes/           # API endpoints
│   │   ├── utils/            # Encryption, formatters
│   │   └── server.js         # Express app
│   ├── .env.example          # Environment template
│   └── package.json
│
├── tax-app-frontend/          # React + TypeScript
│   ├── src/
│   │   ├── components/
│   │   │   ├── Dashboard/    # Role-based dashboards
│   │   │   └── shared/       # Reusable components
│   │   ├── contexts/         # Auth context
│   │   ├── services/         # API calls
│   │   ├── utils/            # Formatters
│   │   └── App.tsx
│   ├── .env.example
│   └── package.json
│
├── index.html                 # Standalone demo (no backend)
├── SETUP_GUIDE.md            # Complete setup
├── QUICK_START.md            # This file
└── COMPLETE_DASHBOARD_IMPLEMENTATION.md
```

---

## Next Steps

1. **Install Node.js** from nodejs.org
2. **Install PostgreSQL** from postgresql.org
3. **Follow steps 3-5 above** to run the application
4. **Login with demo credentials** and explore dashboards
5. **Integrate Finch OAuth** for real payroll data (optional)

---

## Support

For detailed documentation:
- **Setup Guide:** `SETUP_GUIDE.md`
- **Architecture:** `DASHBOARD_SYSTEM.md`
- **Implementation Details:** `COMPLETE_DASHBOARD_IMPLEMENTATION.md`
- **Backend API:** `backend/README.md`
- **Frontend:** `tax-app-frontend/README.md`

**Issues?** Check the troubleshooting section or review the error logs.

---

**Ready to get started!** 🚀

Once Node.js is installed, simply run:
```bash
cd backend && npm install && npm run dev
```

Then in a new terminal:
```bash
cd tax-app-frontend && npm install && npm run dev
```

Your complete tax middleware dashboard system will be live at http://localhost:5173! 🎉
