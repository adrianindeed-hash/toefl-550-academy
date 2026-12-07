import "./globals.css";
import Script from "next/script";

export const metadata = {
  title: "TOEFL 550 Academy — Persiapan TOEFL ITP & Lecturer TOEFL AI",
  description:
    "Platform belajar TOEFL ITP target skor 550+ lengkap dengan 18 modul, Listening Studio MP3, Written Expression, Sprint 5 Hari, Split-Screen Reading, dan Lecturer TOEFL AI.",
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "TOEFL 550",
  },
};

export const viewport = {
  themeColor: "#1B365D",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }) {
  return (
    <html lang="id">
      <body className="antialiased bg-[#F8F7F4] text-slate-900 font-sans selection:bg-[#1B365D]/15 selection:text-[#1B365D]">
        {children}

        <Script id="register-sw" strategy="afterInteractive">
          {`
            if ('serviceWorker' in navigator) {
              window.addEventListener('load', function() {
                navigator.serviceWorker.register('/sw.js').catch(function() {});
              });
            }
          `}
        </Script>
      </body>
    </html>
  );
}
