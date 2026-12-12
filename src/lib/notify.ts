import { toast } from "sonner";

type ResultLike = { success: boolean; message?: string };

/**
 * Shows a success/error toast for a Server Action result.
 * Returns the same result so it can be used inline.
 */
export function notifyResult<T extends ResultLike>(
  res: T,
  fallback?: { success?: string; error?: string }
): T {
  if (res.success) {
    toast.success(res.message ?? fallback?.success ?? "Berhasil disimpan.");
  } else {
    toast.error(res.message ?? fallback?.error ?? "Aksi gagal. Silakan coba lagi.");
  }
  return res;
}
