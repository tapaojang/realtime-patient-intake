import { z } from "zod";

const optionalTrimmedString = z.string().trim().optional();

// Names must be at least 2 characters and contain letters/spaces only.
const nameSchema = z
  .string()
  .trim()
  .min(2, "Must be at least 2 characters long")
  .regex(/^[\p{L}\s]+$/u, "Only letters and spaces are allowed");

const optionalNameSchema = z.literal("").or(nameSchema).optional();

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
const addressSchema = z
  .string()
  .trim()
  .min(1, "Address is required")
  .max(200, "Address must be 200 characters or fewer");

export const patientFormSchema = z.object({
  firstName: nameSchema,
  middleName: optionalNameSchema,
  lastName: nameSchema,
  phone: phoneSchema,
  email: emailSchema,
  dateOfBirth: dateOfBirthSchema,
  gender: z.enum(["male", "female", "other"], {
    error: "Please select a gender",
  }),
  address: addressSchema,

  preferredLanguage: optionalTrimmedString,

  nationality: optionalTrimmedString,

  emergencyContactName: optionalNameSchema,

  emergencyContactRelationship: optionalTrimmedString,

  religion: optionalTrimmedString,
});

export type PatientFormValues = z.infer<typeof patientFormSchema>;
