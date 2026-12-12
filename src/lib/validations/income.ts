import { z } from "zod";
import { dateStringSchema, idrAmountSchema } from "@/lib/validations/shared";

const incomeFields = {
  title: z
    .string()
    .trim()
    .min(2, "Nama sumber pemasukan minimal 2 karakter")
    .max(80, "Nama sumber pemasukan maksimal 80 karakter"),
  amount: idrAmountSchema,
  receivedAt: dateStringSchema,
  notes: z
    .string()
    .trim()
    .max(250, "Catatan maksimal 250 karakter")
    .optional()
    .or(z.literal("")),
};

export const createIncomeSchema = z.object({
  periodId: z.string().trim().min(1, "Periode wajib dipilih"),
  ...incomeFields,
});

export const updateIncomeSchema = z.object({
  incomeId: z.string().trim().min(1, "ID pemasukan tidak valid"),
  ...incomeFields,
});

export type CreateIncomeInput = z.infer<typeof createIncomeSchema>;
export type UpdateIncomeInput = z.infer<typeof updateIncomeSchema>;
