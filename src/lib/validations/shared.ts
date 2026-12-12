import { z } from "zod";

export const MAX_IDR_INT = 2_000_000_000;

export type ActionState<T = undefined> = {
  success: boolean;
  message?: string;
  fieldErrors?: Record<string, string[]>;
  data?: T;
};

export const idrAmountSchema = z
  .union([z.string(), z.number()])
  .transform((val, ctx) => {
    if (typeof val === "number") {
      if (!Number.isSafeInteger(val)) {
        ctx.addIssue({
          code: "custom",
          message: "Nominal harus berupa bilangan bulat tanpa desimal",
        });
        return z.NEVER;
      }
      return val;
    }

    const trimmed = val.trim();
    if (!trimmed) {
      ctx.addIssue({
        code: "custom",
        message: "Nominal wajib diisi",
      });
      return z.NEVER;
    }

    if (trimmed.startsWith("-")) {
      ctx.addIssue({
        code: "custom",
        message: "Nominal harus lebih dari Rp 0",
      });
      return z.NEVER;
    }

    const withoutPrefix = trimmed.replace(/^Rp\s*/i, "").replace(/\s/g, "");
    const validFormat = /^(\d+|\d{1,3}(\.\d{3})+)$/.test(withoutPrefix);
    if (!validFormat) {
      ctx.addIssue({
        code: "custom",
        message: "Nominal harus berupa angka bulat Rupiah yang valid",
      });
      return z.NEVER;
    }

    const parsed = Number(withoutPrefix.replace(/\./g, ""));
    if (!Number.isSafeInteger(parsed)) {
      ctx.addIssue({
        code: "custom",
        message: "Nominal tidak valid",
      });
      return z.NEVER;
    }

    return parsed;
  })
  .refine((num) => num > 0, {
    message: "Nominal harus lebih dari Rp 0",
  })
  .refine((num) => num <= MAX_IDR_INT, {
    message: "Nominal maksimal Rp 2.000.000.000",
  });

export const dateStringSchema = z
  .string()
  .trim()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "Format tanggal tidak valid (YYYY-MM-DD)")
  .refine((str) => {
    const [y, m, d] = str.split("-").map(Number);
    const dt = new Date(Date.UTC(y, m - 1, d));
    return (
      dt.getUTCFullYear() === y &&
      dt.getUTCMonth() === m - 1 &&
      dt.getUTCDate() === d
    );
  }, "Tanggal tidak valid");

export function extractFieldErrors(
  issues: z.core.$ZodIssue[]
): Record<string, string[]> {
  const fieldErrors: Record<string, string[]> = {};
  for (const issue of issues) {
    const key = issue.path.length > 0 ? String(issue.path[0]) : "_form";
    if (!fieldErrors[key]) {
      fieldErrors[key] = [];
    }
    fieldErrors[key].push(issue.message);
  }
  return fieldErrors;
}
