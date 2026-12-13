"use client";

import * as React from "react";
import Link from "next/link";
import {
  AlertTriangle,
  Calendar,
  ChevronRight,
  Eye,
  EyeOff,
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
  savingCarryIn: number;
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
  savingCarryIn,
}: DailyFoodHeroCardProps) {
  const liveNow = useRealtimeNow();
  const [hideAmounts, setHideAmounts] = React.useState(false);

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

  const displayMoney = (amount: number) =>
    hideAmounts ? "Rp ******" : formatIDR(amount);

  const dayBadgeLabel =
    dayStatus.status === "ACTIVE"
      ? `${dayStatus.remainingDays} hari lagi`
      : dayStatus.status === "UPCOMING"
        ? `Mulai ${formatDateID(startDate)}`
        : "Periode selesai";

  return (
    <section className="relative isolate overflow-hidden rounded-3xl bg-linear-to-br from-teal-800 via-emerald-900 to-emerald-950 p-5 text-white shadow-lg shadow-emerald-950/25 sm:p-6">
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -z-10 -top-16 -right-12 h-48 w-48 rounded-full bg-teal-400/15 blur-2xl"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -z-10 -bottom-20 -left-12 h-48 w-48 rounded-full bg-emerald-400/15 blur-2xl"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -z-10 top-8 right-6 h-24 w-24 rounded-full border border-white/10"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -z-10 top-3 right-1 h-36 w-36 rounded-full border border-white/10"
      />
      {/* Top Wallet Header */}
      <div className="flex flex-col gap-2.5">
        <div className="space-y-1">
          <div className="flex items-center gap-1.5 text-xs font-medium text-emerald-100/75">
            <Utensils className="h-3.5 w-3.5 text-emerald-300" />
            <span>Jatah Makan Harian</span>
            <span className="text-white/30">|</span>
            <span className="font-semibold text-white">
              {dailyFoodBucket?.name ?? "Uang Makan"}
            </span>
          </div>

          <div className="flex items-center gap-2 pt-1">
            <div className="flex items-baseline gap-1.5">
              <span className="text-3xl font-bold tracking-tight text-white tabular-nums">
                {displayMoney(safeDailySpend)}
              </span>
              {dailyFoodBucket && dayStatus.remainingDays > 0 && (
                <span className="text-xs font-medium text-emerald-100/70">
                  / hari
                </span>
              )}
            </div>

            <button
              type="button"
              onClick={() => setHideAmounts((prev) => !prev)}
              aria-label={
                hideAmounts ? "Tampilkan nominal" : "Sembunyikan nominal"
              }
              className="flex h-7 w-7 items-center justify-center rounded-full bg-white/15 text-white transition-colors hover:bg-white/25"
            >
              {hideAmounts ? (
                <EyeOff className="h-3.5 w-3.5" />
              ) : (
                <Eye className="h-3.5 w-3.5" />
              )}
            </button>
          </div>
        </div>

        {dailyFoodBucket && (
          <span className="shrink-0 self-end rounded-full border border-emerald-300/30 bg-emerald-400/20 px-2.5 py-1 text-xs font-semibold text-emerald-200 tabular-nums">
            {dayBadgeLabel}
          </span>
        )}
      </div>

      {/* Wallet Food Status Panel */}
      {!dailyFoodBucket ? (
        <div className="mt-4 rounded-2xl border border-white/15 bg-white/10 p-3.5 text-xs leading-relaxed text-emerald-100/80">
          Buat kantong bernama <strong className="text-white">Uang Makan</strong>{" "}
          untuk mengaktifkan hitungan sisa hari dan jatah makan harian otomatis.
        </div>
      ) : (
        <div className="mt-4 space-y-2.5 rounded-2xl border border-white/15 bg-white/10 p-3.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="text-xs text-emerald-100/80">
              Makan hari ini
              <span className="mx-1.5 text-white/30">|</span>
              <strong className="font-semibold text-white tabular-nums">
                {displayMoney(spentToday)}
              </strong>
            </div>

            {dayStatus.status === "COMPLETED" ? (
              <span className="rounded-full bg-white/15 px-2.5 py-0.5 text-[11px] font-medium text-white">
                Periode selesai
              </span>
            ) : (
              dayStatus.status === "ACTIVE" && (
                <span
                  className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
                    isTodayOverDailySafe
                      ? "border-rose-300/35 bg-rose-500/35 text-rose-100"
                      : "border-emerald-300/30 bg-emerald-400/20 text-emerald-200"
                  }`}
                >
                  {isTodayOverDailySafe ? (
                    <>
                      <AlertTriangle className="h-3 w-3" />
                      <span>Melebihi jatah</span>
                    </>
                  ) : (
                    <>
                      <ShieldCheck className="h-3 w-3" />
                      <span>Aman</span>
                    </>
                  )}
                </span>
              )
            )}
          </div>

          <div className="border-t border-white/15" />

          <div className="flex flex-wrap items-center justify-between gap-y-1.5 text-xs">
            <Link
              href={`/buckets/${dailyFoodBucket.id}`}
              className="group inline-flex items-center gap-1 text-emerald-100/80 transition-colors hover:text-white"
            >
              <span>
                Sisa {dailyFoodBucket.name}
                <span className="mx-1.5 text-white/30">|</span>
                <strong className="font-semibold text-white tabular-nums">
                  {displayMoney(dailyFoodBucket.remainingBalance)}
                </strong>
              </span>
              <ChevronRight className="h-3.5 w-3.5 text-emerald-200/75 transition-transform group-hover:translate-x-0.5 group-hover:text-white" />
            </Link>

            <span className="inline-flex items-center gap-1 text-[11px] text-emerald-100/70 tabular-nums">
              <Calendar className="h-3 w-3 text-emerald-200/65" />
              <span>
                {liveNow ? formatDateID(liveNow) : "Hari ini"} -{" "}
                {formatDateID(endDate)}
              </span>
              {dayStatus.status === "ACTIVE" && (
                <>
                  <span className="text-white/30">|</span>
                  <span>
                    {dayStatus.elapsedDays}/{dayStatus.totalDays} hr
                  </span>
                </>
              )}
            </span>
          </div>
        </div>
      )}

      {/* Bottom 2 Wallet Pockets */}
      <div className="mt-3.5 grid grid-cols-2 gap-2.5">
        <div className="rounded-2xl border border-white/15 bg-white/10 p-3">
          <div className="flex items-center gap-1.5 text-[11px] font-medium text-emerald-100/75">
            <Wallet className="h-3.5 w-3.5 text-emerald-300" />
            <span>Sisa Pos Lainnya</span>
          </div>
          <p
            className={`mt-1 text-[15px] font-bold tracking-tight tabular-nums ${
              remainingSpendingBalance < 0 ? "text-rose-200" : "text-white"
            }`}
          >
            {displayMoney(remainingSpendingBalance)}
          </p>
          <p className="mt-0.5 text-[11px] text-emerald-100/70 tabular-nums">
            Alokasi {displayMoney(totalSpendingAllocated)}
          </p>
        </div>

        <div className="rounded-2xl border border-white/15 bg-white/10 p-3">
          <div className="flex items-center gap-1.5 text-[11px] font-medium text-emerald-100/75">
            <PiggyBank className="h-3.5 w-3.5 text-emerald-300" />
            <span>Tabungan</span>
          </div>
          <p className="mt-1 text-[15px] font-bold tracking-tight text-emerald-300 tabular-nums">
            {displayMoney(remainingSavingBalance)}
          </p>
          <p className="mt-0.5 text-[11px] text-emerald-100/70 tabular-nums">
            Alokasi {displayMoney(totalSavingAllocated)}
            {savingCarryIn > 0 && (
              <>
                <span className="mx-1 text-white/30">|</span>
                Bawaan {displayMoney(savingCarryIn)}
              </>
            )}
          </p>
        </div>
      </div>
    </section>
  );
}
