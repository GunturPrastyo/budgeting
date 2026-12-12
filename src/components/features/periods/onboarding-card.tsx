"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Loader2, ShieldCheck, Sparkles } from "lucide-react";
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
        <div className="inline-flex w-fit items-center gap-1.5 rounded-full bg-[#0b1120] px-3 py-1 text-xs font-medium text-white">
          <Sparkles className="h-3.5 w-3.5 text-sky-400" />
          <span>Langkah Pertama</span>
        </div>
        <CardTitle className="text-xl tracking-tight text-slate-950">
          Mulai Periode Anggaran Pertama Anda
        </CardTitle>
        <CardDescription className="text-sm leading-relaxed text-slate-500">
          Atur pemasukan bulanan Anda. Pos bawaan Uang Makan (jatah harian) dan
          Nabung disiapkan otomatis, lalu tambahkan pos lainnya sesuai kebutuhan
          Anda.
        </CardDescription>
      </CardHeader>

      <CardContent>
        <form action={formAction} className="space-y-4">
          {state.message && !state.success && (
            <p className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-700">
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
              className="h-10 rounded-xl"
            />
            {state.fieldErrors?.name && (
              <p className="text-xs text-rose-600">{state.fieldErrors.name[0]}</p>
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
                className="h-10 rounded-xl"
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
                className="h-10 rounded-xl"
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
            <p className="text-xs text-slate-500">
              Anda selalu bisa menambah pemasukan lain seperti freelance atau
              bonus nanti.
            </p>
            {state.fieldErrors?.initialIncomeAmount && (
              <p className="text-xs text-rose-600">
                {state.fieldErrors.initialIncomeAmount[0]}
              </p>
            )}
          </div>

          <div className="flex items-start gap-2.5 rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-xs leading-relaxed text-slate-600">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
            <span>
              <strong className="block text-slate-900">
                Pos bawaan otomatis disiapkan
              </strong>
              <strong>Uang Makan</strong> (jatah harian, bisa diganti nama) dan{" "}
              <strong>Nabung</strong> (tabungan) otomatis tersedia. Pos belanja
              lainnya bebas Anda tambahkan sendiri dengan pilihan ikon.
            </span>
          </div>

          <Button
            type="submit"
            className="h-11 w-full gap-2 rounded-xl font-semibold"
            disabled={isPending}
          >
            {isPending ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <ArrowRight className="h-4 w-4" />
            )}
            <span>Buat Periode &amp; Mulai</span>
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
