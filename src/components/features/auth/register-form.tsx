"use client";

import * as React from "react";
import Link from "next/link";
import { Loader2, UserPlus } from "lucide-react";
import { registerAction } from "@/actions/auth.actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { ActionState } from "@/lib/validations/shared";

const initialState: ActionState = { success: false };

export function RegisterForm() {
  const [state, formAction, isPending] = React.useActionState(
    registerAction,
    initialState
  );

  return (
    <form action={formAction} className="space-y-4">
      {state.message && !state.success && (
        <p className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs leading-relaxed text-rose-700">
          {state.message}
        </p>
      )}

      <div className="space-y-1.5">
        <Label htmlFor="register-name">Nama Lengkap</Label>
        <Input
          id="register-name"
          name="name"
          type="text"
          autoComplete="name"
          placeholder="Contoh: Budi Santoso"
          required
          disabled={isPending}
          className="h-10 rounded-xl"
        />
        {state.fieldErrors?.name && (
          <p className="text-xs text-rose-600">{state.fieldErrors.name[0]}</p>
        )}
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="register-email">Email</Label>
        <Input
          id="register-email"
          name="email"
          type="email"
          autoComplete="email"
          placeholder="nama@email.com"
          required
          disabled={isPending}
          className="h-10 rounded-xl"
        />
        {state.fieldErrors?.email && (
          <p className="text-xs text-rose-600">{state.fieldErrors.email[0]}</p>
        )}
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="register-password">Kata Sandi</Label>
        <Input
          id="register-password"
          name="password"
          type="password"
          autoComplete="new-password"
          placeholder="Minimal 8 karakter"
          required
          disabled={isPending}
          className="h-10 rounded-xl"
        />
        {state.fieldErrors?.password && (
          <p className="text-xs text-rose-600">
            {state.fieldErrors.password[0]}
          </p>
        )}
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="register-confirm">Konfirmasi Kata Sandi</Label>
        <Input
          id="register-confirm"
          name="confirmPassword"
          type="password"
          autoComplete="new-password"
          placeholder="Ulangi kata sandi"
          required
          disabled={isPending}
          className="h-10 rounded-xl"
        />
        {state.fieldErrors?.confirmPassword && (
          <p className="text-xs text-rose-600">
            {state.fieldErrors.confirmPassword[0]}
          </p>
        )}
      </div>

      <Button
        type="submit"
        className="h-11 w-full gap-2 rounded-xl font-semibold"
        disabled={isPending}
      >
        {isPending ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : (
          <UserPlus className="h-4 w-4" />
        )}
        <span>Buat Akun</span>
      </Button>

      <p className="text-center text-xs text-slate-500">
        Sudah punya akun?{" "}
        <Link
          href="/login"
          className="font-semibold text-slate-950 underline-offset-4 hover:underline"
        >
          Masuk di sini
        </Link>
      </p>
    </form>
  );
}
