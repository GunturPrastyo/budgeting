"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Loader2, Sparkles } from "lucide-react";
import { createPeriodAction } from "@/actions/period.actions";
import { CurrencyInput } from "@/components/features/shared/currency-input";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { getDefaultMonthPeriod } from "@/lib/format";
import type { ActionState } from "@/lib/validations/shared";

const initialState: ActionState<{ periodId: string }> = { success: false };

export function OnboardingCard() {
  const router = useRouter();
  const defaults = React.useMemo(() => getDefaultMonthPeriod(), []);
  const [useStarterBuckets, setUseStarterBuckets] = React.useState(true);
  const [state, formAction, isPending] = React.useActionState(
    createPeriodAction,
    initialState
  );

  React.useEffect(() => {
    if (state.success && state.data?.periodId) {
      router.push(`/?periodId=${encodeURIComponent(state.data.periodId)}`);
    }
  }, [state.success, state.data, router]);

  return (
    <Card>
      <CardHeader className="space-y-2 pb-4">
        <div className="inline-flex w-fit items-center gap-1.5 rounded-full border border-sky-500/30 bg-sky-500/15 px-3 py-1 text-xs font-medium text-sky-300">
          <Sparkles className="h-3.5 w-3.5" />
          <span>Langkah Pertama</span>
        </div>
        <CardTitle className="text-xl tracking-tight text-slate-50">
          Mulai Periode Anggaran Pertama Anda
        </CardTitle>
        <CardDescription className="text-sm leading-relaxed text-slate-400">
          Atur pemasukan bulanan, tentukan sendiri pos belanja sesuai kebutuhan
          Anda, sisihkan tabungan di Pos Nabung, lalu pantau jatah makan harian
          secara real-time.
        </CardDescription>
      </CardHeader>

      <CardContent>
        <form action={formAction} className="space-y-4">
          {state.message && !state.success && (
            <p className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-300">
              {state.message}
            </p>
          )}

          <div className="space-y-1.5">
            <Label htmlFor="onboard-name">Nama Periode</Label>
            <Input
              id="onboard-name"
              name="name"
              defaultValue={defaults.name}
              placeholder="Contoh: Desember 2026"
              required
              disabled={isPending}
            />
            {state.fieldErrors?.name && (
              <p className="text-xs text-rose-400">{state.fieldErrors.name[0]}</p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="onboard-start">Tanggal Mulai</Label>
              <Input
                id="onboard-start"
                name="startDate"
                type="date"
                defaultValue={defaults.startDate}
                required
                disabled={isPending}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="onboard-end">Tanggal Selesai</Label>
              <Input
                id="onboard-end"
                name="endDate"
                type="date"
                defaultValue={defaults.endDate}
                required
                disabled={isPending}
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="onboard-income">
              Pemasukan / Gaji Awal (Opsional)
            </Label>
            <input type="hidden" name="initialIncomeTitle" value="Gaji Bulanan" />
            <CurrencyInput
              id="onboard-income"
              name="initialIncomeAmount"
              placeholder="5.000.000"
              disabled={isPending}
            />
            <p className="text-xs text-slate-400">
              Anda selalu bisa menambah pemasukan lain seperti freelance atau
              bonus nanti.
            </p>
            {state.fieldErrors?.initialIncomeAmount && (
              <p className="text-xs text-rose-400">
                {state.fieldErrors.initialIncomeAmount[0]}
              </p>
            )}
          </div>

          <label className="flex cursor-pointer items-start gap-2.5 rounded-xl border border-slate-800 bg-slate-950/60 p-3.5 text-xs leading-relaxed text-slate-300">
            <input
              type="checkbox"
              checked={useStarterBuckets}
              onChange={(e) => setUseStarterBuckets(e.target.checked)}
              className="mt-0.5 h-4 w-4 rounded border-slate-600 accent-slate-100"
            />
            <span>
              <strong className="block text-slate-100">
                Siapkan Pos Tabungan (&ldquo;Nabung&rdquo;) otomatis
              </strong>
              Otomatis sisihkan pos Nabung (25% dari pemasukan awal, bisa diubah
              kapan saja). Pos Belanja mulai kosong agar Anda tentukan sendiri.
            </span>
            <input
              type="hidden"
              name="useStarterBuckets"
              value={useStarterBuckets ? "true" : "false"}
            />
          </label>

          <Button type="submit" className="w-full gap-2" disabled={isPending}>
            {isPending ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <ArrowRight className="h-4 w-4" />
            )}
            <span>Buat Periode & Mulai</span>
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
