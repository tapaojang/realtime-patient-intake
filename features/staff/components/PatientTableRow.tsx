"use client";

import type { Patient } from "@/types/patient";

import { StatusBadge } from "./StatusBadge";
import { usePatientStatus } from "@/features/staff/hooks";
import {
  formatSecondsAgo,
  getAvatarColorClass,
  getPatientFullName,
  getPatientInitials,
} from "@/features/staff/utils/formatPatient";

type PatientTableRowProps = {
  patient: Patient;
  onViewDetail: (patient: Patient) => void;
};

export function PatientTableRow({ patient, onViewDetail }: PatientTableRowProps) {
  const { displayStatus, secondsSinceUpdate } = usePatientStatus(
    patient.lastUpdated,
    patient.status,
  );

  const fullName = getPatientFullName(patient);
  const initials = getPatientInitials(patient);
  const avatarColorClass = getAvatarColorClass(patient.id ?? fullName);

  return (
    <tr className="border-b border-slate-100 transition last:border-b-0 hover:bg-slate-50">
      <td className="whitespace-nowrap py-4 pl-5 pr-4">
        <div className="flex min-w-0 items-center gap-3">
          <span
            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-semibold ${avatarColorClass}`}
            aria-hidden="true"
          >
            {initials}
          </span>
          <span className="truncate text-sm font-medium text-slate-900">{fullName}</span>
        </div>
      </td>

      <td className="whitespace-nowrap px-4 py-4 text-sm text-slate-600">{patient.phone}</td>

      <td className="max-w-56 truncate px-4 py-4 text-sm text-slate-600">{patient.email}</td>

      <td className="whitespace-nowrap px-4 py-4">
        <StatusBadge status={displayStatus} />
      </td>

      <td className="whitespace-nowrap px-4 py-4 text-sm text-slate-500">
        {formatSecondsAgo(secondsSinceUpdate)}
      </td>

      <td className="whitespace-nowrap py-4 pl-4 pr-5 text-right">
        <button
          type="button"
          onClick={() => onViewDetail(patient)}
          className="rounded-lg border border-slate-200 px-3 py-1.5 text-sm font-medium text-slate-700 cursor-pointer transition hover:border-slate-300 hover:bg-slate-50"
        >
          View
        </button>
      </td>
    </tr>
  );
}