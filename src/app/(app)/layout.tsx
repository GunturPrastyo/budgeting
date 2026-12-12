import * as React from "react";
import { AppHeader } from "@/components/features/layout/app-header";
import { BottomNav } from "@/components/features/layout/bottom-nav";
import { requireSessionUser } from "@/lib/session";
import { listPeriodsWithBucketOptions } from "@/services/period.service";

export const dynamic = "force-dynamic";

export default async function AppLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const user = await requireSessionUser();
  const { periods, defaultActivePeriodId, bucketsByPeriod } =
    await listPeriodsWithBucketOptions(user.id);

  const headerPeriods = periods.map((p) => ({ id: p.id, name: p.name }));

  return (
    <div className="mx-auto flex min-h-screen w-full max-w-[480px] flex-col bg-[#f4f6f9] sm:border-x sm:border-slate-200/90 sm:shadow-xl sm:shadow-slate-900/5">
      <React.Suspense
        fallback={
          <div className="h-16 border-b border-slate-200/70 bg-white" />
        }
      >
        <AppHeader
          user={{ name: user.name, email: user.email }}
          periods={headerPeriods}
          activePeriodId={defaultActivePeriodId}
        />
      </React.Suspense>

      <main className="w-full flex-1 px-4 pt-5 pb-28">{children}</main>

      <React.Suspense fallback={null}>
        <BottomNav
          activePeriodId={defaultActivePeriodId}
          bucketsByPeriod={bucketsByPeriod}
        />
      </React.Suspense>
    </div>
  );
}
