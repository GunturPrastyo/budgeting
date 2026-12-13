"use client";

import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { useRealtimeNow } from "@/components/features/shared/use-realtime-now";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { BucketIcon } from "@/lib/bucket-icons";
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
    ? "#e11d48"
    : isWarning
      ? "#d97706"
      : bucket.color;

  const balanceTextClass = bucket.isOverBudget
    ? "text-rose-600"
    : isWarning
      ? "text-amber-700"
      : bucket.type === "SAVING"
        ? "text-emerald-700"
        : "text-slate-950";

  return (
    <Link href={`/buckets/${bucket.id}`} className="group block">
      <Card
        className="border-slate-200/80 bg-white shadow-[0_6px_20px_-12px_rgba(15,23,42,0.12)] transition-all duration-150 group-hover:border-slate-300 group-hover:shadow-md"
        style={{ borderLeftWidth: "4px", borderLeftColor: bucket.color }}
      >
        <CardContent className="p-4">
          <div className="flex flex-col gap-3">
            <div className="flex min-w-0 items-center gap-3">
              <span
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-white"
                style={{ backgroundColor: bucket.color }}
                aria-hidden="true"
              >
                <BucketIcon
                  icon={bucket.icon}
                  systemKey={bucket.systemKey}
                  className="h-4 w-4"
                />
              </span>

              <div className="min-w-0 space-y-0.5">
                <div className="flex flex-wrap items-center gap-1.5">
                  <h3 className="truncate text-[15px] font-bold tracking-tight text-slate-950">
                    {bucket.name}
                  </h3>
                  {bucket.type === "SAVING" && (
                    <Badge
                      variant="outline"
                      className="rounded-full border-emerald-200 bg-emerald-50 px-2 py-0 text-[10px] font-semibold text-emerald-700"
                    >
                      Tabungan
                    </Badge>
                  )}
                  {bucket.isDailyFood && (
                    <Badge
                      variant="outline"
                      className="rounded-full border-slate-200 bg-slate-100 px-2 py-0 text-[10px] font-semibold text-slate-700"
                    >
                      Harian
                    </Badge>
                  )}
                </div>

                <p className="text-xs text-slate-500">
                  Alokasi{" "}
                  <span className="font-semibold text-slate-700 tabular-nums">
                    {formatIDR(bucket.allocatedAmount)}
                  </span>
                  {bucket.carryInAmount > 0 && (
                    <>
                      <span className="mx-1.5 text-slate-300">|</span>
                      <span className="font-semibold text-emerald-700 tabular-nums">
                        Bawaan {formatIDR(bucket.carryInAmount)}
                      </span>
                    </>
                  )}
                  <span className="mx-1.5 text-slate-300">|</span>
                  {bucket.expenseCount} transaksi
                </p>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-1 self-end text-right">
              <div>
                <p className="text-[10px] font-semibold tracking-wider text-slate-400 uppercase">
                  Sisa Saldo
                </p>
                <p
                  className={`mt-0.5 text-base font-bold tracking-tight tabular-nums ${balanceTextClass}`}
                >
                  {formatIDR(bucket.remainingBalance)}
                </p>
              </div>
              <ChevronRight className="h-4 w-4 text-slate-300 transition-transform group-hover:translate-x-0.5 group-hover:text-slate-600" />
            </div>
          </div>

          <div className="mt-3 space-y-2 rounded-xl bg-slate-50/90 px-3 py-2.5">
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-200/80">
              <div
                className="h-full rounded-full transition-all duration-300"
                style={{
                  width: `${clampedPercent}%`,
                  backgroundColor: progressColor,
                }}
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
              <span className="font-medium text-slate-500 tabular-nums">
                Terpakai {formatIDR(bucket.spentAmount)} ({bucket.usagePercent}%)
              </span>

              {bucket.isOverBudget ? (
                <span className="font-semibold text-rose-600">
                  Melebihi anggaran
                </span>
              ) : bucket.isDailyFood ? (
                liveRemainingDays > 0 ? (
                  <span className="font-semibold text-slate-700 tabular-nums">
                    {formatIDR(liveSafeDailyAllowance)}/hari
                    <span className="mx-1.5 font-normal text-slate-300">|</span>
                    {liveRemainingDays} hari lagi
                  </span>
                ) : (
                  <span className="text-slate-400">Periode selesai</span>
                )
              ) : bucket.type === "SAVING" ? (
                <span className="font-semibold text-emerald-700">
                  Dana tabungan
                </span>
              ) : (
                <span className="font-medium text-slate-500 tabular-nums">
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
