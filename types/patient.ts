export interface Patient {
  id: string;
  firstName: string;
  lastName: string;
  phone: string;
  email: string;
  dateOfBirth: string;
  address?: string;
  status: "active" | "idle" | "submitted";
  lastUpdated: string;
}

export type PatientFormValues = Omit<Patient, "id" | "status" | "lastUpdated">;
