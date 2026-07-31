"use client";

import type { HTMLAttributes, ReactNode } from "react";
import {
  CheckCircle2,
  AlertCircle,
  Info,
} from "lucide-react";

import {
  Alert as ShadcnAlert,
  AlertTitle,
  AlertDescription,
} from "../../../components/ui/alert";

type AlertVariant = "success" | "error" | "info";

type AlertProps = HTMLAttributes<HTMLDivElement> & {
  variant?: AlertVariant;
  title?: string;
  children: ReactNode;
};

const variantStyles: Record<AlertVariant, string> = {
  success:
    "border-emerald-200 bg-emerald-50 text-emerald-900 dark:border-emerald-900 dark:bg-emerald-950/30 dark:text-emerald-100",
  error:
    "border-red-200 bg-red-50 text-red-900 dark:border-red-900 dark:bg-red-950/30 dark:text-red-100",
  info:
    "border-sky-200 bg-sky-50 text-sky-900 dark:border-sky-900 dark:bg-sky-950/30 dark:text-sky-100",
};

const variantIcons = {
  success: CheckCircle2,
  error: AlertCircle,
  info: Info,
};

export function Alert({
  variant = "info",
  title,
  children,
  className = "",
  ...props
}: AlertProps) {
  const Icon = variantIcons[variant];

  return (
    <ShadcnAlert
      role={variant === "error" ? "alert" : "status"}
      className={`${variantStyles[variant]} ${className}`}
      {...props}
    >
      <Icon className="h-4 w-4" />

      {title && <AlertTitle>{title}</AlertTitle>}

      <AlertDescription>{children}</AlertDescription>
    </ShadcnAlert>
  );
}