import type { Metadata } from "next";
import { Plus } from "lucide-react";
import { ExpenseFormDialog } from "@/components/features/expenses/expense-form-dialog";
import { ExpenseList } from "@/components/features/expenses/expense-list";
import { TransactionFilters } from "@/components/features/expenses/transaction-filters";
import { OnboardingCard } from "@/components/features/periods/onboarding-card";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { formatIDR, formatPeriodRangeID } from "@/lib/format";
import { requireSessionUser } from "@/lib/session";
import { listPeriodExpenses } from "@/services/expense.service";
import { getPeriodDashboardData } from "@/services/period.service";

export const metadata: Metadata = {
  title: "Mutasi Transaksi",
};

type TransactionsPageProps = {
  searchParams: Promise<{
    periodId?: string;
    bucketId?: string;
    q?: string;
  }>;
};

export default async function TransactionsPage({
  searchParams,
}: TransactionsPageProps) {
  const user = await requireSessionUser();
  const { periodId, bucketId, q } = await searchParams;

  const dashboard = await getPeriodDashboardData(user.id, periodId);
  if (!dashboard.activePeriod || !dashboard.summary) {
    return (
      <div className="py-4">
        <OnboardingCard />
      </div>
    );
  }

  const { activePeriod, summary } = dashboard;
  const expenses = await listPeriodExpenses(user.id, activePeriod.id, {
    bucketId,
    query: q,
  });

  const filteredTotal = expenses.reduce((sum, item) => sum + item.amount, 0);

  const bucketOptions = summary.buckets.map((b) => ({
    id: b.id,
    name: b.name,
    color: b.color,
    remainingBalance: b.remainingBalance,
  }));

  const isFiltered = Boolean(bucketId || (q && q.trim()));

  return (
    <div className="space-y-5">
      <div className="flex items-start justify-between gap-3">
        <div className="space-y-1">
          <h1 className="text-xl font-bold tracking-tight text-slate-950">
            Mutasi Transaksi
          </h1>
          <p className="text-xs text-slate-500">
            {activePeriod.name}
            <span className="mx-1.5 text-slate-300">|</span>
            {formatPeriodRangeID(activePeriod.startDate, activePeriod.endDate)}
          </p>
        </div>

        <ExpenseFormDialog
          mode="create"
          buckets={bucketOptions}
          defaultBucketId={bucketId}
          trigger={
            <Button
              size="sm"
              className="h-9 gap-1.5 rounded-xl font-semibold"
              disabled={bucketOptions.length === 0}
            >
              <Plus className="h-4 w-4" />
              <span>Catat</span>
            </Button>
          }
        />
      </div>

      {/* Filter Summary */}
      <Card>
        <CardContent className="flex items-center justify-between gap-3 p-4">
          <div>
            <p className="text-xs font-medium text-slate-500">
              {isFiltered ? "Total Hasil Filter" : "Total Pengeluaran Periode"}
            </p>
            <p className="mt-0.5 text-lg font-bold tracking-tight text-slate-950 tabular-nums">
              {formatIDR(filteredTotal)}
            </p>
          </div>
          <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700 tabular-nums">
            {expenses.length} transaksi
          </span>
        </CardContent>
      </Card>

      <TransactionFilters
        periodId={activePeriod.id}
        buckets={summary.buckets.map((b) => ({
          id: b.id,
          name: b.name,
          color: b.color,
        }))}
        selectedBucketId={bucketId}
        initialQuery={q ?? ""}
      />

      <ExpenseList
        expenses={expenses}
        buckets={bucketOptions}
        groupByDate={true}
        showBucketBadge={true}
        defaultBucketId={bucketId}
        emptyTitle={
          isFiltered
            ? "Tidak ada pengeluaran yang cocok"
            : "Belum ada mutasi pada periode ini"
        }
        emptyDescription={
          isFiltered
            ? "Coba ubah kata kunci pencarian atau pilih kantong anggaran lainnya."
            : "Catat pengeluaran Anda agar sisa saldo setiap kantong selalu terpantau."
        }
      />
    </div>
  );
}
