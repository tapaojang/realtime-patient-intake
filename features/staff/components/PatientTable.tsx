"use client";

import { useState } from "react";

import type { Patient } from "@/types/patient";

import { PatientDetailModal } from "./PatientDetailModal";
import { PatientTableRow } from "./PatientTableRow";
import { Card } from "@/components/ui/card";

type PatientTableProps = {
  patients: Patient[];
};

export function PatientTable({ patients }: PatientTableProps) {
  // Track the id, not the object itself — the object is a snapshot that
  // goes stale the moment a realtime update replaces the `patients` array.
  const [selectedPatientId, setSelectedPatientId] = useState<string | null>(null);

  // Always look the patient up fresh from the current `patients` array on
  // every render, so the modal reflects the latest realtime data just like
  // each row does.
  const selectedPatient = patients.find((patient) => patient.id === selectedPatientId) ?? null;

  if (patients.length === 0) {
    return (
      <Card className="rounded-2xl border border-border bg-card p-10 text-center shadow-sm">
        <p className="text-sm text-muted-foreground">No patients yet. New registrations will show up here.</p>
      </Card>
    );
  }

  return (
    <>
      <Card className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full min-w-180 border-collapse">
            <thead>
              <tr className="border-b border-border bg-muted/40 text-left">
                <th className="whitespace-nowrap py-3.5 pl-5 pr-4 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Patient Name
                </th>
                <th className="whitespace-nowrap px-4 py-3.5 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Phone
                </th>
                <th className="whitespace-nowrap px-4 py-3.5 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Email
                </th>
                <th className="whitespace-nowrap px-4 py-3.5 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Status
                </th>
                <th className="whitespace-nowrap px-4 py-3.5 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Last Updated
                </th>
                <th className="whitespace-nowrap py-3.5 pl-4 pr-5 text-right text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Detail
                </th>
              </tr>
            </thead>

            <tbody className="divide-y divide-border">
              {patients.map((patient) => (
                <PatientTableRow
                  key={patient.id}
                  patient={patient}
                  onViewDetail={(clickedPatient) => setSelectedPatientId(clickedPatient.id)}
                />
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {selectedPatient ? (
        <PatientDetailModal
          patient={selectedPatient}
          onClose={() => setSelectedPatientId(null)}
        />
      ) : null}
    </>
  );
}