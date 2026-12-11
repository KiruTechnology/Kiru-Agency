<div align="center">
  <img src="./public/kiru-favicon.svg" alt="Kiru Tech mark" width="72" />
  <h1>Kiru Studio Command</h1>
  <p><strong>Product thinking. Thoughtful design. Software built to scale.</strong></p>
  <p>
    The Kiru Tech digital home: a polished studio website, project showcase, and connected client and team workspaces.
  </p>
  <p>
    <img alt="React" src="https://img.shields.io/badge/React-18-149ECA?logo=react&logoColor=white" />
    <img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white" />
    <img alt="Vite" src="https://img.shields.io/badge/Vite-5-646CFF?logo=vite&logoColor=white" />
    <img alt="Tailwind CSS" src="https://img.shields.io/badge/Tailwind_CSS-3-06B6D4?logo=tailwindcss&logoColor=white" />
    <img alt="Supabase" src="https://img.shields.io/badge/Supabase-connected-3FCF8E?logo=supabase&logoColor=white" />
  </p>
</div>

<div align="center">
  <img src="./src/assets/hero-abstract.jpg" alt="Warm gold light tracing a connected network against a deep navy background" width="100%" />
  <p><a href="./src/assets/CodeCompany.mp4">▶ Watch the Kiru studio reel</a></p>
</div>

<div align="center">
  <a href="#-explore">Explore</a> ·
  <a href="#-get-started">Get started</a> ·
  <a href="#-commands">Commands</a> ·
  <a href="./DATABASE_REQUIREMENTS.md">Database guide</a>
</div>

## ✦ The idea

Kiru Tech is a product engineering partner for teams turning ambitious ideas into real products. This repository brings the public studio experience and connected workspaces together in one responsive web app.

The visual language is intentionally confident and minimal: deep navy, warm gold, generous spacing, expressive typography, and subtle motion.

## ✨ Explore

| Studio website | Connected workspaces |
| --- | --- |
| Home page with services, process, projects, testimonials, pricing, team, FAQs, and contact | Admin workspace for managing studio operations |
| Dedicated services and work pages | Client portal and account pages |
| Privacy and terms pages | Sign-in and account flows |
| Responsive layouts, accessible navigation, and search metadata | Supabase-backed records with database access policies |

### A quick tour

```mermaid
flowchart LR
    Visitor[Studio visitor] --> Site[Public website]
    Site --> Work[Services and work]
    Site --> Contact[Project enquiry]
    Member[Workspace member] --> Admin[Admin workspace]
    Client[Client] --> Portal[Client portal]
    Admin --> Data[(Supabase)]
    Portal --> Data
```

### Routes

| Path | Page |
| --- | --- |
| `/` | Studio home |
| `/services` | Services and technology |
| `/work` or `/projects` | Project showcase |
| `/privacy` · `/terms` | Policies |
| `/auth` | Authentication |
| `/admin` | Admin workspace |
| `/client` | Client portal |
| `/account` | Account settings |

## 🧰 Built with

- **React 18**, **TypeScript**, and **Vite**
- **Tailwind CSS**, **shadcn/ui**, **Radix UI**, and **Lucide**
- **React Router** and **TanStack Query**
- **Supabase** for authentication and connected data
- **Drizzle** for database schema and migrations
- **Vitest** and **Testing Library** for tests

## 🚀 Get started

### Requirements

- Node.js (LTS recommended)
- npm
- Supabase project credentials for features that use the connected backend

### Install and run

```bash
git clone <repository-url>
cd kiru-studio-command
npm install
```

Create a `.env` file in the project root and add your Supabase project URL and **publishable** key:

```env
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=your-supabase-publishable-key
```

Start the local development server:

```bash
npm run dev
```

Vite prints the local URL when the server is ready.

> **Keep credentials safe.** Only the Supabase URL and publishable key belong in `VITE_` browser variables. Never put a service-role key, database password, or migration connection string in client-side environment variables.

## 📜 Commands

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the Vite development server |
| `npm run build` | Create a production build |
| `npm run build:dev` | Create a development-mode build |
| `npm run preview` | Preview the production build locally |
| `npm run lint` | Run ESLint |
| `npm test` | Run the Vitest suite once |
| `npm run test:watch` | Run Vitest in watch mode |

## 🗂️ Project map

```text
src/
├── components/       Shared UI and studio components
├── data/             Content used across pages
├── hooks/            Authentication and app hooks
├── integrations/     Supabase client and generated types
├── lib/              Shared utilities and metadata helpers
└── pages/            Website, admin, and client routes
public/               Brand assets and static files
drizzle/              Database migrations
supabase/             Supabase configuration
```

## 🛡️ Data and migrations

Workspace data uses Supabase-backed persistence and database row-level security (RLS). Apply schema changes using the trusted migration connection described in the [database requirements](./DATABASE_REQUIREMENTS.md); do not expose that connection to the browser.

The requirements guide documents the data model, role boundaries, migration state, and Cloud verification checklist. Local build and test commands do not replace authorization checks against a non-production Supabase project.

## 📄 License

No license is currently specified in this repository. Contact the project owner before redistributing or reusing the code.

<div align="center">
  <sub>Designed with intent by <a href="https://github.com/WaithakaGuru">Waithaka || Kiru Founder</a>. Built for what comes next. · Kiru Tech</sub>
</div>
