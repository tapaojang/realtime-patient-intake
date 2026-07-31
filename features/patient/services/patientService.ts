import type { PatientFormValues } from "@/lib/validations/patientSchema";

import { supabase } from "@/lib/supabase/client";

export type PatientServiceResult = {
  success: boolean;
  error?: string;
};

// Shape of the row as Supabase/Postgres expects it (snake_case columns)
type PatientDraftRow = {
  session_id: string;
  status: "active" | "submitted";
  last_updated: string;
  first_name?: string;
  middle_name?: string;
  last_name?: string;
  date_of_birth?: string;
  gender?: PatientFormValues["gender"];
  phone?: string;
  email?: string;
  address?: string;
  preferred_language?: string;
  nationality?: string;
  emergency_contact_name?: string;
  emergency_contact_relationship?: string;
  religion?: string;
};

function getTimestamp() {
  return new Date().toISOString();
}

// Single mapping boundary: camelCase form values -> snake_case DB row.
// Only includes keys that are actually present in `data`, so partial
// drafts don't overwrite untouched columns with `undefined`.
function mapFormValuesToRow(data: Partial<PatientFormValues>): Partial<PatientDraftRow> {
  const row: Partial<PatientDraftRow> = {};

  if (data.firstName !== undefined) row.first_name = data.firstName;
  if (data.middleName !== undefined) row.middle_name = data.middleName;
  if (data.lastName !== undefined) row.last_name = data.lastName;
  if (data.dateOfBirth !== undefined) row.date_of_birth = data.dateOfBirth;
  if (data.gender !== undefined) row.gender = data.gender;
  if (data.phone !== undefined) row.phone = data.phone;
  if (data.email !== undefined) row.email = data.email;
  if (data.address !== undefined) row.address = data.address;
  if (data.preferredLanguage !== undefined) row.preferred_language = data.preferredLanguage;
  if (data.nationality !== undefined) row.nationality = data.nationality;
  if (data.emergencyContactName !== undefined) row.emergency_contact_name = data.emergencyContactName;
  if (data.emergencyContactRelationship !== undefined)
    row.emergency_contact_relationship = data.emergencyContactRelationship;
  if (data.religion !== undefined) row.religion = data.religion;

  return row;
}

function buildDraftRow(
  sessionId: string,
  data: Partial<PatientFormValues>,
  status: "active" | "submitted",
): PatientDraftRow {
  return {
    session_id: sessionId,
    ...mapFormValuesToRow(data),
    status,
    last_updated: getTimestamp(),
  };
}

export async function upsertPatientDraft(
  sessionId: string,
  data: Partial<PatientFormValues>,
): Promise<PatientServiceResult> {
  try {
    const payload = buildDraftRow(sessionId, data, "active");

    const { error } = await supabase.from("patients").upsert(payload, {
      onConflict: "session_id",
    });

    if (error) {
      return { success: false, error: error.message };
    }

    return { success: true };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : "Failed to upsert patient draft",
    };
  }
}

export async function markPatientSubmitted(
  sessionId: string,
  data: PatientFormValues,
): Promise<PatientServiceResult> {
  try {
    const payload = buildDraftRow(sessionId, data, "submitted");

    const { error } = await supabase.from("patients").upsert(payload, {
      onConflict: "session_id",
    });

    if (error) {
      return { success: false, error: error.message };
    }

    return { success: true };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : "Failed to mark patient as submitted",
    };
  }
}