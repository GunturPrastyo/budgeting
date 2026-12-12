"use client";

import * as React from "react";
import { Loader2, Pencil, Plus } from "lucide-react";
import {
  createIncomeAction,
  updateIncomeAction,
} from "@/actions/income.actions";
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
import { Textarea } from "@/components/ui/textarea";
import { toDateInputValue } from "@/lib/format";
import { notifyResult } from "@/lib/notify";
import type { ActionState } from "@/lib/validations/shared";

type IncomeFormDialogProps = {
  mode: "create" | "edit";
  periodId: string;
  income?: {
    id: string;
    title: string;
    amount: number;
    receivedAt: Date;
    notes: string | null;
  };
  trigger?: React.ReactNode;
};

const initialState: ActionState = { success: false };

export function IncomeFormDialog({
  mode,
  periodId,
  income,
  trigger,
}: IncomeFormDialogProps) {
  const [open, setOpen] = React.useState(false);
  const [formKey, setFormKey] = React.useState(0);

  const [state, formAction, isPending] = React.useActionState(
    async (prevState: ActionState, formData: FormData) => {
      const res = notifyResult(
        mode === "create"
          ? await createIncomeAction(prevState, formData)
          : await updateIncomeAction(prevState, formData)
      );
      if (res.success) {
        setOpen(false);
        setFormKey((k) => k + 1);
      }
      return res;
    },
    initialState
  );

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {trigger ??
          (mode === "create" ? (
            <Button variant="outline" size="sm" className="gap-1.5">
              <Plus className="h-4 w-4" />
              <span>Pemasukan</span>
            </Button>
          ) : (
            <Button variant="ghost" size="icon" aria-label="Edit pemasukan">
              <Pencil className="h-3.5 w-3.5" />
            </Button>
          ))}
      </DialogTrigger>

      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>
            {mode === "create" ? "Tambah Pemasukan" : "Edit Pemasukan"}
          </DialogTitle>
          <DialogDescription>
            Catat gaji bulanan, bonus, atau penghasilan tambahan untuk
            dialokasikan ke pos anggaran.
          </DialogDescription>
        </DialogHeader>

        <form key={formKey} action={formAction} className="space-y-4">
          {mode === "create" ? (
            <input type="hidden" name="periodId" value={periodId} />
          ) : (
            income && <input type="hidden" name="incomeId" value={income.id} />
          )}

          {state.message && !state.success && (
            <p className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-700">
              {state.message}
            </p>
          )}

          <div className="space-y-1.5">
            <Label htmlFor={`income-title-${mode}`}>Sumber Pemasukan</Label>
            <Input
              id={`income-title-${mode}`}
              name="title"
              defaultValue={income?.title ?? ""}
              placeholder="Contoh: Gaji Bulanan, Freelance"
              required
              disabled={isPending}
            />
            {state.fieldErrors?.title && (
              <p className="text-xs text-rose-600">{state.fieldErrors.title[0]}</p>
            )}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor={`income-amount-${mode}`}>Nominal (IDR)</Label>
            <CurrencyInput
              id={`income-amount-${mode}`}
              name="amount"
              defaultValue={income?.amount ?? 0}
              placeholder="5.000.000"
              required
              disabled={isPending}
            />
            {state.fieldErrors?.amount && (
              <p className="text-xs text-rose-600">
                {state.fieldErrors.amount[0]}
              </p>
            )}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor={`income-date-${mode}`}>Tanggal Diterima</Label>
            <Input
              id={`income-date-${mode}`}
              name="receivedAt"
              type="date"
              defaultValue={toDateInputValue(income?.receivedAt)}
              required
              disabled={isPending}
            />
            {state.fieldErrors?.receivedAt && (
              <p className="text-xs text-rose-600">
                {state.fieldErrors.receivedAt[0]}
              </p>
            )}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor={`income-notes-${mode}`}>Catatan (Opsional)</Label>
            <Textarea
              id={`income-notes-${mode}`}
              name="notes"
              defaultValue={income?.notes ?? ""}
              placeholder="Contoh: Gaji bersih setelah potongan BPJS"
              rows={2}
              disabled={isPending}
            />
            {state.fieldErrors?.notes && (
              <p className="text-xs text-rose-600">{state.fieldErrors.notes[0]}</p>
            )}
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
              {mode === "create" ? "Simpan Pemasukan" : "Simpan Perubahan"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
