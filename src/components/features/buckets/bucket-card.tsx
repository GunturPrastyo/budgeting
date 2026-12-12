"use client";

import Link from "next/link";
import { ChevronRight, PiggyBank, Utensils } from "lucide-react";
import { useRealtimeNow } from "@/components/features/shared/use-realtime-now";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import {
  computePeriodDayStatus,
  type BucketMetrics,
  type PeriodDayStatus,
} from "@/lib/budget-math";
import { formatIDR } from "@/lib/format";

type BucketCardProps = {
  bucket: BucketMetrics;
  dayStatus: PeriodDayStatus;
  periodStartIso?: string;
  periodEndIso?: string;
};

export function BucketCard({
  bucket,
  dayStatus,
  periodStartIso,
  periodEndIso,
}: BucketCardProps) {
  const liveNow = useRealtimeNow();

  const liveRemainingDays =
    bucket.isDailyFood && liveNow && periodStartIso && periodEndIso
      ? computePeriodDayStatus(
          new Date(periodStartIso),
          new Date(periodEndIso),
          liveNow
        ).remainingDays
      : dayStatus.remainingDays;

  const liveSafeDailyAllowance = bucket.isDailyFood
    ? liveRemainingDays > 0
      ? Math.max(0, Math.floor(bucket.remainingBalance / liveRemainingDays))
      : 0
    : 0;

  const clampedPercent = Math.min(100, Math.max(0, bucket.usagePercent));
  const remainingPercent = Math.max(0, 100 - bucket.usagePercent);
  const isWarning = !bucket.isOverBudget && bucket.usagePercent >= 80;

  const progressColor = bucket.isOverBudget
    ? "#fb7185"
    : isWarning
      ? "#fbbf24"
      : bucket.color;

  const balanceTextClass = bucket.isOverBudget
    ? "text-rose-400"
    : isWarning
      ? "text-amber-400"
      : bucket.type === "SAVING"
        ? "text-emerald-400"
        : "text-slate-50";

  return (
    <Link href={`/buckets/${bucket.id}`} className="group block">
      <Card className="transition-all duration-150 group-hover:border-slate-700 group-hover:bg-slate-900">
        <CardContent className="p-5">
          <div className="flex items-start justify-between gap-4">
            <div className="flex min-w-0 items-center gap-3.5">
              <span
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-slate-800/80"
                style={{ backgroundColor: `${bucket.color}22` }}
                aria-hidden="true"
              >
                <span
                  className="h-3.5 w-3.5 rounded-full"
                  style={{ backgroundColor: bucket.color }}
                />
              </span>

              <div className="min-w-0 space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="truncate text-base font-semibold tracking-tight text-slate-50">
                    {bucket.name}
                  </h3>
                  {bucket.type === "SAVING" && (
                    <Badge
                      variant="outline"
                      className="gap-1 rounded-full border-emerald-500/30 bg-emerald-500/15 px-2 py-0.5 text-xs font-medium text-emerald-300"
                    >
                      <PiggyBank className="h-3 w-3" />
                      <span>Tabungan</span>
                    </Badge>
                  )}
                  {bucket.isDailyFood && (
                    <Badge
                      variant="outline"
                      className="gap-1 rounded-full border-sky-500/30 bg-sky-500/15 px-2 py-0.5 text-xs font-medium text-sky-300"
                    >
                      <Utensils className="h-3 w-3" />
                      <span>Harian</span>
                    </Badge>
                  )}
                </div>

                <p className="text-xs text-slate-400">
                  Alokasi{" "}
                  <span className="font-medium text-slate-200 tabular-nums">
                    {formatIDR(bucket.allocatedAmount)}
                  </span>{" "}
                  • {bucket.expenseCount} transaksi
                </p>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-1.5 text-right">
              <div>
                <p className="text-xs font-medium text-slate-400">Sisa Saldo</p>
                <p
                  className={`mt-0.5 text-base font-bold tracking-tight tabular-nums sm:text-lg ${balanceTextClass}`}
                >
                  {formatIDR(bucket.remainingBalance)}
                </p>
              </div>
              <ChevronRight className="h-4 w-4 text-slate-600 transition-transform group-hover:translate-x-0.5 group-hover:text-slate-300" />
            </div>
          </div>

          <div className="mt-4 space-y-2">
            <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-800">
              <div
                className="h-full rounded-full transition-all duration-300"
                style={{
                  width: `${clampedPercent}%`,
                  backgroundColor: progressColor,
                }}
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="text-slate-400 tabular-nums">
                Terpakai {formatIDR(bucket.spentAmount)} ({bucket.usagePercent}%)
              </span>

              {bucket.isOverBudget ? (
                <span className="font-medium text-rose-400">
                  Melebihi anggaran
                </span>
              ) : bucket.isDailyFood ? (
                liveRemainingDays > 0 ? (
                  <span className="font-medium text-sky-300 tabular-nums">
                    Jatah {formatIDR(liveSafeDailyAllowance)}/hari •{" "}
                    {liveRemainingDays} hari lagi
                  </span>
                ) : (
                  <span className="text-slate-500">Periode selesai</span>
                )
              ) : bucket.type === "SAVING" ? (
                <span className="font-medium text-emerald-400">
                  Dana tabungan
                </span>
              ) : (
                <span className="text-slate-400 tabular-nums">
                  Tersisa {remainingPercent}%
                </span>
              )}
            </div>
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}
