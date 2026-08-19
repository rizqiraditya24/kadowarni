import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { getUserPhotos, getUserStorageUsed } from "@/app/actions/photos";
import GalleryClient from "./GalleryClient";

export default async function GalleryPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const [photosResult, storageUsed] = await Promise.all([
    getUserPhotos(),
    getUserStorageUsed(),
  ]);

  const photos = ("photos" in photosResult ? photosResult.photos : null) ?? [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-white">Galeri Foto Saya</h1>
        <p className="text-gray-400 mt-1 text-sm">
          Semua foto yang pernah kamu upload. Foto bisa dipakai di beberapa halaman ucapan.
        </p>
      </div>

      <GalleryClient photos={photos} storageUsedBytes={storageUsed} />
    </div>
  );
}
