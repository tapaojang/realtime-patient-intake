import { StaffDashboard } from "@/features/staff/components";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
export default function StaffPage() {
  return (
    <main className="min-h-screen bg-background px-4 py-20 sm:px-6 lg:px-8">
      <div className="mx-auto flex w-full max-w-4xl flex-col gap-6">
        <header className="space-y-2">
            <Button variant="outline" size="lg" className="cursor-pointer">
                <Link
                        href="/"
                        className="inline-flex items-center gap-2 text-sm font-medium text-slate-500 transition-colors hover:text-primary"
                    >
                        <ArrowLeft className="h-4 w-4" />
                        Back to Home
                </Link>
            </Button>
          <h1 className="text-3xl font-semibold tracking-tight text-primary">
            Staff Dashboard 
          </h1>
        </header>

        <StaffDashboard />
      </div>
    </main>
  );
}
