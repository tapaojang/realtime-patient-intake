# Realtime Patient Intake

A frontend-only realtime patient intake system built with Next.js and Supabase, with two user-facing views:

- **Patient** — fills out a form with personal info / initial symptoms
- **Staff** — sees submitted patient data update live via Supabase Realtime, without needing to refresh

## Tech Stack

- Next.js (App Router)
- TypeScript
- Supabase — data storage and Realtime (Postgres Changes)
- Tailwind CSS
- shadcn/ui

## Getting Started

```bash
# install dependencies
npm install

# set up environment variables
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

The database schema lives in `supabase/migrations/` and needs to be applied before the app will work — see [DOCUMENTATION.md](./DOCUMENTATION.md#database-setup) for step-by-step instructions (CLI or SQL Editor).

## Learn More

For architecture, project structure, conventions, and the realtime data flow, see [DOCUMENTATION.md](./DOCUMENTATION.md).

## Deploy on Vercel

The easiest way to deploy this app is with the [Vercel Platform](https://vercel.com/new). See the [Next.js deployment docs](https://nextjs.org/docs/app/building-your-application/deploying) for details.