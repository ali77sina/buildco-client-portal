# BuildCo — Client Portal MVP

A client-facing project portal for a high-end residential construction company. Built as a working MVP demo with a React frontend and Node.js/Express backend, backed by Supabase (PostgreSQL).

**Live Demo:** [https://frontend-five-alpha-74.vercel.app](https://frontend-five-alpha-74.vercel.app)

| Account | Email | Password |
|---------|-------|----------|
| Staff | `staff@buildco.com` | `demo2026` |
| Client | `client@westbury.com` | `demo2026` |

Staff sees all projects. The client only sees their own project (Westbury Residence).

---

## What It Does

A construction project manager can give their clients a branded portal to track builds in real time. The portal covers the full lifecycle of a high-end residential project.

### Features

**Authentication & Access Control**
- JWT-based auth with role-based access (staff vs client)
- Clients are scoped to only their own projects

**Project Dashboard**
- Card grid showing all projects with status, phase, progress bar, and last updated date
- Status badges: In Progress, On Hold, Completed

**Project Detail — 6 Tabs**

| Tab | What it shows |
|-----|---------------|
| **Overview** | Project summary (value, dates, phase, progress), milestone timeline with completion status |
| **Updates** | Weekly blog-style feed from the project manager. Staff can post new updates. |
| **Documents** | Files grouped by category (Contracts, Drawings, Invoices, Reports) with download buttons. Staff can upload. |
| **Approvals** | Items needing client sign-off (e.g. tile selection, floor plan changes). Client gets Approve/Reject buttons. Staff sees "Awaiting client response". |
| **Issues** | Tracker with priority (High/Medium/Low) and status (Open/In Progress/Resolved). Staff can raise new issues. Badge count on tab. |
| **Budget** | Read-only table with budgeted vs spent per category, colour-coded progress bars, and totals row. |

### Seed Data

Pre-loaded with realistic data for a luxury Kensington home build:

- **Westbury Residence** — 14 Pembroke Gardens, Kensington — £2.4M, 68% complete, Interior Finishing phase
- **Hartley Manor** — 7 The Bishops Avenue, Hampstead — £3.8M, 35% complete
- **Chelsea Townhouse** — On Hold, 12%
- **Belgravia Penthouse** — Completed

---

## Tech Stack

| Layer | Technology |
|-------|------------|
| Frontend | React 19 + Vite, React Router, Axios, Lucide Icons |
| Backend | Node.js + Express |
| Database | Supabase (PostgreSQL) |
| Auth | JWT (jsonwebtoken) |
| File Upload | Multer |
| Frontend Hosting | Vercel |
| Backend Hosting | Google Cloud Run (europe-west1) |

### Design

Dark professional theme built for premium construction. Playfair Display serif headings paired with Inter sans-serif body text. Dark charcoal backgrounds with gold/amber accent colour.

---

## Project Structure

```
├── backend/
│   ├── server.js          # Express API — all routes
│   ├── db.js              # Supabase client
│   ├── seed.js            # Database seed script (reference)
│   ├── Dockerfile         # Cloud Run container
│   ├── deploy.sh          # GCP Cloud Run deploy script
│   ├── .env.example       # Environment variables template
│   └── uploads/           # File upload directory
│
├── frontend/
│   ├── src/
│   │   ├── App.jsx                  # Router + auth guard
│   │   ├── api.js                   # Axios instance
│   │   ├── index.css                # Full theme + component styles
│   │   ├── context/AuthContext.jsx   # Auth state management
│   │   ├── pages/
│   │   │   ├── Login.jsx            # Login page
│   │   │   ├── Dashboard.jsx        # Project cards grid
│   │   │   └── ProjectDetail.jsx    # Tabbed project view
│   │   └── components/
│   │       ├── Layout.jsx           # Sidebar + main content
│   │       ├── OverviewTab.jsx      # Summary + milestones
│   │       ├── UpdatesTab.jsx       # Update feed + post form
│   │       ├── DocumentsTab.jsx     # File list + upload
│   │       ├── ApprovalsTab.jsx     # Approval cards
│   │       ├── IssuesTab.jsx        # Issue tracker
│   │       └── BudgetTab.jsx        # Budget table
│   ├── vercel.json         # Vercel SPA config
│   └── .env.example        # Frontend env template
│
└── README.md
```

---

## Running Locally

### Prerequisites

- Node.js 18+
- A Supabase project with the `demo_` tables (see seed.js for schema)

### Backend

```bash
cd backend
cp .env.example .env
# Fill in your Supabase credentials and JWT secret
npm install
npm run dev
```

The API runs at `http://localhost:4000/api`.

### Frontend

```bash
cd frontend
cp .env.example .env
# Set VITE_API_URL=http://localhost:4000/api
npm install
npm run dev
```

Opens at `http://localhost:5173`.

---

## Deploying

### Backend → Google Cloud Run

```bash
cd backend
# Set env vars: JWT_SECRET, SUPABASE_URL, SUPABASE_SECRET_KEY
bash deploy.sh
```

Requires `gcloud` CLI authenticated with a GCP project that has Cloud Run and Cloud Build enabled.

### Frontend → Vercel

```bash
cd frontend
vercel deploy --prod
```

Set the `VITE_API_URL` environment variable in Vercel project settings to point to your Cloud Run URL.

---

## API Endpoints

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| POST | `/api/auth/login` | No | Login, returns JWT |
| GET | `/api/auth/me` | Yes | Current user |
| GET | `/api/projects` | Yes | List projects (scoped by role) |
| GET | `/api/projects/:id` | Yes | Project detail |
| GET | `/api/projects/:id/milestones` | Yes | Project milestones |
| GET | `/api/projects/:id/updates` | Yes | Project updates |
| POST | `/api/projects/:id/updates` | Staff | Post new update |
| GET | `/api/projects/:id/documents` | Yes | List documents |
| POST | `/api/projects/:id/documents` | Staff | Upload document |
| GET | `/api/documents/:id/download` | Yes | Download file |
| GET | `/api/projects/:id/approvals` | Yes | List approvals |
| PATCH | `/api/approvals/:id` | Yes | Approve/Reject |
| GET | `/api/projects/:id/issues` | Yes | List issues |
| POST | `/api/projects/:id/issues` | Staff | Raise issue |
| GET | `/api/projects/:id/budget` | Yes | Budget breakdown |
| GET | `/api/health` | No | Health check |

---

## Database Tables (Supabase)

All tables are prefixed with `demo_` to namespace within the shared Supabase project:

`demo_users`, `demo_projects`, `demo_milestones`, `demo_updates`, `demo_documents`, `demo_approvals`, `demo_issues`, `demo_budget_items`

---

## License

MIT
