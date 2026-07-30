import type { PatientFormValues } from "@/lib/validations/patientSchema";

import { supabase } from "@/lib/supabase/client";

export type PatientServiceResult = {
  success: boolean;
  error?: string;
};

type PatientDraftRow = Partial<PatientFormValues> & {
  session_id: string;
  status: "active" | "submitted";
  lastUpdated: string;
  updated_at: string;
};

function getTimestamp() {
  return new Date().toISOString();
}

function buildDraftRow(sessionId: string, data: Partial<PatientFormValues>, status: "active" | "submitted"): PatientDraftRow {
  const timestamp = getTimestamp();

  return {
    session_id: sessionId,
    ...data,
    status,
    lastUpdated: timestamp,
    updated_at: timestamp,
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
