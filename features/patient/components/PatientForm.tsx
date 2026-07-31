"use client";

import { useState, type TextareaHTMLAttributes } from "react";

import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { usePatientForm } from "@/features/patient/hooks";

import { ChevronDown, CalendarIcon, CheckCircle2 } from "lucide-react";
import { FormInput, Alert  } from "@/features/patient/components";

import { cn } from "@/lib/utils"; 
import { format } from "date-fns";

type Gender = "male" | "female" | "other";

const genderOptions: Array<{ value: Gender; label: string }> = [
  { value: "male", label: "Male" },
  { value: "female", label: "Female" },
  { value: "other", label: "Other" },
];

const languageOptions = ["English", "Thai", "Chinese", "Japanese", "Korean", "Other"];

const religionOptions = [
  "Buddhism",
  "Christianity",
  "Islam",
  "Hinduism",
  "Judaism",
  "Sikhism",
  "No Religion",
  "Other",
];

const countryCodeOptions = [
  { value: "+66", label: "🇹🇭 +66" },
  { value: "+1", label: "🇺🇸 +1" },
  { value: "+44", label: "🇬🇧 +44" },
  { value: "+65", label: "🇸🇬 +65" },
  { value: "+81", label: "🇯🇵 +81" },
];

const inputClassName =
  "rounded-xl border-border bg-card px-4 py-3 text-base sm:text-sm text-foreground placeholder:text-foreground/40 focus:border-primary focus:ring-primary/15";
const labelClassName = "block text-sm font-medium text-foreground mb-1.5";
const sectionDividerClassName = "h-px w-full bg-border my-6";

function Required() {
  return <span className="ml-1 text-red-500">*</span>;
}

function SectionHeader({ title, description }: { title: string; description: string }) {
  return (
    <div className="space-y-1 sm:space-y-1.5">
      <h3 className="text-base sm:text-lg font-semibold tracking-tight text-foreground">{title}</h3>
      <p className="text-xs sm:text-sm leading-relaxed text-foreground/70">{description}</p>
    </div>
  );
}

function FieldError({ message }: { message?: string }) {
  if (!message) {
    return null;
  }

  return (
    <p role="alert" className="mt-1.5 text-xs sm:text-sm text-red-600">
      {message}
    </p>
  );
}

