"use client";

import { forwardRef, type TextareaHTMLAttributes } from "react";

import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

type FormTextareaProps = TextareaHTMLAttributes<HTMLTextAreaElement> & {
  label: string;
  error?: string;
  helperText?: string;
};

export const FormTextarea = forwardRef<
  HTMLTextAreaElement,
  FormTextareaProps
>(function FormTextarea(
  { label, error, helperText, id, className, ...props },
  ref,
) {
  const textareaId = id ?? props.name;
  const errorId = error ? `${textareaId}-error` : undefined;
  const helperId = helperText ? `${textareaId}-helper` : undefined;

  const describedBy =
    [helperId, errorId].filter(Boolean).join(" ") || undefined;

  return (
    <div className="space-y-2">
      <Label htmlFor={textareaId}>{label}</Label>

      <Textarea
        ref={ref}
        id={textareaId}
        aria-invalid={!!error}
        aria-describedby={describedBy}
        className={className}
        {...props}
      />

      {helperText && (
        <p
          id={helperId}
          className="text-sm text-muted-foreground"
        >
          {helperText}
        </p>
      )}

      {error && (
        <p
          id={errorId}
          role="alert"
          className="text-sm font-medium text-destructive"
        >
          {error}
        </p>
      )}
    </div>
  );
});

FormTextarea.displayName = "FormTextarea";