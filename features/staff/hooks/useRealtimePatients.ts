"use client";

import { useEffect, useMemo, useRef, useState } from "react";

import { supabase } from "@/lib/supabase/client";
import type { Patient } from "@/types/patient";

type RealtimeSubscriptionStatus = "SUBSCRIBED" | "TIMED_OUT" | "CLOSED" | "CHANNEL_ERROR";

type PatientRow = Patient & {
  session_id: string;
};

function sortPatientsByLastUpdatedDesc(patients: Patient[]) {
  return [...patients].sort(
    (left, right) => new Date(right.lastUpdated).getTime() - new Date(left.lastUpdated).getTime(),
  );
}

function upsertPatientBySessionId(existingPatients: Map<string, Patient>, nextPatient: PatientRow) {
  const nextPatients = new Map(existingPatients);
  nextPatients.set(nextPatient.session_id, {
    id: nextPatient.id,
    firstName: nextPatient.firstName,
    lastName: nextPatient.lastName,
    phone: nextPatient.phone,
    email: nextPatient.email,
    dateOfBirth: nextPatient.dateOfBirth,
    address: nextPatient.address,
    status: nextPatient.status,
    lastUpdated: nextPatient.lastUpdated,
    middleName: nextPatient.middleName,
    gender: nextPatient.gender,
    preferredLanguage: nextPatient.preferredLanguage,
    nationality: nextPatient.nationality,
    emergencyContactName: nextPatient.emergencyContactName,
    emergencyContactRelationship: nextPatient.emergencyContactRelationship,
    religion: nextPatient.religion,
  });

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
        .order("lastUpdated", { ascending: false });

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
        nextPatientsBySession.set(row.session_id, {
          id: row.id,
          firstName: row.firstName,
          lastName: row.lastName,
          phone: row.phone,
          email: row.email,
          dateOfBirth: row.dateOfBirth,
          address: row.address,
          status: row.status,
          lastUpdated: row.lastUpdated,
          middleName: row.middleName,
            gender: row.gender,
            preferredLanguage: row.preferredLanguage,
            nationality: row.nationality,
            emergencyContactName: row.emergencyContactName,
            emergencyContactRelationship: row.emergencyContactRelationship,
            religion: row.religion,
        });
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

          const nextPatient = payload.new as PatientRow;
          patientsBySessionRef.current = upsertPatientBySessionId(patientsBySessionRef.current, nextPatient);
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

          const nextPatient = payload.new as PatientRow;
          patientsBySessionRef.current = upsertPatientBySessionId(patientsBySessionRef.current, nextPatient);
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
