"use client";

import { AlertTriangle, RotateCcw } from "lucide-react";
import { DbSetupBanner } from "@/components/features/shared/db-setup-banner";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export default function AppError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const isDbError =
    error.message.includes("DATABASE_URL") ||
    error.message.includes("Can't reach database") ||
    error.message.includes("Prisma");

  return (
    <div className="space-y-4 py-6">
      {isDbError && <DbSetupBanner />}
      <Card>
        <CardContent className="flex flex-col items-center p-6 text-center">
          <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-500/15 text-rose-400">
            <AlertTriangle className="h-5 w-5" />
          </div>
          <h2 className="text-base font-semibold text-slate-50">
            Gagal Memuat Data
          </h2>
          <p className="mt-1.5 max-w-sm text-sm leading-relaxed text-slate-400">
            Terjadi kendala saat mengambil data anggaran Anda. Pastikan koneksi
            database aktif lalu coba muat ulang.
          </p>
          <Button onClick={reset} size="sm" className="mt-5 gap-1.5 rounded-xl">
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Coba Lagi</span>
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
