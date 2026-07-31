import { Card, CardContent } from "@/components/ui/card";
import { ElementType, ReactNode } from "react";

interface StatCardProps {
  title: string;
  value: string | number;
  icon: ElementType;
  trend?: ReactNode; // supports both string like "+12%" or React icons/elements
  colorClass?: string;
}

export function StatCard({ title, value, icon: Icon, trend, colorClass }: StatCardProps) {
  return (
    <Card className="rounded-2xl border-border bg-card p-2 shadow-sm transition-all hover:shadow-md">
      <CardContent className="flex items-center justify-between px-2 py-1 sm:px-4">
        <div className="space-y-1">
          <p className="text-sm font-medium text-muted-foreground">{title}</p>
          <h3 className="text-2xl font-bold tracking-tight text-foreground">{value}</h3>
        </div>

        <div className="flex items-center gap-3">
          {trend && (
            <span className="hidden sm:inline-flex items-center text-xs font-medium text-emerald-600 bg-emerald-50 dark:bg-emerald-950/50 px-2.5 py-1 rounded-full">
              {trend}
            </span>
          )}

          <div className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl ${colorClass}`}>
            <Icon className="h-6 w-6" />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}