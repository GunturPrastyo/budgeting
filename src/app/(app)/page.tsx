import type { Metadata } from "next";
import Link from "next/link";
import { AlertTriangle, ArrowRight, Layers, Plus } from "lucide-react";
import { BucketCard } from "@/components/features/buckets/bucket-card";
import { BucketFormDialog } from "@/components/features/buckets/bucket-form-dialog";
import { DailyFoodHeroCard } from "@/components/features/dashboard/daily-food-hero-card";
import { ExpenseFormDialog } from "@/components/features/expenses/expense-form-dialog";
import { ExpenseList } from "@/components/features/expenses/expense-list";
import { IncomeFormDialog } from "@/components/features/incomes/income-form-dialog";
import { OnboardingCard } from "@/components/features/periods/onboarding-card";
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
      : summary.unallocatedIncome === 0 && summary.totalIncome > 0
        ? "Seluruh Pemasukan Teralokasi"
        : "Dana Belum Dialokasikan";

  const unallocatedValueClass =
    summary.unallocatedIncome < 0
      ? "text-rose-400"
      : summary.unallocatedIncome === 0 && summary.totalIncome > 0
        ? "text-emerald-400"
        : "text-sky-400";

  return (
    <div className="space-y-7">
      {/* Page Header */}
      <div className="space-y-1">
        <p className="text-xs font-medium text-slate-400">
          Selamat datang, {user.name}
        </p>
        <h1 className="truncate text-2xl font-bold tracking-tight text-slate-50">
          {activePeriod.name}
        </h1>
      </div>

      {/* Realtime Daily Food Spend Hero Card (exclusively Uang Makan) */}
      <DailyFoodHeroCard
        periodStartIso={periodStartIso}
        periodEndIso={periodEndIso}
        initialDayStatus={summary.dayStatus}
        initialSafeDailySpend={summary.safeDailySpend}
        initialSpentToday={summary.spentToday}
        dailyFoodBucket={dailyFoodBucket}
        remainingSpendingBalance={summary.remainingSpendingBalance}
        totalSpendingAllocated={summary.totalSpendingAllocated}
        remainingSavingBalance={summary.remainingSavingBalance}
        totalSavingAllocated={summary.totalSavingAllocated}
      />

      {/* Ringkasan Alokasi Pemasukan */}
      <Card>
        <CardContent className="p-5">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <p className="text-xs font-medium text-slate-400">
              {unallocatedLabel}
            </p>
            <p
              className={`text-lg font-bold tracking-tight tabular-nums sm:text-xl ${unallocatedValueClass}`}
            >
              {formatIDR(Math.abs(summary.unallocatedIncome))}
            </p>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-4 border-t border-slate-800/80 pt-4">
            <div>
              <p className="text-xs text-slate-400">Total Pemasukan</p>
              <p className="mt-1 text-sm font-semibold text-slate-50 tabular-nums sm:text-base">
                {formatIDR(summary.totalIncome)}
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-400">Sudah Dialokasikan</p>
              <p className="mt-1 text-sm font-semibold text-slate-50 tabular-nums sm:text-base">
                {formatIDR(summary.totalAllocated)}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Over-allocated Warning */}
      {summary.unallocatedIncome < 0 && (
        <div className="flex items-start gap-3 rounded-2xl border border-rose-500/30 bg-rose-500/10 p-4 text-xs leading-relaxed text-rose-200 sm:text-sm">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
          <p>
            Total alokasi pos melebihi pemasukan sebesar{" "}
            <strong className="font-semibold text-rose-100 tabular-nums">
              {formatIDR(Math.abs(summary.unallocatedIncome))}
            </strong>
            . Tambahkan pemasukan atau sesuaikan nominal pos di halaman Alokasi
            Pos.
          </p>
        </div>
      )}

      {/* Quick Actions */}
      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
        <ExpenseFormDialog
          mode="create"
          buckets={bucketOptions}
          trigger={
            <Button
              size="default"
              className="col-span-2 h-11 w-full gap-2 rounded-xl text-sm font-semibold sm:col-span-1"
              disabled={bucketOptions.length === 0}
            >
              <Plus className="h-4 w-4" />
              <span>Catat Pengeluaran</span>
            </Button>
          }
        />

        <IncomeFormDialog
          mode="create"
          periodId={activePeriod.id}
          trigger={
            <Button
              variant="outline"
              size="default"
              className="h-11 w-full gap-1.5 rounded-xl border-slate-800 bg-slate-900/90 text-sm font-medium text-slate-100 hover:bg-slate-800 hover:text-white"
            >
              <Plus className="h-4 w-4 text-emerald-400" />
              <span>Pemasukan</span>
            </Button>
          }
        />

        <BucketFormDialog
          mode="create"
          periodId={activePeriod.id}
          unallocatedIncome={summary.unallocatedIncome}
          trigger={
            <Button
              variant="outline"
              size="default"
              className="h-11 w-full gap-1.5 rounded-xl border-slate-800 bg-slate-900/90 text-sm font-medium text-slate-100 hover:bg-slate-800 hover:text-white"
            >
              <Plus className="h-4 w-4 text-sky-400" />
              <span>Buat Pos</span>
            </Button>
          }
        />
      </div>

      {/* Buckets Section */}
      <section className="space-y-3.5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <h2 className="text-base font-bold tracking-tight text-slate-50 sm:text-lg">
              Pos Anggaran
            </h2>
            <span className="rounded-full bg-slate-800 px-2.5 py-0.5 text-xs font-semibold text-slate-200 tabular-nums">
              {summary.buckets.length}
            </span>
          </div>
          <Link
            href={`/buckets${periodQuery}`}
            className="inline-flex items-center gap-1 text-xs font-medium text-sky-400 transition-colors hover:text-sky-300 sm:text-sm"
          >
            <span>Kelola pos</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {summary.buckets.length === 0 ? (
          <EmptyState
            icon={Layers}
            title="Belum ada pos anggaran"
            description="Buat pos sesuai kebutuhan Anda, seperti Uang Makan, Kebutuhan Rumah, dan Nabung untuk mulai membagi pemasukan."
            action={
              <BucketFormDialog
                mode="create"
                periodId={activePeriod.id}
                unallocatedIncome={summary.unallocatedIncome}
              />
            }
          />
        ) : (
          <div className="space-y-3.5">
            {spendingBuckets.length === 0 && (
              <Card className="border-dashed border-slate-800 bg-slate-900/40 shadow-none">
                <CardContent className="flex flex-col items-start justify-between gap-4 p-5 sm:flex-row sm:items-center">
                  <div className="space-y-1">
                    <p className="text-sm font-semibold text-slate-100">
                      Belum ada Pos Belanja
                    </p>
                    <p className="text-xs leading-relaxed text-slate-400">
                      Buat pos belanja Anda sendiri. Beri nama{" "}
                      <strong className="text-sky-300">Uang Makan</strong>{" "}
                      untuk mengaktifkan jatah belanja harian.
                    </p>
                  </div>
                  <BucketFormDialog
                    mode="create"
                    periodId={activePeriod.id}
                    unallocatedIncome={summary.unallocatedIncome}
                    trigger={
                      <Button size="sm" className="shrink-0 gap-1.5 rounded-xl">
                        <Plus className="h-4 w-4" />
                        <span>Buat Pos Belanja</span>
                      </Button>
                    }
                  />
                </CardContent>
              </Card>
            )}
            <div className="grid gap-3.5">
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

      {/* Recent Expenses Section */}
      <section className="space-y-3.5">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-base font-bold tracking-tight text-slate-50 sm:text-lg">
            Pengeluaran Terbaru
          </h2>
          <Link
            href={`/transactions${periodQuery}`}
            className="inline-flex items-center gap-1 text-xs font-medium text-sky-400 transition-colors hover:text-sky-300 sm:text-sm"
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
