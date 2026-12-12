import { Wallet } from "lucide-react";

export default function AuthLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#050810] px-4 py-10">
      <div className="w-full max-w-sm space-y-6">
        <div className="flex flex-col items-center text-center">
          <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl border border-slate-700/80 bg-slate-900 text-white shadow-sm">
            <Wallet className="h-5 w-5" />
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-50">
            AlokasiPos
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Anggaran amplop pribadi untuk kontrol pengeluaran harian
          </p>
        </div>

        {children}
      </div>
    </div>
  );
}
