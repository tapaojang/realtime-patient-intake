"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, type SubmitHandler } from "react-hook-form";

import { patientFormSchema } from "@/lib/validations/patientSchema";
import {
  markPatientSubmitted,
  upsertPatientDraft,
} from "@/services/patientService";
import type { PatientFormValues } from "@/types/patient";

function normalizeDraftValues(values: PatientFormValues): Partial<PatientFormValues> {
  return Object.fromEntries(
    Object.entries(values).flatMap(([key, value]) => {
      if (value === "") {
        return [];
      }

      return [[key, value]];
    }),
  ) as Partial<PatientFormValues>;
}

export function usePatientForm() {
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [submitError, setSubmitError] = useState<string | undefined>();
  const sessionIdRef = useRef<string | null>(null);

  if (!sessionIdRef.current) {
    sessionIdRef.current = crypto.randomUUID();
  }

  const sessionId = sessionIdRef.current;

  const form = useForm<PatientFormValues, any, PatientFormValues>({
    resolver: zodResolver(patientFormSchema) as any,
    mode: "onChange",
    defaultValues: {
      firstName: "",
      lastName: "",
      phone: "",
      email: "",
      dateOfBirth: "",
      address: "",
    },
  });

  const { watch, handleSubmit, register, control, reset, formState } = form;
  const { errors, isValid, isSubmitting } = formState;

  const watchedValues = watch();
  const draftValues = useMemo(() => normalizeDraftValues(watchedValues), [watchedValues]);

  const partialValidation = useMemo(() => {
    return patientFormSchema.partial().safeParse(draftValues);
  }, [draftValues]);

  useEffect(() => {
    if (isSubmitted) {
      return;
    }

    if (Object.keys(draftValues).length === 0) {
      return;
    }

    if (!partialValidation.success) {
      return;
    }

    const timeoutId = window.setTimeout(() => {
      void upsertPatientDraft(sessionId, partialValidation.data).then((result) => {
        if (!result.success) {
          setSubmitError(result.error ?? "Failed to save patient draft");
          return;
        }

        setSubmitError(undefined);
      });
    }, 400);

    return () => window.clearTimeout(timeoutId);
  }, [draftValues, isSubmitted, partialValidation, sessionId]);

  const resetForm = useCallback(() => {
    setIsSubmitted(false);
    setSubmitError(undefined);
    reset();
  }, [reset]);

  const submitHandler: SubmitHandler<PatientFormValues> = async (values) => {
    setSubmitError(undefined);

    const result = await markPatientSubmitted(sessionId, values);

    if (!result.success) {
      setSubmitError(result.error ?? "Failed to submit patient form");
      return;
    }

    setIsSubmitted(true);
  };

  const onSubmit = handleSubmit(submitHandler);

  return {
    register,
    control,
    handleSubmit,
    errors,
    isValid,
    isSubmitting,
    isSubmitted,
    submitError,
    resetForm,
    onSubmit,
  };
}
