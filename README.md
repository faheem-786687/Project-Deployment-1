# AquaGuard – Smart Water Leakage and Resource Monitoring

A local-first three-tier water infrastructure monitoring application built with **React + Vite**, **Node.js + Express**, and **MySQL**.

## Application capabilities

- Registration, login, JWT sessions, profile/password management, and role-based authorization (`admin`, `operator`, `viewer`).
- Dashboard metrics, latest telemetry, daily water-usage trend, and database-backed leak-alert status.
- Monitoring-site management with create, search, update, and delete operations.
- Device management with create, search, update, delete, per-device flow/pressure thresholds, and a one-time device API key display.
- Telemetry ingestion for flow rate, pressure, cumulative litres, and timestamp.
- Rule-based alerts when measured flow exceeds a device's configured threshold or pressure drops below its configured minimum.
- Alert filtering, acknowledgement, resolution, reading filters, pagination, and CSV export.
- Responsive water-infrastructure UI. The dashboard includes an animated pipe, moving water-flow highlights, and a leak-drip visual.
- Automatic, repeat-safe MySQL database/table/index/foreign-key initialization. It does not drop existing data.

## Important operating principle

AquaGuard does **not** invent sensor readings. A fresh database starts with empty/zero-state analytics. Real readings appear after a physical sensor/controller posts telemetry to the API. You can validate the endpoint with a clearly labelled test reading from Postman before connecting hardware.

## Requirements

- Windows 10/11
- Node.js 20 LTS or later (Node.js 22 LTS recommended)
- npm (included with Node.js)
- MySQL Server 8.x
- VS Code recommended; MySQL Workbench and Postman optional

## Quick start

### 1. Configure MySQL (one file only)

Copy `backend/.env.example` to `backend/.env`. Edit the database connection values only in `backend/.env`:

```env
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=YOUR_MYSQL_PASSWORD
DB_NAME=aquaguard
JWT_SECRET=REPLACE_WITH_A_LONG_RANDOM_SECRET_AT_LEAST_32_CHARACTERS
```

`DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, and `DB_NAME` are the only database credential settings. `JWT_SECRET` is the backend signing secret and must be at least 32 characters. Never put secrets in the frontend `.env` file.

### 2. Initialize and start the backend

Open PowerShell in the `AquaGuard/backend` directory:

```powershell
npm install
npm run db:init
npm run dev
```

Expected backend message: `AquaGuard API running at http://localhost:5000`.

### 3. Start the frontend

Open a second PowerShell window in `AquaGuard/frontend`:

```powershell
Copy-Item .env.example .env
npm install
npm run dev
```

Open `http://localhost:5173`.

### 4. First account

Register the first account through the application. The first registered account becomes `admin`; later self-registered accounts become `operator`. Use a strong unique password. Deleting sites/devices is admin-only.

## Water sensor integration

After creating a device, copy its generated API key immediately; it is displayed only once. Configure the device/controller to send:

- `POST http://localhost:5000/api/telemetry/ingest`
- `Content-Type: application/json`

Example request body (replace the key with the real key shown by AquaGuard):

```json
{
  "deviceKey": "YOUR_DEVICE_API_KEY",
  "flowRate": 18.4,
  "pressure": 2.6,
  "totalLitres": 12540.5,
  "recordedAt": "2026-12-23T10:00:00.000Z"
}
```

Units: `flowRate` in L/min, `pressure` in bar, and `totalLitres` as a cumulative meter value. `flowRate` and `deviceKey` are required. Other fields are optional. The device API key authenticates the telemetry request; a user JWT is not required for this endpoint.

## API overview

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/health` | API and database health |
| POST | `/api/auth/register` | Register account |
| POST | `/api/auth/login` | Login and receive JWT |
| GET | `/api/auth/me` | Current user |
| PUT | `/api/auth/profile` | Update profile name |
| PUT | `/api/auth/password` | Change password |
| GET/POST/PUT/DELETE | `/api/sites` | Site management |
| GET/POST/PUT/DELETE | `/api/devices` | Sensor management |
| POST | `/api/telemetry/ingest` | Device telemetry ingestion |
| GET/PATCH/POST | `/api/alerts` | Alerts, status update, manual alert |
| GET | `/api/dashboard/summary` | Dashboard metrics and recent readings |
| GET | `/api/dashboard/readings` | Filtered/paginated readings |

Protected routes require `Authorization: Bearer YOUR_JWT_TOKEN`.

## Validation and test commands

Backend (run from `backend`):

```powershell
npm test
```

Frontend production build (run from `frontend`):

```powershell
npm run build
```

See `documentation/LOCAL_SETUP_AND_EXECUTION_GUIDE.pdf` for the complete Windows setup, commands, expected outputs, Postman steps, test checklist, and troubleshooting.

## Deployment scope

This delivery is intentionally **local-first**. No AWS resources or deployment configuration are created. Proceed to GitHub/AWS only after confirming the local application works and explicitly requesting the deployment phase.

## Production note

Before public production use, configure HTTPS, rotate secrets, restrict origins and network access, secure device keys, add backups/monitoring, and perform a security review. This package is a complete local project baseline, not a claim that a live hardware installation or cloud deployment has already been tested.
