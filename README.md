# Mini Healthcare Support Platform

## Description

A lightweight web app for NGOs that need a simple way to collect requests from **patients** and **volunteers**. Users submit a short form with their details and message; the system stores submissions and shows an **AI-style summary** so coordinators can scan requests faster. Built as a small full-stack demo suitable for internships and portfolio reviews.

## Features

- **Dual-role intake** — Patients and volunteers can register interest or ask for help through one shared form.
- **Form validation & feedback** — Clear fields, loading states, and user feedback after submit.
- **Coordinator-friendly view** — Dashboard-style listing of submissions with role filtering.
- **Responsive UI** — Works on desktop and mobile; modern layout with dark mode support.
- **Persistent storage** — Submissions saved on the server for later review (JSON file in development).

## Tech Stack

| Layer | Technologies |
|--------|---------------|
| **Frontend** | React, TypeScript, Vite |
| **Styling** | Tailwind CSS, Lucide icons |
| **API client** | Axios |
| **Backend** | Node.js, Express |
| **Data** | JSON file storage (`backend/data/requests.json`) |

## AI Feature Explanation

The app includes an **automatic message summary** step on every submission.

**What it does:** After a user submits the form, the backend analyzes the free-text message (using keyword and pattern detection—for example mentions of fever, emergency, volunteer work, donations, or medicine). It then generates a **short, plain-language summary** that appears in the UI.

**Why it matters for NGOs:** Raw messages can be long or unstructured. A one-line summary helps staff **triage faster**, spot urgent wording, and route requests without reading every full message first. The design is easy to extend later (e.g. swap the rule-based logic for a real LLM API) while staying transparent and inexpensive for a demo.

**User experience:** The summary is shown after submit so users see immediate value; coordinators see the same structured signal in the dashboard.

## How to Run Locally

**Prerequisites:** Node.js (v18+ recommended) and npm.

1. **Backend**

   ```bash
   cd backend
   npm install
   npm run dev
   ```

   API runs at `http://localhost:4000` (health check: `/api/health`).

2. **Frontend** (new terminal)

   ```bash
   cd frontend
   npm install
   npm run dev
   ```

   Open the URL shown in the terminal (often `http://localhost:5173`).

3. **Optional:** Create `frontend/.env` if you want to set the API explicitly:

   ```bash
   VITE_API_BASE=http://localhost:4000
   ```

   If omitted, the app defaults to `http://localhost:4000` for local development.

## Live Demo

**Live URL:** _Add your deployed link here (e.g. Vercel + Render)._  
_Example: `https://your-app.vercel.app`_

## Screenshots

_Add 2–4 images here after deployment: landing page, form, summary after submit, dashboard._

<!-- ![Landing](docs/screenshots/landing.png) -->

## Future Improvements

- Connect summaries to a **real LLM API** with safe prompts and rate limits.
- **Authentication** for NGO staff and role-based access to submissions.
- **Email or SMS notifications** for new high-priority requests.
- Move storage from JSON files to a **database** (e.g. PostgreSQL) for production.
- **Accessibility** pass (ARIA labels, keyboard flow) and automated tests.

---

_Built for NGO-style healthcare support workflows—simple, clear, and easy to extend._
