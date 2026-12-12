import { Wallet } from "lucide-react";

export default function AuthLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div className="mx-auto flex min-h-screen w-full max-w-[480px] flex-col items-center justify-center bg-[#f4f6f9] px-5 py-10 sm:border-x sm:border-slate-200/90 sm:shadow-xl sm:shadow-slate-900/5">
      <div className="w-full max-w-sm space-y-6">
        <div className="flex flex-col items-center text-center">
          <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#0b1120] text-white shadow-md shadow-slate-900/15">
            <Wallet className="h-5 w-5" />
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-950">
            AlokasiPos
          </h1>
          <p className="mt-1 text-xs text-slate-500">
            Dompet anggaran pribadi untuk kontrol pengeluaran harian
          </p>
        </div>

        {children}
      </div>
    </div>
  );
}
