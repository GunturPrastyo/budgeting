"use client";

import Link from "next/link";
import {
  AlertTriangle,
  Calendar,
  ChevronRight,
  PiggyBank,
  ShieldCheck,
  Utensils,
  Wallet,
} from "lucide-react";
import { useRealtimeNow } from "@/components/features/shared/use-realtime-now";
import {
  computePeriodDayStatus,
  type PeriodDayStatus,
} from "@/lib/budget-math";
import { formatDateID, formatIDR, getJakartaDateKey } from "@/lib/format";

type DailyFoodBucketProp = {
  id: string;
  name: string;
  allocatedAmount: number;
  remainingBalance: number;
  expenses: Array<{
    amount: number;
    spentAtIso: string;
  }>;
};

type DailyFoodHeroCardProps = {
  periodStartIso: string;
  periodEndIso: string;
  initialDayStatus: PeriodDayStatus;
  initialSafeDailySpend: number;
  initialSpentToday: number;
  dailyFoodBucket: DailyFoodBucketProp | null;
  remainingSpendingBalance: number;
  totalSpendingAllocated: number;
  remainingSavingBalance: number;
  totalSavingAllocated: number;
};

export function DailyFoodHeroCard({
  periodStartIso,
  periodEndIso,
  initialDayStatus,
  initialSafeDailySpend,
  initialSpentToday,
  dailyFoodBucket,
  remainingSpendingBalance,
  totalSpendingAllocated,
  remainingSavingBalance,
  totalSavingAllocated,
}: DailyFoodHeroCardProps) {
  const liveNow = useRealtimeNow();
  const startDate = new Date(periodStartIso);
  const endDate = new Date(periodEndIso);

  const dayStatus = liveNow
    ? computePeriodDayStatus(startDate, endDate, liveNow)
    : initialDayStatus;

  const spentToday = (() => {
    if (!dailyFoodBucket) return 0;
    if (!liveNow) return initialSpentToday;
    const todayKey = getJakartaDateKey(liveNow);
    return dailyFoodBucket.expenses.reduce((sum, item) => {
      if (getJakartaDateKey(new Date(item.spentAtIso)) === todayKey) {
        return sum + item.amount;
      }
      return sum;
    }, 0);
  })();

  const safeDailySpend = (() => {
    if (!dailyFoodBucket) return 0;
    if (!liveNow) return initialSafeDailySpend;
    if (dayStatus.remainingDays <= 0) return 0;
    return Math.max(
      0,
      Math.floor(
        Math.max(0, dailyFoodBucket.remainingBalance) / dayStatus.remainingDays
      )
    );
  })();

  const isTodayOverDailySafe =
    Boolean(dailyFoodBucket) &&
    dayStatus.status === "ACTIVE" &&
    safeDailySpend > 0 &&
    spentToday > safeDailySpend;

  const dayBadgeLabel =
    dayStatus.status === "ACTIVE"
      ? `${dayStatus.remainingDays} hari lagi`
      : dayStatus.status === "UPCOMING"
        ? `Mulai ${formatDateID(startDate)}`
        : "Periode selesai";

  return (
    <section className="rounded-2xl border border-slate-800/90 bg-[#03050a] p-6 text-slate-50 shadow-lg shadow-black/40 sm:p-7">
      {/* Top Row: Eyebrow + Countdown */}
      <div className="flex items-start justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs font-medium text-slate-200 sm:text-sm">
            <span className="flex h-6 w-6 items-center justify-center rounded-lg border border-slate-800 bg-slate-900 text-sky-400">
              <Utensils className="h-3.5 w-3.5" />
            </span>
            <span>Jatah Makan Harian</span>
          </div>
          <p className="text-xs text-slate-400">
            Khusus pos {dailyFoodBucket?.name ?? "Uang Makan"}
          </p>
        </div>

        {dailyFoodBucket && (
          <span className="shrink-0 rounded-full border border-slate-700/80 bg-slate-900 px-3 py-1 text-xs font-medium text-sky-300 tabular-nums">
            {dayBadgeLabel}
          </span>
        )}
      </div>

      {/* Hero Primary Figure */}
      <div className="mt-4 flex items-baseline gap-2">
        <span className="text-3xl font-bold tracking-tight text-white tabular-nums sm:text-4xl">
          {formatIDR(safeDailySpend)}
        </span>
        {dailyFoodBucket && dayStatus.remainingDays > 0 && (
          <span className="text-sm font-medium text-slate-400">/ hari</span>
        )}
      </div>

      {/* Structured Middle Info Panel */}
      {!dailyFoodBucket ? (
        <div className="mt-5 rounded-xl border border-slate-800 bg-slate-900/70 p-4 text-xs leading-relaxed text-slate-300 sm:text-sm">
          Buat pos bernama <strong className="text-white">Uang Makan</strong>{" "}
          untuk mengaktifkan hitungan sisa hari dan jatah makan harian otomatis.
          Pos belanja lainnya tidak ikut masuk hitungan harian.
        </div>
      ) : (
        <div className="mt-5 space-y-3 rounded-xl border border-slate-800/90 bg-slate-900/70 p-4">
          {/* Row 1: Today's food spending & safety status */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="text-xs text-slate-400">
                Pengeluaran makan hari ini
              </p>
              <p className="mt-0.5 text-sm font-semibold text-white tabular-nums sm:text-base">
                {formatIDR(spentToday)}
              </p>
            </div>

            {dayStatus.status === "COMPLETED" ? (
              <span className="rounded-full bg-slate-800 px-3 py-1 text-xs font-medium text-slate-300">
                Periode berakhir
              </span>
            ) : (
              dayStatus.status === "ACTIVE" && (
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium ${
                    isTodayOverDailySafe
                      ? "border-rose-500/30 bg-rose-500/15 text-rose-300"
                      : "border-emerald-500/30 bg-emerald-500/15 text-emerald-300"
                  }`}
                >
                  {isTodayOverDailySafe ? (
                    <>
                      <AlertTriangle className="h-3.5 w-3.5" />
                      <span>Melebihi jatah hari ini</span>
                    </>
                  ) : (
                    <>
                      <ShieldCheck className="h-3.5 w-3.5" />
                      <span>Masih dalam batas aman</span>
                    </>
                  )}
                </span>
              )
            )}
          </div>

          <div className="border-t border-slate-800/80" />

          {/* Row 2: Remaining balance of Uang Makan & live date progress */}
          <div className="flex flex-col gap-2 text-xs sm:flex-row sm:items-center sm:justify-between">
            <Link
              href={`/buckets/${dailyFoodBucket.id}`}
              className="group inline-flex items-center gap-1 font-medium text-slate-300 transition-colors hover:text-white"
            >
              <span>
                Sisa {dailyFoodBucket.name}:{" "}
                <strong className="font-semibold text-white tabular-nums">
                  {formatIDR(dailyFoodBucket.remainingBalance)}
                </strong>
              </span>
              <ChevronRight className="h-3.5 w-3.5 text-slate-500 transition-transform group-hover:translate-x-0.5 group-hover:text-white" />
            </Link>

            <span className="inline-flex items-center gap-1.5 text-slate-400 tabular-nums">
              <Calendar className="h-3.5 w-3.5 shrink-0 text-slate-500" />
              <span>
                {liveNow ? formatDateID(liveNow) : "Hari ini"} –{" "}
                {formatDateID(endDate)}
                {dayStatus.status === "ACTIVE"
                  ? ` (${dayStatus.elapsedDays}/${dayStatus.totalDays} hari)`
                  : ""}
              </span>
            </span>
          </div>
        </div>
      )}

      {/* Bottom 2 Summary Tiles */}
      <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div className="rounded-xl border border-slate-800/80 bg-slate-900/45 p-4">
          <div className="flex items-center gap-2 text-xs font-medium text-slate-400">
            <Wallet className="h-3.5 w-3.5 text-slate-300" />
            <span>Total Sisa Pos Belanja</span>
          </div>
          <p
            className={`mt-1.5 text-lg font-bold tracking-tight tabular-nums ${
              remainingSpendingBalance < 0 ? "text-rose-400" : "text-white"
            }`}
          >
            {formatIDR(remainingSpendingBalance)}
          </p>
          <p className="mt-0.5 text-xs text-slate-400 tabular-nums">
            dari alokasi {formatIDR(totalSpendingAllocated)}
          </p>
        </div>

        <div className="rounded-xl border border-slate-800/80 bg-slate-900/45 p-4">
          <div className="flex items-center gap-2 text-xs font-medium text-slate-400">
            <PiggyBank className="h-3.5 w-3.5 text-emerald-400" />
            <span>Dana Tabungan</span>
          </div>
          <p className="mt-1.5 text-lg font-bold tracking-tight text-emerald-400 tabular-nums">
            {formatIDR(remainingSavingBalance)}
          </p>
          <p className="mt-0.5 text-xs text-slate-400 tabular-nums">
            alokasi {formatIDR(totalSavingAllocated)}
          </p>
        </div>
      </div>
    </section>
  );
}
