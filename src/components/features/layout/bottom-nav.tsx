"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { CalendarRange, Home, Layers, ReceiptText } from "lucide-react";
import { cn } from "@/lib/utils";

const NAV_ITEMS = [
  { href: "/", label: "Beranda", icon: Home, keepPeriod: true },
  { href: "/buckets", label: "Alokasi Pos", icon: Layers, keepPeriod: true },
  {
    href: "/transactions",
    label: "Transaksi",
    icon: ReceiptText,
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
};

export function BottomNav({ activePeriodId }: BottomNavProps) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const periodId = searchParams.get("periodId") ?? activePeriodId;

  return (
    <nav
      aria-label="Navigasi utama"
      className="fixed inset-x-0 bottom-0 z-30 border-t border-slate-800/80 bg-[#050810]/90 backdrop-blur-md"
    >
      <div className="mx-auto grid h-16 max-w-2xl grid-cols-4 gap-1 px-3 py-1.5 sm:px-6">
        {NAV_ITEMS.map((item) => {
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
                "flex flex-col items-center justify-center gap-1 rounded-xl text-xs transition-colors",
                isActive
                  ? "bg-slate-800/90 font-semibold text-white"
                  : "font-medium text-slate-400 hover:bg-slate-900 hover:text-slate-200"
              )}
            >
              <Icon
                className={cn(
                  "h-[18px] w-[18px]",
                  isActive ? "stroke-[2.25px]" : "stroke-[1.75px]"
                )}
              />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
