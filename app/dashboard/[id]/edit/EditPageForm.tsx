"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import dynamic from "next/dynamic";
import PhotoGalleryPicker from "@/components/photos/PhotoGalleryPicker";
import { updatePage } from "@/app/actions/pages";
import { CheckCircle2 } from "lucide-react";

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

interface EditPageFormProps {
  pageId: string;
  initialData: {
    recipientName: string;
    message: string;
    slug: string;
  };
  existingPhotoIds: string[];
  galleryPhotos: UserPhoto[];
  storageUsedBytes: number;
}

export default function EditPageForm({
  pageId,
  initialData,
  existingPhotoIds,
  galleryPhotos: initialPhotos,
  storageUsedBytes: initialStorage,
}: EditPageFormProps) {
  const router = useRouter();
  const [recipientName, setRecipientName] = useState(initialData.recipientName);
  const [message, setMessage] = useState(initialData.message);
  const [pagePassword, setPagePassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [selectedPhotoIds, setSelectedPhotoIds] = useState<string[]>(existingPhotoIds);
  const [galleryPhotos, setGalleryPhotos] = useState<UserPhoto[]>(initialPhotos);
  const [storageUsedBytes, setStorageUsedBytes] = useState(initialStorage);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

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

    if (pagePassword && pagePassword.length < 4) {
      setError("Password baru minimal 4 karakter.");
      return;
    }

    setSubmitting(true);

    const result = await updatePage(pageId, {
      recipientName: recipientName.trim(),
      message,
      password: pagePassword || undefined,
      photoIds: selectedPhotoIds,
    });

    setSubmitting(false);

    if ("error" in result && result.error) {
      setError(result.error);
      return;
    }

    setSuccess(true);
    setTimeout(() => {
      router.push("/dashboard");
    }, 1500);
  };

  if (success) {
    return (
      <div className="text-center py-8">
        <div className="w-14 h-14 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center mx-auto mb-3">
          <CheckCircle2 className="w-7 h-7 text-emerald-400" />
        </div>
        <p className="text-green-400 font-medium">Halaman berhasil diperbarui!</p>
        <p className="text-gray-500 text-sm mt-1">Mengarahkan ke dashboard...</p>
      </div>
    );
  }

  return (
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
          Slug URL tidak berubah saat edit: /{initialData.slug}
        </p>
      </div>

      {/* Message */}
      <div>
        <label className="block text-sm font-medium text-gray-300 mb-2">
          Pesan Ucapan <span className="text-pink-400">*</span>
        </label>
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
          pageId={pageId}
        />
      </div>

      {/* Page password (optional on edit) */}
      <div>
        <label htmlFor="page-password" className="block text-sm font-medium text-gray-300 mb-2">
          Ubah Password Halaman{" "}
          <span className="text-gray-500 font-normal">(kosongkan jika tidak ingin ubah)</span>
        </label>
        <div className="relative">
          <input
            id="page-password"
            type={showPassword ? "text" : "password"}
            value={pagePassword}
            onChange={(e) => setPagePassword(e.target.value)}
            placeholder="Password baru (min. 4 karakter)"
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
          ) : "Simpan Perubahan"}
        </button>
      </div>
    </form>
  );
}
