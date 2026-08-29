<div align="center">
  <img src="public/logo.png" alt="SkillSync Logo"  />
  
  **AI-Powered Skill Extraction & Tracking Platform**

[![Next.js](https://img.shields.io/badge/Next.js-16-black?style=for-the-badge&logo=next.js&logoColor=white)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.0-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4.0-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)](https://tailwindcss.com/)
[![Supabase](https://img.shields.io/badge/Supabase-Database-3ECF8E?style=for-the-badge&logo=supabase&logoColor=white)](https://supabase.com/)

[![Live Demo](https://img.shields.io/badge/🌐_Live_Demo-skillsyncglobal.vercel.app-blue?style=for-the-badge)](https://skillsyncglobal.vercel.app)
[![License](https://img.shields.io/badge/License-MIT-green?style=for-the-badge)](LICENSE)

  <p align="center">
    <strong>Transform your documents into valuable skills with AI-powered analysis.</strong><br/>
    Track your professional development effortlessly.
  </p>

[Features](#-features) •
[Tech Stack](#-tech-stack) •
[Getting Started](#-getting-started) •
[Project Structure](#-project-structure) •
[Contributing](#-contributing)

</div>

---

## ✨ Features

<table>
  <tr>
    <td align="center" width="33%">
      <img src="https://img.shields.io/badge/📄-Document_Upload-0190fe?style=for-the-badge" alt="Upload"/>
      <br/><sub>Upload coursework, projects, certifications, and any educational documents</sub>
    </td>
    <td align="center" width="33%">
      <img src="https://img.shields.io/badge/🤖-AI_Analysis-0190fe?style=for-the-badge" alt="AI"/>
      <br/><sub>Automatic skill extraction using advanced AI models</sub>
    </td>
    <td align="center" width="33%">
      <img src="https://img.shields.io/badge/📊-Skill_Tracking-0190fe?style=for-the-badge" alt="Track"/>
      <br/><sub>View skills organized by category with confidence scores</sub>
    </td>
  </tr>
  <tr>
    <td align="center" width="33%">
      <img src="https://img.shields.io/badge/🎯-Goal_Setting-0190fe?style=for-the-badge" alt="Goals"/>
      <br/><sub>Set and track your career and learning goals</sub>
    </td>
    <td align="center" width="33%">
      <img src="https://img.shields.io/badge/🔐-Secure_&_Private-0190fe?style=for-the-badge" alt="Secure"/>
      <br/><sub>Your data is encrypted and accessible only by you</sub>
    </td>
    <td align="center" width="33%">
      <img src="https://img.shields.io/badge/🌓-Dark/Light_Mode-0190fe?style=for-the-badge" alt="Theme"/>
      <br/><sub>Beautiful UI with system theme support</sub>
    </td>
  </tr>
</table>

---

## 🛠 Tech Stack

### Frontend

| Technology                                                                         | Description                     |
| ---------------------------------------------------------------------------------- | ------------------------------- |
| ![Next.js](https://img.shields.io/badge/Next.js-16-black?logo=next.js)             | React framework with App Router |
| ![React](https://img.shields.io/badge/React-19-61DAFB?logo=react)                  | UI library                      |
| ![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript)    | Type-safe JavaScript            |
| ![Tailwind CSS](https://img.shields.io/badge/Tailwind-4-38B2AC?logo=tailwind-css)  | Utility-first CSS framework     |
| ![Radix UI](https://img.shields.io/badge/Radix_UI-Components-161618?logo=radix-ui) | Accessible UI primitives        |

### Backend & Database

| Technology                                                                        | Description                          |
| --------------------------------------------------------------------------------- | ------------------------------------ |
| ![Supabase](https://img.shields.io/badge/Supabase-Auth_&_DB-3ECF8E?logo=supabase) | PostgreSQL database & authentication |
| Gemini (Google Generative AI)                                                     | AI-powered skill extraction (server-side via `lib/openai.ts`) |

### Deployment & Analytics

| Technology                                                                           | Description         |
| ------------------------------------------------------------------------------------ | ------------------- |
| ![Vercel](https://img.shields.io/badge/Vercel-Hosting-black?logo=vercel)             | Deployment platform |
| ![Vercel Analytics](https://img.shields.io/badge/Vercel-Analytics-black?logo=vercel) | Usage analytics     |

---

## 🚀 Getting Started

### Prerequisites

- **Node.js** 18.17 or later
- **pnpm** (required) — `pnpm-lock.yaml` is the authoritative lockfile for this repo
- **Supabase** account
- **Gemini (Google Generative AI)** API key

### Installation

1. **Clone the repository**

   ```bash
   git clone https://github.com/yourusername/skillsync.git
   cd skillsync
   ```

2. **Install dependencies**

   ```bash
   pnpm install
   ```

3. **Set up environment / runtime variables**

Overview: Create a local `.env` or `.env.local`. Do NOT commit secrets. The README and `env.example` list the exact env names the runtime and scripts read.

Required (runtime & scripts)
- `NEXT_PUBLIC_SUPABASE_URL` — Supabase client URL (browser).
- `NEXT_PUBLIC_SUPABASE_ANON_KEY` — Supabase anon key (browser).
- `DATABASE_URL` or `SUPABASE_DB_URL` — Postgres connection string used by migration scripts (`scripts/run-migrations.mjs`) and preferred for imports. Provide at least one.
- `GEMINI_API_KEY` — Google Gemini API key (used by `lib/openai.ts`).

Required for server/admin tasks
- `SUPABASE_SERVICE_ROLE_KEY` — Supabase service role key (server/admin functions, seeds). Required for admin scripts and some server flows.

App runtime / redirects
- `NEXT_PUBLIC_APP_URL` — Optional. Used for redirects/callbacks; code falls back to `http://localhost:3000` when not set (e.g., OTP email redirect).

Optional / override
- `GEMINI_MODEL` — Optional model override (defaults to `gemini-2.0-flash`).

Database import fallback (O*NET)
- The O*NET import script (`pnpm run onet:import`) accepts, in order of precedence: `DATABASE_URL` or `SUPABASE_DB_URL`, and as a fallback `POSTGRES_URL`. Prefer `DATABASE_URL` or `SUPABASE_DB_URL` for migrations and imports; set `POSTGRES_URL` only when required by local workflows.

Email (optional — required if you send mail)
- `BREVO_API_KEY` — Brevo transactional API key. Locally, `brevo login` is enough (the app reads `~/.brevo/credentials.json`).
- Templates: `pnpm email:templates` upserts SkillsSync transactional templates (welcome, sign-in, onboarding, payment, upload, analysis, readiness, newsletter, career, profile visibility, job match, courses, Base attestation, wallet, document deleted, password changed, password reset, sign-in code). Sender is `noreply@skillssync.xyz`.
- `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS` — legacy SMTP; unused when Brevo is configured.
- `GMAIL_USER`, `GMAIL_APP_PASSWORD` — leftover in a few routes; not required if Brevo is configured.

Payments (optional — enable only if using payments)
- Paystack (implemented): `PAYSTACK_SECRET_KEY`, `PAYSTACK_PUBLIC_KEY`, `PAYSTACK_CALLBACK_BASE_URL`, `PAYSTACK_AMOUNT`, `PAYSTACK_CURRENCY`.
- Lipana (implemented): `LIPANA_SECRET_KEY`, `LIPANA_WEBHOOK_SECRET`, `LIPANA_ENVIRONMENT`.
- Note: Daraja (M-PESA) is planned but not implemented — there are no Daraja env vars in this checkout.

On-chain / Base (optional)
- `NEXT_PUBLIC_SKILLS_REGISTRY_ADDRESS` — Contract address (set after deploy).
- `NEXT_PUBLIC_BASE_CHAIN_ID` — Chain id (e.g., `84532` = Base Sepolia, `8453` = Base mainnet).
- `NEXT_PUBLIC_BASE_RPC_URL` — Optional RPC override.

Deployment / signing (optional)
- `PRIVATE_KEY`, `DEPLOYER_PRIVATE_KEY` — Used by contract deployment scripts (optional; keep secret).

Notes & tips
- The application currently hardcodes the Supabase storage bucket name `coursework` (see `app/api/documents/upload/route.ts` and `scripts/002_create_storage_bucket.sql`). Ensure that `coursework` exists in your Supabase project — do NOT rely on a `STORAGE_BUCKET_NAME` env var (none is used at runtime).
- `pnpm` is the required package manager for this repo. `pnpm-lock.yaml` is authoritative — use `pnpm install`.
- The O*NET import and migrations accept `DATABASE_URL` or `SUPABASE_DB_URL`. The O*NET script additionally recognizes `POSTGRES_URL` as a fallback.

Commands
- Install dependencies:
```bash
pnpm install
```
- Apply migrations (requires `DATABASE_URL` or `SUPABASE_DB_URL`):
```bash
pnpm run db:migrate
```
- Import O*NET tables (accepts `DATABASE_URL`/`SUPABASE_DB_URL`, fallback `POSTGRES_URL`):
```bash
pnpm run onet:import
```
- Start dev server:
```bash
pnpm dev
```

References
- See `env.example` for a copyable template of the above variable names.
- Runtime locations: `lib/openai.ts`, `lib/email.ts`, `lib/paystack.ts`, `lib/lipana.ts`, `lib/base-contract.ts`, `app/api/documents/upload/route.ts`, `scripts/run-migrations.mjs`, `scripts/onet-import.mjs`.


4. **Set up the database**

  There are two supported workflows to apply schema and reference-data migrations:

  - Fast (recommended for automated/local runs): use the included migration runner which applies a curated set of SQL files against your Postgres connection string:

    ```bash
    # Ensure DATABASE_URL or SUPABASE_DB_URL is set in your environment (see step 3)
    pnpm run db:migrate
    ```

    The runner is `scripts/run-migrations.mjs` and applies the following files by default:
    - `scripts/007_wallet_address.sql`
    - `scripts/008_onchain_attestations.sql`
    - `scripts/009_upload_payments.sql`
    - `scripts/011_user_soc_code.sql`

  - Manual: paste the SQL from `scripts/*.sql` into the Supabase SQL Editor. Use `scripts/010_onet_tables.sql` + `pnpm onet:import` to import the O*NET dataset (see below).

   ```sql
   -- Documents table
   CREATE TABLE documents (
     id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
     user_id UUID NOT NULL REFERENCES auth.users(id),
     filename TEXT NOT NULL,
     file_url TEXT NOT NULL,
     status TEXT DEFAULT 'PROCESSING',
     upload_date TIMESTAMP WITH TIME ZONE DEFAULT NOW()
   );

   -- Extracted skills table
   CREATE TABLE extracted_skills (
     id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
     user_id UUID NOT NULL REFERENCES auth.users(id),
     document_id UUID REFERENCES documents(id),
     skill_name TEXT NOT NULL,
     category TEXT,
     confidence_score DECIMAL(3,2),
     evidence_text TEXT,
     created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
   );

   -- User goals table
   CREATE TABLE user_goals (
     id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
     user_id UUID NOT NULL REFERENCES auth.users(id) UNIQUE,
     current_study TEXT,
     want_to_study TEXT,
     study_duration TEXT,
     career_goal TEXT,
     skill_goal TEXT,
     onboarding_completed BOOLEAN DEFAULT FALSE,
     created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
     updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
   );
   ```

  **Optional – Pay-per-upload (Paystack / Lipana):** The repository contains support for Paystack and Lipana payment flows (see `lib/paystack.ts` and `lib/lipana.ts`) and schema in `scripts/009_upload_payments.sql`.

  If you prefer to apply only the payments migration after configuring keys in your `.env`, run:

  ```bash
  pnpm run db:migrate
  ```

  Note: a migration runner exists (`scripts/run-migrations.mjs`).

  **Payments status:**

  - **Current (implemented):** Pay-per-upload flows using Paystack and Lipana are implemented and wired into the codebase (`lib/paystack.ts`, `lib/lipana.ts`) and the payments schema (`scripts/009_upload_payments.sql`).
  - **Planned:** Daraja (Kenya M-PESA) support is planned but not yet implemented; there are no Daraja-specific env vars or code in the repo. Do not remove or replace Paystack/Lipana guidance until Daraja migration code lands.


5. **Run the development server**

   ```bash
   pnpm dev
   ```

6. **Open your browser**

   Navigate to [http://localhost:3000](http://localhost:3000)

---

## 📁 Project Structure

```
skillsync/
├── app/                      # Next.js App Router
│   ├── (dashboard)/          # Protected dashboard routes
│   │   ├── dashboard/        # Main dashboard
│   │   ├── documents/        # Document management
│   │   ├── skills/           # Skills overview
│   │   ├── goals/            # User goals
│   │   └── profile/          # User profile
│   ├── api/                  # API routes
│   │   ├── auth/             # Authentication callbacks
│   │   ├── documents/        # Document CRUD & analysis
│   │   ├── skills/           # Skills API
│   │   └── onboarding/       # Onboarding API
│   ├── auth/                 # Auth pages (login/register)
│   ├── onboarding/           # User onboarding flow
│   └── page.tsx              # Landing page
├── components/               # Reusable components
│   ├── auth/                 # Auth components
│   ├── dashboard/            # Dashboard components
│   ├── documents/            # Document components
│   ├── skills/               # Skills components
│   └── ui/                   # UI primitives (shadcn/ui)
├── lib/                      # Utility functions
│   ├── db.ts                 # Database operations
│   ├── openai.ts             # OpenAI client
│   ├── supabase/             # Supabase clients
│   └── utils.ts              # Helper functions
└── public/                   # Static assets
```

---

## 🔑 Key Features Explained

### 📄 Document Analysis Pipeline

1. **Upload** - Users upload documents (text files, coursework, projects)
2. **Processing** - Documents are sent to AI for analysis
3. **Extraction** - AI extracts skills with categories and confidence scores
4. **Storage** - Skills are stored and linked to user profiles
5. **Display** - Skills appear in the dashboard with evidence text

### 🎯 Goal Tracking

Users can set and track:

- **Career Goals** - Ultimate career aspirations
- **Current Studies** - What they're currently learning
- **Skill Goals** - Specific skills they want to develop
- **Top Priorities** - Current focus areas

### 🔐 Authentication

- **Email/Password** - Traditional authentication
- **Google OAuth** - One-click sign-in with Google
- **Session Management** - Secure, persistent sessions via Supabase

---

## 📱 Screenshots

<div align="center">
  <table>
    <tr>
      <td align="center">
        <strong>Landing Page</strong><br/>
        <sub>Modern, responsive landing page</sub>
      </td>
      <td align="center">
        <strong>Dashboard</strong><br/>
        <sub>Skill tracking overview</sub>
      </td>
    </tr>
    <tr>
      <td align="center">
        <strong>Skills View</strong><br/>
        <sub>Categorized skill display</sub>
      </td>
      <td align="center">
        <strong>Goals</strong><br/>
        <sub>Career goal tracking</sub>
      </td>
    </tr>
  </table>
</div>

---

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

---

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

## 🙏 Acknowledgments

- [Next.js](https://nextjs.org/) - The React Framework
- [Supabase](https://supabase.com/) - Open source Firebase alternative
- [shadcn/ui](https://ui.shadcn.com/) - Beautiful UI components
- [Lucide Icons](https://lucide.dev/) - Beautiful icon library
- [Tailwind CSS](https://tailwindcss.com/) - Utility-first CSS framework

---

<div align="center">
  
  **Made with ❤️ by [CodeWithEugene](https://codewitheugene.top/)**
  
  [![Portfolio](https://img.shields.io/badge/Portfolio-codewitheugene.top-blue?style=flat-square)](https://codewitheugene.top/)
  
</div>
