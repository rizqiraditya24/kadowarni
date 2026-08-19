import Link from "next/link";
import { Sparkles } from "lucide-react";

export default function NotFound() {
  return (
    <main className="min-h-screen flex items-center justify-center px-4 text-center">
      <div>
        <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-pink-500/20 to-violet-600/20 border border-pink-500/20 flex items-center justify-center mx-auto mb-6">
          <Sparkles className="w-8 h-8 text-pink-400" />
        </div>
        <h2 className="text-3xl font-bold text-white mb-3">Halaman Tidak Ditemukan</h2>
        <p className="text-gray-400 mb-8">
          Mungkin link yang kamu buka sudah tidak aktif atau salah ketik.
        </p>
        <Link href="/" className="btn-primary text-sm inline-flex">
          Kembali ke Beranda
        </Link>
      </div>
    </main>
  );
}
