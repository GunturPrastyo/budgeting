import * as React from "react";
import { AppHeader } from "@/components/features/layout/app-header";
import { BottomNav } from "@/components/features/layout/bottom-nav";
import { requireSessionUser } from "@/lib/session";
import {
  listUserPeriodsBrief,
  resolveActivePeriod,
} from "@/services/period.service";

export const dynamic = "force-dynamic";

export default async function AppLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const user = await requireSessionUser();
  const [periods, defaultActivePeriod] = await Promise.all([
    listUserPeriodsBrief(user.id),
    resolveActivePeriod(user.id),
  ]);

  const headerPeriods = periods.map((p) => ({ id: p.id, name: p.name }));

  return (
    <div className="flex min-h-screen flex-col bg-[#050810]">
      <React.Suspense
        fallback={
          <div className="h-16 border-b border-slate-800/80 bg-[#050810]" />
        }
      >
        <AppHeader
          user={{ name: user.name, email: user.email }}
          periods={headerPeriods}
          activePeriodId={defaultActivePeriod?.id}
        />
      </React.Suspense>

      <main className="mx-auto w-full max-w-2xl flex-1 px-4 pb-28 pt-6 sm:px-6 sm:pt-8">
        {children}
      </main>

      <React.Suspense fallback={null}>
        <BottomNav activePeriodId={defaultActivePeriod?.id} />
      </React.Suspense>
    </div>
  );
}
