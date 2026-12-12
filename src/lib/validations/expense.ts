import { z } from "zod";
import { dateStringSchema, idrAmountSchema } from "@/lib/validations/shared";

const expenseFields = {
  bucketId: z.string().trim().min(1, "Pos anggaran wajib dipilih"),
  description: z
    .string()
    .trim()
    .min(2, "Deskripsi pengeluaran minimal 2 karakter")
    .max(120, "Deskripsi pengeluaran maksimal 120 karakter"),
  amount: idrAmountSchema,
  spentAt: dateStringSchema,
};

export const createExpenseSchema = z.object({
  ...expenseFields,
});

export const updateExpenseSchema = z.object({
  expenseId: z.string().trim().min(1, "ID pengeluaran tidak valid"),
  ...expenseFields,
});

export type CreateExpenseInput = z.infer<typeof createExpenseSchema>;
export type UpdateExpenseInput = z.infer<typeof updateExpenseSchema>;
