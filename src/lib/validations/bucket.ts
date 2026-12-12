import { z } from "zod";
import { idrAmountSchema } from "@/lib/validations/shared";

export const BUCKET_COLOR_PRESETS = [
  { label: "Biru", value: "#2563eb" },
  { label: "Hijau", value: "#16a34a" },
  { label: "Kuning", value: "#d97706" },
  { label: "Merah", value: "#dc2626" },
  { label: "Ungu", value: "#7c3aed" },
  { label: "Cyan", value: "#0891b2" },
  { label: "Pink", value: "#db2777" },
  { label: "Abu", value: "#52525b" },
] as const;

const bucketFields = {
  name: z
    .string()
    .trim()
    .min(2, "Nama pos minimal 2 karakter")
    .max(60, "Nama pos maksimal 60 karakter"),
  type: z.enum(["SPENDING", "SAVING"]),
  allocatedAmount: idrAmountSchema,
  color: z
    .string()
    .trim()
    .regex(/^#[0-9a-fA-F]{6}$/, "Kode warna tidak valid"),
};

export const createBucketSchema = z.object({
  periodId: z.string().trim().min(1, "Periode wajib dipilih"),
  ...bucketFields,
});

export const updateBucketSchema = z.object({
  bucketId: z.string().trim().min(1, "ID pos tidak valid"),
  ...bucketFields,
});

export type CreateBucketInput = z.infer<typeof createBucketSchema>;
export type UpdateBucketInput = z.infer<typeof updateBucketSchema>;
