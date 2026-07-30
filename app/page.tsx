import { ShieldUser, UserRound, ArrowUpRight } from "lucide-react";

export default function Home() {
  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-background p-4 sm:p-6 md:p-8">
      {/* Decorative Background Blob */}
      <div className="absolute left-1/2 top-0 -z-10 h-[40rem] w-[40rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary/10 blur-[100px] sm:h-[50rem] sm:w-[50rem]" />

      <main className="z-10 w-full max-w-5xl">
        <div className="mb-12 text-center md:mb-16">
          <h1 className="text-4xl font-extrabold tracking-tight text-foreground sm:text-5xl md:text-6xl">
            Patient Registration <span className="text-primary">System</span>
          </h1>

          <p className="mx-auto mt-4 max-w-2xl text-base text-slate-500 sm:text-lg">
            Please select the portal you want to access. Manage patient records efficiently or complete your pre-arrival registration seamlessly.
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-2 md:gap-8">
          {/* Staff Portal Card */}
          <a
            href="/staff"
            target="_blank"
            rel="noopener noreferrer"
            className="group relative flex flex-col overflow-hidden rounded-3xl border border-border bg-card p-6 shadow-sm transition-all duration-300 hover:-translate-y-2 hover:border-primary/50 hover:shadow-xl hover:shadow-primary/5 sm:p-8 md:p-10"
          >
            <div className="flex items-start justify-between">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10 text-primary transition-colors duration-300 group-hover:bg-primary group-hover:text-white sm:h-16 sm:w-16">
                <ShieldUser className="h-7 w-7 sm:h-8 sm:w-8" />
              </div>
              
              <div className="rounded-full bg-slate-100 p-2 text-slate-400 transition-all duration-300 group-hover:bg-primary/10 group-hover:text-primary group-hover:translate-x-1 group-hover:-translate-y-1">
                <ArrowUpRight className="h-5 w-5" />
              </div>
            </div>

            <div className="mt-8">
              <h2 className="text-xl font-bold text-foreground sm:text-2xl">
                Staff Portal
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-slate-500 sm:text-base">
                Monitor patient registrations, manage records, and oversee hospital operations in real time.
              </p>
            </div>
          </a>

          {/* Patient Portal Card */}
          <a
            href="/patient"
            target="_blank"
            rel="noopener noreferrer"
            className="group relative flex flex-col overflow-hidden rounded-3xl border border-border bg-card p-6 shadow-sm transition-all duration-300 hover:-translate-y-2 hover:border-blue-500/50 hover:shadow-xl hover:shadow-blue-500/5 sm:p-8 md:p-10"
          >
            <div className="flex items-start justify-between">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-blue-600 transition-colors duration-300 group-hover:bg-blue-600 group-hover:text-white sm:h-16 sm:w-16">
                <UserRound className="h-7 w-7 sm:h-8 sm:w-8" />
              </div>
              
              <div className="rounded-full bg-slate-100 p-2 text-slate-400 transition-all duration-300 group-hover:bg-blue-50 group-hover:text-blue-600 group-hover:translate-x-1 group-hover:-translate-y-1">
                <ArrowUpRight className="h-5 w-5" />
              </div>
            </div>

            <div className="mt-8">
              <h2 className="text-xl font-bold text-foreground sm:text-2xl">
                Patient Portal
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-slate-500 sm:text-base">
                Complete your registration forms and update your personal information before arriving at the hospital.
              </p>
            </div>
          </a>
        </div>
      </main>
    </div>
  );
}