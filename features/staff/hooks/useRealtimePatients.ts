"use client";

import { useEffect, useMemo, useRef, useState } from "react";

import { supabase } from "@/lib/supabase/client";
import type { Patient } from "@/types/patient";

type RealtimeSubscriptionStatus = "SUBSCRIBED" | "TIMED_OUT" | "CLOSED" | "CHANNEL_ERROR";

// Shape of a raw row as it comes back from Supabase (snake_case, matches the DB columns)
type PatientRow = {
  id: string;
  session_id: string;
  first_name: string;
  middle_name: string | null;
  last_name: string;
  date_of_birth: string;
  gender: Patient["gender"];
  phone: string;
  email: string;
  address: string;
  preferred_language: string | null;
  nationality: string | null;
  emergency_contact_name: string | null;
  emergency_contact_relationship: string | null;
  religion: string | null;
  status: Patient["status"];
  last_updated: string;
};

// Single source of truth for converting a DB row -> the Patient shape used across the app
function mapRowToPatient(row: PatientRow): Patient & { sessionId: string } {
  return {
    id: row.id,
    sessionId: row.session_id,
    firstName: row.first_name,
    middleName: row.middle_name ?? undefined,
    lastName: row.last_name,
    dateOfBirth: row.date_of_birth,
    gender: row.gender,
    phone: row.phone,
    email: row.email,
    address: row.address,
    preferredLanguage: row.preferred_language ?? undefined,
    nationality: row.nationality ?? undefined,
    emergencyContactName: row.emergency_contact_name ?? undefined,
    emergencyContactRelationship: row.emergency_contact_relationship ?? undefined,
    religion: row.religion ?? undefined,
    status: row.status,
    lastUpdated: row.last_updated,
  };
}

function sortPatientsByLastUpdatedDesc(patients: Patient[]) {
  return [...patients].sort(
    (left, right) => new Date(right.lastUpdated).getTime() - new Date(left.lastUpdated).getTime(),
  );
}

function upsertPatientBySessionId(
  existingPatients: Map<string, Patient>,
  nextRow: PatientRow,
) {
  const nextPatients = new Map(existingPatients);
  const { sessionId, ...patient } = mapRowToPatient(nextRow);
  nextPatients.set(sessionId, patient);
  return nextPatients;
}

export function useRealtimePatients() {
  const [patients, setPatients] = useState<Patient[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isConnected, setIsConnected] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const channelRef = useRef<ReturnType<typeof supabase.channel> | null>(null);
  const patientsBySessionRef = useRef<Map<string, Patient>>(new Map());

  useEffect(() => {
    let isActive = true;

    async function loadInitialPatients() {
      setIsLoading(true);

      const { data, error: fetchError } = await supabase
        .from("patients")
        .select("*")
        .not("status", "is", null)
        .order("last_updated", { ascending: false });

      if (!isActive) {
        return;
      }

      if (fetchError) {
        setError(fetchError.message);
        setIsLoading(false);
        return;
      }

      const nextPatientsBySession = new Map<string, Patient>();

      for (const row of (data as PatientRow[] | null) ?? []) {
        const { sessionId, ...patient } = mapRowToPatient(row);
        nextPatientsBySession.set(sessionId, patient);
      }

      patientsBySessionRef.current = nextPatientsBySession;
      setPatients(sortPatientsByLastUpdatedDesc(Array.from(nextPatientsBySession.values())));
      setError(null);
      setIsLoading(false);
    }

    void loadInitialPatients();

    const channel = supabase
      .channel("staff-patients-realtime")
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "patients",
        },
        (payload) => {
          if (!isActive) {
            return;
          }

          const nextRow = payload.new as PatientRow;
          patientsBySessionRef.current = upsertPatientBySessionId(patientsBySessionRef.current, nextRow);
          setPatients(
            sortPatientsByLastUpdatedDesc(Array.from(patientsBySessionRef.current.values())),
          );
        },
      )
      .on(
        "postgres_changes",
        {
          event: "UPDATE",
          schema: "public",
          table: "patients",
        },
        (payload) => {
          if (!isActive) {
            return;
          }

          const nextRow = payload.new as PatientRow;
          patientsBySessionRef.current = upsertPatientBySessionId(patientsBySessionRef.current, nextRow);
          setPatients(
            sortPatientsByLastUpdatedDesc(Array.from(patientsBySessionRef.current.values())),
          );
        },
      )
      .subscribe((subscriptionStatus: RealtimeSubscriptionStatus) => {
        if (!isActive) {
          return;
        }

        setIsConnected(subscriptionStatus === "SUBSCRIBED");
      });

    channelRef.current = channel;

    return () => {
      isActive = false;
      setIsConnected(false);

      if (channelRef.current) {
        void supabase.removeChannel(channelRef.current);
        channelRef.current = null;
      }
    };
  }, []);

  return useMemo(
    () => ({
      patients,
      isLoading,
      isConnected,
      error,
    }),
    [patients, isLoading, isConnected, error],
  );
}