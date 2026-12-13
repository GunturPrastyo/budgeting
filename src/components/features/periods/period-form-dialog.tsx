"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Loader2, Pencil, Plus, ShieldCheck } from "lucide-react";
import {
  createPeriodAction,
  updatePeriodAction,
} from "@/actions/period.actions";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { getDefaultMonthPeriod, toDateInputValue } from "@/lib/format";
import { notifyResult } from "@/lib/notify";
import type { ActionState } from "@/lib/validations/shared";

type ExistingPeriodOption = {
  id: string;
  name: string;
  bucketNames?: string[];
};

type PeriodFormDialogProps = {
  mode: "create" | "edit";
  period?: {
    id: string;
    name: string;
    startDate: Date;
    endDate: Date;
  };
  existingPeriods?: ExistingPeriodOption[];
  trigger?: React.ReactNode;
  redirectOnCreate?: boolean;
};

const initialState: ActionState<{ periodId?: string }> = {
  success: false,
};

export function PeriodFormDialog({
  mode,
  period,
  existingPeriods = [],
  trigger,
  redirectOnCreate = false,
}: PeriodFormDialogProps) {
  const router = useRouter();
  const defaultCopyId = existingPeriods[0]?.id ?? "none";
  const [open, setOpen] = React.useState(false);
  const [copyFromPeriodId, setCopyFromPeriodId] =
    React.useState<string>(defaultCopyId);

  const selectedSourcePeriod = existingPeriods.find(
    (item) => item.id === copyFromPeriodId
  );

  const handleOpenChange = (nextOpen: boolean) => {
    setOpen(nextOpen);
    if (nextOpen && mode === "create") {
      setCopyFromPeriodId(existingPeriods[0]?.id ?? "none");
    }
  };

  const defaults = React.useMemo(() => getDefaultMonthPeriod(), []);

  const [state, formAction, isPending] = React.useActionState(
    async (
      prevState: ActionState<{ periodId?: string }>,
      formData: FormData
    ): Promise<ActionState<{ periodId?: string }>> => {
      if (mode === "create") {
        const res = notifyResult(
          await createPeriodAction(
            { success: prevState.success, message: prevState.message },
            formData
          )
        );
        if (res.success) {
          setOpen(false);
          if (redirectOnCreate && res.data?.periodId) {
            router.push(
              `/?periodId=${encodeURIComponent(res.data.periodId)}`
            );
          }
        }
        return res;
      }

      const res = notifyResult(
        await updatePeriodAction(
          { success: prevState.success, message: prevState.message },
          formData
        )
      );
      if (res.success) {
        setOpen(false);
      }
      return {
        success: res.success,
        message: res.message,
        fieldErrors: res.fieldErrors,
      };
    },
    initialState
  );

  const defaultName = period ? period.name : defaults.name;
  const defaultStart = period
    ? toDateInputValue(period.startDate)
    : defaults.startDate;
  const defaultEnd = period
    ? toDateInputValue(period.endDate)
    : defaults.endDate;

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        {trigger ??
          (mode === "create" ? (
            <Button size="sm" className="gap-1.5 rounded-xl">
              <Plus className="h-4 w-4" />
              <span>Periode Baru</span>
            </Button>
          ) : (
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8 rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-900"
              aria-label="Edit periode"
            >
              <Pencil className="h-3.5 w-3.5" />
            </Button>
          ))}
      </DialogTrigger>

      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>
            {mode === "create" ? "Buat Periode Anggaran" : "Edit Periode"}
          </DialogTitle>
          <DialogDescription>
            {mode === "create"
              ? "Tentukan rentang tanggal gajian atau bulan anggaran Anda."
              : "Perbarui nama atau rentang tanggal periode ini."}
          </DialogDescription>
        </DialogHeader>

        <form action={formAction} className="space-y-4">
          {mode === "edit" && period && (
            <input type="hidden" name="periodId" value={period.id} />
          )}

          {state.message && !state.success && (
            <p className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-700">
              {state.message}
            </p>
          )}

          <div className="space-y-1.5">
            <Label htmlFor={`period-name-${mode}`}>Nama Periode</Label>
            <Input
              id={`period-name-${mode}`}
              name="name"
              defaultValue={defaultName}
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
              <Label htmlFor={`period-start-${mode}`}>Tanggal Mulai</Label>
              <Input
                id={`period-start-${mode}`}
                name="startDate"
                type="date"
                defaultValue={defaultStart}
                required
                disabled={isPending}
                className="h-10 rounded-xl"
              />
              {state.fieldErrors?.startDate && (
                <p className="text-xs text-rose-600">
                  {state.fieldErrors.startDate[0]}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor={`period-end-${mode}`}>Tanggal Selesai</Label>
              <Input
                id={`period-end-${mode}`}
                name="endDate"
                type="date"
                defaultValue={defaultEnd}
                required
                disabled={isPending}
                className="h-10 rounded-xl"
              />
              {state.fieldErrors?.endDate && (
                <p className="text-xs text-rose-600">
                  {state.fieldErrors.endDate[0]}
                </p>
              )}
            </div>
          </div>

          {mode === "create" && existingPeriods.length > 0 && (
            <div className="space-y-1.5">
              <Label htmlFor="copy-period-select">
                Pengaturan Kantong Anggaran
              </Label>
              <Select
                value={copyFromPeriodId}
                onValueChange={setCopyFromPeriodId}
              >
                <SelectTrigger id="copy-period-select" className="h-10 rounded-xl">
                  <SelectValue placeholder="Pilih pengaturan kantong" />
                </SelectTrigger>
                <SelectContent>
                  {existingPeriods.map((item) => {
                    const count = item.bucketNames?.length;
                    return (
                      <SelectItem key={item.id} value={item.id}>
                        Pakai settingan dari {item.name}
                        {count ? ` (${count} pos)` : ""}
                      </SelectItem>
                    );
                  })}
                  <SelectItem value="none">
                    Mulai dari awal (hanya Uang Makan &amp; Nabung)
                  </SelectItem>
                </SelectContent>
              </Select>
              <input
                type="hidden"
                name="copyFromPeriodId"
                value={copyFromPeriodId}
              />
            </div>
          )}

          {mode === "create" && selectedSourcePeriod && (
            <div className="flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50/70 p-3 text-xs leading-relaxed text-emerald-950">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
              <span>
                Susunan kantong dari{" "}
                <strong>{selectedSourcePeriod.name}</strong> (nama, ikon, warna
                &amp; nominal alokasi) otomatis dipakai ulang
                {selectedSourcePeriod.bucketNames &&
                selectedSourcePeriod.bucketNames.length > 0
                  ? `: ${selectedSourcePeriod.bucketNames.join(" | ")}.`
                  : "."}{" "}
                Tetap bisa diubah kapan saja.
              </span>
            </div>
          )}

          {mode === "create" && existingPeriods.length > 0 && (
            <div className="rounded-xl border border-sky-200 bg-sky-50 p-3 text-xs leading-relaxed text-sky-900">
              <strong>Saldo bawaan otomatis</strong> dari periode sebelumnya:
              sisa Uang Makan dan saldo Nabung masuk ke Nabung, sedangkan sisa
              pos belanja dan dana belum dialokasikan menjadi Dana Siap
              Dialokasikan.
            </div>
          )}

          {mode === "create" && copyFromPeriodId === "none" && (
            <div className="flex items-start gap-2.5 rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs leading-relaxed text-slate-600">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
              <span>
                Pos bawaan <strong className="text-slate-900">Uang Makan</strong>{" "}
                (bisa diganti nama) dan{" "}
                <strong className="text-slate-900">Nabung</strong> otomatis
                dibuat untuk periode ini.
              </span>
            </div>
          )}

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setOpen(false)}
              disabled={isPending}
              className="rounded-xl"
            >
              Batal
            </Button>
            <Button type="submit" disabled={isPending} className="rounded-xl">
              {isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {mode === "create" ? "Simpan Periode" : "Simpan Perubahan"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
