import { ShieldUser, UserRound, ArrowUpRight } from "lucide-react";

export default function Home() {
  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-background p-4 sm:p-6 md:p-8">
      {/* Decorative Background Blob */}
      <div className="absolute left-1/2 top-0 -z-10 h-[40rem] w-[40rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary/10 blur-[100px] sm:h-[50rem] sm:w-[50rem]" />

      <main className="z-10 w-full max-w-5xl">
        <div className="mb-12 text-center md:mb-16">
          <h1 className="text-xl font-bold tracking-tight text-foreground sm:text-2xl md:text-3xl">
            Patient Registration <span className="text-primary">System</span>
          </h1>

          <p className="mx-auto mt-4 max-w-xl text-base text-slate-500 sm:text-sm">
            Please select the portal you want to access. Manage patient records efficiently or complete your pre-arrival registration seamlessly.
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-2 md:gap-8">
          {/* Staff Portal Card */}
          <a
            href="/staff"
            target="_blank"
            rel="noopener noreferrer"
            className="group relative flex flex-col overflow-hidden rounded-2xl border border-dashed bg-card p-4 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-primary/50 hover:shadow-lg"
          >
            <div className="flex items-start justify-between">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 text-primary transition-colors duration-300 group-hover:bg-primary group-hover:text-white">
                <ShieldUser className="h-6 w-6" />
              </div>

              <div className="rounded-full bg-slate-100 p-1.5 text-slate-400 transition-all duration-300 group-hover:bg-primary/10 group-hover:text-primary">
                <ArrowUpRight className="h-4 w-4" />
              </div>
            </div>

            <div className="mt-5">
              <h2 className="text-base font-bold text-foreground">
                Staff Portal
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-500">
                Monitor patient registrations, manage records, and oversee hospital operations in real time.
              </p>
            </div>
          </a>

          <a
            href="/patient"
            target="_blank"
            rel="noopener noreferrer"
            className="group relative flex flex-col overflow-hidden rounded-2xl border border-dashed bg-card p-4 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-blue-500/50 hover:shadow-lg"
          >
            <div className="flex items-start justify-between">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-blue-600 transition-colors duration-300 group-hover:bg-blue-600 group-hover:text-white">
                <UserRound className="h-6 w-6" />
              </div>

              <div className="rounded-full bg-slate-100 p-1.5 text-slate-400 transition-all duration-300 group-hover:bg-blue-50 group-hover:text-blue-600">
                <ArrowUpRight className="h-4 w-4" />
              </div>
            </div>

            <div className="mt-5">
              <h2 className="text-base font-bold text-foreground">
                Patient Portal
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-500">
                Complete your registration forms and update your personal information before arriving at the hospital.
              </p>
            </div>
          </a>
        </div>
      </main>
    </div>
  );
}