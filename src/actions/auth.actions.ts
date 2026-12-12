"use server";

import { AuthError } from "next-auth";
import { signIn, signOut } from "@/lib/auth";
import {
  DB_NOT_CONFIGURED_MESSAGE,
  isDatabaseConfigError,
} from "@/lib/prisma";
import { loginSchema, registerSchema } from "@/lib/validations/auth";
import {
  extractFieldErrors,
  type ActionState,
} from "@/lib/validations/shared";
import { AuthServiceError, registerUser } from "@/services/auth.service";

export async function loginAction(
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  const parsed = loginSchema.safeParse({
    email: String(formData.get("email") ?? ""),
    password: String(formData.get("password") ?? ""),
  });

  if (!parsed.success) {
    return {
      success: false,
      message: "Periksa kembali email dan kata sandi Anda.",
      fieldErrors: extractFieldErrors(parsed.error.issues),
    };
  }

  try {
    await signIn("credentials", {
      email: parsed.data.email,
      password: parsed.data.password,
      redirectTo: "/",
    });
    return { success: true };
  } catch (error) {
    if (error instanceof AuthError) {
      const causeError =
        error.cause && typeof error.cause === "object" && "err" in error.cause
          ? (error.cause as { err?: unknown }).err
          : error;

      if (isDatabaseConfigError(causeError)) {
        return {
          success: false,
          message: DB_NOT_CONFIGURED_MESSAGE,
        };
      }

      if (error.type === "CredentialsSignin") {
        return {
          success: false,
          message: "Email atau kata sandi salah.",
        };
      }

      return {
        success: false,
        message: "Gagal masuk ke akun. Silakan coba lagi.",
      };
    }

    throw error;
  }
}

export async function registerAction(
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  const parsed = registerSchema.safeParse({
    name: String(formData.get("name") ?? ""),
    email: String(formData.get("email") ?? ""),
    password: String(formData.get("password") ?? ""),
    confirmPassword: String(formData.get("confirmPassword") ?? ""),
  });

  if (!parsed.success) {
    return {
      success: false,
      message: "Periksa kembali data pendaftaran Anda.",
      fieldErrors: extractFieldErrors(parsed.error.issues),
    };
  }

  try {
    await registerUser({
      name: parsed.data.name,
      email: parsed.data.email,
      password: parsed.data.password,
    });
  } catch (error) {
    if (error instanceof AuthServiceError) {
      return {
        success: false,
        message: error.message,
        fieldErrors:
          error.code === "EMAIL_EXISTS"
            ? { email: [error.message] }
            : undefined,
      };
    }

    if (isDatabaseConfigError(error)) {
      return {
        success: false,
        message: DB_NOT_CONFIGURED_MESSAGE,
      };
    }

    return {
      success: false,
      message: "Terjadi kesalahan saat mendaftarkan akun.",
    };
  }

  await signIn("credentials", {
    email: parsed.data.email,
    password: parsed.data.password,
    redirectTo: "/",
  });

  return { success: true };
}

export async function logoutAction() {
  await signOut({ redirectTo: "/login" });
}
