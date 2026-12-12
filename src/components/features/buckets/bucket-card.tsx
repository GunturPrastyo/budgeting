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
        className="transition-all duration-150 group-hover:-translate-y-0.5 group-hover:shadow-lg"
        style={{
          backgroundImage: `linear-gradient(135deg, ${bucket.color}1a 0%, #ffffff 58%)`,
        }}
      >
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -top-10 -right-10 h-28 w-28 rounded-full"
          style={{ backgroundColor: `${bucket.color}14` }}
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-6 -right-4 h-14 w-14 rounded-full"
          style={{ backgroundColor: `${bucket.color}0d` }}
        />
        <CardContent className="relative p-4">
          <div className="flex flex-col gap-3">
            <div className="flex min-w-0 items-center gap-3">
              <span
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl text-white"
                style={{
                  backgroundColor: bucket.color,
                  boxShadow: `0 8px 16px -8px ${bucket.color}`,
                }}
                aria-hidden="true"
              >
                <BucketIcon
                  icon={bucket.icon}
                  systemKey={bucket.systemKey}
                  className="h-5 w-5"
                />
              </span>

              <div className="min-w-0 space-y-1">
                <div className="flex flex-wrap items-center gap-1.5">
                  <h3 className="truncate text-[15px] font-bold tracking-tight text-slate-950">
                    {bucket.name}
                  </h3>
                  {bucket.type === "SAVING" && (
                    <Badge
                      variant="outline"
                      className="rounded-full border-emerald-200 bg-emerald-50 px-2 py-0 text-[11px] font-semibold text-emerald-700"
                    >
                      Tabungan
                    </Badge>
                  )}
                  {bucket.isDailyFood && (
                    <Badge
                      variant="outline"
                      className="rounded-full border-sky-200 bg-sky-50 px-2 py-0 text-[11px] font-semibold text-sky-700"
                    >
                      Harian
                    </Badge>
                  )}
                </div>

                <p className="text-xs text-slate-500">
                  Alokasi{" "}
                  <span className="font-medium text-slate-700 tabular-nums">
                    {formatIDR(bucket.allocatedAmount)}
                  </span>
                  {bucket.carryInAmount > 0 && (
                    <>
                      <span className="mx-1.5 text-slate-300">|</span>
                      <span className="font-medium text-emerald-700 tabular-nums">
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
                <p className="text-[11px] font-medium text-slate-400">
                  Sisa Saldo
                </p>
                <p
                  className={`mt-0.5 text-[15px] font-bold tracking-tight tabular-nums ${balanceTextClass}`}
                >
                  {formatIDR(bucket.remainingBalance)}
                </p>
              </div>
              <ChevronRight className="h-4 w-4 text-slate-300 transition-transform group-hover:translate-x-0.5 group-hover:text-slate-600" />
            </div>
          </div>

          <div className="mt-3.5 space-y-2">
            <div className="h-2 w-full overflow-hidden rounded-full bg-slate-900/[0.06]">
              <div
                className="h-full rounded-full transition-all duration-300"
                style={{
                  width: `${clampedPercent}%`,
                  backgroundColor: progressColor,
                }}
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="text-slate-500 tabular-nums">
                Terpakai {formatIDR(bucket.spentAmount)} ({bucket.usagePercent}%)
              </span>

              {bucket.isOverBudget ? (
                <span className="font-semibold text-rose-600">
                  Melebihi anggaran
                </span>
              ) : bucket.isDailyFood ? (
                liveRemainingDays > 0 ? (
                  <span className="font-semibold text-sky-700 tabular-nums">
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
