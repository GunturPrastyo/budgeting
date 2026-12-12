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
import { BucketIcon } from "@/lib/bucket-icons";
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
import { notifyResult } from "@/lib/notify";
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
  emptyTitle = "Belum ada mutasi pengeluaran",
  emptyDescription = "Catat pengeluaran Anda agar sisa saldo setiap kantong anggaran selalu terpantau akurat.",
}: ExpenseListProps) {
  const [deletingId, setDeletingId] = React.useState<string | null>(null);
  const [errorMsg, setErrorMsg] = React.useState<string | null>(null);

  const handleDelete = async (expenseId: string) => {
    setErrorMsg(null);
    setDeletingId(expenseId);
    const res = notifyResult(await deleteExpenseAction(expenseId));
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
      className="flex flex-col gap-2 px-4 py-3.5"
    >
      <div className="flex min-w-0 items-center gap-3">
        <span
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-white"
          style={{
            backgroundColor: expense.bucket.color,
            boxShadow: `0 6px 12px -6px ${expense.bucket.color}`,
          }}
          aria-hidden="true"
        >
          <BucketIcon
            icon={expense.bucket.icon}
            systemKey={expense.bucket.systemKey}
            className="h-4 w-4"
          />
        </span>

        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-slate-900">
            {expense.description}
          </p>
          <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-xs text-slate-500">
            {showBucketBadge && (
              <Link
                href={`/buckets/${expense.bucket.id}`}
                className="font-medium text-slate-700 hover:text-slate-950 hover:underline"
              >
                {expense.bucket.name}
              </Link>
            )}
            {showBucketBadge && !groupByDate && (
              <span className="text-slate-300">|</span>
            )}
            {!groupByDate && <span>{formatDateID(expense.spentAt)}</span>}
          </div>
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-0.5 self-end">
        <span className="mr-1 text-sm font-bold text-slate-950 tabular-nums">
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
              className="h-8 w-8 rounded-lg text-slate-400 hover:bg-rose-50 hover:text-rose-600"
              aria-label="Hapus pengeluaran"
              disabled={deletingId === expense.id}
            >
              {deletingId === expense.id ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Trash2 className="h-3.5 w-3.5" />
              )}
            </Button>
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Hapus pengeluaran ini?</AlertDialogTitle>
              <AlertDialogDescription>
                Pengeluaran &ldquo;{expense.description}&rdquo; sebesar{" "}
                {formatIDR(expense.amount)} akan dihapus dan saldo kantong{" "}
                <strong>{expense.bucket.name}</strong> akan bertambah kembali
                secara otomatis.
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
          <p className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-700">
            {errorMsg}
          </p>
        )}
        <div className="divide-y divide-slate-100 rounded-2xl border border-slate-200/80 bg-white shadow-[0_2px_10px_rgba(15,23,42,0.03)]">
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
    <div className="space-y-4">
      {errorMsg && (
        <p className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-700">
          {errorMsg}
        </p>
      )}

      {Array.from(grouped.entries()).map(([dateKey, group]) => (
        <section key={dateKey} className="space-y-2">
          <div className="flex items-center justify-between px-1 text-xs">
            <h3 className="font-semibold text-slate-600">{group.label}</h3>
            <span className="font-semibold text-slate-700 tabular-nums">
              Total {formatIDR(group.total)}
            </span>
          </div>
          <div className="divide-y divide-slate-100 rounded-2xl border border-slate-200/80 bg-white shadow-[0_2px_10px_rgba(15,23,42,0.03)]">
            {group.items.map(renderExpenseRow)}
          </div>
        </section>
      ))}
    </div>
  );
}
