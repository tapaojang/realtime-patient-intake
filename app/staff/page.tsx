import { StaffDashboard } from "@/features/staff/components";

export default function StaffPage() {
  return (
    <main className="min-h-screen bg-slate-50 px-4 py-10 sm:px-6 lg:px-8">
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-6">
        <header className="space-y-2">
          <h1 className="text-3xl font-semibold tracking-tight text-primary">
            Staff Dashboard — Real-time Patient Intake
          </h1>
        </header>

        <StaffDashboard />
      </div>
    </main>
  );
}
