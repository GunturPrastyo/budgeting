import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Plus } from "lucide-react";
import { BucketDeleteButton } from "@/components/features/buckets/bucket-delete-button";
import { BucketFormDialog } from "@/components/features/buckets/bucket-form-dialog";
import { RealtimeDailyAllowance } from "@/components/features/buckets/realtime-daily-allowance";
import { ExpenseFormDialog } from "@/components/features/expenses/expense-form-dialog";
import { ExpenseList } from "@/components/features/expenses/expense-list";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { BucketIcon } from "@/lib/bucket-icons";
import { formatIDR, formatPeriodRangeID } from "@/lib/format";
import { requireSessionUser } from "@/lib/session";
import { getBucketDetail } from "@/services/bucket.service";

export const metadata: Metadata = {
  title: "Detail Kantong",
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
    ? "#e11d48"
    : isWarning
      ? "#d97706"
      : bucket.color;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Button
          asChild
          variant="ghost"
          size="sm"
          className="-ml-2 gap-1.5 rounded-xl px-2.5 text-slate-600 hover:bg-slate-200/60 hover:text-slate-950"
        >
          <Link href={`/buckets?periodId=${encodeURIComponent(period.id)}`}>
            <ArrowLeft className="h-4 w-4" />
            <span>Kembali</span>
          </Link>
        </Button>

        <div className="flex items-center gap-1.5">
          <BucketFormDialog
            mode="edit"
            periodId={period.id}
            unallocatedIncome={period.unallocatedIncome}
            bucket={{
              id: bucket.id,
              name: bucket.name,
              systemKey: bucket.systemKey,
              icon: bucket.icon,
              allocatedAmount: bucket.allocatedAmount,
              color: bucket.color,
            }}
          />
          {!bucket.isSystem && (
            <BucketDeleteButton
              bucketId={bucket.id}
              bucketName={bucket.name}
              expenseCount={bucket.expenseCount}
              redirectAfterDelete={true}
            />
          )}
        </div>
      </div>

      {/* Bucket Summary Card */}
      <Card>
        <CardContent className="space-y-4 p-5">
          <div className="flex items-start gap-3">
            <span
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl"
              style={{
                backgroundColor: `${bucket.color}16`,
                color: bucket.color,
              }}
            >
              <BucketIcon
                icon={bucket.icon}
                systemKey={bucket.systemKey}
                className="h-5 w-5"
              />
            </span>
            <div className="min-w-0 space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-lg font-bold tracking-tight text-slate-950">
                  {bucket.name}
                </h1>
                <Badge
                  variant="outline"
                  className={
                    bucket.type === "SAVING"
                      ? "rounded-full border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700"
                      : bucket.isDailyFood
                        ? "rounded-full border-sky-200 bg-sky-50 px-2.5 py-0.5 text-[11px] font-semibold text-sky-700"
                        : "rounded-full border-slate-200 bg-slate-50 px-2.5 py-0.5 text-[11px] font-semibold text-slate-700"
                  }
                >
                  {bucket.type === "SAVING"
                    ? "Tabungan"
                    : bucket.isDailyFood
                      ? "Harian"
                      : "Pos Belanja"}
                </Badge>
              </div>
              <p className="text-xs text-slate-500">
                {period.name}
                <span className="mx-1.5 text-slate-300">|</span>
                {formatPeriodRangeID(period.startDate, period.endDate)}
              </p>
            </div>
          </div>

          <div className="rounded-2xl bg-slate-50 p-4">
            <p className="text-xs font-medium text-slate-500">Sisa Saldo</p>
            <p
              className={`mt-1 text-2xl font-bold tracking-tight tabular-nums ${
                bucket.isOverBudget
                  ? "text-rose-600"
                  : isWarning
                    ? "text-amber-700"
                    : bucket.type === "SAVING"
                      ? "text-emerald-700"
                      : "text-slate-950"
              }`}
            >
              {formatIDR(bucket.remainingBalance)}
            </p>

            <div className="mt-3.5 space-y-2">
              <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200">
                <div
                  className="h-full rounded-full transition-all duration-300"
                  style={{
                    width: `${clampedPercent}%`,
                    backgroundColor: barColor,
                  }}
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 tabular-nums">
                <span>
                  Terpakai{" "}
                  <strong className="font-semibold text-slate-800">
                    {formatIDR(bucket.spentAmount)}
                  </strong>{" "}
                  ({bucket.usagePercent}%)
                </span>
                <span>
                  Alokasi{" "}
                  <strong className="font-semibold text-slate-800">
                    {formatIDR(bucket.allocatedAmount)}
                  </strong>
                  {bucket.carryInAmount > 0 && (
                    <>
                      <span className="mx-1.5 text-slate-300">|</span>
                      Bawaan otomatis{" "}
                      <strong className="font-semibold text-emerald-700">
                        {formatIDR(bucket.carryInAmount)}
                      </strong>
                    </>
                  )}
                </span>
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-3 pt-0.5">
            {bucket.isDailyFood ? (
              <RealtimeDailyAllowance
                remainingBalance={bucket.remainingBalance}
                initialRemainingDays={period.dayStatus.remainingDays}
                initialSafeDailyAllowance={bucket.safeDailyAllowance}
                periodStartIso={period.startDate.toISOString()}
                periodEndIso={period.endDate.toISOString()}
              />
            ) : (
              <p className="text-xs text-slate-500">
                {bucket.expenseCount} catatan transaksi di kantong ini
              </p>
            )}

            <ExpenseFormDialog
              mode="create"
              buckets={siblingBuckets}
              defaultBucketId={bucket.id}
              trigger={
                <Button
                  size="default"
                  className="h-11 w-full gap-1.5 rounded-xl font-semibold"
                >
                  <Plus className="h-4 w-4" />
                  <span>Catat Pengeluaran di {bucket.name}</span>
                </Button>
              }
            />
          </div>
        </CardContent>
      </Card>

      {/* Itemized Expenses for this Bucket */}
      <section className="space-y-3">
        <div className="flex items-center gap-2 px-0.5">
          <h2 className="text-[15px] font-bold tracking-tight text-slate-950">
            Riwayat Mutasi
          </h2>
          <span className="rounded-full bg-slate-200/80 px-2 py-0.5 text-[11px] font-bold text-slate-700 tabular-nums">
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
          emptyDescription="Catat transaksi pertama di kantong ini untuk melihat sisa saldo berkurang otomatis."
        />
      </section>
    </div>
  );
}
