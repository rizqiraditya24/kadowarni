"use client";

import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import Link from "next/link";
import { PartyPopper } from "lucide-react";

function SuccessContent() {
  const searchParams = useSearchParams();
  const slug = searchParams.get("slug") ?? "";
  const pageUrl = typeof window !== "undefined" ? `${window.location.origin}/${slug}` : `/${slug}`;

  const copyLink = async () => {
    await navigator.clipboard.writeText(pageUrl);
  };

  const shareWhatsApp = () => {
    const text = `Buka ucapan ulang tahun ini: ${pageUrl}`;
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, "_blank");
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-16 relative overflow-hidden">
      {/* Background blobs */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-20 right-20 w-72 h-72 bg-pink-500/20 rounded-full blur-3xl animate-float" />
        <div className="absolute bottom-20 left-20 w-72 h-72 bg-violet-500/20 rounded-full blur-3xl animate-float" style={{ animationDelay: "1.5s" }} />
      </div>

      <div className="relative text-center max-w-lg w-full">
        <div className="flex justify-center mb-6 animate-float">
          <span className="w-20 h-20 rounded-3xl bg-gradient-to-br from-pink-500/20 to-violet-600/20 border border-pink-500/25 flex items-center justify-center shadow-xl shadow-pink-500/10">
            <PartyPopper className="w-10 h-10 text-pink-400" />
          </span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-black text-white mb-3">
          Halaman Berhasil Dibuat!
        </h1>
        <p className="text-gray-400 mb-8">
          Bagikan link berikut ke orang yang berulang tahun (beserta passwordnya secara terpisah)
        </p>

        {/* Link box */}
        <div className="card mb-6 text-left">
          <p className="text-xs text-gray-500 mb-2">Link Halaman:</p>
          <div className="flex items-center gap-2">
            <div className="flex-1 bg-white/5 rounded-lg px-3 py-2 text-sm text-violet-300 font-mono truncate">
              {pageUrl}
            </div>
            <button
              onClick={copyLink}
              className="btn-secondary text-xs px-3 py-2 shrink-0"
            >
              Salin
            </button>
          </div>
        </div>

        {/* Actions */}
        <div className="flex flex-col gap-3">
          <button
            onClick={shareWhatsApp}
            id="share-whatsapp-btn"
            className="btn-primary gap-2 justify-center text-sm"
          >
            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
              <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
            </svg>
            Bagikan via WhatsApp
          </button>

          <Link
            href="/dashboard"
            className="btn-secondary gap-2 justify-center text-sm"
          >
            Kembali ke Dashboard
          </Link>

          <Link
            href="/dashboard/new"
            className="text-sm text-gray-500 hover:text-gray-300 transition-colors"
          >
            Buat halaman ucapan lainnya
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function SuccessPage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center"><div className="text-gray-400">Memuat...</div></div>}>
      <SuccessContent />
    </Suspense>
  );
}
