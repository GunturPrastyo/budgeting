"use client";

import Link from "next/link";
import { Plus } from "lucide-react";
import { BucketFormDialog } from "@/components/features/buckets/bucket-form-dialog";
import { BucketIcon } from "@/lib/bucket-icons";
import type { BucketMetrics } from "@/lib/budget-math";
import { formatCompactIDR } from "@/lib/format";

type BucketServiceGridProps = {
  periodId: string;
  unallocatedIncome: number;
  buckets: BucketMetrics[];
};

export function BucketServiceGrid({
  periodId,
  unallocatedIncome,
  buckets,
}: BucketServiceGridProps) {
  return (
    <div className="rounded-2xl border border-slate-200/70 bg-white p-4 shadow-[0_8px_24px_-12px_rgba(15,23,42,0.14)]">
      <div className="grid grid-cols-4 gap-x-2 gap-y-4">
        {buckets.map((bucket) => {
          const balanceColorClass = bucket.isOverBudget
            ? "text-rose-600"
            : bucket.type === "SAVING"
              ? "text-emerald-600"
              : "text-slate-500";

          return (
            <Link
              key={bucket.id}
              href={`/buckets/${bucket.id}`}
              className="group flex flex-col items-center gap-1.5 rounded-xl px-1 py-1 text-center transition-colors hover:bg-slate-50 active:scale-[0.98]"
            >
              <span
                className="relative flex h-12 w-12 items-center justify-center rounded-2xl text-white transition-transform duration-150 group-hover:scale-105"
                style={{ backgroundColor: bucket.color }}
                aria-hidden="true"
              >
                <BucketIcon
                  icon={bucket.icon}
                  systemKey={bucket.systemKey}
                  className="h-5 w-5"
                />
                {bucket.isOverBudget && (
                  <span
                    className="absolute -top-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-white bg-rose-500"
                    title="Melebihi anggaran"
                  />
                )}
              </span>

              <div className="w-full space-y-0.5">
                <p className="line-clamp-2 text-[11px] font-semibold leading-tight text-slate-800">
                  {bucket.name}
                </p>
                <p
                  className={`truncate text-[10px] font-semibold tabular-nums ${balanceColorClass}`}
                >
                  {formatCompactIDR(bucket.remainingBalance)}
                </p>
              </div>
            </Link>
          );
        })}

        {/* + Pos Baru tile (DANA / GoPay "Tambah" style) */}
        <BucketFormDialog
          mode="create"
          periodId={periodId}
          unallocatedIncome={unallocatedIncome}
          trigger={
            <button
              type="button"
              className="group flex flex-col items-center gap-1.5 rounded-xl px-1 py-1 text-center transition-colors hover:bg-slate-50 active:scale-[0.98]"
            >
              <span className="flex h-12 w-12 items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-slate-50 text-slate-600 transition-colors group-hover:border-slate-400 group-hover:bg-slate-100 group-hover:text-slate-900">
                <Plus className="h-5 w-5" />
              </span>
              <div className="w-full space-y-0.5">
                <p className="text-[11px] font-semibold leading-tight text-slate-700">
                  Pos Baru
                </p>
                <p className="text-[10px] font-medium text-slate-400">Tambah</p>
              </div>
            </button>
          }
        />
      </div>
    </div>
  );
}
