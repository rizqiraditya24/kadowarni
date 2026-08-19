"use client";

import { useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { deleteUserPhoto } from "@/app/actions/photos";
import { Images, AlertTriangle } from "lucide-react";

interface Photo {
  id: string;
  cloudinary_url: string;
  file_size_bytes: number;
  created_at: string;
  page_photos: { count: number }[];
}

interface GalleryClientProps {
  photos: Photo[];
  storageUsedBytes: number;
}

const MAX_STORAGE_BYTES = 25 * 1024 * 1024;

export default function GalleryClient({ photos: initialPhotos, storageUsedBytes }: GalleryClientProps) {
  const router = useRouter();
  const [photos, setPhotos] = useState(initialPhotos);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [confirmId, setConfirmId] = useState<string | null>(null);

  const storagePercent = Math.round((storageUsedBytes / MAX_STORAGE_BYTES) * 100);
  const storageMB = (storageUsedBytes / 1024 / 1024).toFixed(1);

  const handleDelete = async (photo: Photo) => {
    const usedInPages = photo.page_photos?.[0]?.count ?? 0;

    if (confirmId !== photo.id) {
      setConfirmId(photo.id);
      return;
    }

    setDeletingId(photo.id);
    const result = await deleteUserPhoto(photo.id);

    if ("error" in result && result.error) {
      alert(result.error);
    } else {
      setPhotos((prev) => prev.filter((p) => p.id !== photo.id));
      router.refresh();
    }

    setDeletingId(null);
    setConfirmId(null);
  };

  if (photos.length === 0) {
    return (
      <div className="card text-center py-16">
        <div className="w-14 h-14 rounded-2xl bg-violet-500/10 border border-violet-500/20 flex items-center justify-center mx-auto mb-4">
          <Images className="w-7 h-7 text-violet-400" />
        </div>
        <h3 className="text-lg font-semibold text-white mb-2">Galeri Kosong</h3>
        <p className="text-gray-400 text-sm">
          Upload foto saat membuat atau mengedit halaman ucapan
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Storage indicator */}
      <div className="glass rounded-xl p-4">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm font-medium text-white">Kuota Foto Terpakai</span>
          <span className="text-sm text-gray-400">{storageMB}MB / 25MB</span>
        </div>
        <div className="h-2 bg-white/10 rounded-full overflow-hidden">
          <div
            className={`h-full rounded-full transition-all ${
              storagePercent > 85 ? "bg-red-500" : storagePercent > 60 ? "bg-yellow-500" : "bg-gradient-to-r from-pink-500 to-violet-500"
            }`}
            style={{ width: `${Math.min(storagePercent, 100)}%` }}
          />
        </div>
        <p className="text-xs text-gray-500 mt-1.5">{photos.length} foto tersimpan</p>
      </div>

      {/* Photo grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
        {photos.map((photo) => {
          const usedInPages = photo.page_photos?.[0]?.count ?? 0;
          const sizeMB = (photo.file_size_bytes / 1024 / 1024).toFixed(2);
          const isDeleting = deletingId === photo.id;
          const isConfirming = confirmId === photo.id;

          return (
            <div key={photo.id} className="group relative rounded-xl overflow-hidden bg-white/5 border border-white/10 hover:border-violet-500/40 transition-all duration-200">
              {/* Thumbnail */}
              <div className="relative aspect-square">
                <Image
                  src={photo.cloudinary_url}
                  alt="Gallery photo"
                  fill
                  className="object-cover"
                  sizes="(max-width: 640px) 50vw, (max-width: 768px) 33vw, 25vw"
                />
              </div>

              {/* Info overlay */}
              <div className="p-2">
                <p className="text-xs text-gray-500">{sizeMB}MB</p>
                {usedInPages > 0 && (
                  <p className="text-xs text-violet-400">Dipakai di {usedInPages} halaman</p>
                )}
              </div>

              {/* Delete actions */}
              <div className="p-2 pt-0">
                {isConfirming ? (
                  <div className="space-y-1">
                    {usedInPages > 0 && (
                      <p className="text-xs text-yellow-400 flex items-center gap-1">
                        <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                        Foto ini dipakai di {usedInPages} halaman!
                      </p>
                    )}
                    <div className="flex gap-1">
                      <button
                        onClick={() => handleDelete(photo)}
                        disabled={isDeleting}
                        className="flex-1 text-xs bg-red-500/20 text-red-400 border border-red-500/30 rounded-lg py-1.5 hover:bg-red-500/30 transition-colors"
                      >
                        {isDeleting ? "..." : "Hapus"}
                      </button>
                      <button
                        onClick={() => setConfirmId(null)}
                        className="flex-1 text-xs btn-secondary py-1.5 text-xs px-2"
                      >
                        Batal
                      </button>
                    </div>
                  </div>
                ) : (
                  <button
                    onClick={() => handleDelete(photo)}
                    className="w-full text-xs text-red-400/70 hover:text-red-400 border border-red-500/10 hover:border-red-500/30 rounded-lg py-1.5 transition-all"
                  >
                    Hapus
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
