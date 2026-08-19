import type { Metadata } from "next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import "./globals.css";

export const metadata: Metadata = {
  title: "KadoWarni — Ucapan Ulang Tahun Digital",
  description: "Buat halaman ucapan ulang tahun digital yang personal, indah, dan bisa dibagikan lewat link. Tambahkan foto, pesan spesial, dan lindungi dengan password.",
  keywords: "ucapan ulang tahun, birthday greeting, digital gift, hadiah digital",
  openGraph: {
    title: "KadoWarni — Ucapan Ulang Tahun Digital",
    description: "Buat halaman ucapan ulang tahun digital yang personal dan bisa dibagikan.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" className="dark">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
      </head>
      <body className="min-h-screen bg-[#0f0a1a] antialiased">
        {children}
        <SpeedInsights />
      </body>
    </html>
  );
}
