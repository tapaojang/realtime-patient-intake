# Documentation

Deep-dive reference for maintaining and extending Realtime Patient Intake. For installation and quick start, see [README.md](./README.md).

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

> ⚠️ Option B doesn't track which migrations have already run. If multiple people on the team apply migrations manually through the SQL Editor, schemas can drift out of sync between environments. Stick to Option B for solo work or quick demos, and move to Option A (CLI) once the team grows.

The migration:
- Creates the `patients` table matching `types/patient.ts` and `patientSchema.ts` (including `gender`/`status` enums)
- Adds a trigger to auto-update `last_updated` on every row change
- Enables Row Level Security with policies for insert (patient submits), select and update (staff dashboard)
- Adds the table to the `supabase_realtime` publication so `useRealtimePatients` receives live events

> ⚠️ **Auth note:** the current RLS policies allow the `anon` role to insert, read, and update — there's no auth layer yet, so anyone with the anon key can do all three. This is fine for local development/demo, but before shipping to real patients, add Supabase Auth for staff and scope the select/update policies to `authenticated` users with a staff role, keeping insert open to `anon` for patient-facing submissions.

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

## Component Architecture

**Patient side** — one composite form built from small, reusable field wrappers:

```
PatientForm
├── FormInput            → labeled text input + inline error message
├── FormTextarea         → labeled textarea + inline error message
└── ThemeAlert           → success/error banner shown after submit
```

`FormInput`/`FormTextarea` are dumb, presentation-only wrappers around `components/ui/input.tsx` and `components/ui/textarea.tsx` — they know how to render a label + error state, but nothing about patients or Supabase. All form state, validation, and submit logic live in `usePatientForm`, not in the components. This keeps `PatientForm.tsx` mostly declarative: it wires hook state to fields.

**Staff side** — a list/detail pattern:

```
PatientTable
├── PatientTableRow (×N)   → one row per patient, receives a live `patient` object as a prop
│   └── StatusBadge        → pure presentational badge, colors driven by `status` prop
└── PatientDetailModal     → opened on demand, shows full patient info
    └── StatusBadge
```

`PatientTable` owns which patient is selected (`selectedPatientId`), not the row or the modal — this is a **container/presentational split**: `PatientTable` is the only component that knows about selection state, while `PatientTableRow` and `PatientDetailModal` just render whatever `patient` they're given. Because `PatientTable` re-derives `selectedPatient` from the live `patients` array on every render (`patients.find(...)`) rather than storing a snapshot, the modal and the row always show the same up-to-date data — see "State derived from live data, not snapshots" under Design Decisions below.

`StatCard` and `StatusBadge` are shared, stateless presentational components reused across the staff dashboard — they take primitives (numbers, status strings) as props and have no knowledge of `Patient` or Supabase at all, which keeps them easy to reuse or restyle independently.

**Cross-cutting:** `components/ui/*` (shadcn/ui primitives like `Card`, `Button`, `Input`) sit below both feature trees and are the only components either feature is allowed to share — feature-to-feature component imports are avoided (see Conventions).

## Realtime Flow

1. Patient fills out the form at `/patient` → `usePatientForm` validates via `patientSchema` → `patientService` inserts the record into the Supabase table
2. Staff opens `/staff` → `useRealtimePatients` subscribes to a Supabase Realtime channel (Postgres Changes) on the patients table
3. On insert/update, Supabase pushes the event to the staff client immediately → the UI (`PatientTable`, `PatientCard`) re-renders without a page refresh
4. Staff updates a patient's status via `usePatientStatus`, which writes back to Supabase and syncs back out through the same realtime channel

## Design Decisions

Key choices made in this codebase, and the reasoning behind them — useful context before changing any of them.

**Naming boundary: camelCase in the app, snake_case in the database.**
TypeScript/React code uses camelCase (`firstName`, `lastUpdated`) throughout, following JS convention. Postgres columns use snake_case (`first_name`, `last_updated`), following SQL convention. Rather than fighting one convention or the other, the mapping between the two happens at a single boundary — `patientService.ts` on writes, and a `mapRowToPatient()`-style function on reads (e.g. in `useRealtimePatients`). No component or hook outside that boundary should ever see a snake_case field. If you add a new column, add it to both the migration and the corresponding mapping function in the same PR.

**Progressive drafts via `session_id` + upsert, not a single insert-on-submit.**
The form saves a draft (`status: 'active'`) as the patient fills it out, identified by a `session_id`, and later flips to `status: 'submitted'` once complete. This means core patient fields (`first_name`, `last_name`, etc.) are nullable at the column level — a draft is allowed to be incomplete. Completeness is enforced separately: `patientFormSchema` (zod) enforces it on the client before submit, and a database `CHECK` constraint (`patients_submitted_requires_core_fields`) enforces it again server-side, so a bug in client validation can't silently produce an incomplete "submitted" row.

**No auth layer yet — RLS is intentionally permissive.**
The current RLS policies grant `anon` insert/select/update on `patients`. This is a deliberate, temporary tradeoff for an MVP with no login flow, not an oversight. Before real patient data is involved, add Supabase Auth for staff and scope select/update to `authenticated` users with a staff role, keeping insert open to `anon` so patients can still submit without an account.

**State derived from live data, not snapshots.**
`PatientTable` stores only the selected patient's `id` in state, and looks the full object up fresh from the `patients` array on every render (`patients.find(p => p.id === selectedPatientId)`), instead of storing the `Patient` object itself. Storing the object directly would freeze it at the moment it was selected — realtime updates that change the `patients` array afterward wouldn't be reflected in an already-open detail modal. The same principle applies anywhere a child is opened "on top of" data that's expected to keep changing live.

**No backend/API routes — the frontend talks to Supabase directly.**
This is a frontend-only app by design (see README); there's no Next.js API layer between the UI and the database. Authorization is therefore enforced entirely by Supabase RLS policies rather than server-side request handlers. This keeps the app simple, but means RLS policies are the *only* access control — any future sensitive operation must be modeled as a policy, not assumed to be "safe" because it's called from trusted server code (there isn't any).

## Conventions

- Components use `PascalCase`; hooks are prefixed with `use`
- Each feature exposes its own `index.ts` as its public API — avoid deep imports across features (e.g. `features/staff/components/PatientCard` from outside); import through `features/staff` instead
- Validation schemas live together under `lib/validations/`, not scattered inside components
- There is a single Supabase client instance at `lib/supabase/client.ts` — don't create additional instances elsewhere

## TODO / Notes

- _Add deployment notes, testing strategy, or error handling conventions as the project evolves_