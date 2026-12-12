"use server";

import { revalidatePath } from "next/cache";
import {
  DB_NOT_CONFIGURED_MESSAGE,
  isDatabaseConfigError,
} from "@/lib/prisma";
import { requireActionUserId } from "@/lib/session";
import {
  createPeriodSchema,
  updatePeriodSchema,
} from "@/lib/validations/period";
import {
  extractFieldErrors,
  type ActionState,
} from "@/lib/validations/shared";
import {
  createPeriod,
  deletePeriod,
  ServiceNotFoundError,
  updatePeriod,
} from "@/services/period.service";

function revalidatePeriodRoutes() {
  revalidatePath("/");
  revalidatePath("/periods");
  revalidatePath("/buckets");
  revalidatePath("/transactions");
}

export async function createPeriodAction(
  _prevState: ActionState<{ periodId: string }>,
  formData: FormData
): Promise<ActionState<{ periodId: string }>> {
  let userId: string;
  try {
    userId = await requireActionUserId();
  } catch {
    return {
      success: false,
      message: "Sesi Anda telah berakhir. Silakan masuk kembali.",
    };
  }

  const rawCopyFrom = String(formData.get("copyFromPeriodId") ?? "").trim();
  const parsed = createPeriodSchema.safeParse({
    name: String(formData.get("name") ?? ""),
    startDate: String(formData.get("startDate") ?? ""),
    endDate: String(formData.get("endDate") ?? ""),
    copyFromPeriodId: rawCopyFrom === "none" ? "" : rawCopyFrom,
    useStarterBuckets: formData.get("useStarterBuckets") === "true",
    initialIncomeAmount: String(formData.get("initialIncomeAmount") ?? ""),
    initialIncomeTitle: String(formData.get("initialIncomeTitle") ?? ""),
  });

  if (!parsed.success) {
    return {
      success: false,
      message: "Periksa kembali data periode yang diisi.",
      fieldErrors: extractFieldErrors(parsed.error.issues),
    };
  }

  try {
    const period = await createPeriod(userId, {
      name: parsed.data.name,
      startDate: parsed.data.startDate,
      endDate: parsed.data.endDate,
      copyFromPeriodId: parsed.data.copyFromPeriodId || undefined,
      useStarterBuckets: parsed.data.useStarterBuckets,
      initialIncomeAmount: parsed.data.initialIncomeAmount,
      initialIncomeTitle: parsed.data.initialIncomeTitle,
    });

    revalidatePeriodRoutes();

    return {
      success: true,
      message: `Periode "${period.name}" berhasil dibuat.`,
      data: { periodId: period.id },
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
      message: "Gagal membuat periode anggaran.",
    };
  }
}

export async function updatePeriodAction(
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

  const parsed = updatePeriodSchema.safeParse({
    periodId: String(formData.get("periodId") ?? ""),
    name: String(formData.get("name") ?? ""),
    startDate: String(formData.get("startDate") ?? ""),
    endDate: String(formData.get("endDate") ?? ""),
  });

  if (!parsed.success) {
    return {
      success: false,
      message: "Periksa kembali data periode yang diisi.",
      fieldErrors: extractFieldErrors(parsed.error.issues),
    };
  }

  try {
    await updatePeriod(userId, parsed.data.periodId, {
      name: parsed.data.name,
      startDate: parsed.data.startDate,
      endDate: parsed.data.endDate,
    });

    revalidatePeriodRoutes();

    return {
      success: true,
      message: "Periode berhasil diperbarui.",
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
      message: "Gagal memperbarui periode.",
    };
  }
}

export async function deletePeriodAction(
  periodId: string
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

  if (!periodId.trim()) {
    return { success: false, message: "ID periode tidak valid." };
  }

  try {
    await deletePeriod(userId, periodId);
    revalidatePeriodRoutes();
    return {
      success: true,
      message: "Periode berhasil dihapus.",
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
      message: "Gagal menghapus periode.",
    };
  }
}
