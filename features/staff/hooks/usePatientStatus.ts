"use client";

import { useEffect, useState } from "react";

import type { Patient } from "@/types/patient";

export type PatientDisplayStatus = Patient["status"];

function getDisplayStatus(lastUpdated: string, status: Patient["status"]) {
  if (status === "submitted") {
    return "submitted" as const;
  }

  const lastUpdatedAt = new Date(lastUpdated).getTime();
  const secondsSinceUpdate = Math.max(0, Math.floor((Date.now() - lastUpdatedAt) / 1000));

  if (Date.now() - lastUpdatedAt > 5000) {
    return "idle" as const;
  }

  return "active" as const;
}

export function usePatientStatus(lastUpdated: string, status: Patient["status"]) {
  const [displayStatus, setDisplayStatus] = useState<PatientDisplayStatus>(status);
  const [secondsSinceUpdate, setSecondsSinceUpdate] = useState(0);

  useEffect(() => {
    function updateStatus() {
      const lastUpdatedAt = new Date(lastUpdated).getTime();
      const nextSecondsSinceUpdate = Math.max(0, Math.floor((Date.now() - lastUpdatedAt) / 1000));

      setSecondsSinceUpdate(nextSecondsSinceUpdate);
      setDisplayStatus(getDisplayStatus(lastUpdated, status));
    }

    updateStatus();
    const intervalId = window.setInterval(updateStatus, 1000);

    return () => window.clearInterval(intervalId);
  }, [lastUpdated, status]);

  return {
    displayStatus,
    secondsSinceUpdate,
  };
}
