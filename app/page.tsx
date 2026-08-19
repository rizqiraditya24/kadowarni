import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import {
  Gift,
  Sparkles,
  Lock,
  PenLine,
  Smartphone,
  Scissors,
  Link2,
  Image,
  FileText,
  ShieldCheck,
  PartyPopper,
  Send,
  Heart,
  Star,
  ChevronRight,
} from "lucide-react";

export default async function LandingPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const steps = [
    {
      step: "01",
      icon: <PenLine className="w-5 h-5 text-pink-400" />,
      title: "Tulis & Hiaskan Pesan",
      desc: "Tulis pesan dari hati dengan editor rich text. Selipkan foto-foto momen indah bersama.",
    },
    {
      step: "02",
      icon: <Lock className="w-5 h-5 text-pink-400" />,
      title: "Kunci Dengan Password",
      desc: "Atur password halaman ucapan. Hanya orang pilihanmu yang bisa membukanya.",
    },
    {
      step: "03",
      icon: <Send className="w-5 h-5 text-pink-400" />,
      title: "Kirim Link Unik",
      desc: "Bagikan link singkat via WhatsApp, Instagram, atau SMS. Terbuka cantik di semua HP.",
    },
  ];

  const features = [
    {
      icon: <Image className="w-5 h-5 text-violet-400" />,
      title: "Galeri Foto Cloud",
      desc: "Upload hingga 25MB foto. Gunakan kembali foto di berbagai halaman ucapan tanpa upload ulang.",
    },
    {
      icon: <FileText className="w-5 h-5 text-violet-400" />,
      title: "Rich Text Editor",
      desc: "Format teks ucapan dengan cetak tebal, miring, list, dan emoji favorit dengan mudah.",
    },
    {
      icon: <ShieldCheck className="w-5 h-5 text-violet-400" />,
      title: "Dilindungi Password",
      desc: "Setiap ucapan dilindungi password pribadi untuk menjaga kerahasiaan & rasa eksklusif.",
    },
    {
      icon: <Smartphone className="w-5 h-5 text-violet-400" />,
      title: "Mobile-Friendly",
      desc: "Tampilan mulus, cepat, dan pas di layar smartphone penerima tanpa perlu aplikasi.",
    },
    {
      icon: <Scissors className="w-5 h-5 text-violet-400" />,
      title: "Crop & Kompres Otomatis",
      desc: "Crop foto sesuai kebutuhan, dikompres otomatis supaya halaman termuat super cepat.",
    },
    {
      icon: <Link2 className="w-5 h-5 text-violet-400" />,
      title: "Custom Link Unik",
      desc: "Buat link khusus sesuai nama penerima yang unik, mudah diingat, dan dibagikan.",
    },
  ];

  return (
    <main className="min-h-screen overflow-x-hidden relative bg-[#0b0716] flex flex-col items-center">
      {/* Ambient Background Gradients */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none z-0" aria-hidden="true">
        <div className="absolute -top-40 -right-40 w-96 h-96 md:w-[30rem] md:h-[30rem] bg-pink-500/15 rounded-full blur-[120px] md:blur-[140px]" />
        <div className="absolute top-1/3 -left-40 w-80 h-80 md:w-[28rem] md:h-[28rem] bg-violet-600/15 rounded-full blur-[120px] md:blur-[140px]" />
        <div className="absolute bottom-10 right-1/4 w-80 h-80 md:w-[32rem] md:h-[32rem] bg-amber-500/10 rounded-full blur-[120px] md:blur-[140px]" />
      </div>

      {/* ── Navigation ── */}
      <nav className="fixed top-0 inset-x-0 z-50 nav-header">
        <div className="max-w-5xl mx-auto px-6 sm:px-8 lg:px-10 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5 group">
            <span className="w-8 h-8 rounded-xl bg-gradient-to-br from-pink-500 to-violet-600 flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform shrink-0">
              <Gift className="w-4 h-4 text-white" />
            </span>
            <span className="text-lg sm:text-xl font-black gradient-text tracking-tight">KadoWarni</span>
          </Link>
          <div className="flex items-center gap-2 sm:gap-3">
            {user ? (
              <Link href="/dashboard" className="btn-primary text-sm px-4 sm:px-5 py-2">
                Dashboard Saya
              </Link>
            ) : (
              <>
                <Link href="/login" className="btn-secondary text-sm px-4 py-2 hidden sm:inline-flex">
                  Masuk
                </Link>
                <Link href="/register" className="btn-primary text-sm px-4 sm:px-5 py-2">
                  Daftar Gratis
                </Link>
              </>
            )}
          </div>
        </div>
      </nav>

      {/* ── Hero ── */}
      <section className="relative z-10 w-full pt-28 sm:pt-36 lg:pt-40 pb-12 sm:pb-16 px-6 sm:px-8 lg:px-10">
        <div className="max-w-3xl mx-auto text-center">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 glass rounded-full px-4 py-2 mb-6 sm:mb-8 border border-pink-500/20 shadow-md">
            <Sparkles className="w-3.5 h-3.5 text-pink-400 shrink-0" />
            <span className="text-xs sm:text-sm font-semibold text-pink-300">
              Platform Ucapan Digital #1 di Indonesia
            </span>
          </div>

          {/* Heading */}
          <h1 className="text-3xl sm:text-5xl md:text-6xl font-black leading-[1.15] mb-5 sm:mb-6 tracking-tight text-white">
            Kirim Ucapan Ulang Tahun{" "}
            <br className="hidden sm:block" />
            <span className="gradient-text">Yang Berkesan & Unik</span>
          </h1>

          <p className="text-sm sm:text-base lg:text-lg text-gray-300 max-w-2xl mx-auto mb-8 sm:mb-10 leading-relaxed px-2 sm:px-0">
            Buat halaman ucapan spesial dengan foto kenangan, pesan dari hati,
            dan lindungi dengan password agar terasa privat &amp; eksklusif untuk si dia.
          </p>

          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-4 mb-12 sm:mb-16">
            <Link
              href={user ? "/dashboard/new" : "/register"}
              className="btn-primary text-sm sm:text-base px-6 sm:px-8 py-3 sm:py-3.5 animate-glow w-full sm:w-auto font-semibold"
            >
              <PartyPopper className="w-4 h-4 shrink-0" />
              Buat Ucapan Sekarang — Gratis
            </Link>
            {!user && (
              <Link
                href="/login"
                className="btn-secondary text-sm sm:text-base px-6 sm:px-8 py-3 sm:py-3.5 w-full sm:w-auto font-semibold"
              >
                Sudah punya akun? Masuk
              </Link>
            )}
          </div>

          {/* Card Preview Mockup */}
          <div className="relative max-w-md sm:max-w-lg mx-auto px-2 sm:px-0">
            <div className="absolute -inset-1 rounded-2xl bg-gradient-to-r from-pink-500 via-purple-500 to-amber-500 opacity-25 blur-xl" />
            <div className="relative bg-[#130d24] rounded-2xl border border-white/10 shadow-2xl overflow-hidden">
              {/* Mockup browser bar */}
              <div className="flex items-center justify-between border-b border-white/10 px-4 py-3 bg-white/[0.03] gap-2">
                <div className="flex items-center gap-1.5 shrink-0">
                  <span className="w-2.5 h-2.5 rounded-full bg-red-500/70" />
                  <span className="w-2.5 h-2.5 rounded-full bg-yellow-500/70" />
                  <span className="w-2.5 h-2.5 rounded-full bg-green-500/70" />
                </div>
                <div className="flex-1 min-w-0 text-center">
                  <span className="text-[10px] sm:text-xs text-gray-400 bg-white/5 px-3 py-1 rounded-full font-mono truncate inline-block max-w-full">
                    kadowarni.app/s/nadiacantik
                  </span>
                </div>
                <span className="inline-flex items-center gap-1 text-[10px] sm:text-xs px-2 py-0.5 rounded-full bg-pink-500/20 text-pink-300 font-medium border border-pink-500/30 shrink-0 whitespace-nowrap">
                  <Lock className="w-2.5 h-2.5" />
                  Protected
                </span>
              </div>
              {/* Mockup content */}
              <div className="px-6 sm:px-8 py-8 sm:py-10 text-center space-y-3">
                <div className="flex justify-center animate-bounce">
                  <span className="w-14 h-14 rounded-full bg-gradient-to-br from-pink-500/20 to-violet-600/20 border border-pink-500/20 flex items-center justify-center">
                    <PartyPopper className="w-7 h-7 text-pink-400" />
                  </span>
                </div>
                <p className="text-[10px] sm:text-xs uppercase tracking-widest text-pink-400 font-bold">
                  Happy Birthday
                </p>
                <h3 className="text-xl sm:text-2xl font-extrabold text-white flex items-center justify-center gap-2">
                  Nadia Safira
                  <Star className="w-4 h-4 sm:w-5 sm:h-5 text-amber-400 fill-amber-400" />
                </h3>
                <p className="text-xs sm:text-sm text-gray-300 italic max-w-xs mx-auto leading-relaxed pb-2">
                  "Semoga panjang umur, sehat selalu, dan semua impianmu di tahun ini tercapai ya!"
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Divider */}
      <div className="section-divider" />

      {/* ── How it Works ── */}
      <section className="relative z-10 w-full py-14 sm:py-18 lg:py-20 px-6 sm:px-8 lg:px-10">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-10 sm:mb-12">
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-white mb-3">
              Cara Kerjanya
            </h2>
            <p className="text-gray-400 max-w-md mx-auto text-sm sm:text-base">
              Hanya 3 langkah untuk menciptakan kenangan tak terlupakan
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 sm:gap-6">
            {steps.map((item) => (
              <div key={item.step} className="card p-6 sm:p-7 flex flex-col items-center text-center group">
                <div className="w-12 h-12 shrink-0 rounded-xl bg-pink-500/10 border border-pink-500/20 flex items-center justify-center mb-4">
                  {item.icon}
                </div>
                <span className="text-[10px] font-black text-pink-500/50 tracking-[0.2em] mb-1">{item.step}</span>
                <h3 className="text-base sm:text-lg font-bold text-white mb-2">{item.title}</h3>
                <p className="text-gray-400 text-sm leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Divider */}
      <div className="section-divider" />

      {/* ── Features Grid ── */}
      <section className="relative z-10 w-full py-14 sm:py-18 lg:py-20 px-6 sm:px-8 lg:px-10">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-10 sm:mb-12">
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-white mb-3">
              Semua yang Kamu Butuhkan
            </h2>
            <p className="text-gray-400 text-sm sm:text-base max-w-md mx-auto">
              Fitur lengkap untuk membuat kartu ucapan sempurna
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
            {features.map((f) => (
              <div key={f.title} className="card group p-6 sm:p-7 flex flex-col items-center text-center hover:border-violet-500/30 transition-colors">
                <div className="w-11 h-11 shrink-0 rounded-xl bg-violet-500/10 border border-violet-500/20 flex items-center justify-center mb-4 group-hover:bg-violet-500/15 transition-colors">
                  {f.icon}
                </div>
                <h4 className="font-bold text-white text-sm sm:text-base mb-2">{f.title}</h4>
                <p className="text-xs sm:text-sm text-gray-400 leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Divider */}
      <div className="section-divider" />

      {/* ── Final CTA ── */}
      <section className="relative z-10 w-full py-14 sm:py-18 lg:py-20 px-6 sm:px-8 lg:px-10">
        <div className="max-w-2xl mx-auto relative">
          <div className="absolute -inset-1 rounded-3xl bg-gradient-to-r from-pink-500/20 via-violet-500/20 to-pink-500/20 blur-xl" />
          <div className="relative bg-[#130d24] rounded-3xl px-6 sm:px-12 py-10 sm:py-12 text-center border border-pink-500/20 overflow-hidden">
            {/* Subtle top glow */}
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-1/2 h-px bg-gradient-to-r from-transparent via-pink-500/50 to-transparent" />

            <div className="flex justify-center mb-5 sm:mb-6 animate-float">
              <span className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-gradient-to-br from-pink-500/20 to-violet-600/20 border border-pink-500/20 flex items-center justify-center">
                <Gift className="w-7 h-7 sm:w-8 sm:h-8 text-pink-400" />
              </span>
            </div>
            <h2 className="text-xl sm:text-3xl lg:text-4xl font-extrabold text-white mb-3 leading-tight">
              Siap Bikin Ucapan Yang Berkesan?
            </h2>
            <p className="text-gray-300 text-sm sm:text-base mb-7 sm:mb-8 max-w-sm mx-auto leading-relaxed">
              Gratis, mudah, dan bisa langsung dipakai. Mulai buat dalam 2 menit.
            </p>
            <Link
              href={user ? "/dashboard/new" : "/register"}
              className="btn-primary text-sm sm:text-base px-7 sm:px-8 py-3 sm:py-3.5 inline-flex items-center gap-2 animate-glow"
            >
              <Sparkles className="w-4 h-4 shrink-0" />
              Mulai Sekarang — Gratis
              <ChevronRight className="w-4 h-4 shrink-0 opacity-70" />
            </Link>
          </div>
        </div>
      </section>

      {/* ── Footer ── */}
      <footer className="relative z-10 w-full border-t border-white/5 py-8 sm:py-10 px-6 sm:px-8 text-center">
        <p className="text-gray-500 text-xs sm:text-sm inline-flex items-center justify-center gap-1.5 flex-wrap">
          <span>© {new Date().getFullYear()} KadoWarni</span>
          <span className="text-white/10">·</span>
          <span className="inline-flex items-center gap-1">
            Dibuat dengan <Heart className="w-3.5 h-3.5 text-pink-500 fill-pink-500" />
          </span>
        </p>
      </footer>
    </main>
  );
}
