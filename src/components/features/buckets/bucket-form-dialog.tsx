"use client";

import * as React from "react";
import { Check, Loader2, Lock, Pencil, Plus } from "lucide-react";
import {
  createBucketAction,
  updateBucketAction,
} from "@/actions/bucket.actions";
import { CurrencyInput } from "@/components/features/shared/currency-input";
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
import { CUSTOM_BUCKET_ICONS } from "@/lib/bucket-icons";
import {
  BUCKET_COLOR_PRESETS,
  type BucketIconKey,
} from "@/lib/validations/bucket";
import { notifyResult } from "@/lib/notify";
import type { ActionState } from "@/lib/validations/shared";

type BucketFormDialogProps = {
  mode: "create" | "edit";
  periodId: string;
  unallocatedIncome?: number;
  bucket?: {
    id: string;
    name: string;
    systemKey: string | null;
    icon: string;
    allocatedAmount: number;
    color: string;
  };
  trigger?: React.ReactNode;
};

const initialState: ActionState = { success: false };

export function BucketFormDialog({
  mode,
  periodId,
  unallocatedIncome = 0,
  bucket,
  trigger,
}: BucketFormDialogProps) {
  const [open, setOpen] = React.useState(false);
  const [formKey, setFormKey] = React.useState(0);
  const [color, setColor] = React.useState<string>(
    bucket?.color ?? BUCKET_COLOR_PRESETS[0].value
  );
  const [icon, setIcon] = React.useState<string>(bucket?.icon ?? "wallet");

  const isDailySystem = mode === "edit" && bucket?.systemKey === "DAILY_SPEND";
  const isSavingSystem = mode === "edit" && bucket?.systemKey === "SAVING";
  const isCustomBucket = !isDailySystem && !isSavingSystem;

  const [state, formAction, isPending] = React.useActionState(
    async (prevState: ActionState, formData: FormData) => {
      const res = notifyResult(
        mode === "create"
          ? await createBucketAction(prevState, formData)
          : await updateBucketAction(prevState, formData)
      );
      if (res.success) {
        setOpen(false);
        setFormKey((k) => k + 1);
      }
      return res;
    },
    initialState
  );

  const handleOpenChange = (nextOpen: boolean) => {
    setOpen(nextOpen);
    if (nextOpen) {
      setColor(bucket?.color ?? BUCKET_COLOR_PRESETS[0].value);
      setIcon(bucket?.icon ?? "wallet");
    }
  };

  const suggestedFillAmount =
    mode === "create"
      ? unallocatedIncome
      : unallocatedIncome > 0 && bucket
        ? bucket.allocatedAmount + unallocatedIncome
        : 0;

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        {trigger ??
          (mode === "create" ? (
            <Button size="sm" className="gap-1.5 rounded-xl">
              <Plus className="h-4 w-4" />
              <span>Pos Baru</span>
            </Button>
          ) : (
            <Button variant="outline" size="sm" className="gap-1.5 rounded-xl">
              <Pencil className="h-3.5 w-3.5" />
              <span>Edit Pos</span>
            </Button>
          ))}
      </DialogTrigger>

      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-md">
        <DialogHeader>
          <DialogTitle>
            {mode === "create" ? "Tambah Kantong Baru" : "Edit Kantong"}
          </DialogTitle>
          <DialogDescription>
            {isDailySystem
              ? "Pos bawaan jatah harian. Anda dapat mengganti nama, nominal alokasi, dan warnanya."
              : isSavingSystem
                ? "Pos bawaan tabungan. Nominal alokasi dan warna dapat disesuaikan kapan saja."
                : "Buat kantong pengeluaran baru lengkap dengan ikon dan warna pilihan Anda."}
          </DialogDescription>
        </DialogHeader>

        <form key={formKey} action={formAction} className="space-y-4">
          {mode === "create" ? (
            <input type="hidden" name="periodId" value={periodId} />
          ) : (
            bucket && <input type="hidden" name="bucketId" value={bucket.id} />
          )}

          {(isDailySystem || isSavingSystem) && (
            <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-600">
              <Lock className="h-3.5 w-3.5 shrink-0 text-slate-400" />
              <span>
                {isDailySystem
                  ? "Pos Bawaan Harian | Sistematika jatah harian tetap aktif"
                  : "Pos Bawaan Tabungan | Tidak masuk hitungan belanja harian"}
              </span>
            </div>
          )}

          {state.message && !state.success && (
            <p className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-700">
              {state.message}
            </p>
          )}

          {/* Nama Pos */}
          <div className="space-y-1.5">
            <Label htmlFor={`bucket-name-${mode}`}>Nama Pos</Label>
            {isSavingSystem ? (
              <>
                <Input
                  id={`bucket-name-${mode}`}
                  value="Nabung"
                  disabled
                  className="h-10 rounded-xl bg-slate-100 font-semibold text-slate-600"
                />
                <input type="hidden" name="name" value="Nabung" />
              </>
            ) : (
              <Input
                id={`bucket-name-${mode}`}
                name="name"
                defaultValue={bucket?.name ?? ""}
                placeholder={
                  isDailySystem
                    ? "Contoh: Uang Makan, Makan & Jajan"
                    : "Contoh: Kebutuhan Rumah, Transport, Tagihan"
                }
                required
                disabled={isPending}
                className="h-10 rounded-xl"
              />
            )}
            {state.fieldErrors?.name && (
              <p className="text-xs text-rose-600">
                {state.fieldErrors.name[0]}
              </p>
            )}
          </div>

          {/* Nominal Alokasi */}
          <div className="space-y-1.5">
            <Label htmlFor={`bucket-amount-${mode}`}>Nominal Alokasi (IDR)</Label>
            <CurrencyInput
              id={`bucket-amount-${mode}`}
              name="allocatedAmount"
              defaultValue={bucket?.allocatedAmount ?? 0}
              placeholder="1.500.000"
              quickFillAmount={suggestedFillAmount}
              required
              disabled={isPending}
            />
            {state.fieldErrors?.allocatedAmount && (
              <p className="text-xs text-rose-600">
                {state.fieldErrors.allocatedAmount[0]}
              </p>
            )}
          </div>

          {/* Budgeting Icon Picker (for custom buckets) */}
          {isCustomBucket ? (
            <div className="space-y-2">
              <Label>Pilih Ikon Pos</Label>
              <input type="hidden" name="icon" value={icon} />
              <div className="grid grid-cols-4 gap-2">
                {CUSTOM_BUCKET_ICONS.map(({ key, label, Icon }) => {
                  const selected = icon === key;
                  return (
                    <button
                      key={key}
                      type="button"
                      disabled={isPending}
                      onClick={() => setIcon(key as BucketIconKey)}
                      className={`flex flex-col items-center gap-1 rounded-xl border px-2 py-2.5 text-[11px] font-medium transition-all ${
                        selected
                          ? "border-slate-900 bg-slate-900 text-white shadow-xs"
                          : "border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:bg-slate-50"
                      }`}
                    >
                      <Icon
                        className="h-4 w-4"
                        style={selected ? undefined : { color }}
                      />
                      <span className="truncate">{label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          ) : (
            <input
              type="hidden"
              name="icon"
              value={isDailySystem ? "utensils" : "piggy-bank"}
            />
          )}

          {/* Color Swatches */}
          <div className="space-y-2">
            <Label>Warna Identitas Pos</Label>
            <input type="hidden" name="color" value={color} />
            <div className="flex flex-wrap items-center gap-2">
              {BUCKET_COLOR_PRESETS.map((preset) => {
                const isSelected =
                  color.toLowerCase() === preset.value.toLowerCase();
                return (
                  <button
                    key={preset.value}
                    type="button"
                    onClick={() => setColor(preset.value)}
                    disabled={isPending}
                    aria-label={preset.label}
                    title={preset.label}
                    className={`flex h-8 w-8 items-center justify-center rounded-full border-2 transition-transform ${
                      isSelected
                        ? "scale-110 border-slate-950 ring-2 ring-slate-300"
                        : "border-transparent hover:scale-105"
                    }`}
                    style={{ backgroundColor: preset.value }}
                  >
                    {isSelected && <Check className="h-4 w-4 text-white" />}
                  </button>
                );
              })}
            </div>
          </div>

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
              {mode === "create" ? "Simpan Pos" : "Simpan Perubahan"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
