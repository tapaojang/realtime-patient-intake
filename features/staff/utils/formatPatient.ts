import type { Patient } from "@/types/patient";

export function formatSecondsAgo(secondsSinceUpdate: number) {
  if (secondsSinceUpdate <= 0) {
    return "just now";
  }

  if (secondsSinceUpdate < 60) {
    return `${secondsSinceUpdate}s ago`;
  }

  const minutes = Math.floor(secondsSinceUpdate / 60);
  const remainingSeconds = secondsSinceUpdate % 60;

  if (minutes < 60) {
    return remainingSeconds > 0
      ? `${minutes}m ${remainingSeconds}s ago`
      : `${minutes}m ago`;
  }

  const hours = Math.floor(minutes / 60);
  const remainingMinutes = minutes % 60;

  return remainingMinutes > 0
    ? `${hours}h ${remainingMinutes}m ago`
    : `${hours}h ago`;
}

export function formatDateOfBirth(dateOfBirth: string) {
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

export function formatGender(gender: Patient["gender"]) {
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

export function formatTitleCase(str: string | null | undefined): string {
  if (!str) return "";

  return str
    .toLowerCase()
    .replace(/(?:^|[\s-_])\w/g, (match) => match.toUpperCase());
}

export function getPatientFullName(patient: Patient) {
  return [patient.firstName, patient.middleName, patient.lastName]
    .filter(Boolean)
    .join(" ");
}

export function getPatientInitials(patient: Patient) {
  const first = patient.firstName?.[0] ?? "";
  const last = patient.lastName?.[0] ?? "";

  return `${first}${last}`.toUpperCase() || "?";
}

// Deterministic color per patient so the same person always gets the same
// avatar color across renders, without storing anything extra.
const AVATAR_PALETTES = [
  "bg-rose-100 text-rose-700",
  "bg-amber-100 text-amber-700",
  "bg-emerald-100 text-emerald-700",
  "bg-sky-100 text-sky-700",
  "bg-violet-100 text-violet-700",
  "bg-teal-100 text-teal-700",
] as const;

export function getAvatarColorClass(seed: string) {
  let hash = 0;

  for (let index = 0; index < seed.length; index += 1) {
    hash = (hash * 31 + seed.charCodeAt(index)) >>> 0;
  }

  return AVATAR_PALETTES[hash % AVATAR_PALETTES.length];
}
