'use client';

import { useRealtimePatients } from "@/features/staff/hooks";
import { UserRoundX } from "lucide-react";

import { PatientCard } from "./PatientCard";

function LoadingCard() {
  return (
    <div className="animate-pulse rounded-2xl border border-border bg-card p-5 shadow-sm">
      <div className="flex items-start justify-between gap-4">
        <div className="space-y-3">
          <div className="h-5 w-40 rounded bg-primary/15" />
          <div className="h-4 w-24 rounded bg-slate-200" />
        </div>

        <div className="h-6 w-20 rounded-full bg-primary/15" />
      </div>

      <div className="mt-5 space-y-3">
        <div className="h-4 w-full rounded bg-slate-100" />
        <div className="h-4 w-11/12 rounded bg-slate-100" />
        <div className="h-4 w-10/12 rounded bg-slate-100" />
        <div className="h-4 w-9/12 rounded bg-slate-100" />
      </div>
    </div>
  );
}

function EmptyState() {
  return (
    <div className="col-span-full flex flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-card px-8 py-16 text-center">
      <div className="flex h-16 w-16 items-center justify-center rounded-full bg-primary-light text-primary">
        <UserRoundX className="h-8 w-8" />
      </div>

      <h3 className="mt-5 text-xl font-semibold text-primary">
        No Patients Yet
      </h3>

      <p className="mt-2 max-w-md text-sm leading-6 text-slate-500">
        Patient registrations will appear here automatically in real time once
        someone starts filling out the form.
      </p>
    </div>
  );
}

export function StaffDashboard() {
  const { patients, isLoading, isConnected, error } = useRealtimePatients();

  const showWarning = Boolean(error) || !isConnected;

  return (
    <section className="space-y-6">
      <div className="flex flex-col gap-3 rounded-2xl border border-border bg-card px-6 py-5 shadow-sm sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-2xl font-semibold text-primary">
            Live Patient Intake
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            New patient activity will appear automatically in real time.
          </p>
        </div>

        <div className="inline-flex items-center gap-2 rounded-full bg-primary-light px-3 py-1.5 text-sm font-medium text-primary">
          <span
            className={`h-2.5 w-2.5 rounded-full ${
              isConnected ? "bg-primary" : "bg-slate-400"
            }`}
          />

          {isConnected ? "Connected" : "Reconnecting..."}
        </div>
      </div>

      {showWarning && (
        <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error ?? "Realtime connection is temporarily unavailable. Updates will resume automatically once the connection is restored."}
        </div>
      )}

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3 xl:gap-6">
        {isLoading ? (
          <>
            <LoadingCard />
            <LoadingCard />
            <LoadingCard />
          </>
        ) : patients.length === 0 ? (
          <EmptyState />
        ) : (
          patients.map((patient) => (
            <PatientCard
              key={patient.id}
              patient={patient}
            />
          ))
        )}
      </div>
    </section>
  );
}