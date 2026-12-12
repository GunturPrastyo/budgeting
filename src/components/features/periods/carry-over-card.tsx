import { ArrowDownToLine, PiggyBank, Wallet } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import type { CarryOver } from "@/lib/budget-math";
import { formatIDR } from "@/lib/format";

type CarryOverCardProps = {
  carryIn: CarryOver;
};

export function CarryOverCard({ carryIn }: CarryOverCardProps) {
  return (
    <Card className="bg-linear-to-br from-emerald-50 via-white to-sky-50/70">
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -top-12 -right-10 h-32 w-32 rounded-full bg-emerald-200/30"
      />
      <CardContent className="relative space-y-3.5 p-4">
        <div className="flex items-start justify-between gap-3">
          <div className="space-y-0.5">
            <p className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
              <ArrowDownToLine className="h-3.5 w-3.5" />
              <span>Saldo Bawaan Otomatis</span>
            </p>
            <p className="text-lg font-bold tracking-tight text-slate-950 tabular-nums">
              {formatIDR(carryIn.total)}
            </p>
            <p className="text-xs text-slate-500">
              Dari {carryIn.fromPeriodName}
              <span className="mx-1.5 text-slate-300">|</span>
              {carryIn.isFinal ? "Final" : "Sementara, periode lalu belum selesai"}
            </p>
          </div>
        </div>

        <div className="divide-y divide-slate-100 border-t border-slate-100">
          {carryIn.items.map((item) => {
            const toSaving = item.destination === "SAVING";
            return (
              <div
                key={item.key}
                className="flex flex-col gap-1.5 py-2.5"
              >
                <div className="flex min-w-0 items-start gap-2.5">
                  <span
                    className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl ${
                      toSaving
                        ? "bg-emerald-50 text-emerald-600"
                        : "bg-sky-50 text-sky-600"
                    }`}
                    aria-hidden="true"
                  >
                    {toSaving ? (
                      <PiggyBank className="h-4 w-4" />
                    ) : (
                      <Wallet className="h-4 w-4" />
                    )}
                  </span>
                  <div className="min-w-0">
                    <p className="text-[13px] font-semibold text-slate-900">
                      {item.label}
                    </p>
                    <p className="mt-0.5 text-[11px] leading-relaxed text-slate-500">
                      {item.note}
                    </p>
                    <p className="mt-0.5 text-[11px] font-medium text-slate-400">
                      {toSaving ? "Masuk ke Nabung" : "Masuk ke Dana Siap Dialokasikan"}
                    </p>
                  </div>
                </div>
                <span
                  className={`shrink-0 self-end text-[13px] font-bold tabular-nums ${
                    toSaving ? "text-emerald-600" : "text-sky-600"
                  }`}
                >
                  +{formatIDR(item.amount)}
                </span>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
