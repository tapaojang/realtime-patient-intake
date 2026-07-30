'use client';

import { useRealtimePatients } from "@/features/staff/hooks";
import { 
  Users, 
  FileEdit, 
  CheckCircle2, 
  Search, 
  Filter, 
  Download ,
  UserRoundX,
  Activity,
  AlertCircle,
} from "lucide-react";

import { PatientTable } from "./PatientTable";
import { useState, useMemo } from "react";

import { StatCard } from "./StatCard";

function LoadingTable() {
  return (
    <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
      <div className="border-b border-slate-100 bg-slate-50/80 px-6 py-4">
        <div className="h-4 w-32 rounded-md bg-slate-200" />
      </div>

      <div className="divide-y divide-slate-100">
        {[0, 1, 2, 3, 4].map((row) => (
          <div key={row} className="flex animate-pulse items-center gap-6 px-6 py-5">
            <div className="h-10 w-10 shrink-0 rounded-full bg-slate-100" />
            <div className="space-y-2">
              <div className="h-4 w-40 rounded bg-slate-200" />
              <div className="h-3 w-24 rounded bg-slate-100" />
            </div>
            <div className="ml-auto h-4 w-24 rounded bg-slate-100" />
            <div className="h-7 w-24 rounded-full bg-slate-100" />
            <div className="h-4 w-16 rounded bg-slate-100" />
          </div>
        ))}
      </div>
    </div>
  );
}

function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center rounded-3xl border-2 border-dashed border-slate-200 bg-white/50 px-8 py-20 text-center transition-colors hover:bg-white/80">
      <div className="relative flex h-20 w-20 items-center justify-center rounded-full bg-slate-50">
        {/* Spinning dashed ring for decorative effect */}
        <div className="absolute inset-0 rounded-full border-2 border-dashed border-slate-200 animate-[spin_10s_linear_infinite]" />
        <UserRoundX className="h-10 w-10 text-slate-400" />
      </div>
      
      <h3 className="mt-6 text-xl font-bold text-slate-900">
        No Patients Yet
      </h3>
      
      <p className="mt-2 max-w-sm text-sm leading-relaxed text-slate-500">
        Patient registrations will appear here automatically in real time once someone starts filling out the form.
      </p>
    </div>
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

        {/* --- Summary Cards --- */}
        <div className="grid gap-6 sm:grid-cols-3">
          <StatCard title="Total Registrations" value={stats.total} icon={Users} colorClass="bg-blue-50 text-blue-600" />
          <StatCard title="Drafts (Active)" value={stats.active} icon={FileEdit} colorClass="bg-amber-50 text-amber-600" />
          <StatCard title="Completed (Submitted)" value={stats.completed} icon={CheckCircle2} colorClass="bg-green-50 text-green-600" />
        </div>

      {/* Header Card */}
      <div className="flex flex-col gap-4 rounded-3xl border border-slate-200 bg-white px-6 py-6 shadow-sm sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
            <Activity className="h-6 w-6" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-slate-900">
              Live Patient Intake
            </h2>
            <p className="text-sm text-slate-500">
              New patient activity appears automatically.
            </p>
          </div>
        </div>


      {showWarning && (
        <div className="flex items-start gap-3 rounded-2xl border border-red-200 bg-red-50 p-4 text-red-700 shadow-sm">
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-red-500" />
          <div className="text-sm font-medium">{error ?? "Connection unavailable."}</div>
        </div>
      )}

        {/* Live Status Badge */}
        <div 
          className={`inline-flex items-center gap-2.5 rounded-full px-4 py-2 text-sm font-semibold transition-colors duration-300 ${
            isConnected 
              ? "border border-green-200/50 bg-green-50 text-green-700" 
              : "border border-amber-200/50 bg-amber-50 text-amber-700"
          }`}
        >
          <span className="relative flex h-2.5 w-2.5">
            {isConnected && (
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-green-500 opacity-75" />
            )}
            <span 
              className={`relative inline-flex h-2.5 w-2.5 rounded-full ${
                isConnected ? "bg-green-500" : "bg-amber-500"
              }`} 
            />
          </span>
          {isConnected ? "Connected (Live)" : "Reconnecting..."}
        </div>
      </div>

      {/* Warning Banner */}
      {showWarning && (
        <div className="flex items-start gap-3 rounded-2xl border border-red-200 bg-red-50 p-4 text-red-700 shadow-sm animate-in fade-in slide-in-from-top-2">
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-red-500" />
          <div className="text-sm font-medium">
            {error ?? "Realtime connection is temporarily unavailable. Updates will resume automatically once the connection is restored."}
          </div>
        </div>
      )}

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