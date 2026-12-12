import type { Metadata } from "next";
import { RegisterForm } from "@/components/features/auth/register-form";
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
  title: "Daftar Akun",
};

export const dynamic = "force-dynamic";

export default function RegisterPage() {
  const showDbHint = isPlaceholderDatabaseUrl();

  return (
    <div className="space-y-4">
      {showDbHint && <DbSetupBanner />}
      <Card>
        <CardHeader className="pb-4">
          <CardTitle className="text-lg text-slate-950">
            Buat Akun Baru
          </CardTitle>
          <CardDescription className="text-xs text-slate-500">
            Mulai atur anggaran dengan metode amplop dalam hitungan menit.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <RegisterForm />
        </CardContent>
      </Card>
    </div>
  );
}
