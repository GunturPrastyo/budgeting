import type { Metadata } from "next";
import {
  AlertTriangle,
  CheckCircle2,
  Layers,
  PiggyBank,
  Wallet,
} from "lucide-react";
import { BucketCard } from "@/components/features/buckets/bucket-card";
import { BucketFormDialog } from "@/components/features/buckets/bucket-form-dialog";
import { IncomeFormDialog } from "@/components/features/incomes/income-form-dialog";
import { IncomeList } from "@/components/features/incomes/income-list";
import { OnboardingCard } from "@/components/features/periods/onboarding-card";
import { EmptyState } from "@/components/features/shared/empty-state";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { formatIDR, formatPeriodRangeID } from "@/lib/format";
import { requireSessionUser } from "@/lib/session";
import { getPeriodDashboardData } from "@/services/period.service";

export const metadata: Metadata = {
  title: "Alokasi Pos & Pemasukan",
};

type BucketsPageProps = {
  searchParams: Promise<{ periodId?: string }>;
};

export default async function BucketsPage({ searchParams }: BucketsPageProps) {
  const user = await requireSessionUser();
  const { periodId } = await searchParams;
  const data = await getPeriodDashboardData(user.id, periodId);

  if (!data.activePeriod || !data.summary) {
    return (
      <div className="py-4">
        <OnboardingCard />
      </div>
    );
  }

  const { activePeriod, summary } = data;
  const periodStartIso = activePeriod.startDate.toISOString();
  const periodEndIso = activePeriod.endDate.toISOString();
  const spendingBuckets = summary.buckets.filter((b) => b.type === "SPENDING");
  const savingBuckets = summary.buckets.filter((b) => b.type === "SAVING");

  const allocationPercent =
    summary.totalIncome > 0
      ? Math.round((summary.totalAllocated / summary.totalIncome) * 100)
      : summary.totalAllocated > 0
        ? 100
        : 0;
  const clampedAllocation = Math.min(100, Math.max(0, allocationPercent));

  const isOverAllocated = summary.unallocatedIncome < 0;
  const isFullyAllocated =
    summary.totalIncome > 0 && summary.unallocatedIncome === 0;

  return (
    <div className="space-y-7">
      {/* Page Header */}
      <div className="space-y-1">
        <h1 className="text-xl font-bold tracking-tight text-slate-50 sm:text-2xl">
          Alokasi Pos &amp; Pemasukan
        </h1>
        <p className="text-sm text-slate-400">
          {activePeriod.name} •{" "}
          {formatPeriodRangeID(activePeriod.startDate, activePeriod.endDate)}
        </p>
      </div>

      {/* Allocation Health Card */}
      <Card>
        <CardContent className="space-y-4 p-5">
          <div className="flex items-start justify-between gap-3">
            <div className="space-y-1">
              <p className="text-xs font-medium text-slate-400">
                Progres Alokasi Pemasukan
              </p>
              <p className="text-xl font-bold tracking-tight text-slate-50 tabular-nums sm:text-2xl">
                {formatIDR(summary.totalAllocated)}{" "}
                <span className="text-sm font-normal text-slate-400">
                  dari {formatIDR(summary.totalIncome)}
                </span>
              </p>
            </div>
            <span
              className={`rounded-full border px-3 py-1 text-xs font-semibold tabular-nums ${
                isOverAllocated
                  ? "border-rose-500/30 bg-rose-500/15 text-rose-300"
                  : isFullyAllocated
                    ? "border-emerald-500/30 bg-emerald-500/15 text-emerald-300"
                    : "border-slate-700 bg-slate-800 text-sky-300"
              }`}
            >
              {allocationPercent}%
            </span>
          </div>

          <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-800">
            <div
              className={`h-full rounded-full transition-all duration-300 ${
                isOverAllocated
                  ? "bg-rose-500"
                  : isFullyAllocated
                    ? "bg-emerald-400"
                    : "bg-sky-400"
              }`}
              style={{ width: `${clampedAllocation}%` }}
            />
          </div>

          <div className="flex items-center gap-2 text-xs sm:text-sm">
            {isOverAllocated ? (
              <>
                <AlertTriangle className="h-4 w-4 shrink-0 text-rose-400" />
                <span className="text-rose-300">
                  Alokasi melebihi pemasukan sebesar{" "}
                  <strong className="font-semibold text-rose-200 tabular-nums">
                    {formatIDR(Math.abs(summary.unallocatedIncome))}
                  </strong>
                  .
                </span>
              </>
            ) : isFullyAllocated ? (
              <>
                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
                <span className="text-emerald-300">
                  Seluruh pemasukan telah teralokasi (Rp 0 tersisa).
                </span>
              </>
            ) : (
              <span className="text-slate-300">
                Dana belum dialokasikan:{" "}
                <strong className="font-semibold text-sky-400 tabular-nums">
                  {formatIDR(summary.unallocatedIncome)}
                </strong>
              </span>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Section A: Incomes */}
      <section className="space-y-3.5">
        <div className="flex items-center justify-between gap-3">
          <div className="space-y-0.5">
            <div className="flex items-center gap-2">
              <h2 className="text-base font-bold tracking-tight text-slate-50 sm:text-lg">
                Sumber Pemasukan
              </h2>
              <span className="rounded-full bg-slate-800 px-2.5 py-0.5 text-xs font-semibold text-slate-200 tabular-nums">
                {activePeriod.incomes.length}
              </span>
            </div>
            <p className="text-xs text-slate-400 tabular-nums">
              Total masuk:{" "}
              <span className="font-medium text-emerald-400">
                {formatIDR(summary.totalIncome)}
              </span>
            </p>
          </div>
          <IncomeFormDialog mode="create" periodId={activePeriod.id} />
        </div>

        <IncomeList periodId={activePeriod.id} incomes={activePeriod.incomes} />
      </section>

      <Separator className="bg-slate-800/80" />

      {/* Section B: Buckets */}
      <section className="space-y-5">
        <div className="flex items-center justify-between gap-3">
          <div className="space-y-0.5">
            <div className="flex items-center gap-2">
              <h2 className="text-base font-bold tracking-tight text-slate-50 sm:text-lg">
                Daftar Pos Anggaran
              </h2>
              <span className="rounded-full bg-slate-800 px-2.5 py-0.5 text-xs font-semibold text-slate-200 tabular-nums">
                {summary.buckets.length}
              </span>
            </div>
            <p className="text-xs text-slate-400">
              Pilih pos untuk melihat detail pengeluaran atau mengubah nominal
              alokasi.
            </p>
          </div>
          <BucketFormDialog
            mode="create"
            periodId={activePeriod.id}
            unallocatedIncome={summary.unallocatedIncome}
          />
        </div>

        {summary.buckets.length === 0 ? (
          <EmptyState
            icon={Layers}
            title="Belum ada pos anggaran"
            description="Buat pos seperti Uang Makan, Kebutuhan Rumah, atau Nabung untuk membagi pemasukan Anda."
            action={
              <BucketFormDialog
                mode="create"
                periodId={activePeriod.id}
                unallocatedIncome={summary.unallocatedIncome}
              />
            }
          />
        ) : (
          <div className="space-y-6">
            <div className="space-y-3">
              <div className="flex items-center justify-between px-1">
                <h3 className="flex items-center gap-2 text-xs font-semibold tracking-wider text-slate-400 uppercase">
                  <Wallet className="h-3.5 w-3.5 text-slate-400" />
                  <span>Pos Belanja ({spendingBuckets.length})</span>
                </h3>
                <span className="text-xs font-semibold text-slate-200 tabular-nums">
                  {formatIDR(summary.totalSpendingAllocated)}
                </span>
              </div>
              {spendingBuckets.length === 0 ? (
                <EmptyState
                  icon={Wallet}
                  title="Belum ada Pos Belanja"
                  description="Tentukan sendiri pos pengeluaran sesuai kebutuhan Anda dari sisa dana yang belum dialokasikan."
                  action={
                    <BucketFormDialog
                      mode="create"
                      periodId={activePeriod.id}
                      unallocatedIncome={summary.unallocatedIncome}
                    />
                  }
                />
              ) : (
                <div className="grid gap-3.5">
                  {spendingBuckets.map((bucket) => (
                    <BucketCard
                      key={bucket.id}
                      bucket={bucket}
                      dayStatus={summary.dayStatus}
                      periodStartIso={periodStartIso}
                      periodEndIso={periodEndIso}
                    />
                  ))}
                </div>
              )}
            </div>

            {savingBuckets.length > 0 && (
              <div className="space-y-3">
                <div className="flex items-center justify-between px-1">
                  <h3 className="flex items-center gap-2 text-xs font-semibold tracking-wider text-emerald-400 uppercase">
                    <PiggyBank className="h-3.5 w-3.5" />
                    <span>Pos Tabungan ({savingBuckets.length})</span>
                  </h3>
                  <span className="text-xs font-semibold text-emerald-400 tabular-nums">
                    {formatIDR(summary.totalSavingAllocated)}
                  </span>
                </div>
                <div className="grid gap-3.5">
                  {savingBuckets.map((bucket) => (
                    <BucketCard
                      key={bucket.id}
                      bucket={bucket}
                      dayStatus={summary.dayStatus}
                      periodStartIso={periodStartIso}
                      periodEndIso={periodEndIso}
                    />
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </section>
    </div>
  );
}
