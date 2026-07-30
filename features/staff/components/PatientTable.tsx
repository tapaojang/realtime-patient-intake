"use client";

import { useState } from "react";

import type { Patient } from "@/types/patient";

import { PatientDetailModal } from "./PatientDetailModal";
import { PatientTableRow } from "./PatientTableRow";

type PatientTableProps = {
  patients: Patient[];
};

export function PatientTable({ patients }: PatientTableProps) {
  const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null);

  if (patients.length === 0) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center">
        <p className="text-sm text-slate-500">No patients yet. New registrations will show up here.</p>
      </div>
    );
  }

  return (
    <>
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] border-collapse">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/60 text-left">
                <th className="whitespace-nowrap py-3 pl-5 pr-4 text-xs font-medium uppercase tracking-wide text-slate-500">
                  Patient Name
                </th>
                <th className="whitespace-nowrap px-4 py-3 text-xs font-medium uppercase tracking-wide text-slate-500">
                  Phone
                </th>
                <th className="whitespace-nowrap px-4 py-3 text-xs font-medium uppercase tracking-wide text-slate-500">
                  Email
                </th>
                <th className="whitespace-nowrap px-4 py-3 text-xs font-medium uppercase tracking-wide text-slate-500">
                  Status
                </th>
                <th className="whitespace-nowrap px-4 py-3 text-xs font-medium uppercase tracking-wide text-slate-500">
                  Last Updated
                </th>
                <th className="whitespace-nowrap py-3 pl-4 pr-5 text-right text-xs font-medium uppercase tracking-wide text-slate-500">
                  Detail
                </th>
              </tr>
            </thead>

            <tbody>
              {patients.map((patient) => (
                <PatientTableRow
                  key={patient.id}
                  patient={patient}
                  onViewDetail={setSelectedPatient}
                />
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {selectedPatient ? (
        <PatientDetailModal
          patient={selectedPatient}
          onClose={() => setSelectedPatient(null)}
        />
      ) : null}
    </>
  );
}