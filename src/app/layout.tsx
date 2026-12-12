import type { Metadata, Viewport } from "next";
import { Geist_Mono, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

const plusJakartaSans = Plus_Jakarta_Sans({
  variable: "--font-geist-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "AlokasiPos — Anggaran Amplop Pribadi",
    template: "%s | AlokasiPos",
  },
  description:
    "Aplikasi keuangan pribadi berbasis metode Alokasi Pos (Envelope Budgeting) untuk mengatur pemasukan, pos anggaran, dan jatah belanja harian.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#050810",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="id"
      suppressHydrationWarning
      className={`dark ${plusJakartaSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body
        suppressHydrationWarning
        className="min-h-full bg-[#050810] font-sans text-slate-100 antialiased selection:bg-slate-200 selection:text-slate-950"
      >
        {children}
      </body>
    </html>
  );
}
