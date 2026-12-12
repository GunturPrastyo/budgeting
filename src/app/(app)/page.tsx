import type { Metadata } from "next";
import Link from "next/link";
import { AlertTriangle, ArrowRight, Layers, Plus } from "lucide-react";
import { BucketCard } from "@/components/features/buckets/bucket-card";
import { BucketFormDialog } from "@/components/features/buckets/bucket-form-dialog";
import { DailyFoodHeroCard } from "@/components/features/dashboard/daily-food-hero-card";
import { QuickActionDock } from "@/components/features/dashboard/quick-action-dock";
import { ExpenseList } from "@/components/features/expenses/expense-list";
import { OnboardingCard } from "@/components/features/periods/onboarding-card";
import { CarryOverCard } from "@/components/features/periods/carry-over-card";
import { EmptyState } from "@/components/features/shared/empty-state";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { formatIDR } from "@/lib/format";
import { requireSessionUser } from "@/lib/session";
import { getPeriodDashboardData } from "@/services/period.service";

export const metadata: Metadata = {
  title: "Beranda",
};

type DashboardPageProps = {
  searchParams: Promise<{ periodId?: string }>;
};

export default async function DashboardPage({
  searchParams,
}: DashboardPageProps) {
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

  const { activePeriod, summary, recentExpenses, dailyFoodExpenses } = data;
  const periodQuery = `?periodId=${encodeURIComponent(activePeriod.id)}`;
  const periodStartIso = activePeriod.startDate.toISOString();
  const periodEndIso = activePeriod.endDate.toISOString();
  const spendingBuckets = summary.buckets.filter((b) => b.type === "SPENDING");

  const bucketOptions = summary.buckets.map((b) => ({
    id: b.id,
    name: b.name,
    color: b.color,
    remainingBalance: b.remainingBalance,
  }));

  const dailyFoodBucket =
    summary.hasDailyFoodBucket && summary.dailyFoodBucketId
      ? {
          id: summary.dailyFoodBucketId,
          name: summary.dailyFoodBucketName ?? "Uang Makan",
          allocatedAmount: summary.dailyFoodAllocated,
          remainingBalance: summary.dailyFoodRemainingBalance,
          expenses: dailyFoodExpenses,
        }
      : null;

  const unallocatedLabel =
    summary.unallocatedIncome < 0
      ? "Melebihi Pemasukan"
      : summary.unallocatedIncome === 0 && summary.totalAvailable > 0
        ? "Seluruh Dana Teralokasi"
        : "Dana Siap Dialokasikan";

  const unallocatedValueClass =
    summary.unallocatedIncome < 0
      ? "text-rose-600"
      : summary.unallocatedIncome === 0 && summary.totalAvailable > 0
        ? "text-emerald-600"
        : "text-sky-600";

  return (
    <div className="space-y-5">
      {/* Dark Wallet Hero Card (exclusively Uang Makan) */}
      <DailyFoodHeroCard
        periodStartIso={periodStartIso}
        periodEndIso={periodEndIso}
        initialDayStatus={summary.dayStatus}
        initialSafeDailySpend={summary.safeDailySpend}
        initialSpentToday={summary.spentToday}
        dailyFoodBucket={dailyFoodBucket}
        remainingSpendingBalance={summary.otherSpendingRemaining}
        totalSpendingAllocated={summary.otherSpendingAllocated}
        remainingSavingBalance={summary.remainingSavingBalance}
        totalSavingAllocated={
          summary.totalSavingAllocated - (summary.carryIn?.savingAmount ?? 0)
        }
        savingCarryIn={summary.carryIn?.savingAmount ?? 0}
      />

      {/* 4-Icon Super-App Quick Action Dock (GoPay / BRImo / DANA style) */}
      <QuickActionDock
        periodId={activePeriod.id}
        unallocatedIncome={summary.unallocatedIncome}
        buckets={bucketOptions}
      />

      {/* Ringkasan Alokasi Pemasukan */}
      <Card className="bg-linear-to-br from-sky-50 via-white to-indigo-50/60">
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -top-12 -right-10 h-32 w-32 rounded-full bg-sky-200/30"
        />
        <CardContent className="relative p-4">
          <div className="flex flex-col gap-3">
            <div>
              <p className="text-xs font-medium text-slate-500">
                {unallocatedLabel}
              </p>
              <p
                className={`mt-0.5 text-lg font-bold tracking-tight tabular-nums ${unallocatedValueClass}`}
              >
                {formatIDR(Math.abs(summary.unallocatedIncome))}
              </p>
            </div>
            <Link
              href={`/buckets${periodQuery}`}
              className="self-end rounded-full bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-200/80"
            >
              Atur
            </Link>
          </div>

          <div className="mt-3.5 grid grid-cols-2 gap-3 border-t border-slate-100 pt-3">
            <div>
              <p className="text-[11px] font-medium text-slate-400">
                Total Dana
              </p>
              <p className="mt-0.5 text-sm font-bold text-slate-900 tabular-nums">
                {formatIDR(summary.totalAvailable)}
              </p>
            </div>
            <div>
              <p className="text-[11px] font-medium text-slate-400">
                Sudah Dialokasikan
              </p>
              <p className="mt-0.5 text-sm font-bold text-slate-900 tabular-nums">
                {formatIDR(summary.totalAllocated)}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Saldo Bawaan Otomatis dari periode sebelumnya */}
      {summary.carryIn && <CarryOverCard carryIn={summary.carryIn} />}

      {/* Over-allocated Warning */}
      {summary.unallocatedIncome < 0 && (
        <div className="flex items-start gap-2.5 rounded-2xl border border-rose-200 bg-rose-50 p-3.5 text-xs leading-relaxed text-rose-800">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
          <p>
            Total alokasi kantong melebihi pemasukan sebesar{" "}
            <strong className="font-semibold tabular-nums">
              {formatIDR(Math.abs(summary.unallocatedIncome))}
            </strong>
            . Tambahkan pemasukan atau sesuaikan nominal di menu Kantong.
          </p>
        </div>
      )}

      {/* Kantong / Pos Anggaran Section */}
      <section className="space-y-3 pt-1">
        <div className="flex items-center justify-between gap-2 px-0.5">
          <div className="flex items-center gap-2">
            <h2 className="text-[15px] font-bold tracking-tight text-slate-950">
              Kantong Anggaran
            </h2>
            <span className="rounded-full bg-slate-200/80 px-2 py-0.5 text-[11px] font-bold text-slate-700 tabular-nums">
              {summary.buckets.length}
            </span>
          </div>
          <Link
            href={`/buckets${periodQuery}`}
            className="inline-flex items-center gap-1 text-xs font-semibold text-sky-600 transition-colors hover:text-sky-700"
          >
            <span>Lihat semua</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {summary.buckets.length === 0 ? (
          <EmptyState
            icon={Layers}
            title="Belum ada kantong anggaran"
            description="Buat kantong sesuai kebutuhan Anda, seperti Uang Makan, Kebutuhan Rumah, dan Nabung untuk mulai membagi pemasukan."
            action={
              <BucketFormDialog
                mode="create"
                periodId={activePeriod.id}
                unallocatedIncome={summary.unallocatedIncome}
              />
            }
          />
        ) : (
          <div className="space-y-3">
            {spendingBuckets.length === 0 && (
              <Card className="border-dashed border-slate-300 shadow-none">
                <CardContent className="flex flex-col items-start justify-between gap-3 p-4">
                  <div className="space-y-1">
                    <p className="text-sm font-bold text-slate-950">
                      Belum ada Pos Belanja
                    </p>
                    <p className="text-xs leading-relaxed text-slate-500">
                      Tambahkan kantong belanja sesuai kebutuhan Anda dengan
                      ikon dan warna pilihan.
                    </p>
                  </div>
                  <BucketFormDialog
                    mode="create"
                    periodId={activePeriod.id}
                    unallocatedIncome={summary.unallocatedIncome}
                    trigger={
                      <Button size="sm" className="gap-1.5 rounded-xl">
                        <Plus className="h-4 w-4" />
                        <span>Buat Pos Belanja</span>
                      </Button>
                    }
                  />
                </CardContent>
              </Card>
            )}
            <div className="grid gap-3">
              {summary.buckets.map((bucket) => (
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
      </section>

      {/* Mutasi Terbaru Section */}
      <section className="space-y-3 pt-1">
        <div className="flex items-center justify-between gap-2 px-0.5">
          <h2 className="text-[15px] font-bold tracking-tight text-slate-950">
            Mutasi Terbaru
          </h2>
          <Link
            href={`/transactions${periodQuery}`}
            className="inline-flex items-center gap-1 text-xs font-semibold text-sky-600 transition-colors hover:text-sky-700"
          >
            <span>Lihat semua</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <ExpenseList
          expenses={recentExpenses}
          buckets={bucketOptions}
          groupByDate={false}
          showBucketBadge={true}
        />
      </section>
    </div>
  );
}
