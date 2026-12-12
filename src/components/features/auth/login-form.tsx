"use client";

import * as React from "react";
import Link from "next/link";
import { Loader2, LogIn } from "lucide-react";
import { loginAction } from "@/actions/auth.actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { ActionState } from "@/lib/validations/shared";

const initialState: ActionState = { success: false };

export function LoginForm() {
  const [state, formAction, isPending] = React.useActionState(
    loginAction,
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
        <Label htmlFor="login-email">Email</Label>
        <Input
          id="login-email"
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
        <Label htmlFor="login-password">Kata Sandi</Label>
        <Input
          id="login-password"
          name="password"
          type="password"
          autoComplete="current-password"
          placeholder="Masukkan kata sandi"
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

      <Button
        type="submit"
        className="h-11 w-full gap-2 rounded-xl font-semibold"
        disabled={isPending}
      >
        {isPending ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : (
          <LogIn className="h-4 w-4" />
        )}
        <span>Masuk</span>
      </Button>

      <p className="text-center text-xs text-slate-500">
        Belum punya akun?{" "}
        <Link
          href="/register"
          className="font-semibold text-slate-950 underline-offset-4 hover:underline"
        >
          Daftar sekarang
        </Link>
      </p>
    </form>
  );
}
