<div align="center">

# 🔁 RetroTrack

### Sprint Retrospective & Action-Item Tracker

A full-stack web application for running agile sprint retrospectives, capturing action items, assigning owners, and tracking delivery progress with live analytics.

Built as a **Software Engineering & Project Management** course project — demonstrating an end-to-end agile workflow from sprint planning through retrospective to action follow-through.

![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5.9-3178C6?logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white)
![Supabase](https://img.shields.io/badge/Supabase-Postgres-3ECF8E?logo=supabase&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind-4-06B6D4?logo=tailwindcss&logoColor=white)

</div>

---

## 📌 Overview

RetroTrack helps agile teams close the loop on retrospectives. Most teams run a retro, generate great ideas, then lose them. RetroTrack turns retrospective notes into **owned, tracked, measurable action items** and surfaces team health through analytics — so improvements actually ship.

The app models the full agile cycle:

> **Plan a sprint → run the retrospective (Start / Stop / Continue) → create action items → assign owners → track To‑Do / In‑Progress / Done → review velocity & analytics.**

It ships with a **dark glassmorphism UI**, protected routes, role-based registration, and a built-in **demo mode** (local browser storage) so the entire app is usable even before a Supabase backend is connected.

---

## ✨ Features

| Area | What it does |
|------|--------------|
| 🔐 **Auth** | Email/password login & registration with role selection; protected routes; demo access |
| 📊 **Dashboard** | System overview — active sprints, open action items, team status at a glance |
| 🗂️ **Sprint Planner** | Kanban board with backlog and status columns; assign and move work |
| 🏃 **Sprints** | Create sprints, view sprint directory with status badges, drill into sprint detail |
| 📝 **Retrospective Board** | Classic **Start / Stop / Continue** sticky-note board per sprint |
| ✅ **Action Items** | Queue of retro outcomes with owners, priorities, and status workflow |
| 🔄 **Status Tracking** | To‑Do → In‑Progress → Done with persistence and detail modals |
| 📈 **Analytics** | Status distribution, velocity trend, and team-health charts (Recharts / Reaviz) |
| ⚙️ **Settings** | Team member management and profile controls |

---

## 🛠️ Tech Stack

- **Frontend:** React 19 + TypeScript + Vite 8
- **Styling:** Tailwind CSS 4, Framer Motion, glassmorphism design system
- **UI primitives:** Radix UI, custom component library (`src/components/ui`)
- **Routing:** React Router 7
- **Backend / Auth / DB:** Supabase (PostgreSQL + Auth + RLS)
- **Charts:** Recharts + Reaviz
- **UX:** Lucide icons, react-hot-toast notifications
- **Testing:** Vitest + Testing Library (jsdom)
- **Deployment:** Vercel

---

## 🚀 Getting Started

### Prerequisites
- Node.js 18+ and npm

### Install & run

```bash
git clone https://github.com/<your-username>/retrotrack.git
cd retrotrack
npm install
npm run dev
```

The app starts on **http://localhost:5173**. Without backend env vars, it runs in **demo mode** using local browser storage, so you can explore the full UI immediately.

### Available scripts

```bash
npm run dev        # start dev server (HMR)
npm run build      # type-check + production build
npm run preview    # preview the production build
npm run lint       # type-check (tsc --noEmit)
npm test           # run unit tests (Vitest)
npm run test:watch # run tests in watch mode
```

---

## 🔌 Connecting Supabase (optional)

Demo mode needs no setup. To use a real backend:

1. Create a [Supabase](https://supabase.com) project.
2. Copy the env template and fill in your project values:

   ```bash
   cp .env.example .env
   ```

   ```bash
   VITE_SUPABASE_URL=https://your-project.supabase.co
   VITE_SUPABASE_ANON_KEY=your-anon-key
   ```

3. In the Supabase SQL editor, run the schema migration:
   `supabase/migrations/0001_retrotrack.sql`
4. (Optional) seed sample data with `supabase/seed.sql`.

The app auto-detects configuration via `src/lib/supabase.ts` — if env vars are absent it transparently falls back to the local demo store.

> ⚠️ Only the **public anon key** belongs in client env vars. Never commit a service-role key or a real `.env` — `.gitignore` already excludes `.env`.

---

## 📁 Project Structure

```text
retrotrack/
├── public/                 # static assets (favicon, icons)
├── src/
│   ├── components/         # shared components + ui/ primitives
│   ├── context/            # AuthContext
│   ├── hooks/              # useSprints, useActionItems, useAnalytics, useAuth, useProfiles
│   ├── lib/                # supabase client, demoStore, data, types, utils
│   ├── pages/              # Login, Register, Dashboard, Planner, Sprints,
│   │                       #   SprintDetail, Actions, Analytics, Settings
│   ├── types/              # domain models
│   ├── test/               # test setup
│   ├── App.tsx             # routes
│   └── main.tsx            # entry point
├── supabase/
│   ├── migrations/         # 0001_retrotrack.sql
│   └── seed.sql
├── vercel.json             # SPA rewrites for client-side routing
└── vite.config.ts
```

---

## ☁️ Deployment

Deployed on **Vercel**. `vercel.json` includes SPA rewrites so client-side routes resolve on refresh.

```bash
vercel deploy .          # preview
vercel deploy . --prod   # production
```

---

## 📚 Project Context

This project was built for a **Software Engineering & Project Management** course and exercised a complete agile delivery process across multiple sprints — requirements, functional & architecture documentation, sprint reviews & retrospectives, test cases, and a maintenance/RMMM plan. This repository contains the **application source code**; the accompanying course deliverables are maintained separately.

---

<div align="center">
<sub>Built with React, TypeScript & Supabase.</sub>
</div>
