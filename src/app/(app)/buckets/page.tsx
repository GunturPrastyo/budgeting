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
import { CarryOverCard } from "@/components/features/periods/carry-over-card";
import { OnboardingCard } from "@/components/features/periods/onboarding-card";
import { EmptyState } from "@/components/features/shared/empty-state";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { formatIDR, formatPeriodRangeID } from "@/lib/format";
import { requireSessionUser } from "@/lib/session";
import { getPeriodDashboardData } from "@/services/period.service";

export const metadata: Metadata = {
  title: "Kantong & Pemasukan",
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
    summary.totalAvailable > 0
      ? Math.round((summary.totalAllocated / summary.totalAvailable) * 100)
      : summary.totalAllocated > 0
        ? 100
        : 0;
  const clampedAllocation = Math.min(100, Math.max(0, allocationPercent));

  const isOverAllocated = summary.unallocatedIncome < 0;
  const isFullyAllocated =
    summary.totalAvailable > 0 && summary.unallocatedIncome === 0;

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="space-y-1">
        <h1 className="text-xl font-bold tracking-tight text-slate-950">
          Kantong &amp; Pemasukan
        </h1>
        <p className="text-xs text-slate-500">
          {activePeriod.name}
          <span className="mx-1.5 text-slate-300">|</span>
          {formatPeriodRangeID(activePeriod.startDate, activePeriod.endDate)}
        </p>
      </div>

      {/* Allocation Health Card */}
      <Card className="border-slate-200/80 bg-white shadow-[0_6px_20px_-12px_rgba(15,23,42,0.12)]">
        <CardContent className="space-y-3.5 p-4">
          <div className="flex flex-col gap-2">
            <div className="space-y-0.5">
              <p className="text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
                Progres Alokasi Pemasukan
              </p>
              <p className="text-xl font-bold tracking-tight text-slate-950 tabular-nums">
                {formatIDR(summary.totalAllocated)}{" "}
                <span className="text-xs font-medium text-slate-400">
                  / {formatIDR(summary.totalAvailable)}
                </span>
              </p>
            </div>
            <span
              className={`self-end rounded-full border px-2.5 py-0.5 text-[11px] font-bold tabular-nums ${
                isOverAllocated
                  ? "border-rose-200 bg-rose-50 text-rose-700"
                  : isFullyAllocated
                    ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                    : "border-slate-200 bg-slate-100 text-slate-700"
              }`}
            >
              {allocationPercent}% teralokasi
            </span>
          </div>

          <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
            <div
              className={`h-full rounded-full transition-all duration-300 ${
                isOverAllocated
                  ? "bg-rose-600"
                  : isFullyAllocated
                    ? "bg-emerald-600"
                    : "bg-slate-900"
              }`}
              style={{ width: `${clampedAllocation}%` }}
            />
          </div>

          <div
            className={`flex items-center gap-2 rounded-xl px-3 py-2 text-xs ${
              isOverAllocated
                ? "bg-rose-50 text-rose-700"
                : isFullyAllocated
                  ? "bg-emerald-50 text-emerald-700"
                  : "bg-slate-50 text-slate-600"
            }`}
          >
            {isOverAllocated ? (
              <>
                <AlertTriangle className="h-4 w-4 shrink-0 text-rose-600" />
                <span>
                  Alokasi melebihi pemasukan sebesar{" "}
                  <strong className="font-semibold tabular-nums">
                    {formatIDR(Math.abs(summary.unallocatedIncome))}
                  </strong>
                  .
                </span>
              </>
            ) : isFullyAllocated ? (
              <>
                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                <span className="font-medium">
                  Seluruh pemasukan telah teralokasi (Rp 0 tersisa).
                </span>
              </>
            ) : (
              <span>
                Dana siap dialokasikan{" "}
                <span className="mx-1 text-slate-300">|</span>
                <strong className="font-bold text-slate-900 tabular-nums">
                  {formatIDR(summary.unallocatedIncome)}
                </strong>
              </span>
            )}
          </div>
        </CardContent>
      </Card>

      {summary.carryIn && <CarryOverCard carryIn={summary.carryIn} />}

      {/* Section A: Incomes */}
      <section className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-[15px] font-bold tracking-tight text-slate-950">
                Sumber Pemasukan
              </h2>
              <span className="rounded-full bg-slate-200/80 px-2 py-0.5 text-[11px] font-bold text-slate-700 tabular-nums">
                {activePeriod.incomes.length}
              </span>
            </div>
            <p className="text-xs text-slate-500 tabular-nums">
              Total masuk:{" "}
              <span className="font-semibold text-emerald-700">
                {formatIDR(summary.totalIncome)}
              </span>
            </p>
          </div>
          <IncomeFormDialog mode="create" periodId={activePeriod.id} />
        </div>

        <IncomeList periodId={activePeriod.id} incomes={activePeriod.incomes} />
      </section>

      <Separator className="bg-slate-200/80" />

      {/* Section B: Buckets */}
      <section className="space-y-5">
        <div className="flex items-start justify-between gap-2 border-b border-slate-200/70 pb-4">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h2 className="text-[15px] font-bold tracking-tight text-slate-950">
                Daftar Kantong
              </h2>
              <span className="rounded-full bg-slate-200/80 px-2 py-0.5 text-[11px] font-bold text-slate-700 tabular-nums">
                {summary.buckets.length}
              </span>
            </div>
            <p className="mt-1 w-[90%] text-xs leading-relaxed text-slate-500">
              Pilih kantong untuk melihat mutasi atau mengubah alokasi.
            </p>
          </div>
          <div className="shrink-0">
            <BucketFormDialog
              mode="create"
              periodId={activePeriod.id}
              unallocatedIncome={summary.unallocatedIncome}
            />
          </div>
        </div>

        {summary.buckets.length === 0 ? (
          <EmptyState
            icon={Layers}
            title="Belum ada kantong anggaran"
            description="Buat kantong seperti Uang Makan, Kebutuhan Rumah, atau Nabung untuk membagi pemasukan Anda."
            action={
              <BucketFormDialog
                mode="create"
                periodId={activePeriod.id}
                unallocatedIncome={summary.unallocatedIncome}
              />
            }
          />
        ) : (
          <div className="space-y-5">
            <div className="space-y-2.5">
              <div className="flex items-center justify-between px-0.5">
                <h3 className="flex items-center gap-1.5 text-xs font-bold tracking-wider text-slate-500 uppercase">
                  <Wallet className="h-3.5 w-3.5" />
                  <span>Pos Belanja ({spendingBuckets.length})</span>
                </h3>
                <span className="text-xs font-bold text-slate-700 tabular-nums">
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
                <div className="grid gap-3">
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
              <div className="space-y-2.5">
                <div className="flex items-center justify-between px-0.5">
                  <h3 className="flex items-center gap-1.5 text-xs font-bold tracking-wider text-emerald-700 uppercase">
                    <PiggyBank className="h-3.5 w-3.5" />
                    <span>Pos Tabungan ({savingBuckets.length})</span>
                  </h3>
                  <span className="text-xs font-bold text-emerald-700 tabular-nums">
                    {formatIDR(summary.totalSavingAllocated)}
                  </span>
                </div>
                <div className="grid gap-3">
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
