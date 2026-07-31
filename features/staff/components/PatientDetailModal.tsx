"use client";

import { useEffect, useRef } from "react";
import { X } from "lucide-react";

import type { Patient } from "@/types/patient";

import { StatusBadge } from "./StatusBadge";
import { usePatientStatus } from "@/features/staff/hooks";
import {
  formatDateOfBirth,
  formatGender,
  formatTitleCase,
  getAvatarColorClass,
  getPatientFullName,
  getPatientInitials,
} from "@/features/staff/utils/formatPatient";

type PatientDetailModalProps = {
  patient: Patient;
  onClose: () => void;
};

function DetailRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="grid grid-cols-[8rem_1fr] gap-3 border-b border-slate-100 py-3 last:border-b-0">
      <dt className="text-sm font-medium text-slate-500">{label}</dt>
      <dd className="min-w-0 wrap-break-word text-sm text-slate-900">{value}</dd>
    </div>
  );
}

export function PatientDetailModal({ patient, onClose }: PatientDetailModalProps) {
  const { displayStatus } = usePatientStatus(patient.lastUpdated, patient.status);
  const dialogRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        onClose();
      }
    }

    document.addEventListener("keydown", handleKeyDown);
    dialogRef.current?.focus();

    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  const displayAddress = patient.address?.trim() ? patient.address : "-";
  const fullName = getPatientFullName(patient);
  const initials = getPatientInitials(patient);
  const avatarColorClass = getAvatarColorClass(patient.id ?? fullName);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="patient-detail-title"
        tabIndex={-1}
        className="max-h-[85vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-slate-200 bg-white shadow-xl outline-none"
      >
        <div className="flex items-start justify-between gap-4 border-b border-slate-100 p-5">
          <div className="flex items-center gap-3 min-w-0">
            <span
              className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-sm font-semibold ${avatarColorClass}`}
              aria-hidden="true"
            >
              {initials}
            </span>
            <div className="min-w-0">
              <h2 id="patient-detail-title" className="truncate text-lg font-semibold tracking-tight text-slate-900">
                {fullName}
              </h2>
              <div className="mt-1">
                <StatusBadge status={displayStatus} />
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="rounded-lg p-1.5 text-slate-400 transition cursor-pointer hover:bg-slate-100 hover:text-slate-600"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <dl className="p-5">
          <DetailRow label="Gender" value={formatGender(patient.gender)} />
          <DetailRow label="Date of Birth" value={formatDateOfBirth(patient.dateOfBirth)} />
          <DetailRow label="Phone" value={patient.phone} />
          <DetailRow label="Email" value={patient.email} />
          <DetailRow label="Address" value={displayAddress} />
          <DetailRow label="Language" value={formatTitleCase(patient.preferredLanguage) || "-"} />
          <DetailRow label="Nationality" value={formatTitleCase(patient.nationality) || "-"} />
          <DetailRow label="Religion" value={formatTitleCase(patient.religion) || "-"} />
          <DetailRow label="Emergency Contact" value={formatTitleCase(patient.emergencyContactName) || "-"} />
          <DetailRow label="Relationship" value={formatTitleCase(patient.emergencyContactRelationship) || "-"} />
        </dl>
      </div>
    </div>
  );
}