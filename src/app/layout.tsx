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
    "Aplikasi keuangan pribadi berbasis metode Alokasi Pos (Envelope Budgeting) untuk mengatur pemasukan, kantong anggaran, dan jatah makan harian.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#0b1120",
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
      className={`${plusJakartaSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body
        suppressHydrationWarning
        className="min-h-full bg-[#f4f6f9] font-sans text-slate-900 antialiased selection:bg-slate-900 selection:text-white sm:bg-slate-200/70"
      >
        {children}
      </body>
    </html>
  );
}
