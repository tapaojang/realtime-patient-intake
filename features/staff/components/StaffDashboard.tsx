'use client';

import { useRealtimePatients } from "@/features/staff/hooks";
import { 
  Users, 
  FileEdit, 
  CheckCircle2, 
  UserRoundX,
  Activity,
  AlertCircle,
} from "lucide-react";

import { PatientTable } from "./PatientTable";
import { useState, useMemo } from "react";
import { StatCard } from "./StatCard";
import { Card, CardContent } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";

function LoadingTable() {
  return (
    <Card className="overflow-hidden rounded-3xl border-border bg-card shadow-sm">
      <div className="border-b border-border bg-muted/40 px-6 py-4">
        <div className="h-4 w-32 rounded-md bg-muted animate-pulse" />
      </div>

      <div className="divide-y divide-border">
        {[0, 1, 2, 3, 4].map((row) => (
          <div key={row} className="flex animate-pulse items-center gap-6 px-6 py-5">
            <div className="h-10 w-10 shrink-0 rounded-full bg-muted" />
            <div className="space-y-2">
              <div className="h-4 w-40 rounded bg-muted" />
              <div className="h-3 w-24 rounded bg-muted/60" />
            </div>
            <div className="ml-auto h-4 w-24 rounded bg-muted/60" />
            <div className="h-7 w-24 rounded-full bg-muted" />
            <div className="h-4 w-16 rounded bg-muted/60" />
          </div>
        ))}
      </div>
    </Card>
  );
}

function EmptyState() {
  return (
    <Card className="flex flex-col items-center justify-center rounded-3xl border-2 border-dashed border-border bg-card/50 px-6 sm:px-8 py-16 sm:py-20 text-center transition-colors hover:bg-card/80 shadow-none">
      <div className="relative flex h-20 w-20 items-center justify-center rounded-full bg-muted/50">
        <div className="absolute inset-0 rounded-full border-2 border-dashed border-border animate-[spin_10s_linear_infinite]" />
        <UserRoundX className="h-10 w-10 text-muted-foreground" />
      </div>
      
      <h3 className="mt-6 text-lg sm:text-xl font-bold text-foreground">
        No Patients Yet
      </h3>
      
      <p className="mt-2 max-w-sm text-xs sm:text-sm leading-relaxed text-muted-foreground">
        Patient registrations will appear here automatically in real time once someone starts filling out the form.
      </p>
    </Card>
  );
}

export function StaffDashboard() {
  const { patients, isLoading, isConnected, error } = useRealtimePatients();
  const showWarning = Boolean(error) || !isConnected;

  const stats = useMemo(() => ({
    total: patients.length,
    active: patients.filter(p => p.status === 'active').length,
    completed: patients.filter(p => p.status === 'submitted').length,
  }), [patients]);

  return (
    <section className="space-y-6">

      {/* Header Card */}
      <Card className="rounded-3xl border-border bg-card px-4 sm:px-6 py-6 shadow-sm">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-primary/10 text-primary">
              <Activity className="h-6 w-6" />
            </div>
            <div>
              <h2 className="text-lg sm:text-xl font-bold text-foreground">
                Live Patient Intake
              </h2>
              <p className="text-xs sm:text-sm text-muted-foreground">
                New patient activity appears automatically.
              </p>
            </div>
          </div>

          {/* Live Status Badge */}
          <div 
            className={`inline-flex items-center gap-2.5 rounded-full px-4 py-2 text-xs sm:text-sm font-semibold transition-colors duration-300 w-fit ${
              isConnected 
                ? "border border-emerald-500/20 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400" 
                : "border border-amber-500/20 bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-400"
            }`}
          >
            <span className="relative flex h-2.5 w-2.5">
              {isConnected && (
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-500 opacity-75" />
              )}
              <span 
                className={`relative inline-flex h-2.5 w-2.5 rounded-full ${
                  isConnected ? "bg-emerald-500" : "bg-amber-500"
                }`} 
              />
            </span>
            {isConnected ? "Connected (Live)" : "Reconnecting..."}
          </div>
        </div>
      </Card>

      {/* Warning Banner */}
      {showWarning && (
        <Alert variant="destructive" className="rounded-2xl border-destructive/20 bg-destructive/10 text-destructive p-4">
          <div className="flex items-start gap-3">
            <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-destructive" />
            <AlertDescription className="text-xs sm:text-sm font-medium">
              {error ?? "Realtime connection is temporarily unavailable. Updates will resume automatically once the connection is restored."}
            </AlertDescription>
          </div>
        </Alert>
      )}

      {/* Summary Cards */}
      <div className="grid gap-4 sm:gap-6 grid-cols-1 sm:grid-cols-3">
        <StatCard title="Total Registrations" value={stats.total} icon={Users} colorClass="bg-primary/10 text-primary" />
        <StatCard title="Drafts (Active)" value={stats.active} icon={FileEdit} colorClass="bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400" />
        <StatCard title="Completed (Submitted)" value={stats.completed} icon={CheckCircle2} colorClass="bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400" />
      </div>

      {/* Main Content Area */}
      <div className="relative min-h-[400px]">
        {isLoading ? (
          <LoadingTable />
        ) : patients.length === 0 ? (
          <EmptyState />
        ) : (
          <div className="animate-in fade-in duration-500">
            <PatientTable patients={patients} />
          </div>
        )}
      </div>
    </section>
  );
}