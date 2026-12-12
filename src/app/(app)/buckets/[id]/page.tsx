import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, PiggyBank, Plus, Utensils, Wallet } from "lucide-react";
import { BucketDeleteButton } from "@/components/features/buckets/bucket-delete-button";
import { BucketFormDialog } from "@/components/features/buckets/bucket-form-dialog";
import { RealtimeDailyAllowance } from "@/components/features/buckets/realtime-daily-allowance";
import { ExpenseFormDialog } from "@/components/features/expenses/expense-form-dialog";
import { ExpenseList } from "@/components/features/expenses/expense-list";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { formatIDR, formatPeriodRangeID } from "@/lib/format";
import { requireSessionUser } from "@/lib/session";
import { getBucketDetail } from "@/services/bucket.service";

export const metadata: Metadata = {
  title: "Detail Pos Anggaran",
};

type BucketDetailPageProps = {
  params: Promise<{ id: string }>;
};

export default async function BucketDetailPage({
  params,
}: BucketDetailPageProps) {
  const user = await requireSessionUser();
  const { id } = await params;

  const detail = await getBucketDetail(user.id, id);
  if (!detail) {
    notFound();
  }

  const { bucket, period, siblingBuckets, expenses } = detail;
  const clampedPercent = Math.min(100, Math.max(0, bucket.usagePercent));
  const isWarning = !bucket.isOverBudget && bucket.usagePercent >= 80;
  const barColor = bucket.isOverBudget
    ? "#fb7185"
    : isWarning
      ? "#fbbf24"
      : bucket.color;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Button
          asChild
          variant="ghost"
          size="sm"
          className="-ml-2 gap-1.5 rounded-xl px-2.5 text-slate-400 hover:bg-slate-900 hover:text-slate-100"
        >
          <Link href={`/buckets?periodId=${encodeURIComponent(period.id)}`}>
            <ArrowLeft className="h-4 w-4" />
            <span>Kembali ke Alokasi Pos</span>
          </Link>
        </Button>

        <div className="flex items-center gap-2">
          <BucketFormDialog
            mode="edit"
            periodId={period.id}
            unallocatedIncome={period.unallocatedIncome}
            bucket={{
              id: bucket.id,
              name: bucket.name,
              type: bucket.type,
              allocatedAmount: bucket.allocatedAmount,
              color: bucket.color,
            }}
          />
          <BucketDeleteButton
            bucketId={bucket.id}
            bucketName={bucket.name}
            expenseCount={bucket.expenseCount}
            redirectAfterDelete={true}
          />
        </div>
      </div>

      {/* Bucket Summary Card */}
      <Card>
        <CardContent className="space-y-5 p-5 sm:p-6">
          <div className="flex items-start gap-3.5">
            <span
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-slate-800/80"
              style={{ backgroundColor: `${bucket.color}22` }}
            >
              <span
                className="h-4 w-4 rounded-full"
                style={{ backgroundColor: bucket.color }}
              />
            </span>
            <div className="min-w-0 space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-xl font-bold tracking-tight text-slate-50 sm:text-2xl">
                  {bucket.name}
                </h1>
                <Badge
                  variant="outline"
                  className={
                    bucket.type === "SAVING"
                      ? "gap-1 rounded-full border-emerald-500/30 bg-emerald-500/15 px-2.5 py-0.5 text-xs font-medium text-emerald-300"
                      : bucket.isDailyFood
                        ? "gap-1 rounded-full border-sky-500/30 bg-sky-500/15 px-2.5 py-0.5 text-xs font-medium text-sky-300"
                        : "gap-1 rounded-full border-slate-700 bg-slate-800 px-2.5 py-0.5 text-xs font-medium text-slate-300"
                  }
                >
                  {bucket.type === "SAVING" ? (
                    <>
                      <PiggyBank className="h-3 w-3" />
                      <span>Pos Tabungan</span>
                    </>
                  ) : bucket.isDailyFood ? (
                    <>
                      <Utensils className="h-3 w-3" />
                      <span>Pos Harian</span>
                    </>
                  ) : (
                    <>
                      <Wallet className="h-3 w-3" />
                      <span>Pos Belanja</span>
                    </>
                  )}
                </Badge>
              </div>
              <p className="text-sm text-slate-400">
                {period.name} •{" "}
                {formatPeriodRangeID(period.startDate, period.endDate)}
              </p>
            </div>
          </div>

          <div className="rounded-xl border border-slate-800/80 bg-slate-950/70 p-4 sm:p-5">
            <p className="text-xs font-medium text-slate-400">Sisa Saldo Pos</p>
            <p
              className={`mt-1 text-2xl font-bold tracking-tight tabular-nums sm:text-3xl ${
                bucket.isOverBudget
                  ? "text-rose-400"
                  : isWarning
                    ? "text-amber-400"
                    : bucket.type === "SAVING"
                      ? "text-emerald-400"
                      : "text-slate-50"
              }`}
            >
              {formatIDR(bucket.remainingBalance)}
            </p>

            <div className="mt-4 space-y-2">
              <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-800">
                <div
                  className="h-full rounded-full transition-all duration-300"
                  style={{
                    width: `${clampedPercent}%`,
                    backgroundColor: barColor,
                  }}
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400 tabular-nums">
                <span>
                  Terpakai{" "}
                  <strong className="font-semibold text-slate-200">
                    {formatIDR(bucket.spentAmount)}
                  </strong>{" "}
                  ({bucket.usagePercent}%)
                </span>
                <span>
                  Alokasi{" "}
                  <strong className="font-semibold text-slate-200">
                    {formatIDR(bucket.allocatedAmount)}
                  </strong>
                </span>
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-3 pt-1 sm:flex-row sm:items-center sm:justify-between">
            {bucket.isDailyFood ? (
              <RealtimeDailyAllowance
                remainingBalance={bucket.remainingBalance}
                initialRemainingDays={period.dayStatus.remainingDays}
                initialSafeDailyAllowance={bucket.safeDailyAllowance}
                periodStartIso={period.startDate.toISOString()}
                periodEndIso={period.endDate.toISOString()}
              />
            ) : (
              <p className="text-xs text-slate-400 sm:text-sm">
                {bucket.expenseCount} catatan transaksi di pos ini
              </p>
            )}

            <ExpenseFormDialog
              mode="create"
              buckets={siblingBuckets}
              defaultBucketId={bucket.id}
              trigger={
                <Button size="default" className="h-10 gap-1.5 rounded-xl font-semibold">
                  <Plus className="h-4 w-4" />
                  <span>Catat Pengeluaran</span>
                </Button>
              }
            />
          </div>
        </CardContent>
      </Card>

      {/* Itemized Expenses for this Bucket */}
      <section className="space-y-3.5">
        <div className="flex items-center gap-2">
          <h2 className="text-base font-bold tracking-tight text-slate-50 sm:text-lg">
            Riwayat Pengeluaran
          </h2>
          <span className="rounded-full bg-slate-800 px-2.5 py-0.5 text-xs font-semibold text-slate-200 tabular-nums">
            {expenses.length}
          </span>
        </div>
        <ExpenseList
          expenses={expenses}
          buckets={siblingBuckets}
          groupByDate={true}
          showBucketBadge={false}
          defaultBucketId={bucket.id}
          emptyTitle={`Belum ada pengeluaran di ${bucket.name}`}
          emptyDescription="Catat transaksi pertama di pos ini untuk melihat sisa saldo berkurang otomatis."
        />
      </section>
    </div>
  );
}
