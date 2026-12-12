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
    <header className="sticky top-0 z-30 border-b border-slate-200/70 bg-white/95 backdrop-blur-md">
      <div className="flex h-16 items-center justify-between gap-2 px-4">
        <Link
          href={homeHref}
          className="flex items-center gap-2.5 text-slate-950 transition-opacity hover:opacity-85"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#0b1120] text-white shadow-xs">
            <Wallet className="h-4 w-4" />
          </span>
          <div className="leading-tight">
            <span className="block text-[15px] font-bold tracking-tight text-slate-950">
              AlokasiPos
            </span>
            <span className="block text-[11px] font-medium text-slate-500">
              Halo, {user.name.split(" ")[0]}
            </span>
          </div>
        </Link>

        <div className="flex items-center gap-2">
          {periods.length > 0 && currentPeriod && (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="outline"
                  size="sm"
                  className="h-9 max-w-[155px] gap-1.5 rounded-full border-slate-200 bg-slate-100/80 px-3 text-xs font-semibold text-slate-800 hover:bg-slate-200/70"
                >
                  <Calendar className="h-3.5 w-3.5 shrink-0 text-slate-500" />
                  <span className="truncate">{currentPeriod.name}</span>
                  <ChevronDown className="h-3.5 w-3.5 shrink-0 text-slate-400" />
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
                className="h-9 w-9 rounded-full border border-slate-200 bg-slate-100 text-slate-700 hover:bg-slate-200/80"
                aria-label="Menu akun"
              >
                <User className="h-4 w-4" />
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
