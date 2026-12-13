import type { Metadata, Viewport } from "next";
import { Geist_Mono, Plus_Jakarta_Sans } from "next/font/google";
import { Toaster } from "@/components/ui/sonner";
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
  themeColor: "#2563eb",
};

// Some browser extensions (e.g. VPN / security tools) inject `bis_*` attributes
// into server-rendered nodes before React hydrates, causing a false hydration
// mismatch. This tiny script strips those attributes until hydration is done.
const STRIP_EXTENSION_ATTRS = `(function(){try{
var re=/^(bis_|__processed_)/;
function clean(el){if(!el.attributes)return;var a=el.attributes;for(var i=a.length-1;i>=0;i--){if(re.test(a[i].name))el.removeAttribute(a[i].name);}}
function sweep(){var all=document.querySelectorAll('*');for(var i=0;i<all.length;i++)clean(all[i]);}
var mo=new MutationObserver(function(ms){for(var i=0;i<ms.length;i++){var m=ms[i];if(m.type==='attributes'){if(re.test(m.attributeName))m.target.removeAttribute(m.attributeName);}else{for(var j=0;j<m.addedNodes.length;j++){var n=m.addedNodes[j];if(n.nodeType===1){clean(n);var d=n.querySelectorAll?n.querySelectorAll('*'):[];for(var k=0;k<d.length;k++)clean(d[k]);}}}}});
mo.observe(document.documentElement,{attributes:true,subtree:true,childList:true});
document.addEventListener('DOMContentLoaded',sweep);
setTimeout(function(){mo.disconnect();},8000);
}catch(e){}})();`;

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
      <head>
        <script dangerouslySetInnerHTML={{ __html: STRIP_EXTENSION_ATTRS }} />
      </head>
      <body
        suppressHydrationWarning
        className="min-h-full bg-[#f4f6f9] font-sans text-slate-900 antialiased selection:bg-slate-900 selection:text-white sm:bg-slate-200/70"
      >
        {children}
        <Toaster />
      </body>
    </html>
  );
}
