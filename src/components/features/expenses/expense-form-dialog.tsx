"use client";

import * as React from "react";
import { Loader2, Pencil, Plus } from "lucide-react";
import {
  createExpenseAction,
  updateExpenseAction,
} from "@/actions/expense.actions";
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
import { formatIDR, toDateInputValue } from "@/lib/format";
import { notifyResult } from "@/lib/notify";
import type { ActionState } from "@/lib/validations/shared";

export type ExpenseBucketOption = {
  id: string;
  name: string;
  color: string;
  remainingBalance: number;
};

type ExpenseFormDialogProps = {
  mode: "create" | "edit";
  buckets: ExpenseBucketOption[];
  defaultBucketId?: string;
  expense?: {
    id: string;
    bucketId: string;
    description: string;
    amount: number;
    spentAt: Date;
  };
  trigger?: React.ReactNode;
};

const initialState: ActionState = { success: false };

export function ExpenseFormDialog({
  mode,
  buckets,
  defaultBucketId,
  expense,
  trigger,
}: ExpenseFormDialogProps) {
  const [open, setOpen] = React.useState(false);
  const [formKey, setFormKey] = React.useState(0);

  const initialBucketId =
    expense?.bucketId ?? defaultBucketId ?? buckets[0]?.id ?? "";
  const [selectedBucketId, setSelectedBucketId] =
    React.useState<string>(initialBucketId);

  const [state, formAction, isPending] = React.useActionState(
    async (prevState: ActionState, formData: FormData) => {
      const res = notifyResult(
        mode === "create"
          ? await createExpenseAction(prevState, formData)
          : await updateExpenseAction(prevState, formData)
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
      setSelectedBucketId(
        expense?.bucketId ?? defaultBucketId ?? buckets[0]?.id ?? ""
      );
    }
  };

  const selectedBucket = buckets.find((b) => b.id === selectedBucketId);
  const disabledNoBuckets = buckets.length === 0;

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        {trigger ??
          (mode === "create" ? (
            <Button size="sm" className="gap-1.5" disabled={disabledNoBuckets}>
              <Plus className="h-4 w-4" />
              <span>Catat Pengeluaran</span>
            </Button>
          ) : (
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8 rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-900"
              aria-label="Edit pengeluaran"
            >
              <Pencil className="h-3.5 w-3.5" />
            </Button>
          ))}
      </DialogTrigger>

      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>
            {mode === "create" ? "Catat Pengeluaran" : "Edit Pengeluaran"}
          </DialogTitle>
          <DialogDescription>
            Saldo sisa pos anggaran akan dihitung ulang otomatis setelah
            disimpan.
          </DialogDescription>
        </DialogHeader>

        <form key={formKey} action={formAction} className="space-y-4">
          {mode === "edit" && expense && (
            <input type="hidden" name="expenseId" value={expense.id} />
          )}

          {state.message && !state.success && (
            <p className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-700">
              {state.message}
            </p>
          )}

          <div className="space-y-1.5">
            <Label htmlFor={`expense-bucket-${mode}`}>Pos Anggaran</Label>
            <Select
              value={selectedBucketId}
              onValueChange={setSelectedBucketId}
              disabled={isPending || disabledNoBuckets}
            >
              <SelectTrigger id={`expense-bucket-${mode}`}>
                <SelectValue placeholder="Pilih pos anggaran" />
              </SelectTrigger>
              <SelectContent>
                {buckets.map((b) => (
                  <SelectItem key={b.id} value={b.id}>
                    <span className="flex items-center gap-2">
                      <span
                        className="inline-block h-2.5 w-2.5 rounded-full"
                        style={{ backgroundColor: b.color }}
                      />
                      <span>{b.name}</span>
                      <span className="text-xs text-slate-500 tabular-nums">
                        (Sisa {formatIDR(b.remainingBalance)})
                      </span>
                    </span>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <input type="hidden" name="bucketId" value={selectedBucketId} />
            {selectedBucket && (
              <p className="text-xs text-slate-500 tabular-nums">
                Sisa saldo saat ini:{" "}
                <strong
                  className={
                    selectedBucket.remainingBalance < 0
                      ? "text-rose-600"
                      : "text-slate-900"
                  }
                >
                  {formatIDR(selectedBucket.remainingBalance)}
                </strong>
              </p>
            )}
            {state.fieldErrors?.bucketId && (
              <p className="text-xs text-rose-600">
                {state.fieldErrors.bucketId[0]}
              </p>
            )}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor={`expense-amount-${mode}`}>Nominal (IDR)</Label>
            <CurrencyInput
              id={`expense-amount-${mode}`}
              name="amount"
              defaultValue={expense?.amount ?? 0}
              placeholder="25.000"
              showQuickAdds={mode === "create"}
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
            <Label htmlFor={`expense-desc-${mode}`}>Deskripsi</Label>
            <Input
              id={`expense-desc-${mode}`}
              name="description"
              defaultValue={expense?.description ?? ""}
              placeholder="Contoh: Ayam geprek + es teh"
              required
              disabled={isPending}
            />
            {state.fieldErrors?.description && (
              <p className="text-xs text-rose-600">
                {state.fieldErrors.description[0]}
              </p>
            )}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor={`expense-date-${mode}`}>Tanggal Pengeluaran</Label>
            <Input
              id={`expense-date-${mode}`}
              name="spentAt"
              type="date"
              defaultValue={toDateInputValue(expense?.spentAt)}
              required
              disabled={isPending}
            />
            {state.fieldErrors?.spentAt && (
              <p className="text-xs text-rose-600">
                {state.fieldErrors.spentAt[0]}
              </p>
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
            <Button type="submit" disabled={isPending || disabledNoBuckets}>
              {isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {mode === "create" ? "Simpan Pengeluaran" : "Simpan Perubahan"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
