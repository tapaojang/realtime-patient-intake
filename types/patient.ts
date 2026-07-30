export interface Patient {
  id: string;

  firstName: string;
  middleName?: string;
  lastName: string;

  dateOfBirth: string;
  gender: "male" | "female" | "other";

  phone: string;
  email: string;
  address: string;

  preferredLanguage?: string;
  nationality?: string;

  emergencyContactName?: string;
  emergencyContactRelationship?: string;

  religion?: string;

  status: "active" | "idle" | "submitted";
  lastUpdated: string;
}