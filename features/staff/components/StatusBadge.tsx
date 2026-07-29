import type { Patient } from "@/types/patient";

type StatusBadgeProps = {
  status: Patient["status"];
};

const statusConfig: Record<
  Patient["status"],
  {
    label: string;
    badgeClass: string;
    dotClass: string;
  }
> = {
  active: {
    label: "Active",
    badgeClass: "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200",
    dotClass: "bg-emerald-500",
  },
  idle: {
    label: "Idle",
    badgeClass: "bg-amber-50 text-amber-700 ring-1 ring-amber-200",
    dotClass: "bg-amber-500",
  },
  submitted: {
    label: "Submitted",
    badgeClass: "bg-sky-50 text-sky-700 ring-1 ring-sky-200",
    dotClass: "bg-sky-500",
  },
};

export function StatusBadge({ status }: StatusBadgeProps) {
  const config = statusConfig[status];

  return (
    <span
      className={`inline-flex items-center gap-2 rounded-full px-2.5 py-1 text-xs font-medium ${config.badgeClass}`}
    >
      <span
        className={`h-2 w-2 rounded-full ${config.dotClass}`}
        aria-hidden="true"
      />
      <span>{config.label}</span>
    </span>
  );
}