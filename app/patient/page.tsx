import { PatientForm } from "@/features/patient/components";

export default function PatientPage() {
  return (
    <main className="min-h-screen bg-background px-4 py-10 sm:px-6 lg:px-8">
      <div className="mx-auto flex w-full max-w-2xl flex-col gap-6">
        <header className="space-y-2">
          <h1 className="text-3xl font-semibold tracking-tight text-primary">
            Patient Registration
          </h1>

          <p className="text-sm leading-6 text-slate-500">
            Please complete the form below. Your information will be saved
            automatically as a draft and can be submitted when you are ready.
          </p>
        </header>

        <section className="rounded-2xl border border-border bg-card p-6 shadow-sm sm:p-8 md:p-10">
          <PatientForm />
        </section>
      </div>
    </main>
  );
}