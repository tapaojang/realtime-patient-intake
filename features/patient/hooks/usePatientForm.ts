"use client";

import { useCallback, useEffect, useMemo, useState } from "react";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, useWatch, type SubmitHandler } from "react-hook-form";

import { patientFormSchema } from "@/lib/validations/patientSchema";
import {
  markPatientSubmitted,
  upsertPatientDraft,
} from "@/features/patient/services/patientService";
import type { PatientFormValues } from "@/lib/validations/patientSchema";

function normalizeValues<T extends Record<string, unknown>>(
  values: T,
): Partial<T> {
  return Object.fromEntries(
    Object.entries(values).flatMap(([key, value]) => {
      if (value === "") {
        return [];
      }

      return [[key, value]];
    }),
  ) as Partial<T>;
}

export function usePatientForm() {
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [submitError, setSubmitError] = useState<string>();

  const [sessionId, setSessionId] = useState(() => crypto.randomUUID());

  const form = useForm<PatientFormValues>({
    resolver: zodResolver(patientFormSchema),
    mode: "onChange",
    defaultValues: {
      firstName: "",
      middleName: "",
      lastName: "",
 
      dateOfBirth: "",
      gender: "male",
 
      phone: "",
      email: "",
      address: "",
 
      preferredLanguage: "",
      nationality: "",
 
      emergencyContactName: "",
      emergencyContactRelationship: "",
 
      religion: "",
    },
  });

  const {
    watch,
    setValue,
    handleSubmit,
    register,
    control,
    reset,
    formState,
  } = form;

  const { errors, isValid, isSubmitting, isDirty } = formState;

  const watchedValues = useWatch({ control });

  const draftValues = useMemo(
    () => normalizeValues(watchedValues),
    [watchedValues],
  );

  const partialValidation = useMemo(
    () => patientFormSchema.partial().safeParse(draftValues),
    [draftValues],
  );

  useEffect(() => {
    if (!isDirty) return;
    if (isSubmitted) return;
    if (Object.keys(draftValues).length === 0) return;
    if (!partialValidation.success) return;
 
    const timeoutId = window.setTimeout(() => {
      void upsertPatientDraft(sessionId, partialValidation.data).then(
        (result) => {
          if (!result.success) {
            setSubmitError(result.error ?? "Failed to save patient draft");
            return;
          }
 
          setSubmitError(undefined);
        },
      );
    }, 400);
 
    return () => window.clearTimeout(timeoutId);
  }, [draftValues, partialValidation, isSubmitted, sessionId, isDirty]);
 
  const resetForm = useCallback(() => {
      setIsSubmitted(false);
      setSubmitError(undefined);
      setSessionId(crypto.randomUUID());
      reset();
    }, [reset]);

  const submitHandler: SubmitHandler<PatientFormValues> = async (values) => {
    setSubmitError(undefined);
 
    const normalizedValues = normalizeValues(values);
 
    const result = await markPatientSubmitted(
      sessionId,
      normalizedValues as PatientFormValues,
    );
 
    if (!result.success) {
      setSubmitError(result.error ?? "Failed to submit patient form");
      return;
    }
 
    setIsSubmitted(true);
  };

  return {
    register,
    control,
    watch,
    setValue,
    handleSubmit,
    errors,
    isValid,
    isSubmitting,
    isSubmitted,
    submitError,
    resetForm,
    onSubmit: handleSubmit(submitHandler),
  };
}