import { z } from "zod";
import { dateStringSchema, idrAmountSchema } from "@/lib/validations/shared";

const periodBaseObject = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Nama periode minimal 2 karakter")
    .max(60, "Nama periode maksimal 60 karakter"),
  startDate: dateStringSchema,
  endDate: dateStringSchema,
});

export const createPeriodSchema = periodBaseObject
  .extend({
    copyFromPeriodId: z.string().trim().optional().or(z.literal("")),
    useStarterBuckets: z.boolean().optional().default(false),
    initialIncomeAmount: z
      .union([z.string(), z.number()])
      .optional()
      .transform((val) => {
        if (val === undefined || val === null) return undefined;
        if (typeof val === "string" && val.trim() === "") return undefined;
        return val;
      })
      .pipe(idrAmountSchema.optional()),
    initialIncomeTitle: z.string().trim().max(80).optional(),
  })
  .refine((data) => data.endDate >= data.startDate, {
    path: ["endDate"],
    message: "Tanggal selesai harus sama atau setelah tanggal mulai",
  });

export const updatePeriodSchema = periodBaseObject
  .extend({
    periodId: z.string().trim().min(1, "ID periode tidak valid"),
  })
  .refine((data) => data.endDate >= data.startDate, {
    path: ["endDate"],
    message: "Tanggal selesai harus sama atau setelah tanggal mulai",
  });

export type CreatePeriodInput = z.infer<typeof createPeriodSchema>;
export type UpdatePeriodInput = z.infer<typeof updatePeriodSchema>;
