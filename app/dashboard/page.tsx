import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import Link from "next/link";
import { getUserPages } from "@/app/actions/pages";
import PageCardClient from "./PageCardClient";
import { FileText, Images, AlertTriangle, Sparkles, Plus } from "lucide-react";

const MAX_PAGES = 3;
const MAX_STORAGE_BYTES = 25 * 1024 * 1024;

export default async function DashboardPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const result = await getUserPages();
  const pages = ("pages" in result ? result.pages : null) ?? [];
  const totalStorageBytes = ("totalStorageBytes" in result ? result.totalStorageBytes : 0) ?? 0;
  const pageCount = pages.length;

  const storagePercent = Math.round((totalStorageBytes / MAX_STORAGE_BYTES) * 100);
  const storageMB = (totalStorageBytes / 1024 / 1024).toFixed(1);
  const canCreateMore = pageCount < MAX_PAGES;

  return (
    <div className="space-y-8">
      {/* Page title */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-white">Halaman Ucapan Saya</h1>
        <p className="text-gray-400 mt-1 text-sm">Buat dan kelola halaman ucapan ulang tahun digital</p>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="card p-5">
          <div className="flex items-start justify-between mb-3">
            <div>
              <p className="text-xs text-gray-400 font-medium uppercase tracking-wider">Halaman Ucapan</p>
              <p className="text-2xl font-black text-white mt-1">{pageCount} <span className="text-gray-500 text-sm font-normal">/ {MAX_PAGES} dibuat</span></p>
            </div>
            <div className="w-10 h-10 rounded-xl bg-pink-500/10 border border-pink-500/20 flex items-center justify-center shrink-0">
              <FileText className="w-5 h-5 text-pink-400" />
            </div>
          </div>
          <div className="h-2 bg-white/10 rounded-full overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-pink-500 to-violet-500 transition-all duration-300"
              style={{ width: `${(pageCount / MAX_PAGES) * 100}%` }}
            />
          </div>
        </div>

        <div className="card p-5">
          <div className="flex items-start justify-between mb-3">
            <div>
              <p className="text-xs text-gray-400 font-medium uppercase tracking-wider">Kuota Foto Cloud</p>
              <p className="text-2xl font-black text-white mt-1">{storageMB} <span className="text-gray-500 text-sm font-normal">MB dipakai</span></p>
            </div>
            <div className="w-10 h-10 rounded-xl bg-violet-500/10 border border-violet-500/20 flex items-center justify-center shrink-0">
              <Images className="w-5 h-5 text-violet-400" />
            </div>
          </div>
          <div className="h-2 bg-white/10 rounded-full overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-300 ${
                storagePercent > 85 ? "bg-red-500" : storagePercent > 60 ? "bg-yellow-500" : "bg-gradient-to-r from-pink-500 to-violet-500"
              }`}
              style={{ width: `${Math.min(storagePercent, 100)}%` }}
            />
          </div>
          <p className="text-xs text-gray-500 mt-2">Terpakai {storagePercent}% dari 25MB total kuota</p>
        </div>
      </div>

      {/* Create button */}
      {canCreateMore ? (
        <Link href="/dashboard/new" id="create-page-btn" className="btn-primary inline-flex gap-2 text-sm">
          <Plus className="w-4 h-4" />
          Buat Ucapan Baru
        </Link>
      ) : (
        <div className="flex flex-col sm:flex-row sm:items-center gap-3">
          <button
            disabled
            className="btn-primary opacity-40 cursor-not-allowed text-sm gap-2 inline-flex"
          >
            <Plus className="w-4 h-4" />
            Buat Ucapan Baru
          </button>
          <p className="text-sm text-yellow-400/90 flex items-center gap-1.5">
            <AlertTriangle className="w-4 h-4 shrink-0 text-yellow-400" />
            Batas {MAX_PAGES} halaman tercapai. Hapus satu untuk membuat yang baru.
          </p>
        </div>
      )}

      {/* Pages list */}
      {pages.length === 0 ? (
        <div className="card text-center py-16">
          <div className="w-14 h-14 rounded-2xl bg-pink-500/10 border border-pink-500/20 flex items-center justify-center mx-auto mb-4">
            <Sparkles className="w-7 h-7 text-pink-400" />
          </div>
          <h3 className="text-lg font-semibold text-white mb-2">Belum Ada Halaman</h3>
          <p className="text-gray-400 text-sm mb-6">
            Buat halaman ucapan pertamamu untuk seseorang yang spesial
          </p>
          <Link href="/dashboard/new" className="btn-primary text-sm inline-flex">
            Buat Sekarang
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {pages.map((page: any) => (
            <PageCardClient key={page.id} page={page} />
          ))}
        </div>
      )}
    </div>
  );
}
