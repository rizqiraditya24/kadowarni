import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { getUserPhotos, getUserStorageUsed } from "@/app/actions/photos";
import { getUserPages } from "@/app/actions/pages";
import NewPageForm from "./NewPageForm";
import Link from "next/link";
import { AlertCircle } from "lucide-react";

export default async function NewPagePage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  // Check page limit
  const pagesResult = await getUserPages();
  const pages = ("pages" in pagesResult ? pagesResult.pages : null) ?? [];

  if (pages.length >= 3) {
    return (
      <div className="text-center py-16">
        <div className="w-14 h-14 rounded-2xl bg-red-500/10 border border-red-500/20 flex items-center justify-center mx-auto mb-4">
          <AlertCircle className="w-7 h-7 text-red-400" />
        </div>
        <h2 className="text-xl font-bold text-white mb-3">Batas Halaman Tercapai</h2>
        <p className="text-gray-400 mb-6">
          Kamu sudah memiliki 3 halaman ucapan (batas maksimum). Hapus salah satu untuk membuat yang baru.
        </p>
        <Link href="/dashboard" className="btn-primary text-sm inline-flex">
          Kembali ke Dashboard
        </Link>
      </div>
    );
  }

  const [photosResult, storageUsed] = await Promise.all([
    getUserPhotos(),
    getUserStorageUsed(),
  ]);

  const photos = ("photos" in photosResult ? photosResult.photos : null) ?? [];

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <Link href="/dashboard" className="text-sm text-gray-500 hover:text-gray-300 transition-colors inline-flex items-center gap-1.5 mb-4">
          <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <polyline points="15 18 9 12 15 6"/>
          </svg>
          Kembali ke Dashboard
        </Link>
        <h1 className="text-2xl sm:text-3xl font-bold text-white">Buat Halaman Ucapan Baru</h1>
        <p className="text-gray-400 mt-1 text-sm">Isi detail ucapan untuk orang yang spesial</p>
      </div>

      <div className="card">
        <NewPageForm
          galleryPhotos={photos.map((p: any) => ({
            id: p.id,
            cloudinary_url: p.cloudinary_url,
            file_size_bytes: p.file_size_bytes,
          }))}
          storageUsedBytes={storageUsed}
        />
      </div>
    </div>
  );
}
