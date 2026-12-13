"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Calendar, ChevronDown, LogOut, Wallet } from "lucide-react";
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
          className="flex items-center gap-2 text-slate-950 transition-opacity hover:opacity-85"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-800 text-white">
            <Wallet className="h-4 w-4" />
          </span>
          <span className="text-sm font-bold tracking-tight text-slate-950">
            AlokasiPos
          </span>
        </Link>

        <div className="flex items-center gap-1.5">
          {periods.length > 0 && currentPeriod && (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="outline"
                  size="sm"
                  className="h-8 max-w-[140px] gap-1 rounded-full border-slate-200/80 bg-slate-50 px-2.5 text-[11px] font-semibold text-slate-700 hover:bg-slate-100"
                >
                  <Calendar className="h-3 w-3 shrink-0 text-emerald-700" />
                  <span className="truncate">{currentPeriod.name}</span>
                  <ChevronDown className="h-3 w-3 shrink-0 text-slate-400" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent
                align="end"
                className="w-56 rounded-2xl border-slate-200 bg-white text-slate-900 shadow-lg"
              >
                <DropdownMenuLabel className="text-xs font-medium text-slate-500">
                  Pilih Periode Anggaran
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                {periods.map((period) => (
                  <DropdownMenuItem
                    key={period.id}
                    onClick={() => handleSelectPeriod(period.id)}
                    className={
                      period.id === currentPeriod.id
                        ? "bg-slate-100 font-semibold text-slate-950"
                        : ""
                    }
                  >
                    <span className="truncate">{period.name}</span>
                  </DropdownMenuItem>
                ))}
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild>
                  <Link
                    href="/periods"
                    className="font-medium text-sky-600 focus:text-sky-700"
                  >
                    Kelola semua periode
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
                className="h-8 w-8 rounded-full bg-emerald-900/10 text-[11px] font-bold text-emerald-900 hover:bg-emerald-900/15"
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
