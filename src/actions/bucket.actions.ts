"use server";

import { revalidatePath } from "next/cache";
import {
  DB_NOT_CONFIGURED_MESSAGE,
  isDatabaseConfigError,
} from "@/lib/prisma";
import { requireActionUserId } from "@/lib/session";
import {
  createBucketSchema,
  updateBucketSchema,
} from "@/lib/validations/bucket";
import {
  extractFieldErrors,
  type ActionState,
} from "@/lib/validations/shared";
import {
  createBucket,
  deleteBucket,
  updateBucket,
} from "@/services/bucket.service";
import {
  ServiceNotFoundError,
  ServiceValidationError,
} from "@/services/period.service";

function revalidateBucketRoutes(bucketId?: string) {
  revalidatePath("/");
  revalidatePath("/buckets");
  revalidatePath("/transactions");
  revalidatePath("/periods");
  if (bucketId) {
    revalidatePath(`/buckets/${bucketId}`);
  }
}

export async function createBucketAction(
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

  const parsed = createBucketSchema.safeParse({
    periodId: String(formData.get("periodId") ?? ""),
    name: String(formData.get("name") ?? ""),
    allocatedAmount: String(formData.get("allocatedAmount") ?? ""),
    color: String(formData.get("color") ?? "#2563eb"),
    icon: String(formData.get("icon") ?? "wallet"),
  });

  if (!parsed.success) {
    return {
      success: false,
      message: "Periksa kembali data pos anggaran.",
      fieldErrors: extractFieldErrors(parsed.error.issues),
    };
  }

  try {
    const bucket = await createBucket(userId, parsed.data);
    revalidateBucketRoutes(bucket.id);
    return {
      success: true,
      message: `Pos "${bucket.name}" berhasil ditambahkan.`,
    };
  } catch (error) {
    if (
      error instanceof ServiceNotFoundError ||
      error instanceof ServiceValidationError
    ) {
      return { success: false, message: error.message };
    }
    if (isDatabaseConfigError(error)) {
      return { success: false, message: DB_NOT_CONFIGURED_MESSAGE };
    }
    return {
      success: false,
      message: "Gagal membuat pos anggaran.",
    };
  }
}

export async function updateBucketAction(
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

  const parsed = updateBucketSchema.safeParse({
    bucketId: String(formData.get("bucketId") ?? ""),
    name: String(formData.get("name") ?? ""),
    allocatedAmount: String(formData.get("allocatedAmount") ?? ""),
    color: String(formData.get("color") ?? "#2563eb"),
    icon: String(formData.get("icon") ?? "wallet"),
  });

  if (!parsed.success) {
    return {
      success: false,
      message: "Periksa kembali data pos anggaran.",
      fieldErrors: extractFieldErrors(parsed.error.issues),
    };
  }

  try {
    await updateBucket(userId, parsed.data.bucketId, {
      name: parsed.data.name,
      allocatedAmount: parsed.data.allocatedAmount,
      color: parsed.data.color,
      icon: parsed.data.icon,
    });

    revalidateBucketRoutes(parsed.data.bucketId);
    return {
      success: true,
      message: "Pos anggaran berhasil diperbarui.",
    };
  } catch (error) {
    if (
      error instanceof ServiceNotFoundError ||
      error instanceof ServiceValidationError
    ) {
      return { success: false, message: error.message };
    }
    if (isDatabaseConfigError(error)) {
      return { success: false, message: DB_NOT_CONFIGURED_MESSAGE };
    }
    return {
      success: false,
      message: "Gagal memperbarui pos anggaran.",
    };
  }
}

export async function deleteBucketAction(
  bucketId: string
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

  if (!bucketId.trim()) {
    return { success: false, message: "ID pos tidak valid." };
  }

  try {
    const result = await deleteBucket(userId, bucketId);
    revalidateBucketRoutes(bucketId);
    return {
      success: true,
      message: "Pos anggaran berhasil dihapus.",
      data: { periodId: result.periodId },
    };
  } catch (error) {
    if (
      error instanceof ServiceNotFoundError ||
      error instanceof ServiceValidationError
    ) {
      return { success: false, message: error.message };
    }
    if (isDatabaseConfigError(error)) {
      return { success: false, message: DB_NOT_CONFIGURED_MESSAGE };
    }
    return {
      success: false,
      message: "Gagal menghapus pos anggaran.",
    };
  }
}
