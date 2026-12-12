import { Database } from "lucide-react";

type DbSetupBannerProps = {
  message?: string;
};

export function DbSetupBanner({ message }: DbSetupBannerProps) {
  return (
    <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-amber-950">
      <div className="flex items-start gap-3">
        <Database className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" />
        <div className="space-y-1.5 text-sm">
          <p className="font-semibold">Konfigurasi Database PostgreSQL</p>
          <p className="text-xs leading-relaxed text-amber-900">
            {message ??
              "File .env masih menggunakan URL placeholder. Isi DATABASE_URL dan DIRECT_URL dari Neon atau Supabase, lalu jalankan perintah berikut:"}
          </p>
          <pre className="overflow-x-auto rounded-lg bg-amber-950/10 px-3 py-1.5 font-mono text-xs text-amber-950">
            npx prisma db push
          </pre>
        </div>
      </div>
    </div>
  );
}
