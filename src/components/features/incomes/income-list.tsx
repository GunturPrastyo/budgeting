"use client";

import * as React from "react";
import { Banknote, Loader2, Trash2 } from "lucide-react";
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
    const res = await deleteIncomeAction(incomeId);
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
        description="Tambahkan gaji atau penghasilan periode ini agar Anda dapat membagi alokasi ke setiap pos anggaran."
        action={<IncomeFormDialog mode="create" periodId={periodId} />}
      />
    );
  }

  return (
    <div className="space-y-2.5">
      {errorMsg && (
        <p className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-300">
          {errorMsg}
        </p>
      )}

      <div className="divide-y divide-slate-800/80 rounded-2xl border border-slate-800/90 bg-slate-900/85 shadow-sm shadow-black/25">
        {incomes.map((income) => (
          <div
            key={income.id}
            className="flex items-center justify-between gap-3 px-4 py-3.5 sm:px-5 sm:py-4"
          >
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-slate-100 sm:text-[15px]">
                {income.title}
              </p>
              <p className="mt-0.5 truncate text-xs text-slate-400">
                {formatDateID(income.receivedAt)}
                {income.notes ? ` • ${income.notes}` : ""}
              </p>
            </div>

            <div className="flex shrink-0 items-center gap-1">
              <span className="mr-1.5 text-sm font-bold text-emerald-400 tabular-nums sm:text-[15px]">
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
                    className="h-8 w-8 rounded-lg text-slate-500 hover:bg-rose-500/15 hover:text-rose-400"
                    aria-label="Hapus pemasukan"
                    disabled={deletingId === income.id}
                  >
                    {deletingId === income.id ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Trash2 className="h-4 w-4" />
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
