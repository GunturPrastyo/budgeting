"use client";

import { useRealtimeNow } from "@/components/features/shared/use-realtime-now";
import { computePeriodDayStatus } from "@/lib/budget-math";
import { formatDateID, formatIDR } from "@/lib/format";

type RealtimeDailyAllowanceProps = {
  remainingBalance: number;
  initialRemainingDays: number;
  initialSafeDailyAllowance: number;
  periodStartIso: string;
  periodEndIso: string;
};

export function RealtimeDailyAllowance({
  remainingBalance,
  initialRemainingDays,
  initialSafeDailyAllowance,
  periodStartIso,
  periodEndIso,
}: RealtimeDailyAllowanceProps) {
  const liveNow = useRealtimeNow();
  const startDate = new Date(periodStartIso);
  const endDate = new Date(periodEndIso);

  const remainingDays = liveNow
    ? computePeriodDayStatus(startDate, endDate, liveNow).remainingDays
    : initialRemainingDays;

  const safeDailyAllowance = liveNow
    ? remainingDays > 0
      ? Math.max(0, Math.floor(remainingBalance / remainingDays))
      : 0
    : initialSafeDailyAllowance;

  if (remainingDays <= 0) {
    return (
      <p className="text-xs text-slate-500">
        Periode berakhir pada {formatDateID(endDate)}
      </p>
    );
  }

  return (
    <p className="text-xs text-slate-600">
      Jatah makan harian:{" "}
      <strong className="font-bold text-sky-700 tabular-nums">
        {formatIDR(safeDailyAllowance)}/hari
      </strong>
      <span className="mx-1.5 text-slate-300">|</span>
      <span className="text-slate-500">
        {remainingDays} hari lagi s/d {formatDateID(endDate)}
      </span>
    </p>
  );
}
