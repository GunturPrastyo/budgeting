import type { Metadata } from "next";
import { CalendarRange } from "lucide-react";
import { PeriodCard } from "@/components/features/periods/period-card";
import { PeriodFormDialog } from "@/components/features/periods/period-form-dialog";
import { EmptyState } from "@/components/features/shared/empty-state";
import { requireSessionUser } from "@/lib/session";
import { listUserPeriods } from "@/services/period.service";

export const metadata: Metadata = {
  title: "Kelola Periode",
};

export default async function PeriodsPage() {
  const user = await requireSessionUser();
  const periods = await listUserPeriods(user.id);

  const existingOptions = periods.map((p) => ({
    id: p.id,
    name: p.name,
    bucketNames: p.summary.buckets.map((b) => b.name),
  }));

  return (
    <div className="space-y-5">
      <div className="flex items-start justify-between gap-3">
        <div className="space-y-1">
          <h1 className="text-xl font-bold tracking-tight text-slate-950">
            Periode Anggaran
          </h1>
          <p className="text-xs text-slate-500">
            Kelola siklus bulanan atau periode gajian Anda.
          </p>
        </div>

        <PeriodFormDialog
          mode="create"
          existingPeriods={existingOptions}
          redirectOnCreate={true}
        />
      </div>

      {periods.length === 0 ? (
        <EmptyState
          icon={CalendarRange}
          title="Belum ada periode anggaran"
          description="Buat periode anggaran pertama Anda (misalnya Desember 2026) untuk mulai mencatat pemasukan dan kantong anggaran."
          action={
            <PeriodFormDialog mode="create" redirectOnCreate={true} />
          }
        />
      ) : (
        <div className="grid gap-3">
          {periods.map((period) => (
            <PeriodCard key={period.id} period={period} />
          ))}
        </div>
      )}
    </div>
  );
}
