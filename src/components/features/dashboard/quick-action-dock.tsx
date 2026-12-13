"use client";

import Link from "next/link";
import {
  ArrowDownLeft,
  ArrowLeftRight,
  FolderPlus,
  ReceiptText,
} from "lucide-react";
import { BucketFormDialog } from "@/components/features/buckets/bucket-form-dialog";
import {
  ExpenseFormDialog,
  type ExpenseBucketOption,
} from "@/components/features/expenses/expense-form-dialog";
import { IncomeFormDialog } from "@/components/features/incomes/income-form-dialog";

type QuickActionDockProps = {
  periodId: string;
  unallocatedIncome: number;
  buckets: ExpenseBucketOption[];
};

export function QuickActionDock({
  periodId,
  unallocatedIncome,
  buckets,
}: QuickActionDockProps) {
  const transactionsHref = `/transactions?periodId=${encodeURIComponent(periodId)}`;

  return (
    <section
      aria-label="Aksi Cepat"
      className="rounded-2xl border border-slate-200/70 bg-white p-4 shadow-[0_8px_24px_-12px_rgba(15,23,42,0.14)]"
    >
      <div className="mb-3 flex items-center justify-between gap-2 px-0.5">
        <h2 className="text-[13px] font-bold tracking-tight text-slate-950">
          Aksi Cepat
        </h2>
        <span className="text-[11px] font-medium text-slate-400">
          Pintasan transaksi
        </span>
      </div>
      <div className="grid grid-cols-4 gap-2 text-center">
        {/* 1. Catat Pengeluaran */}
        <ExpenseFormDialog
          mode="create"
          buckets={buckets}
          trigger={
            <button
              type="button"
              disabled={buckets.length === 0}
              className="group flex flex-col items-center gap-1.5 rounded-xl py-1 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-45"
            >
              <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#0b1120] text-white shadow-xs transition-transform group-hover:scale-105 group-active:scale-95">
                <ReceiptText className="h-5 w-5" />
              </span>
              <span className="text-xs font-semibold text-slate-800">
                Catat
              </span>
            </button>
          }
        />

        {/* 2. Isi Dana / Pemasukan */}
        <IncomeFormDialog
          mode="create"
          periodId={periodId}
          trigger={
            <button
              type="button"
              className="group flex flex-col items-center gap-1.5 rounded-xl py-1 transition-colors hover:bg-slate-50"
            >
              <span className="flex h-11 w-11 items-center justify-center rounded-2xl border border-emerald-100 bg-emerald-50 text-emerald-600 transition-transform group-hover:scale-105 group-active:scale-95">
                <ArrowDownLeft className="h-5 w-5" />
              </span>
              <span className="text-xs font-semibold text-slate-800">
                Isi Dana
              </span>
            </button>
          }
        />

        {/* 3. Pos / Kantong Baru */}
        <BucketFormDialog
          mode="create"
          periodId={periodId}
          unallocatedIncome={unallocatedIncome}
          trigger={
            <button
              type="button"
              className="group flex flex-col items-center gap-1.5 rounded-xl py-1 transition-colors hover:bg-slate-50"
            >
              <span className="flex h-11 w-11 items-center justify-center rounded-2xl border border-sky-100 bg-sky-50 text-sky-600 transition-transform group-hover:scale-105 group-active:scale-95">
                <FolderPlus className="h-5 w-5" />
              </span>
              <span className="text-xs font-semibold text-slate-800">
                Pos Baru
              </span>
            </button>
          }
        />

        {/* 4. Mutasi Transaksi */}
        <Link
          href={transactionsHref}
          className="group flex flex-col items-center gap-1.5 rounded-xl py-1 transition-colors hover:bg-slate-50"
        >
          <span className="flex h-11 w-11 items-center justify-center rounded-2xl border border-violet-100 bg-violet-50 text-violet-600 transition-transform group-hover:scale-105 group-active:scale-95">
            <ArrowLeftRight className="h-5 w-5" />
          </span>
          <span className="text-xs font-semibold text-slate-800">Mutasi</span>
        </Link>
      </div>
    </section>
  );
}
