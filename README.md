# Mini Healthcare Support Platform

A lightweight full-stack web app for NGOs: **patients** and **volunteers** submit a form, the backend generates a short **AI-style summary** for triage, and a **dashboard** lists submissions with filters. Built for internships, assignments, and portfolio demos.

**Live site:** [healthcare-support-platform.vercel.app](https://healthcare-support-platform.vercel.app/) · [Dashboard](https://healthcare-support-platform.vercel.app/dashboard)

---

## Contents

- [Features](#features)
- [Tech stack](#tech-stack)
- [Project structure](#project-structure)
- [AI summary feature](#ai-summary-feature)
- [Run locally](#run-locally)
- [API & connection](#api--connection)
- [Environment variables](#environment-variables)
- [CORS](#cors)
- [Deploy (Vercel + Render)](#deploy-vercel--render)
- [Troubleshooting](#troubleshooting)
- [Live demo & screenshots](#live-demo--screenshots)
- [Future improvements](#future-improvements)

---

## Features

- **Dual-role intake** — One form for patients (need help) and volunteers (offer help).
- **AI-style summary** — Rule-based summary after each submit; priority hints for urgent wording.
- **Submission card** — Confirms data and highlights **AI Generated Summary** after submit.
- **Dashboard** — Lists requests, filter by role, optional **sample data** if the API is empty or unreachable (no infinite loading).
- **FAQ chatbot** — Keyword-based demo assistant on the home page.
- **UI** — Responsive layout, light/dark theme, Tailwind.
- **Storage** — JSON file on the server (`backend/data/requests.json`; auto-created, gitignored).

---

## Tech stack

| Layer | Technologies |
|--------|---------------|
| Frontend | React 19, TypeScript, Vite, React Router |
| Styling | Tailwind CSS, Lucide icons, Framer Motion |
| HTTP | Axios |
| Backend | Node.js, Express |
| Data | JSON file (`backend/data/requests.json`) |

---

## Project structure

```
backend/
  index.js           # Express app, routes, CORS
  generateAISummary.js # Simulated AI triage: summary + HIGH/MEDIUM/LOW priority
  package.json
frontend/
  src/
    config/api.ts    # API base URL (VITE_API_BASE)
    pages/           # Landing, Dashboard
    components/      # SupportForm, SmartSummaryPanel, FAQChatbot
  vercel.json        # SPA rewrites for React Router
  .env.example
```

---

## AI summary feature

On each POST, `generateAISummary(message)` returns **`{ summary, priority }`** with `priority` of **HIGH** (emergency/urgent), **MEDIUM** (fever/pain), or **LOW** (else). Keyword-driven summary lines (e.g. 🚨 for emergencies); long messages get a clipped second line. The dashboard **sorts HIGH first**, then MEDIUM, then LOW (newest first within each band). **`createdAt`** timestamps every request. **Not a real LLM** — production-like triage simulation for demos.

---

## Run locally

**Requirements:** Node.js **v18+** and npm.

**1. Backend** (terminal 1)

```bash
cd backend
npm install
npm run dev
```

- Default URL: **`http://localhost:4000`**
- Check: open **`http://localhost:4000/api/health`** → JSON with `"status":"ok"`.

**2. Frontend** (terminal 2)

```bash
cd frontend
npm install
npm run dev
```

- Open the printed URL (usually **`http://localhost:5173`**).
- The UI defaults to **`http://localhost:4000`** for API calls unless you override env (see below).

**3. Optional env file**

Copy `frontend/.env.example` to `frontend/.env.local` and set:

```bash
VITE_API_BASE=http://localhost:4000
```

Restart `npm run dev` after changing env files — Vite reads them at startup.

---

## API & connection

| Method | Path | Description |
|--------|------|-------------|
| `GET` | `/api/health` | Liveness check |
| `GET` | `/api/requests` | List submissions (optional query: `?role=patient` or `volunteer`) |
| `POST` | `/api/requests` | Create submission (JSON body: `name`, `email`, `phone?`, `role`, `message`) |

The frontend uses **`API_BASE`** from `frontend/src/config/api.ts`: `import.meta.env.VITE_API_BASE` with trailing slashes stripped, fallback **`http://localhost:4000`**.

**Rule:** Backend must be running **before** you use the form or dashboard locally, unless you point `VITE_API_BASE` at a hosted API.

---

## Environment variables

### Frontend (Vite)

| Variable | Required | Description |
|----------|----------|-------------|
| `VITE_API_BASE` | No | Backend origin, **no trailing slash** (default `http://localhost:4000`) |

Set in **Vercel** (or `.env.local` locally). Rebuild the frontend after changes.

### Backend (Node / Render)

| Variable | Required | Description |
|----------|----------|-------------|
| `PORT` | No | Listen port (Render sets this; local default **4000**) |
| `ALLOWED_ORIGINS` | No | Comma-separated browser origins for strict CORS. If **unset**, all origins are allowed (simplest for demos). |

Example:

```bash
ALLOWED_ORIGINS=https://your-app.vercel.app,http://localhost:5173
```

---

## CORS

The API uses the **`cors`** package with explicit `GET`, `POST`, and `OPTIONS`, and headers `Content-Type` and `Accept`.

- **No `ALLOWED_ORIGINS`** → any frontend origin can call the API (typical for local dev + quick deploys).
- **`ALLOWED_ORIGINS` set** → only listed origins succeed in the browser.

---

## Deploy (Vercel + Render)

1. **Render — backend**  
   New **Web Service** → same repo → **Root Directory:** `backend` → Build: `npm install` → Start: `npm start` → copy URL (e.g. `https://your-api.onrender.com`).  
   Test: `https://your-api.onrender.com/api/health`.

2. **Vercel — frontend**  
   Import repo → **Root Directory:** `frontend` → add **`VITE_API_BASE`** = your Render URL (no trailing slash) for Production (and Preview if needed) → deploy.

3. **Optional:** On Render, set **`ALLOWED_ORIGINS`** to **`https://healthcare-support-platform.vercel.app`** (no trailing slash) if you use a strict CORS allowlist.

**Deployed frontend:** [https://healthcare-support-platform.vercel.app/](https://healthcare-support-platform.vercel.app/) — ensure **`VITE_API_BASE`** on Vercel points at your live Render API. Redeploy the frontend after changing env vars.

Free Render tiers **sleep** when idle; first request after sleep may take **~30–60 seconds**.

`frontend/vercel.json` rewrites to `index.html` so **`/dashboard`** works on refresh.

---

## Troubleshooting

| Problem | What to check |
|---------|----------------|
| Dashboard spins or shows only samples | Is the backend up? Visit `/api/health`. Correct **`VITE_API_BASE`** (Network tab should not show `localhost` in production). |
| CORS errors in browser | If using `ALLOWED_ORIGINS`, include the **exact** page origin (scheme + host, no path). Or remove allowlist for testing. |
| Wrong port | Backend: `PORT` or default **4000**. Frontend config must match (`VITE_API_BASE`). |
| Env not applied (Vite) | Restart dev server; on Vercel, **redeploy** after changing env. |
| “Maximum update depth” (older builds) | Dashboard fetch is memoized with `useCallback`; pull latest `DashboardPage.tsx`. |

---

## Live demo & screenshots

| | Link |
|---|------|
| **Frontend (Vercel)** | [https://healthcare-support-platform.vercel.app/](https://healthcare-support-platform.vercel.app/) |
| **Dashboard** | [https://healthcare-support-platform.vercel.app/dashboard](https://healthcare-support-platform.vercel.app/dashboard) |

The hosted UI is verified to load the intake form, AI summary panel, and FAQ chatbot. The **backend API** should be set as **`VITE_API_BASE`** on Vercel (e.g. your [Render](https://render.com) service URL) so form submit and live dashboard data work in production.

**Screenshots:** _Optional: add 2–4 images (landing + form, summary after submit, dashboard) to your repo or portfolio._

---

## Future improvements

- Real **LLM** integration with guardrails and rate limits.
- **Auth** for staff and role-based access.
- **Email/SMS** for high-priority items.
- **Database** instead of JSON for production.
- Stronger **a11y** and automated tests.

---

_Built for NGO-style healthcare support — clear, demo-friendly, and easy to extend._
