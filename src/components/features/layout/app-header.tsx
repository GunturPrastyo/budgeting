"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Calendar, ChevronDown, LogOut, User, Wallet } from "lucide-react";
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

  return (
    <header className="sticky top-0 z-30 border-b border-slate-800/80 bg-[#050810]/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-2xl items-center justify-between gap-3 px-4 sm:px-6">
        <Link
          href={homeHref}
          className="flex items-center gap-2.5 text-slate-50 transition-opacity hover:opacity-85"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-700/80 bg-slate-900 text-white shadow-xs">
            <Wallet className="h-4 w-4" />
          </span>
          <span className="text-base font-bold tracking-tight">AlokasiPos</span>
        </Link>

        <div className="flex items-center gap-2">
          {periods.length > 0 && currentPeriod && (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="outline"
                  size="sm"
                  className="h-9 max-w-[180px] gap-1.5 rounded-xl border-slate-800 bg-slate-900/90 px-3 text-xs font-medium text-slate-100 hover:bg-slate-800 hover:text-white sm:max-w-[220px] sm:text-sm"
                >
                  <Calendar className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                  <span className="truncate">{currentPeriod.name}</span>
                  <ChevronDown className="h-3.5 w-3.5 shrink-0 text-slate-500" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent
                align="end"
                className="w-60 rounded-xl border-slate-800 bg-slate-900 text-slate-100"
              >
                <DropdownMenuLabel className="text-xs font-medium text-slate-400">
                  Pilih Periode Anggaran
                </DropdownMenuLabel>
                <DropdownMenuSeparator className="bg-slate-800" />
                {periods.map((period) => (
                  <DropdownMenuItem
                    key={period.id}
                    onClick={() => handleSelectPeriod(period.id)}
                    className={
                      period.id === currentPeriod.id
                        ? "bg-slate-800 font-semibold text-white"
                        : "text-slate-300 focus:bg-slate-800/80 focus:text-white"
                    }
                  >
                    <span className="truncate">{period.name}</span>
                  </DropdownMenuItem>
                ))}
                <DropdownMenuSeparator className="bg-slate-800" />
                <DropdownMenuItem
                  asChild
                  className="text-sky-400 focus:bg-slate-800/80 focus:text-sky-300"
                >
                  <Link href="/periods" className="font-medium">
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
                className="h-9 w-9 rounded-xl border border-slate-800 bg-slate-900 text-slate-300 hover:bg-slate-800 hover:text-white"
                aria-label="Menu akun"
              >
                <User className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent
              align="end"
              className="w-60 rounded-xl border-slate-800 bg-slate-900 text-slate-100"
            >
              <DropdownMenuLabel className="space-y-0.5 py-2">
                <p className="truncate text-sm font-semibold text-slate-50">
                  {user.name}
                </p>
                <p className="truncate text-xs font-normal text-slate-400">
                  {user.email}
                </p>
              </DropdownMenuLabel>
              <DropdownMenuSeparator className="bg-slate-800" />
              <DropdownMenuItem
                asChild
                className="focus:bg-rose-500/10 focus:text-rose-300"
              >
                <form action={logoutAction} className="w-full">
                  <button
                    type="submit"
                    className="flex w-full items-center gap-2 text-left text-sm font-medium text-rose-400"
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
