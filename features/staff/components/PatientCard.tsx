import type { Patient } from "@/types/patient";

import { StatusBadge } from "./StatusBadge";
import { usePatientStatus } from "@/features/staff/hooks";

type PatientCardProps = {
  patient: Patient;
};

function formatSecondsAgo(secondsSinceUpdate: number) {
  if (secondsSinceUpdate <= 0) {
    return "just now";
  }

  if (secondsSinceUpdate < 60) {
    return `${secondsSinceUpdate}s ago`;
  }

  const minutes = Math.floor(secondsSinceUpdate / 60);
  const remainingSeconds = secondsSinceUpdate % 60;

  if (minutes < 60) {
    return remainingSeconds > 0 ? `${minutes}m ${remainingSeconds}s ago` : `${minutes}m ago`;
  }

  const hours = Math.floor(minutes / 60);
  const remainingMinutes = minutes % 60;

  return remainingMinutes > 0 ? `${hours}h ${remainingMinutes}m ago` : `${hours}h ago`;
}

function formatDateOfBirth(dateOfBirth: string) {
  const date = new Date(dateOfBirth);

  if (Number.isNaN(date.getTime())) {
    return dateOfBirth;
  }

  return new Intl.DateTimeFormat("th-TH", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(date);
}

function FieldRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="grid grid-cols-[7rem_1fr] gap-3 border-b border-slate-100 pb-2 last:border-b-0 last:pb-0">
      <dt className="text-sm font-medium text-slate-500">{label}</dt>
      <dd className="min-w-0 break-words text-sm text-slate-900">{value}</dd>
    </div>
  );
}

function formatGender(gender: Patient["gender"]) {
  switch (gender) {
    case "male":
      return "Male";
    case "female":
      return "Female";
    case "other":
      return "Other";
    default:
      return "-";
  }
}

export function PatientCard({ patient }: PatientCardProps) {
  const { displayStatus, secondsSinceUpdate } = usePatientStatus(
    patient.lastUpdated, patient.status);
  const displayAddress = patient.address?.trim() ? patient.address : "-";

  return (
    <article className="group rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:shadow-md">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <h2 className="truncate text-lg font-semibold tracking-tight text-slate-900">
            {patient.firstName}
            {patient.middleName ? ` ${patient.middleName}` : ""}
            {" "}
            {patient.lastName}
          </h2>
          <p className="mt-1 text-sm text-slate-500">Patient record</p>
        </div>
        <StatusBadge status={displayStatus} />
      </div>

      <dl className="mt-5 space-y-3">
        <FieldRow label="Gender" value={formatGender(patient.gender)} />
        <FieldRow
          label="Date of Birth"
          value={formatDateOfBirth(patient.dateOfBirth)}
        />
        <FieldRow label="Phone" value={patient.phone} />
        <FieldRow label="Email" value={patient.email} />
        <FieldRow label="Date of birth" value={formatDateOfBirth(patient.dateOfBirth)} />
        <FieldRow label="Address" value={displayAddress} />

        <FieldRow
          label="Language"
          value={patient.preferredLanguage || "-"}
        />

        <FieldRow
          label="Nationality"
          value={patient.nationality || "-"}
        />

        <FieldRow
          label="Religion"
          value={patient.religion || "-"}
        />

        <FieldRow
          label="Emergency Contact"
          value={patient.emergencyContactName || "-"}
        />

        <FieldRow
          label="Relationship"
          value={patient.emergencyContactRelationship || "-"}
        />
      </dl>

      <p className="mt-4 text-xs text-slate-500">
        Last updated: {formatSecondsAgo(secondsSinceUpdate)}
      </p>
    </article>
  );
}
