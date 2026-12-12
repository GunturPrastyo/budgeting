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
      const res = await deletePeriodAction(period.id);
      if (!res.success && res.message) {
        setErrorMsg(res.message);
      }
    });
  };

  const statusBadge =
    period.summary.dayStatus.status === "ACTIVE"
      ? {
          label: `Aktif • ${period.summary.dayStatus.remainingDays} hari lagi`,
          className:
            "border-emerald-500/30 bg-emerald-500/15 text-emerald-300",
        }
      : period.summary.dayStatus.status === "UPCOMING"
        ? {
            label: "Akan Datang",
            className: "border-sky-500/30 bg-sky-500/15 text-sky-300",
          }
        : {
            label: "Selesai",
            className: "border-slate-700 bg-slate-800 text-slate-400",
          };

  return (
    <Card className="transition-all duration-150 hover:border-slate-700 hover:bg-slate-900">
      <CardContent className="p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0 space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="truncate text-base font-bold tracking-tight text-slate-50 sm:text-lg">
                {period.name}
              </h3>
              <Badge
                variant="outline"
                className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${statusBadge.className}`}
              >
                {statusBadge.label}
              </Badge>
            </div>
            <p className="flex items-center gap-1.5 text-xs text-slate-400">
              <Calendar className="h-3.5 w-3.5 shrink-0 text-slate-500" />
              <span>{formatPeriodRangeID(period.startDate, period.endDate)}</span>
            </p>
          </div>

          <div className="flex shrink-0 items-center gap-1">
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
                  className="h-8 w-8 rounded-lg text-slate-500 hover:bg-rose-500/15 hover:text-rose-400"
                  aria-label="Hapus periode"
                  disabled={isDeleting}
                >
                  {isDeleting ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Trash2 className="h-4 w-4" />
                  )}
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>
                    Hapus periode &ldquo;{period.name}&rdquo;?
                  </AlertDialogTitle>
                  <AlertDialogDescription>
                    Seluruh pemasukan ({period.incomeCount}), pos anggaran (
                    {period.bucketCount}), dan riwayat pengeluaran (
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
          <p className="mt-3 text-xs text-rose-400">{errorMsg}</p>
        )}

        <div className="mt-4 grid grid-cols-1 gap-3 rounded-xl border border-slate-800/80 bg-slate-950/70 p-4 sm:grid-cols-3">
          <div>
            <p className="text-xs text-slate-400">Total Pemasukan</p>
            <p className="mt-0.5 text-sm font-bold text-slate-100 tabular-nums">
              {formatIDR(period.summary.totalIncome)}
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-400">Total Terpakai</p>
            <p className="mt-0.5 text-sm font-bold text-slate-100 tabular-nums">
              {formatIDR(period.summary.totalSpentAll)}
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-400">Sisa Saldo Pos</p>
            <p
              className={`mt-0.5 text-sm font-bold tabular-nums ${
                period.summary.totalRemainingBalance < 0
                  ? "text-rose-400"
                  : "text-emerald-400"
              }`}
            >
              {formatIDR(period.summary.totalRemainingBalance)}
            </p>
          </div>
        </div>

        <div className="mt-4 flex items-center justify-between gap-2 text-xs text-slate-400">
          <span>
            {period.bucketCount} pos • {period.expenseCount} pengeluaran
          </span>
          <Button
            asChild
            variant="outline"
            size="sm"
            className="h-9 gap-1.5 rounded-xl border-slate-700 bg-slate-900 px-3 text-xs font-medium text-slate-200 hover:bg-slate-800 hover:text-white"
          >
            <Link href={`/?periodId=${encodeURIComponent(period.id)}`}>
              <span>Buka Beranda</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
