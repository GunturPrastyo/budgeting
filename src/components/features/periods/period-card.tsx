"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowUpRight, Calendar, Loader2, Trash2 } from "lucide-react";
import { deletePeriodAction } from "@/actions/period.actions";
import { PeriodFormDialog } from "@/components/features/periods/period-form-dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { formatIDR, formatPeriodRangeID } from "@/lib/format";
import { notifyResult } from "@/lib/notify";
import type { PeriodListItem } from "@/services/period.service";

type PeriodCardProps = {
  period: PeriodListItem;
};

export function PeriodCard({ period }: PeriodCardProps) {
  const [isDeleting, startTransition] = React.useTransition();
  const [errorMsg, setErrorMsg] = React.useState<string | null>(null);

  const handleDelete = () => {
    setErrorMsg(null);
    startTransition(async () => {
      const res = notifyResult(await deletePeriodAction(period.id));
      if (!res.success && res.message) {
        setErrorMsg(res.message);
      }
    });
  };

  const statusBadge =
    period.summary.dayStatus.status === "ACTIVE"
      ? {
          label: `Aktif | ${period.summary.dayStatus.remainingDays} hari lagi`,
          className: "border-emerald-200 bg-emerald-50 text-emerald-700",
        }
      : period.summary.dayStatus.status === "UPCOMING"
        ? {
            label: "Akan Datang",
            className: "border-sky-200 bg-sky-50 text-sky-700",
          }
        : {
            label: "Selesai",
            className: "border-slate-200 bg-slate-100 text-slate-600",
          };

  return (
    <Card className="bg-linear-to-br from-slate-100/80 via-white to-white transition-all duration-150 hover:-translate-y-0.5 hover:shadow-lg">
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -top-12 -right-10 h-32 w-32 rounded-full bg-slate-300/25"
      />
      <CardContent className="relative p-4">
        <div className="flex flex-col gap-2">
          <div className="min-w-0 space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="truncate text-base font-bold tracking-tight text-slate-950">
                {period.name}
              </h3>
              <Badge
                variant="outline"
                className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${statusBadge.className}`}
              >
                {statusBadge.label}
              </Badge>
            </div>
            <p className="flex items-center gap-1.5 text-xs text-slate-500">
              <Calendar className="h-3.5 w-3.5 shrink-0 text-slate-400" />
              <span>{formatPeriodRangeID(period.startDate, period.endDate)}</span>
            </p>
          </div>

          <div className="flex shrink-0 items-center gap-0.5 self-end">
            <PeriodFormDialog
              mode="edit"
              period={{
                id: period.id,
                name: period.name,
                startDate: period.startDate,
                endDate: period.endDate,
              }}
            />

            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8 rounded-lg text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                  aria-label="Hapus periode"
                  disabled={isDeleting}
                >
                  {isDeleting ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Trash2 className="h-3.5 w-3.5" />
                  )}
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>
                    Hapus periode &ldquo;{period.name}&rdquo;?
                  </AlertDialogTitle>
                  <AlertDialogDescription>
                    Seluruh pemasukan ({period.incomeCount}), kantong anggaran (
                    {period.bucketCount}), dan mutasi pengeluaran (
                    {period.expenseCount}) pada periode ini akan terhapus
                    permanen.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Batal</AlertDialogCancel>
                  <AlertDialogAction
                    onClick={handleDelete}
                    className="bg-rose-600 text-white hover:bg-rose-700"
                  >
                    Hapus Permanen
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>
        </div>

        {errorMsg && (
          <p className="mt-2.5 text-xs text-rose-600">{errorMsg}</p>
        )}

        <div className="mt-3.5 grid grid-cols-3 gap-2 rounded-xl bg-slate-50 p-3">
          <div>
            <p className="text-[11px] text-slate-500">Pemasukan</p>
            <p className="mt-0.5 text-xs font-bold text-slate-900 tabular-nums">
              {formatIDR(period.summary.totalIncome)}
            </p>
          </div>
          <div>
            <p className="text-[11px] text-slate-500">Terpakai</p>
            <p className="mt-0.5 text-xs font-bold text-slate-900 tabular-nums">
              {formatIDR(period.summary.totalSpentAll)}
            </p>
          </div>
          <div>
            <p className="text-[11px] text-slate-500">Sisa Saldo</p>
            <p
              className={`mt-0.5 text-xs font-bold tabular-nums ${
                period.summary.totalRemainingBalance < 0
                  ? "text-rose-600"
                  : "text-emerald-700"
              }`}
            >
              {formatIDR(period.summary.totalRemainingBalance)}
            </p>
          </div>
        </div>

        <div className="mt-3.5 flex items-center justify-between gap-2 text-xs text-slate-500">
          <span>
            {period.bucketCount} kantong
            <span className="mx-1.5 text-slate-300">|</span>
            {period.expenseCount} pengeluaran
          </span>
          <Button
            asChild
            variant="outline"
            size="sm"
            className="h-8 gap-1 rounded-xl border-slate-200 px-3 text-xs font-semibold text-slate-800 hover:bg-slate-50"
          >
            <Link href={`/?periodId=${encodeURIComponent(period.id)}`}>
              <span>Buka</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
