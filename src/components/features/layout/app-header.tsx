"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import {
  ArrowRight,
  Calendar,
  Check,
  ChevronDown,
  LogOut,
  Wallet,
} from "lucide-react";
import { logoutAction } from "@/actions/auth.actions";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

type HeaderPeriodOption = {
  id: string;
  name: string;
};

type AppHeaderProps = {
  user: {
    name: string;
    email: string;
  };
  periods: HeaderPeriodOption[];
  activePeriodId?: string;
};

export function AppHeader({ user, periods, activePeriodId }: AppHeaderProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const currentPeriodId = searchParams.get("periodId") ?? activePeriodId;
  const currentPeriod =
    periods.find((p) => p.id === currentPeriodId) ?? periods[0];

  const handleSelectPeriod = (periodId: string) => {
    const targetPath = pathname.startsWith("/buckets/") ? "/" : pathname;
    const params = new URLSearchParams(searchParams.toString());
    params.set("periodId", periodId);
    params.delete("bucketId");
    router.push(`${targetPath}?${params.toString()}`);
  };

  const homeHref = currentPeriod
    ? `/?periodId=${encodeURIComponent(currentPeriod.id)}`
    : "/";

  const initials =
    user.name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() ?? "")
      .join("") || "U";

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/60 bg-white/95 backdrop-blur-md">
      <div className="flex h-14 items-center justify-between gap-2 px-4">
        <Link
          href={homeHref}
          aria-label="Beranda"
          className="flex items-center text-slate-950 transition-opacity hover:opacity-85"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-slate-900 text-white">
            <Wallet className="h-4 w-4" />
          </span>
        </Link>

        <div className="flex items-center gap-2">
          {periods.length > 0 && currentPeriod && (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="outline"
                  size="sm"
                  className="h-8 max-w-[165px] gap-1.5 rounded-full border-slate-200 bg-slate-100/90 px-3 text-[11px] font-semibold text-slate-800 shadow-none hover:border-slate-300 hover:bg-slate-200/70"
                >
                  <Calendar className="h-3.5 w-3.5 shrink-0 text-slate-500" />
                  <span className="truncate">{currentPeriod.name}</span>
                  <ChevronDown className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent
                align="end"
                sideOffset={8}
                className="w-60 rounded-2xl border border-slate-200/90 bg-white p-1.5 text-slate-900 shadow-xl shadow-slate-900/10"
              >
                <DropdownMenuLabel className="px-2.5 py-1.5 text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
                  Periode Anggaran
                </DropdownMenuLabel>
                <DropdownMenuSeparator className="my-1 bg-slate-100" />
                <div className="space-y-0.5">
                  {periods.map((period) => {
                    const isSelected = period.id === currentPeriod.id;
                    return (
                      <DropdownMenuItem
                        key={period.id}
                        onClick={() => handleSelectPeriod(period.id)}
                        className={`flex cursor-pointer items-center justify-between gap-2 rounded-xl px-2.5 py-2 text-xs transition-colors ${
                          isSelected
                            ? "bg-slate-100 font-semibold text-slate-950"
                            : "font-medium text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                        }`}
                      >
                        <span className="flex min-w-0 items-center gap-2">
                          <Calendar
                            className={`h-3.5 w-3.5 shrink-0 ${
                              isSelected ? "text-slate-900" : "text-slate-400"
                            }`}
                          />
                          <span className="truncate">{period.name}</span>
                        </span>
                        {isSelected && (
                          <Check className="h-3.5 w-3.5 shrink-0 text-slate-900" />
                        )}
                      </DropdownMenuItem>
                    );
                  })}
                </div>
                <DropdownMenuSeparator className="my-1 bg-slate-100" />
                <DropdownMenuItem
                  asChild
                  className="cursor-pointer rounded-xl px-2.5 py-2 text-xs font-semibold text-slate-700 focus:bg-slate-100 focus:text-slate-950"
                >
                  <Link
                    href="/periods"
                    className="flex w-full items-center justify-between"
                  >
                    <span>Kelola semua periode</span>
                    <ArrowRight className="h-3.5 w-3.5 text-slate-400" />
                  </Link>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          )}

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8 rounded-full border border-slate-200/80 bg-slate-100 text-[11px] font-bold text-slate-700 hover:bg-slate-200/80"
                aria-label="Menu akun"
              >
                {initials}
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent
              align="end"
              className="w-56 rounded-2xl border-slate-200 bg-white text-slate-900 shadow-lg"
            >
              <DropdownMenuLabel className="space-y-0.5 py-2">
                <p className="truncate text-sm font-semibold text-slate-950">
                  {user.name}
                </p>
                <p className="truncate text-xs font-normal text-slate-500">
                  {user.email}
                </p>
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem asChild>
                <form action={logoutAction} className="w-full">
                  <button
                    type="submit"
                    className="flex w-full items-center gap-2 text-left text-sm font-medium text-rose-600"
                  >
                    <LogOut className="h-4 w-4" />
                    <span>Keluar dari akun</span>
                  </button>
                </form>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </header>
  );
}
