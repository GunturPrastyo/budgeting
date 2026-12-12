"use client";

import * as React from "react";
import { Input } from "@/components/ui/input";
import { formatThousandID, parseIDRDigits } from "@/lib/format";
import { cn } from "@/lib/utils";

type CurrencyInputProps = {
  id?: string;
  name: string;
  defaultValue?: number;
  value?: number;
  onValueChange?: (val: number) => void;
  placeholder?: string;
  required?: boolean;
  disabled?: boolean;
  showQuickAdds?: boolean;
  quickFillAmount?: number;
  quickFillLabel?: string;
  className?: string;
};

const QUICK_ADD_AMOUNTS = [10_000, 25_000, 50_000, 100_000];

export function CurrencyInput({
  id,
  name,
  defaultValue = 0,
  value,
  onValueChange,
  placeholder = "0",
  required = false,
  disabled = false,
  showQuickAdds = false,
  quickFillAmount,
  quickFillLabel,
  className,
}: CurrencyInputProps) {
  const isControlled = value !== undefined;
  const [internalAmount, setInternalAmount] = React.useState<number>(
    defaultValue > 0 ? Math.trunc(defaultValue) : 0
  );

  const currentAmount = isControlled ? value : internalAmount;

  const updateAmount = (next: number) => {
    const safe = Math.max(0, Math.min(2_000_000_000, Math.trunc(next)));
    if (!isControlled) {
      setInternalAmount(safe);
    }
    onValueChange?.(safe);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const parsed = parseIDRDigits(e.target.value);
    updateAmount(parsed);
  };

  return (
    <div className={cn("space-y-2", className)}>
      <div className="relative">
        <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-sm font-semibold text-slate-500">
          Rp
        </span>
        <Input
          id={id}
          type="text"
          inputMode="numeric"
          autoComplete="off"
          disabled={disabled}
          placeholder={placeholder}
          value={currentAmount > 0 ? formatThousandID(currentAmount) : ""}
          onChange={handleChange}
          className="h-11 rounded-xl pl-10 text-base font-bold text-slate-950 tabular-nums"
          aria-required={required}
        />
        <input
          type="hidden"
          name={name}
          value={currentAmount > 0 ? String(currentAmount) : ""}
        />
      </div>

      {(showQuickAdds || (quickFillAmount && quickFillAmount > 0)) && (
        <div className="flex flex-wrap items-center gap-1.5">
          {showQuickAdds &&
            QUICK_ADD_AMOUNTS.map((increment) => (
              <button
                key={increment}
                type="button"
                disabled={disabled}
                onClick={() => updateAmount(currentAmount + increment)}
                className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-100 active:bg-slate-200 disabled:opacity-50"
              >
                +{increment / 1000}rb
              </button>
            ))}

          {quickFillAmount !== undefined && quickFillAmount > 0 && (
            <button
              type="button"
              disabled={disabled}
              onClick={() => updateAmount(quickFillAmount)}
              className="rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700 transition-colors hover:bg-emerald-100 disabled:opacity-50"
            >
              {quickFillLabel ??
                `Gunakan Sisa (Rp ${formatThousandID(quickFillAmount)})`}
            </button>
          )}
        </div>
      )}
    </div>
  );
}
