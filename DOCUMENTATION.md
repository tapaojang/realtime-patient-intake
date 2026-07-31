# Realtime Patient Intake

A frontend-only realtime patient intake system with two user-facing views:

- **Patient** — fills out a form with personal info / initial symptoms
- **Staff** — sees submitted patient data update live via Supabase Realtime, without needing to refresh

## Tech Stack

- Next.js (App Router)
- TypeScript
- Supabase — backend for data storage and Realtime (Postgres Changes) to sync data from patient → staff
- Tailwind CSS
- shadcn/ui (Alert, Button, Calendar, Card, Input, Label, Popover, Textarea)

## Getting Started

```bash
# install dependencies
npm install

# set up environment variables (see below)
cp .env.example .env.local

# run dev server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

- `/patient` — patient intake form
- `/staff` — dashboard showing patient list/status in realtime

## Environment Variables

```
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
```

## Database Setup

The `patients` table is defined as a SQL migration under `supabase/migrations/`, not created at runtime by the app. Runtime table creation would require granting DDL rights to the anon key, which is a security risk and untrackable in version control — schema changes should go through migrations like any other code change.

**Option A — Supabase CLI (recommended)**

Best for team workflows or multiple environments (local/staging/prod), since everything is tracked as code.

```bash
# 1. Install the CLI (skip if already installed)
npm install -g supabase

# 2. Log in — opens a browser to authorize once
supabase login

# 3. Link this repo to your Supabase project
# project-ref is found in Dashboard → Project Settings → General → Reference ID
supabase link --project-ref <your-project-ref>

# 4. Push all pending migrations in supabase/migrations/
supabase db push

# 5. (optional) confirm which migrations have been applied
supabase migration list
```

`supabase db push` reads every file under `supabase/migrations/` that hasn't been applied yet (tracked by the timestamp prefix) and runs them in order.

**Option B — Supabase SQL Editor**

Best for solo development or quick prototyping without installing the CLI.

1. Open the [Supabase Dashboard](https://supabase.com/dashboard) and select this project
2. Go to **SQL Editor** (left sidebar, `</>` icon)
3. Click **New query**
4. Open `supabase/migrations/20250731000000_create_patients_table.sql` locally, copy the full contents, and paste it into the editor
5. Click **Run** (or Ctrl/Cmd + Enter)
6. Verify: go to **Table Editor** and confirm the `patients` table exists with all expected columns
7. Verify Realtime: go to **Database → Replication** and confirm `patients` is listed under the `supabase_realtime` publication (the migration already includes the `alter publication` statement, but it's worth double-checking)

The migration:
- Creates the `patients` table matching `types/patient.ts` and `patientSchema.ts` (including `gender`/`status` enums)
- Adds a trigger to auto-update `last_updated` on every row change
- Enables Row Level Security with policies for insert (patient submits), select and update (staff dashboard)
- Adds the table to the `supabase_realtime` publication so `useRealtimePatients` receives live events

## Project Structure

The project follows a **feature-based / feature-sliced architecture**, splitting code by domain (`patient`, `staff`) rather than purely by file type. This keeps everything related to a given feature together and reduces coupling between features.

```
app/
  patient/page.tsx      → route for the patient form
  staff/page.tsx         → route for the staff dashboard
  layout.tsx / page.tsx / global.css

components/ui/           → base UI components (shadcn/ui) — shared across all features
  no business logic, domain-agnostic

supabase/
  migrations/
    20250731000000_create_patients_table.sql
      → creates the patients table, RLS policies, grants, and enables
        Realtime on it. This is the single source of truth for the
        database schema — see "Database Setup" above for how to run it.

features/
  patient/
    components/           → patient-specific UI (FormInput, FormTextarea, ThemeAlert, PatientForm)
    hooks/                 → usePatientForm — handles form state/logic
    services/              → patientService — talks to Supabase (insert/update patient data)
  staff/
    components/            → PatientCard, PatientTable, PatientTableRow, PatientDetailModal, StatCard, StatusBadge
    hooks/
      usePatientStatus      → manages/updates patient status
      useRealtimePatients   → subscribes to a Supabase Realtime channel for live patient inserts/updates
    utils/
      formatPatient.ts      → formats/transforms patient data for display

lib/
  supabase/client.ts        → Supabase client instance (browser)
  validations/patientSchema.ts → schema for form validation (e.g. zod)
  utils.ts

types/
  patient.ts                 → shared Patient entity type used by both sides
```

### Folder Responsibilities

| Layer | Responsibility |
|---|---|
| `app/` | routing only, no business logic |
| `components/ui/` | generic UI primitives, usable anywhere, unaware of domain |
| `features/<domain>/components` | UI specific to that domain |
| `features/<domain>/hooks` | state management + business logic for the feature |
| `features/<domain>/services` | single point of contact with Supabase for that feature |
| `lib/` | shared infrastructure (supabase client, validation, generic utils) |
| `types/` | shared TypeScript types used across features |
| `supabase/migrations/` | database schema as version-controlled SQL — not touched by app code at runtime |

Each folder's `index.ts` acts as a **barrel export**, keeping external imports short and clean, e.g. `import { PatientForm } from '@/features/patient'`

## Realtime Flow

1. Patient fills out the form at `/patient` → `usePatientForm` validates via `patientSchema` → `patientService` inserts the record into the Supabase table
2. Staff opens `/staff` → `useRealtimePatients` subscribes to a Supabase Realtime channel (Postgres Changes) on the patients table
3. On insert/update, Supabase pushes the event to the staff client immediately → the UI (`PatientTable`, `PatientCard`) re-renders without a page refresh
4. Staff updates a patient's status via `usePatientStatus`, which writes back to Supabase and syncs back out through the same realtime channel

## Conventions

- Components use `PascalCase`; hooks are prefixed with `use`
- Each feature exposes its own `index.ts` as its public API — avoid deep imports across features (e.g. `features/staff/components/PatientCard` from outside); import through `features/staff` instead
- Validation schemas live together under `lib/validations/`, not scattered inside components
- There is a single Supabase client instance at `lib/supabase/client.ts` — don't create additional instances elsewhere

## TODO / Notes

- _Add deployment notes, testing strategy, or error handling conventions as the project evolves_