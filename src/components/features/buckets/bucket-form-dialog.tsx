"use client";

import * as React from "react";
import { Check, Loader2, Pencil, Plus } from "lucide-react";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { BUCKET_COLOR_PRESETS } from "@/lib/validations/bucket";
import type { ActionState } from "@/lib/validations/shared";
import type { BucketTypeValue } from "@/lib/budget-math";

type BucketFormDialogProps = {
  mode: "create" | "edit";
  periodId: string;
  unallocatedIncome?: number;
  bucket?: {
    id: string;
    name: string;
    type: BucketTypeValue;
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
  const [type, setType] = React.useState<BucketTypeValue>(
    bucket?.type ?? "SPENDING"
  );
  const [color, setColor] = React.useState<string>(
    bucket?.color ?? BUCKET_COLOR_PRESETS[0].value
  );

  const [state, formAction, isPending] = React.useActionState(
    async (prevState: ActionState, formData: FormData) => {
      const res =
        mode === "create"
          ? await createBucketAction(prevState, formData)
          : await updateBucketAction(prevState, formData);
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
      setType(bucket?.type ?? "SPENDING");
      setColor(bucket?.color ?? BUCKET_COLOR_PRESETS[0].value);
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
            <Button size="sm" className="gap-1.5">
              <Plus className="h-4 w-4" />
              <span>Pos Baru</span>
            </Button>
          ) : (
            <Button variant="outline" size="sm" className="gap-1.5">
              <Pencil className="h-3.5 w-3.5" />
              <span>Edit Pos</span>
            </Button>
          ))}
      </DialogTrigger>

      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>
            {mode === "create" ? "Buat Pos Anggaran" : "Edit Pos Anggaran"}
          </DialogTitle>
          <DialogDescription>
            Pisahkan anggaran ke amplop khusus agar pengeluaran harian lebih
            terkontrol.
          </DialogDescription>
        </DialogHeader>

        <form key={formKey} action={formAction} className="space-y-4">
          {mode === "create" ? (
            <input type="hidden" name="periodId" value={periodId} />
          ) : (
            bucket && <input type="hidden" name="bucketId" value={bucket.id} />
          )}

          {state.message && !state.success && (
            <p className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-300">
              {state.message}
            </p>
          )}

          <div className="space-y-1.5">
            <Label htmlFor={`bucket-name-${mode}`}>Nama Pos</Label>
            <Input
              id={`bucket-name-${mode}`}
              name="name"
              defaultValue={bucket?.name ?? ""}
              placeholder="Contoh: Uang Makan, Kebutuhan Rumah, Nabung"
              required
              disabled={isPending}
            />
            {type === "SPENDING" && (
              <p className="text-xs text-slate-400">
                Tips: Beri nama <strong className="text-sky-300">Uang Makan</strong>{" "}
                untuk pos yang dihitung ke Jatah Makan Harian &amp; sisa hari.
              </p>
            )}
            {state.fieldErrors?.name && (
              <p className="text-xs text-rose-400">{state.fieldErrors.name[0]}</p>
            )}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor={`bucket-type-${mode}`}>Tipe Pos</Label>
            <Select
              value={type}
              onValueChange={(val) => setType(val as BucketTypeValue)}
              disabled={isPending}
            >
              <SelectTrigger id={`bucket-type-${mode}`}>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="SPENDING">
                  Pos Belanja (Pengeluaran bulanan / kebutuhan / makan)
                </SelectItem>
                <SelectItem value="SAVING">
                  Pos Tabungan (Disisihkan, tidak masuk belanja harian)
                </SelectItem>
              </SelectContent>
            </Select>
            <input type="hidden" name="type" value={type} />
          </div>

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
              <p className="text-xs text-rose-400">
                {state.fieldErrors.allocatedAmount[0]}
              </p>
            )}
          </div>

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
                        ? "scale-110 border-white ring-2 ring-slate-400"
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
            >
              Batal
            </Button>
            <Button type="submit" disabled={isPending}>
              {isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {mode === "create" ? "Simpan Pos" : "Simpan Perubahan"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
