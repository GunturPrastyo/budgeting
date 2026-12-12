import type { Metadata } from "next";
import { LoginForm } from "@/components/features/auth/login-form";
import { DbSetupBanner } from "@/components/features/shared/db-setup-banner";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { isPlaceholderDatabaseUrl } from "@/lib/prisma";

export const metadata: Metadata = {
  title: "Masuk",
};

export const dynamic = "force-dynamic";

export default function LoginPage() {
  const showDbHint = isPlaceholderDatabaseUrl();

  return (
    <div className="space-y-4">
      {showDbHint && <DbSetupBanner />}
      <Card>
        <CardHeader className="pb-4">
          <CardTitle className="text-lg text-slate-950">Masuk ke Akun</CardTitle>
          <CardDescription className="text-xs text-slate-500">
            Kelola pemasukan dan kantong anggaran bulanan Anda.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <LoginForm />
        </CardContent>
      </Card>
    </div>
  );
}
