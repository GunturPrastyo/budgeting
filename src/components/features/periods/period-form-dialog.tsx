"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Loader2, Plus, Pencil } from "lucide-react";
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
import type { ActionState } from "@/lib/validations/shared";

type ExistingPeriodOption = {
  id: string;
  name: string;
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
  const [open, setOpen] = React.useState(false);
  const [copyFromPeriodId, setCopyFromPeriodId] = React.useState<string>("none");
  const [useStarterBuckets, setUseStarterBuckets] = React.useState<boolean>(
    existingPeriods.length === 0
  );

  const defaults = React.useMemo(() => getDefaultMonthPeriod(), []);

  const [state, formAction, isPending] = React.useActionState(
    async (
      prevState: ActionState<{ periodId?: string }>,
      formData: FormData
    ): Promise<ActionState<{ periodId?: string }>> => {
      if (mode === "create") {
        const res = await createPeriodAction(
          { success: prevState.success, message: prevState.message },
          formData
        );
        if (res.success) {
          setOpen(false);
          if (redirectOnCreate && res.data?.periodId) {
            router.push(`/?periodId=${encodeURIComponent(res.data.periodId)}`);
          }
        }
        return res;
      }

      const res = await updatePeriodAction(
        { success: prevState.success, message: prevState.message },
        formData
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
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {trigger ??
          (mode === "create" ? (
            <Button size="sm" className="gap-1.5">
              <Plus className="h-4 w-4" />
              <span>Periode Baru</span>
            </Button>
          ) : (
            <Button variant="ghost" size="icon" aria-label="Edit periode">
              <Pencil className="h-4 w-4" />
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
            <p className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-300">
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
            />
            {state.fieldErrors?.name && (
              <p className="text-xs text-rose-400">{state.fieldErrors.name[0]}</p>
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
              />
              {state.fieldErrors?.startDate && (
                <p className="text-xs text-rose-400">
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
              />
              {state.fieldErrors?.endDate && (
                <p className="text-xs text-rose-400">
                  {state.fieldErrors.endDate[0]}
                </p>
              )}
            </div>
          </div>

          {mode === "create" && existingPeriods.length > 0 && (
            <div className="space-y-1.5">
              <Label htmlFor="copy-period-select">
                Salin Struktur Pos Anggaran (Opsional)
              </Label>
              <Select
                value={copyFromPeriodId}
                onValueChange={(val) => {
                  setCopyFromPeriodId(val);
                  if (val !== "none") {
                    setUseStarterBuckets(false);
                  }
                }}
              >
                <SelectTrigger id="copy-period-select">
                  <SelectValue placeholder="Mulai kosong" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">Jangan salin (mulai kosong)</SelectItem>
                  {existingPeriods.map((item) => (
                    <SelectItem key={item.id} value={item.id}>
                      Salin pos dari {item.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <input
                type="hidden"
                name="copyFromPeriodId"
                value={copyFromPeriodId}
              />
            </div>
          )}

          {mode === "create" && copyFromPeriodId === "none" && (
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
                Hanya membuat pos Nabung secara otomatis; daftar Pos Belanja
                mulai kosong agar Anda tentukan sendiri.
              </span>
              <input
                type="hidden"
                name="useStarterBuckets"
                value={useStarterBuckets ? "true" : "false"}
              />
            </label>
          )}

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setOpen(false)}
              disabled={isPending}
            >
              Batal
            </Button>
            <Button type="submit" disabled={isPending}>
              {isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {mode === "create" ? "Simpan Periode" : "Simpan Perubahan"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
