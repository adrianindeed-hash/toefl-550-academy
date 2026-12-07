import "./globals.css";
import StudioV2Banner from "./components/StudioV2Banner";

export const metadata = {
  title: "TOEFL 550 Academy",
  description:
    "Platform belajar TOEFL ITP target skor 550+ lengkap dengan 18 modul, Listening Studio MP3, Written Expression, Sprint 5 Hari, dan AI Tutor.",
  manifest: "/manifest.json",
};

export const viewport = {
  themeColor: "#4f46e5",
};

export default function RootLayout({ children }) {
  return (
    <html lang="id">
      <body className="antialiased bg-slate-50 text-slate-900">
        <StudioV2Banner />
        {children}
      </body>
    </html>
  );
}
