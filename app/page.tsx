import { ShieldUser, UserRound, ArrowUpRight } from "lucide-react";

export default function Home() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-6">
      <main className="w-full max-w-5xl">
        <div className="mb-12 text-center">
          <h1 className="text-5xl font-bold text-primary">
            Patient Registration System
          </h1>

          <p className="mt-4 text-slate-600">
            Select the portal you want to access
          </p>
        </div>

        <div className="grid gap-8 md:grid-cols-2">
          <a
            href="/staff"
            target="_blank"
            rel="noopener noreferrer"
            className="group rounded-3xl border border-border bg-card p-8 shadow transition hover:-translate-y-1 hover:border-primary hover:shadow-xl"
          >
            <div className="mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-primary-light text-primary">
              <ShieldUser className="h-9 w-9" />
            </div>

            <h2 className="text-2xl font-semibold text-primary">
              Staff Portal
            </h2>

            <p className="mt-3 text-slate-600">
              Monitor patient registrations and manage patients in real time.
            </p>
          </a>

          <a
            href="/patient"
            target="_blank"
            rel="noopener noreferrer"
            className="group rounded-3xl border border-border bg-card p-8 shadow transition hover:-translate-y-1 hover:border-primary hover:shadow-xl"
          >
            <div className="mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-primary-light text-primary">
              <UserRound className="h-9 w-9" />
            </div>

            <h2 className="text-2xl font-semibold text-primary">
              Patient Portal
            </h2>

            <p className="mt-3 text-slate-600">
              Complete your registration before arriving at the hospital.
            </p>
          </a>
        </div>
      </main>
    </div>
  );
}