"use client";

import * as React from "react";
import { ArrowDownLeft, Banknote, Loader2, Trash2 } from "lucide-react";
import { deleteIncomeAction } from "@/actions/income.actions";
import { IncomeFormDialog } from "@/components/features/incomes/income-form-dialog";
import { EmptyState } from "@/components/features/shared/empty-state";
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
import { Button } from "@/components/ui/button";
import { formatDateID, formatIDR } from "@/lib/format";
import { notifyResult } from "@/lib/notify";

type IncomeItem = {
  id: string;
  periodId: string;
  title: string;
  amount: number;
  receivedAt: Date;
  notes: string | null;
};

type IncomeListProps = {
  periodId: string;
  incomes: IncomeItem[];
};

export function IncomeList({ periodId, incomes }: IncomeListProps) {
  const [deletingId, setDeletingId] = React.useState<string | null>(null);
  const [errorMsg, setErrorMsg] = React.useState<string | null>(null);

  const handleDelete = async (incomeId: string) => {
    setErrorMsg(null);
    setDeletingId(incomeId);
    const res = notifyResult(await deleteIncomeAction(incomeId));
    setDeletingId(null);
    if (!res.success && res.message) {
      setErrorMsg(res.message);
    }
  };

  if (incomes.length === 0) {
    return (
      <EmptyState
        icon={Banknote}
        title="Belum ada pemasukan"
        description="Tambahkan gaji atau penghasilan periode ini agar Anda dapat membagi alokasi ke setiap kantong anggaran."
        action={<IncomeFormDialog mode="create" periodId={periodId} />}
      />
    );
  }

  return (
    <div className="space-y-2.5">
      {errorMsg && (
        <p className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-700">
          {errorMsg}
        </p>
      )}

      <div className="divide-y divide-slate-100 overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-[0_6px_20px_-12px_rgba(15,23,42,0.12)]">
        {incomes.map((income) => (
          <div
            key={income.id}
            className="flex flex-col gap-2 px-4 py-3.5 transition-colors hover:bg-slate-50/70"
          >
            <div className="flex min-w-0 items-center gap-3">
              <span
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-600 text-white"
                aria-hidden="true"
              >
                <ArrowDownLeft className="h-4 w-4 stroke-[2.25px]" />
              </span>

              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-slate-900">
                  {income.title}
                </p>
                <p className="mt-0.5 truncate text-xs text-slate-500">
                  {formatDateID(income.receivedAt)}
                  {income.notes ? ` | ${income.notes}` : ""}
                </p>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-0.5 self-end">
              <span className="mr-1 text-sm font-bold text-emerald-700 tabular-nums">
                +{formatIDR(income.amount)}
              </span>

              <IncomeFormDialog
                mode="edit"
                periodId={periodId}
                income={income}
              />

              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 rounded-lg text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                    aria-label="Hapus pemasukan"
                    disabled={deletingId === income.id}
                  >
                    {deletingId === income.id ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Trash2 className="h-3.5 w-3.5" />
                    )}
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Hapus pemasukan ini?</AlertDialogTitle>
                    <AlertDialogDescription>
                      Pemasukan &ldquo;{income.title}&rdquo; sebesar{" "}
                      {formatIDR(income.amount)} akan dihapus dari periode ini.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Batal</AlertDialogCancel>
                    <AlertDialogAction
                      onClick={() => handleDelete(income.id)}
                      className="bg-rose-600 text-white hover:bg-rose-700"
                    >
                      Hapus
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
