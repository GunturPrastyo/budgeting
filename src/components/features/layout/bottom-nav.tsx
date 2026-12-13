"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import {
  ArrowLeftRight,
  CalendarRange,
  Home,
  Layers,
  Plus,
} from "lucide-react";
import {
  ExpenseFormDialog,
  type ExpenseBucketOption,
} from "@/components/features/expenses/expense-form-dialog";
import { cn } from "@/lib/utils";

const LEFT_ITEMS = [
  { href: "/", label: "Beranda", icon: Home, keepPeriod: true },
  { href: "/buckets", label: "Kantong", icon: Layers, keepPeriod: true },
] as const;

const RIGHT_ITEMS = [
  {
    href: "/transactions",
    label: "Mutasi",
    icon: ArrowLeftRight,
    keepPeriod: true,
  },
  {
    href: "/periods",
    label: "Periode",
    icon: CalendarRange,
    keepPeriod: false,
  },
] as const;

type BottomNavProps = {
  activePeriodId?: string;
  bucketsByPeriod: Record<string, ExpenseBucketOption[]>;
};

export function BottomNav({ activePeriodId, bucketsByPeriod }: BottomNavProps) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const periodId = searchParams.get("periodId") ?? activePeriodId;
  const currentBuckets = periodId ? (bucketsByPeriod[periodId] ?? []) : [];

  const renderLink = (item: {
    href: string;
    label: string;
    icon: typeof Home;
    keepPeriod: boolean;
  }) => {
    const Icon = item.icon;
    const isActive =
      item.href === "/"
        ? pathname === "/"
        : pathname === item.href || pathname.startsWith(`${item.href}/`);

    const href =
      item.keepPeriod && periodId
        ? `${item.href}?periodId=${encodeURIComponent(periodId)}`
        : item.href;

    return (
      <Link
        key={item.href}
        href={href}
        className={cn(
          "flex flex-col items-center justify-center gap-0.5 rounded-xl py-1 text-[10px] transition-colors",
          isActive
            ? "font-semibold text-emerald-800"
            : "font-medium text-slate-400 hover:text-slate-600"
        )}
      >
        <Icon
          className={cn(
            "h-[19px] w-[19px]",
            isActive ? "stroke-[2.25px]" : "stroke-[1.75px]"
          )}
        />
        <span>{item.label}</span>
      </Link>
    );
  };

  const bucketsHref = periodId
    ? `/buckets?periodId=${encodeURIComponent(periodId)}`
    : "/buckets";

  return (
    <nav
      aria-label="Navigasi utama"
      className="fixed inset-x-0 bottom-0 z-30 mx-auto max-w-[480px] border-t border-slate-200/60 bg-white/95 shadow-[0_-2px_12px_rgba(15,23,42,0.04)] backdrop-blur-md"
    >
      <div className="grid h-[60px] grid-cols-5 items-center px-1.5">
        {LEFT_ITEMS.map(renderLink)}

        {/* Center Raised Floating Action (BRImo / GoPay / DANA style) */}
        <div className="flex flex-col items-center justify-center">
          {currentBuckets.length > 0 ? (
            <ExpenseFormDialog
              mode="create"
              buckets={currentBuckets}
              trigger={
                <button
                  type="button"
                  aria-label="Catat Pengeluaran"
                  className="group -mt-5 flex flex-col items-center focus:outline-none"
                >
                  <span className="flex h-11 w-11 items-center justify-center rounded-full bg-emerald-800 text-white shadow-md shadow-emerald-950/25 ring-[3px] ring-white transition-transform group-hover:scale-105 group-active:scale-95">
                    <Plus className="h-5 w-5 stroke-[2.4px]" />
                  </span>
                  <span className="mt-0.5 text-[10px] font-semibold text-emerald-900">
                    Catat
                  </span>
                </button>
              }
            />
          ) : (
            <Link
              href={bucketsHref}
              className="group -mt-5 flex flex-col items-center"
            >
              <span className="flex h-11 w-11 items-center justify-center rounded-full bg-emerald-800 text-white shadow-md shadow-emerald-950/25 ring-[3px] ring-white transition-transform group-hover:scale-105 group-active:scale-95">
                <Plus className="h-5 w-5 stroke-[2.4px]" />
              </span>
              <span className="mt-0.5 text-[10px] font-semibold text-emerald-900">
                Pos Baru
              </span>
            </Link>
          )}
        </div>

        {RIGHT_ITEMS.map(renderLink)}
      </div>
    </nav>
  );
}