function SegmentedGender({ value, onChange }: { value: Gender; onChange: (value: Gender) => void }) {
  return (
    <div className="grid grid-cols-3 gap-2 p-1 bg-muted/40 rounded-xl border border-border">
      {genderOptions.map((option) => {
        const isSelected = value === option.value;

        return (
          <button
            key={option.value}
            type="button"
            role="radio"
            aria-checked={isSelected}
            onClick={() => onChange(option.value)}
            className={[
              "rounded-lg px-3 py-2.5 text-xs sm:text-sm font-medium transition focus:outline-none focus:ring-2 focus:ring-primary/15 min-h-10 flex items-center justify-center cursor-pointer ",
              isSelected
                ? "border-primary bg-primary text-primary-foreground shadow-sm"
                : "border-transparent bg-background text-foreground hover:border-primary/50",
            ].join(" ")}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}

function ThemeSelect({
  label,
  required,
  options,
  placeholder,
  register
}: {
  label: string;
  required?: boolean;
  options: string[];
  placeholder: string;
  register?: ReturnType<typeof usePatientForm>["register"] extends (...args: any) => infer R ? R : never;
}) {
  return (
    <div className="w-full">
      <label className={labelClassName}>
        {label}
        {required ? <Required /> : null}
      </label>

      <div className="relative">
        <select
          {...register}
          className="h-11 w-full appearance-none rounded-xl border border-border bg-card pl-3 pr-10 text-base sm:text-sm text-foreground outline-none transition cursor-pointer focus:border-primary focus:ring-4 focus:ring-primary/15"
        >
          <option value="">{placeholder}</option>

          {options.map((option) => (
            <option
              key={option}
              value={option.toLowerCase().replace(/\s+/g, "-")}
            >
              {option}
            </option>
          ))}
        </select>

        <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
      </div>
    </div>
  );
}

function ThemeTextarea({
  label,
  required,
  error,
  ...props
}: TextareaHTMLAttributes<HTMLTextAreaElement> & {
  label: string;
  required?: boolean;
  error?: string;
}) {
  return (
    <div className="w-full">
      <label className={labelClassName}>
        {label}
        {required ? <Required /> : null}
      </label>

      <textarea
        {...props}
        className="mt-1 block w-full rounded-xl border border-border bg-card p-3 text-base sm:text-sm text-foreground outline-none transition placeholder:text-foreground/40 focus:border-primary focus:ring-4 focus:ring-primary/15"
      />

      <FieldError message={error} />
    </div>
  );
}

export function PatientForm() {
  const {
    register,
    watch,
    setValue,
    errors,
    isValid,
    isSubmitting,
    isSubmitted,
    submitError,
    resetForm,
    onSubmit,
  } = usePatientForm();

  const gender = watch("gender");
  const [countryCode, setCountryCode] = useState("+66");

  if (isSubmitted) {
    return (
      <div className="mx-auto max-w-4xl p-2 sm:p-5 space-y-5">
        <div
          className="rounded-3xl border-emerald-200 bg-emerald-50 dark:border-emerald-900 dark:bg-emerald-950 p-6 flex flex-col items-center text-center space-y-3 shadow-sm"
        >
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-emerald-100 dark:bg-emerald-900 text-emerald-600 dark:text-emerald-400">
            <CheckCircle2 className="h-6 w-6" />
          </div>
          
          <div className="space-y-1">
            <h5 className="text-base font-bold text-emerald-900 dark:text-emerald-100">
              Registration Submitted
            </h5>
            <p className="text-xs sm:text-sm text-emerald-800 dark:text-emerald-200 leading-relaxed max-w-md">
              Thank you. Your patient registration has been submitted successfully.
            </p>
          </div>
        </div>

        <div className="flex justify-center">
          <Button
            type="button"
            variant="secondary"
            onClick={resetForm}
            className="min-h-12 w-full sm:w-auto rounded-xl border-border bg-card px-6 text-foreground cursor-pointer hover:bg-foreground hover:text-white"
          >
            Register Another Patient
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-3xl p-4  ">
      <form className="space-y-6" onSubmit={onSubmit} noValidate>
        {submitError ? (
          <Alert
            variant="error"
            title="Submission Failed"
            className="border-border bg-card text-foreground"
          >
            {submitError}
          </Alert>
        ) : null}

        <section className="space-y-4 sm:space-y-5">
          <SectionHeader
            title="Personal Information"
            description="Tell us a little about the patient so we can prepare the registration record."
          />

          <div className="grid grid-cols-1 gap-4 sm:gap-5 md:grid-cols-2">
            <FormInput
              label={
                <>
                  First Name
                  <Required />
                </>
              }
              placeholder="Enter first name"
              autoComplete="given-name"
              {...register("firstName")}
              error={errors.firstName?.message}
              className={inputClassName}
            />

            <FormInput
              label="Middle Name"
              placeholder="Enter middle name"
              autoComplete="additional-name"
              {...register("middleName")}
              error={errors.middleName?.message}
              className={inputClassName}
            />

            <FormInput
              label={
                <>
                  Last Name
                  <Required />
                </>
              }
              placeholder="Enter last name"
              autoComplete="family-name"
              {...register("lastName")}
              error={errors.lastName?.message}
              className={inputClassName}
            />

            <div className="flex flex-col -mt-1">
              <label className={labelClassName}>
                Date of Birth
                <Required />
              </label>

              <Popover>
                <PopoverTrigger
                  render={
                    <Button
                      type="button"
                      variant="outline"
                      className={cn(
                        "h-11 w-full justify-start rounded-xl border-border bg-card px-4 text-left font-normal cursor-pointer",
                        !watch("dateOfBirth") && "text-foreground/40"
                      )}
                    >
                      <CalendarIcon className="mr-2 h-4 w-4 opacity-50" />

                      {watch("dateOfBirth")
                        ? format(new Date(watch("dateOfBirth")), "PPP")
                        : "Pick a date of birth"}
                    </Button>
                  }
                />
                
                <PopoverContent className="w-auto p-3" align="start">
                  <Calendar
                    mode="single"
                    selected={watch("dateOfBirth") ? new Date(watch("dateOfBirth")) : undefined}
                    onSelect={(date) => {
                      if (date) {
                        const formattedDate = format(date, "yyyy-MM-dd");
                        setValue("dateOfBirth", formattedDate, {
                          shouldDirty: true,
                          shouldTouch: true,
                          shouldValidate: true,
                        });
                      }
                    }}
                    captionLayout="dropdown"
                    disabled={(date) =>
                      date > new Date() || date < new Date("1900-01-01")
                    }
                  />
                </PopoverContent>
              </Popover>

              <FieldError message={errors.dateOfBirth?.message} />
              
              <input type="hidden" {...register("dateOfBirth")} />
            </div>

            <div className="md:col-span-2">
              <label className={labelClassName}>
                Gender
                <Required />
              </label>

              <div role="radiogroup" aria-label="Gender">
                <SegmentedGender
                  value={gender}
                  onChange={(value) =>
                    setValue("gender", value, {
                      shouldDirty: true,
                      shouldTouch: true,
                      shouldValidate: true,
                    })
                  }
                />
                <input type="hidden" {...register("gender")} />
              </div>
            </div>

            <ThemeSelect
              label="Preferred Language"
              options={languageOptions}
              placeholder="Select preferred language"
              register={register("preferredLanguage")}
            />

            <FormInput
              label="Nationality"
              placeholder="Enter nationality"
              autoComplete="country-name"
              {...register("nationality")}
              error={errors.nationality?.message}
              className={inputClassName}
            />

            <ThemeSelect
              label="Religion"
              options={religionOptions}
              placeholder="Select religion"
              register={register("religion")}
            />
          </div>
        </section>

        <div className={sectionDividerClassName} />

        <section className="space-y-4 sm:space-y-5">
          <SectionHeader
            title="Contact Information"
            description="Provide the patient's contact details so the team can reach them quickly."
          />

          <div className="space-y-4">
            <div>
              <label className={labelClassName}>
                Phone Number
                <Required />
              </label>

              <div className="grid h-11 grid-cols-[6.5rem_minmax(0,1fr)] sm:grid-cols-[7.5rem_minmax(0,1fr)] overflow-hidden rounded-xl border border-border bg-card shadow-sm focus-within:border-primary focus-within:ring-4 focus-within:ring-primary/15">
                <div className="relative flex items-center border-r border-border">
                  <select
                    value={countryCode}
                    onChange={(event) => setCountryCode(event.target.value)}
                    aria-label="Country code"
                    className="h-full w-full appearance-none bg-card pl-2 sm:pl-3 pr-7 sm:pr-8 text-xs sm:text-sm text-foreground outline-none cursor-pointer"
                  >
                    {countryCodeOptions.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>

                  <ChevronDown className="pointer-events-none absolute right-2 sm:right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-foreground/50" />
                </div>

                <input
                  type="tel"
                  inputMode="tel"
                  autoComplete="tel"
                  aria-invalid={errors.phone ? "true" : "false"}
                  aria-describedby={errors.phone ? "phone-error" : undefined}
                  placeholder={
                    countryCode === "+66"
                      ? "0812345678"
                      : "Enter phone number"
                  }
                  {...register("phone")}
                  className="h-full min-w-0 bg-card px-3 sm:px-4 text-base sm:text-sm text-foreground outline-none placeholder:text-foreground/40"
                />
              </div>

              <FieldError message={errors.phone?.message} />
            </div>

            <FormInput
              label={
                <>
                  Email
                  <Required />
                </>
              }
              type="email"
              placeholder="name@example.com"
              autoComplete="email"
              {...register("email")}
              error={errors.email?.message}
              className={inputClassName}
            />

            <ThemeTextarea
              label="Address"
              required
              rows={4}
              placeholder="Enter the patient's current address"
              {...register("address")}
              error={errors.address?.message}
            />
          </div>
        </section>

        <div className={sectionDividerClassName} />

        <section>
          <div className="space-y-4 sm:space-y-5">
            <SectionHeader
              title="Emergency Contact (Optional)"
              description="Add a contact person in case the care team needs to reach someone urgently."
            />

            <div className="rounded-2xl border border-border bg-background/60 p-4 sm:p-5">
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <FormInput
                  label="Contact Name"
                  placeholder="Enter emergency contact name"
                  autoComplete="name"
                  {...register("emergencyContactName")}
                  className={inputClassName}
                />

                <FormInput
                  label="Relationship"
                  placeholder="e.g. Parent, Spouse, Sibling"
                  {...register("emergencyContactRelationship")}
                  className={inputClassName}
                />
              </div>
            </div>
          </div>
        </section>
        
        <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-2 text-xs sm:text-[13px]">
          <p className="font-medium text-foreground">
            <span className="text-red-500">*</span> Required fields
          </p>
          <p className="text-slate-400">
            Please complete the required fields before submitting.
          </p>
        </div>

        <Button
          type="submit"
          loading={isSubmitting}
          disabled={!isValid}
          className="h-12 w-full rounded-xl bg-primary px-6 text-sm sm:text-[14px] font-semibold text-primary-foreground hover:bg-primary-hover disabled:cursor-not-allowed disabled:bg-primary/70 transition-all cursor-pointer"
        >
          Submit Registration
        </Button>
      </form>
    </div>
  );
}