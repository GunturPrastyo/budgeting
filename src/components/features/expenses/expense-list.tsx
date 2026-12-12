"use client";

import * as React from "react";
import Link from "next/link";
import { Loader2, ReceiptText, Trash2 } from "lucide-react";
import { deleteExpenseAction } from "@/actions/expense.actions";
import {
  ExpenseFormDialog,
  type ExpenseBucketOption,
} from "@/components/features/expenses/expense-form-dialog";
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
import {
  formatDateID,
  formatFullDateID,
  formatIDR,
  getJakartaDateKey,
} from "@/lib/format";
import type { ExpenseListItem } from "@/services/expense.service";

type ExpenseListProps = {
  expenses: ExpenseListItem[];
  buckets: ExpenseBucketOption[];
  groupByDate?: boolean;
  showBucketBadge?: boolean;
  defaultBucketId?: string;
  emptyTitle?: string;
  emptyDescription?: string;
};

export function ExpenseList({
  expenses,
  buckets,
  groupByDate = true,
  showBucketBadge = true,
  defaultBucketId,
  emptyTitle = "Belum ada pengeluaran",
  emptyDescription = "Catat pengeluaran Anda agar sisa saldo setiap pos anggaran selalu terpantau akurat.",
}: ExpenseListProps) {
  const [deletingId, setDeletingId] = React.useState<string | null>(null);
  const [errorMsg, setErrorMsg] = React.useState<string | null>(null);

  const handleDelete = async (expenseId: string) => {
    setErrorMsg(null);
    setDeletingId(expenseId);
    const res = await deleteExpenseAction(expenseId);
    setDeletingId(null);
    if (!res.success && res.message) {
      setErrorMsg(res.message);
    }
  };

  if (expenses.length === 0) {
    return (
      <EmptyState
        icon={ReceiptText}
        title={emptyTitle}
        description={emptyDescription}
        action={
          buckets.length > 0 ? (
            <ExpenseFormDialog
              mode="create"
              buckets={buckets}
              defaultBucketId={defaultBucketId}
            />
          ) : undefined
        }
      />
    );
  }

  const renderExpenseRow = (expense: ExpenseListItem) => (
    <div
      key={expense.id}
      className="flex items-center justify-between gap-3 px-4 py-3.5 sm:px-5 sm:py-4"
    >
      <div className="flex min-w-0 items-center gap-3">
        <span
          className="h-3 w-3 shrink-0 rounded-full"
          style={{ backgroundColor: expense.bucket.color }}
          aria-hidden="true"
        />
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-slate-100 sm:text-[15px]">
            {expense.description}
          </p>
          <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-xs text-slate-400">
            {showBucketBadge && (
              <Link
                href={`/buckets/${expense.bucket.id}`}
                className="font-medium text-slate-300 hover:text-white hover:underline"
              >
                {expense.bucket.name}
              </Link>
            )}
            {showBucketBadge && !groupByDate && <span>•</span>}
            {!groupByDate && <span>{formatDateID(expense.spentAt)}</span>}
          </div>
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-1">
        <span className="mr-1.5 text-sm font-bold text-rose-300 tabular-nums sm:text-[15px]">
          -{formatIDR(expense.amount)}
        </span>

        <ExpenseFormDialog
          mode="edit"
          buckets={buckets}
          expense={{
            id: expense.id,
            bucketId: expense.bucketId,
            description: expense.description,
            amount: expense.amount,
            spentAt: expense.spentAt,
          }}
        />

        <AlertDialog>
          <AlertDialogTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8 rounded-lg text-slate-500 hover:bg-rose-500/15 hover:text-rose-400"
              aria-label="Hapus pengeluaran"
              disabled={deletingId === expense.id}
            >
              {deletingId === expense.id ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Trash2 className="h-4 w-4" />
              )}
            </Button>
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Hapus pengeluaran ini?</AlertDialogTitle>
              <AlertDialogDescription>
                Pengeluaran &ldquo;{expense.description}&rdquo; sebesar{" "}
                {formatIDR(expense.amount)} akan dihapus dan saldo pos{" "}
                <strong className="text-slate-100">{expense.bucket.name}</strong>{" "}
                akan bertambah kembali secara otomatis.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Batal</AlertDialogCancel>
              <AlertDialogAction
                onClick={() => handleDelete(expense.id)}
                className="bg-rose-600 text-white hover:bg-rose-700"
              >
                Hapus
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </div>
  );

  if (!groupByDate) {
    return (
      <div className="space-y-2.5">
        {errorMsg && (
          <p className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-300">
            {errorMsg}
          </p>
        )}
        <div className="divide-y divide-slate-800/80 rounded-2xl border border-slate-800/90 bg-slate-900/85 shadow-sm shadow-black/25">
          {expenses.map(renderExpenseRow)}
        </div>
      </div>
    );
  }

  const grouped = new Map<
    string,
    { label: string; total: number; items: ExpenseListItem[] }
  >();

  for (const expense of expenses) {
    const key = getJakartaDateKey(expense.spentAt);
    const existing = grouped.get(key);
    if (existing) {
      existing.total += expense.amount;
      existing.items.push(expense);
    } else {
      grouped.set(key, {
        label: formatFullDateID(expense.spentAt),
        total: expense.amount,
        items: [expense],
      });
    }
  }

  return (
    <div className="space-y-5">
      {errorMsg && (
        <p className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-300">
          {errorMsg}
        </p>
      )}

      {Array.from(grouped.entries()).map(([dateKey, group]) => (
        <section key={dateKey} className="space-y-2">
          <div className="flex items-center justify-between px-1 text-xs">
            <h3 className="font-semibold text-slate-400">{group.label}</h3>
            <span className="font-semibold text-slate-300 tabular-nums">
              Total {formatIDR(group.total)}
            </span>
          </div>
          <div className="divide-y divide-slate-800/80 rounded-2xl border border-slate-800/90 bg-slate-900/85 shadow-sm shadow-black/25">
            {group.items.map(renderExpenseRow)}
          </div>
        </section>
      ))}
    </div>
  );
}
