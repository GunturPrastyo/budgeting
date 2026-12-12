"use server";

import { revalidatePath } from "next/cache";
import {
  DB_NOT_CONFIGURED_MESSAGE,
  isDatabaseConfigError,
} from "@/lib/prisma";
import { requireActionUserId } from "@/lib/session";
import {
  createExpenseSchema,
  updateExpenseSchema,
} from "@/lib/validations/expense";
import {
  extractFieldErrors,
  type ActionState,
} from "@/lib/validations/shared";
import {
  createExpense,
  deleteExpense,
  updateExpense,
} from "@/services/expense.service";
import { ServiceNotFoundError } from "@/services/period.service";

function revalidateExpenseRoutes(bucketIds: string[]) {
  revalidatePath("/");
  revalidatePath("/buckets");
  revalidatePath("/transactions");
  revalidatePath("/periods");
  for (const id of new Set(bucketIds)) {
    revalidatePath(`/buckets/${id}`);
  }
}

export async function createExpenseAction(
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  let userId: string;
  try {
    userId = await requireActionUserId();
  } catch {
    return {
      success: false,
      message: "Sesi Anda telah berakhir. Silakan masuk kembali.",
    };
  }

  const parsed = createExpenseSchema.safeParse({
    bucketId: String(formData.get("bucketId") ?? ""),
    description: String(formData.get("description") ?? ""),
    amount: String(formData.get("amount") ?? ""),
    spentAt: String(formData.get("spentAt") ?? ""),
  });

  if (!parsed.success) {
    return {
      success: false,
      message: "Periksa kembali data pengeluaran yang diisi.",
      fieldErrors: extractFieldErrors(parsed.error.issues),
    };
  }

  try {
    const result = await createExpense(userId, parsed.data);
    revalidateExpenseRoutes([result.bucketId]);
    return {
      success: true,
      message: "Pengeluaran berhasil dicatat.",
    };
  } catch (error) {
    if (error instanceof ServiceNotFoundError) {
      return { success: false, message: error.message };
    }
    if (isDatabaseConfigError(error)) {
      return { success: false, message: DB_NOT_CONFIGURED_MESSAGE };
    }
    return {
      success: false,
      message: "Gagal mencatat pengeluaran.",
    };
  }
}

export async function updateExpenseAction(
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  let userId: string;
  try {
    userId = await requireActionUserId();
  } catch {
    return {
      success: false,
      message: "Sesi Anda telah berakhir. Silakan masuk kembali.",
    };
  }

  const parsed = updateExpenseSchema.safeParse({
    expenseId: String(formData.get("expenseId") ?? ""),
    bucketId: String(formData.get("bucketId") ?? ""),
    description: String(formData.get("description") ?? ""),
    amount: String(formData.get("amount") ?? ""),
    spentAt: String(formData.get("spentAt") ?? ""),
  });

  if (!parsed.success) {
    return {
      success: false,
      message: "Periksa kembali data pengeluaran yang diisi.",
      fieldErrors: extractFieldErrors(parsed.error.issues),
    };
  }

  try {
    const result = await updateExpense(userId, parsed.data.expenseId, {
      bucketId: parsed.data.bucketId,
      description: parsed.data.description,
      amount: parsed.data.amount,
      spentAt: parsed.data.spentAt,
    });

    revalidateExpenseRoutes([result.previousBucketId, result.bucketId]);
    return {
      success: true,
      message: "Pengeluaran berhasil diperbarui.",
    };
  } catch (error) {
    if (error instanceof ServiceNotFoundError) {
      return { success: false, message: error.message };
    }
    if (isDatabaseConfigError(error)) {
      return { success: false, message: DB_NOT_CONFIGURED_MESSAGE };
    }
    return {
      success: false,
      message: "Gagal memperbarui pengeluaran.",
    };
  }
}

export async function deleteExpenseAction(
  expenseId: string
): Promise<ActionState> {
  let userId: string;
  try {
    userId = await requireActionUserId();
  } catch {
    return {
      success: false,
      message: "Sesi Anda telah berakhir. Silakan masuk kembali.",
    };
  }

  if (!expenseId.trim()) {
    return { success: false, message: "ID pengeluaran tidak valid." };
  }

  try {
    const result = await deleteExpense(userId, expenseId);
    revalidateExpenseRoutes([result.bucketId]);
    return {
      success: true,
      message: "Pengeluaran berhasil dihapus.",
    };
  } catch (error) {
    if (error instanceof ServiceNotFoundError) {
      return { success: false, message: error.message };
    }
    if (isDatabaseConfigError(error)) {
      return { success: false, message: DB_NOT_CONFIGURED_MESSAGE };
    }
    return {
      success: false,
      message: "Gagal menghapus pengeluaran.",
    };
  }
}
