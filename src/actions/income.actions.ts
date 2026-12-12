"use server";

import { revalidatePath } from "next/cache";
import {
  DB_NOT_CONFIGURED_MESSAGE,
  isDatabaseConfigError,
} from "@/lib/prisma";
import { requireActionUserId } from "@/lib/session";
import {
  createIncomeSchema,
  updateIncomeSchema,
} from "@/lib/validations/income";
import {
  extractFieldErrors,
  type ActionState,
} from "@/lib/validations/shared";
import {
  createIncome,
  deleteIncome,
  updateIncome,
} from "@/services/income.service";
import { ServiceNotFoundError } from "@/services/period.service";

function revalidateIncomeRoutes() {
  revalidatePath("/");
  revalidatePath("/buckets");
  revalidatePath("/periods");
}

export async function createIncomeAction(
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

  const parsed = createIncomeSchema.safeParse({
    periodId: String(formData.get("periodId") ?? ""),
    title: String(formData.get("title") ?? ""),
    amount: String(formData.get("amount") ?? ""),
    receivedAt: String(formData.get("receivedAt") ?? ""),
    notes: String(formData.get("notes") ?? ""),
  });

  if (!parsed.success) {
    return {
      success: false,
      message: "Periksa kembali data pemasukan yang diisi.",
      fieldErrors: extractFieldErrors(parsed.error.issues),
    };
  }

  try {
    await createIncome(userId, {
      periodId: parsed.data.periodId,
      title: parsed.data.title,
      amount: parsed.data.amount,
      receivedAt: parsed.data.receivedAt,
      notes: parsed.data.notes || undefined,
    });

    revalidateIncomeRoutes();
    return {
      success: true,
      message: "Pemasukan berhasil ditambahkan.",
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
      message: "Gagal menambahkan pemasukan.",
    };
  }
}

export async function updateIncomeAction(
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

  const parsed = updateIncomeSchema.safeParse({
    incomeId: String(formData.get("incomeId") ?? ""),
    title: String(formData.get("title") ?? ""),
    amount: String(formData.get("amount") ?? ""),
    receivedAt: String(formData.get("receivedAt") ?? ""),
    notes: String(formData.get("notes") ?? ""),
  });

  if (!parsed.success) {
    return {
      success: false,
      message: "Periksa kembali data pemasukan yang diisi.",
      fieldErrors: extractFieldErrors(parsed.error.issues),
    };
  }

  try {
    await updateIncome(userId, parsed.data.incomeId, {
      title: parsed.data.title,
      amount: parsed.data.amount,
      receivedAt: parsed.data.receivedAt,
      notes: parsed.data.notes || undefined,
    });

    revalidateIncomeRoutes();
    return {
      success: true,
      message: "Pemasukan berhasil diperbarui.",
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
      message: "Gagal memperbarui pemasukan.",
    };
  }
}

export async function deleteIncomeAction(
  incomeId: string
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

  if (!incomeId.trim()) {
    return { success: false, message: "ID pemasukan tidak valid." };
  }

  try {
    await deleteIncome(userId, incomeId);
    revalidateIncomeRoutes();
    return {
      success: true,
      message: "Pemasukan berhasil dihapus.",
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
      message: "Gagal menghapus pemasukan.",
    };
  }
}
