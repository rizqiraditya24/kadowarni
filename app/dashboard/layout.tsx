import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import Link from "next/link";
import { signOut } from "@/app/actions/auth";
import { Gift, FileText, Images } from "lucide-react";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  return (
    <div className="min-h-screen">
      {/* Header */}
      <header className="sticky top-0 z-40 nav-header">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <Link href="/dashboard" className="flex items-center gap-2.5 group">
            <span className="w-8 h-8 rounded-xl bg-gradient-to-br from-pink-500 to-violet-600 flex items-center justify-center shadow-lg group-hover:scale-105 transition-transform shrink-0">
              <Gift className="w-4 h-4 text-white" />
            </span>
            <span className="text-lg font-bold gradient-text">KadoWarni</span>
          </Link>

          <div className="flex items-center gap-3">
            <span className="text-sm text-gray-500 hidden sm:block truncate max-w-40">
              {user.email}
            </span>
            <form action={signOut}>
              <button
                type="submit"
                className="btn-secondary text-sm px-4 py-2"
              >
                Keluar
              </button>
            </form>
          </div>
        </div>
      </header>

      {/* Nav tabs */}
      <div className="border-b border-white/5 bg-[#0f0a1a]/80">
        <div className="max-w-5xl mx-auto px-4 sm:px-6">
          <nav className="flex gap-1 overflow-x-auto" aria-label="Dashboard navigation">
            <Link
              href="/dashboard"
              className="shrink-0 px-4 py-3 text-sm font-medium text-gray-400 hover:text-white border-b-2 border-transparent hover:border-pink-500/50 transition-all duration-200 inline-flex items-center gap-2"
            >
              <FileText className="w-4 h-4 text-pink-400" />
              Halaman Ucapan
            </Link>
            <Link
              href="/dashboard/gallery"
              className="shrink-0 px-4 py-3 text-sm font-medium text-gray-400 hover:text-white border-b-2 border-transparent hover:border-pink-500/50 transition-all duration-200 inline-flex items-center gap-2"
            >
              <Images className="w-4 h-4 text-violet-400" />
              Galeri Saya
            </Link>
          </nav>
        </div>
      </div>

      {/* Main content */}
      <main className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
        {children}
      </main>
    </div>
  );
}
