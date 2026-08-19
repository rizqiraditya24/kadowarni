"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import dynamic from "next/dynamic";
import PhotoGalleryPicker from "@/components/photos/PhotoGalleryPicker";
import { createPage } from "@/app/actions/pages";
import { X, PartyPopper, Eye, Lock, Gift } from "lucide-react";

// Dynamically import RichTextEditor to avoid SSR issues
const RichTextEditor = dynamic(() => import("@/components/editor/RichTextEditor"), {
  ssr: false,
  loading: () => (
    <div className="rounded-xl border border-white/10 bg-white/[0.02] h-40 flex items-center justify-center">
      <span className="text-gray-500 text-sm">Memuat editor...</span>
    </div>
  ),
});

interface UserPhoto {
  id: string;
  cloudinary_url: string;
  file_size_bytes: number;
}

interface PageFormProps {
  galleryPhotos: UserPhoto[];
  storageUsedBytes: number;
}

export default function NewPageForm({ galleryPhotos: initialPhotos, storageUsedBytes: initialStorage }: PageFormProps) {
  const router = useRouter();
  const [recipientName, setRecipientName] = useState("");
  const [message, setMessage] = useState("<p></p>");
  const [pagePassword, setPagePassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [selectedPhotoIds, setSelectedPhotoIds] = useState<string[]>([]);
  const [galleryPhotos, setGalleryPhotos] = useState<UserPhoto[]>(initialPhotos);
  const [storageUsedBytes, setStorageUsedBytes] = useState(initialStorage);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [previewMode, setPreviewMode] = useState(false);

  const handleNewPhoto = (photo: UserPhoto) => {
    setGalleryPhotos((prev) => [photo, ...prev]);
    setStorageUsedBytes((prev) => prev + photo.file_size_bytes);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!recipientName.trim()) {
      setError("Nama orang yang ulang tahun wajib diisi.");
      return;
    }
    if (pagePassword.length < 4) {
      setError("Password halaman minimal 4 karakter.");
      return;
    }

    setSubmitting(true);

    const result = await createPage({
      recipientName: recipientName.trim(),
      message,
      password: pagePassword,
      photoIds: selectedPhotoIds,
    });

    setSubmitting(false);

    if ("error" in result && result.error) {
      setError(result.error);
      return;
    }

    if ("slug" in result && result.slug) {
      router.push(`/dashboard/success?slug=${result.slug}`);
    }
  };

  return (
    <>
      {/* Preview mode */}
      {previewMode && (
        <div className="fixed inset-0 z-50 bg-black/90 overflow-y-auto">
          <div className="min-h-screen flex flex-col">
            <div className="glass border-b border-white/10 px-4 py-3 flex items-center justify-between sticky top-0 z-10">
              <span className="text-sm text-gray-400">Preview Halaman</span>
              <button
                onClick={() => setPreviewMode(false)}
                className="btn-secondary text-sm px-4 py-2 inline-flex items-center gap-1.5"
              >
                <X className="w-4 h-4" />
                Tutup Preview
              </button>
            </div>

            <div className="flex-1 px-4 py-8 max-w-2xl mx-auto w-full">
              <div className="text-center mb-8">
                <div className="flex justify-center mb-4">
                  <span className="w-14 h-14 rounded-2xl bg-pink-500/10 border border-pink-500/20 flex items-center justify-center">
                    <PartyPopper className="w-7 h-7 text-pink-400" />
                  </span>
                </div>
                <h1 className="text-3xl sm:text-4xl font-black text-white mb-2">
                  Selamat Ulang Tahun
                </h1>
                <h2 className="text-2xl font-bold gradient-text">
                  {recipientName || "Nama Penerima"}
                </h2>
              </div>

              <div
                className="message-content text-gray-200 text-lg leading-relaxed mb-8 prose prose-invert max-w-none"
                dangerouslySetInnerHTML={{ __html: message }}
              />

              {selectedPhotoIds.length > 0 && (
                <div>
                  <p className="text-xs text-gray-500 mb-3 text-center">
                    {selectedPhotoIds.length} foto dipilih
                  </p>
                  <div className="photo-carousel gap-3">
                    {galleryPhotos
                      .filter((p) => selectedPhotoIds.includes(p.id))
                      .map((photo) => (
                        <div key={photo.id} className="photo-carousel-item">
                          <img
                            src={photo.cloudinary_url}
                            alt="Preview"
                            className="w-full rounded-2xl object-cover max-h-80"
                          />
                        </div>
                      ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        {error && (
          <div className="rounded-xl p-4 bg-red-500/10 border border-red-500/30 text-sm text-red-300">
            {error}
          </div>
        )}

        {/* Recipient name */}
        <div>
          <label htmlFor="recipient-name" className="block text-sm font-medium text-gray-300 mb-2">
            Nama Orang yang Ulang Tahun <span className="text-pink-400">*</span>
          </label>
          <input
            id="recipient-name"
            type="text"
            required
            value={recipientName}
            onChange={(e) => setRecipientName(e.target.value)}
            placeholder="contoh: Budi Santoso"
            className="form-input"
          />
          <p className="text-xs text-gray-500 mt-1.5">
            Nama ini akan dipakai untuk URL halaman ({recipientName ? `/${recipientName.toLowerCase().trim().replace(/\s+/g, "-")}` : "/nama-penerima"})
          </p>
        </div>

        {/* Message */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <label className="block text-sm font-medium text-gray-300">
              Pesan Ucapan <span className="text-pink-400">*</span>
            </label>
            <button
              type="button"
              onClick={() => setPreviewMode(true)}
              className="text-xs text-violet-400 hover:text-violet-300 transition-colors inline-flex items-center gap-1"
            >
              <Eye className="w-3.5 h-3.5" />
              Preview
            </button>
          </div>
          <RichTextEditor value={message} onChange={setMessage} />
        </div>

        {/* Photos */}
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">
            Foto <span className="text-gray-500 font-normal">(opsional)</span>
          </label>
          <PhotoGalleryPicker
            galleryPhotos={galleryPhotos}
            selectedPhotoIds={selectedPhotoIds}
            storageUsedBytes={storageUsedBytes}
            onSelectionChange={setSelectedPhotoIds}
            onNewPhotoUploaded={handleNewPhoto}
          />
        </div>

        {/* Page password */}
        <div>
          <label htmlFor="page-password" className="block text-sm font-medium text-gray-300 mb-2">
            Password Halaman <span className="text-pink-400">*</span>
          </label>
          <div className="relative">
            <input
              id="page-password"
              type={showPassword ? "text" : "password"}
              required
              minLength={4}
              value={pagePassword}
              onChange={(e) => setPagePassword(e.target.value)}
              placeholder="Minimal 4 karakter"
              className="form-input pr-12"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-300 transition-colors p-1"
            >
              {showPassword ? (
                <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/>
                  <line x1="1" y1="1" x2="23" y2="23"/>
                </svg>
              ) : (
                <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
                  <circle cx="12" cy="12" r="3"/>
                </svg>
              )}
            </button>
          </div>
          <p className="text-xs text-gray-500 mt-1.5 inline-flex items-center gap-1">
            <Lock className="w-3.5 h-3.5 text-gray-400 shrink-0" />
            Orang yang membuka link harus memasukkan password ini dulu
          </p>
        </div>

        {/* Submit */}
        <div className="pt-2 flex flex-col sm:flex-row gap-3">
          <button
            type="button"
            onClick={() => router.back()}
            className="btn-secondary text-sm order-2 sm:order-1"
          >
            Batal
          </button>
          <button
            type="submit"
            disabled={submitting}
            id="create-page-submit"
            className="btn-primary text-sm flex-1 order-1 sm:order-2"
          >
            {submitting ? (
              <span className="flex items-center gap-2 justify-center">
                <svg className="animate-spin w-4 h-4" viewBox="0 0 24 24" fill="none">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
                </svg>
                Menyimpan...
              </span>
            ) : (
              <span className="flex items-center gap-2 justify-center">
                <Gift className="w-4 h-4" />
                Buat Halaman Ucapan
              </span>
            )}
          </button>
        </div>
      </form>
    </>
  );
}
