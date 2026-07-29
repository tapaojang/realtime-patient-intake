import { z } from "zod";

import type { PatientFormValues } from "@/types/patient";

// Names must be at least 2 characters and contain letters/spaces only.
const nameSchema = z
  .string()
  .trim()
  .min(2, "Must be at least 2 characters long")
  .regex(/^[\p{L}\s]+$/u, "Only letters and spaces are allowed");

// Thai mobile numbers must be local format (e.g. 0812345678) or +66 format.
const phoneSchema = z
  .string()
  .trim()
  .regex(/^(?:0[689]\d{8}|\+66[689]\d{8})$/, "Enter a valid Thai mobile number");

// Email must be a valid address so the staff dashboard can contact the patient.
const emailSchema = z.string().trim().email("Enter a valid email address");

// Date of birth must be a real past date and produce an age between 0 and 120 years.
const dateOfBirthSchema = z
  .string()
  .trim()
  .refine((value) => !Number.isNaN(Date.parse(value)), "Enter a valid ISO date")
  .refine((value) => {
    const birthDate = new Date(value);
    const today = new Date();
    const birthUTC = Date.UTC(
      birthDate.getUTCFullYear(),
      birthDate.getUTCMonth(),
      birthDate.getUTCDate(),
    );
    const todayUTC = Date.UTC(
      today.getUTCFullYear(),
      today.getUTCMonth(),
      today.getUTCDate(),
    );

    return birthUTC < todayUTC;
  }, "Date of birth must be in the past")
  .refine((value) => {
    const birthDate = new Date(value);
    const today = new Date();

    let age = today.getUTCFullYear() - birthDate.getUTCFullYear();
    const monthDelta = today.getUTCMonth() - birthDate.getUTCMonth();
    const dayDelta = today.getUTCDate() - birthDate.getUTCDate();

    if (monthDelta < 0 || (monthDelta === 0 && dayDelta < 0)) {
      age -= 1;
    }

    return age >= 0 && age <= 120;
  }, "Age must be between 0 and 120 years");

// Address is optional; normalize an empty textarea value to undefined and cap length at 200 chars.
const addressSchema = z.preprocess(
  (value) => (value === "" ? undefined : value),
  z.string().trim().max(200, "Address must be 200 characters or fewer").optional(),
);

export const patientFormSchema = z.object({
  firstName: nameSchema,
  lastName: nameSchema,
  phone: phoneSchema,
  email: emailSchema,
  dateOfBirth: dateOfBirthSchema,
  address: addressSchema,
});

export type PatientFormSchema = z.infer<typeof patientFormSchema>;

type Assert<T extends true> = T;
type IsExact<T, U> =
  (<G>() => G extends T ? 1 : 2) extends <G>() => G extends U ? 1 : 2
    ? (<G>() => G extends U ? 1 : 2) extends <G>() => G extends T ? 1 : 2
      ? true
      : false
    : false;

type _PatientFormSchemaMatchesValues = Assert<IsExact<PatientFormSchema, PatientFormValues>>;
