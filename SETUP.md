# Shri Sai Medical — Phase 1 & Phase 2 Setup Guide (Windows)

This repository uses a clean two-folder monorepo layout:
- **`client/`** — React + Vite + Tailwind CSS v3 (Public Storefront `/` + Admin Portal `/login`, `/admin/*`)
- **`server/`** — Node.js + Express + MySQL (`mysql2/promise`) + JWT + Multer

---

## 1. Prerequisites
- **Node.js** v18+ (tested with v24.18.0)
- **MySQL Server 8.0+** running locally (`MySQL80` service)

---

## 2. Database Setup (MySQL)

Import the schema and sample Baramati seed data into MySQL:

```powershell
Get-Content .\server\schema.sql | mysql -u root -p
Get-Content .\server\seed.sql | mysql -u root -p
```

Default login accounts created by `seed.sql`:
- **Admin:** `admin` / `Admin@123`
- **Staff:** `staff` / `Staff@123`

---

## 3. Environment Variables

### Backend (`server/.env`)
Copy `server/.env.example` to `server/.env` and update `DB_PASSWORD`:

```powershell
Copy-Item .\server\.env.example .\server\.env
```

```env
PORT=5000
NODE_ENV=development

DB_HOST=127.0.0.1
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=shri_sai_medical
# For MySQL TLS, set DB_SSL=true and DB_SSL_CA to the trusted CA certificate.
# For local development with a self-signed MySQL certificate, DB_SSL=true and
# DB_SSL_REJECT_UNAUTHORIZED=false can be used instead.

JWT_SECRET=shri_sai_medical_baramati_secret_key_change_me
JWT_EXPIRES_IN=12h
CLIENT_ORIGIN=http://localhost:5173
```

### Frontend (`client/.env` — optional)
Vite already proxies `/api` and `/uploads` to `http://localhost:5000` in `client/vite.config.js`, so `client/` works out of the box. If you want an explicit `.env`:

```powershell
Copy-Item .\client\.env.example .\client\.env
```

---

## 4. Install & Run Locally (Windows PowerShell)

Open two PowerShell terminals:

### Terminal 1 — Backend API (`http://localhost:5000`)
```powershell
cd server
npm install
npm run dev
```

### Terminal 2 — Frontend Client (`http://localhost:5173`)
```powershell
cd client
npm install
npm run dev
```

*(Alternatively, from the root folder you can run `npm run dev:server` and `npm run dev:client` in separate terminals.)*

---

## 5. Key Routes
- **Public Website:** `http://localhost:5173/`
- **Staff / Admin Login:** `http://localhost:5173/login` (linked from Footer -> **Staff Login**)
- **Admin Portal:** `http://localhost:5173/admin/dashboard`
  - `/admin/billing` — POS Billing (FEFO batch selection, GST, Cash/UPI/Card/Credit, Print & WhatsApp receipt)
  - `/admin/purchases` — Wholesaler purchase invoices & auto batch stock addition
  - `/admin/stock` — Batch-wise stock & 30/60/90-day/Expired tracker + Medicines & Categories CRUD
  - `/admin/suppliers` — Supplier dues, payments & full ledger
  - `/admin/customers` — Customer directory & Udhaar credit recovery
  - `/admin/inquiries` — Website medicine inquiries & uploaded prescription photos
  - `/admin/daybook` — Unified Cash/UPI/Bank daybook, manual income/expense & CSV export
  - `/admin/settings` — Store profile, staff accounts (Admin only), & password update
