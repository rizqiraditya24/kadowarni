"use client";

import { useState, useRef } from "react";
import Image from "next/image";
import imageCompression from "browser-image-compression";
import CropModal from "./CropModal";
import { getUploadSignature, saveUserPhoto } from "@/app/actions/photos";
import { Images } from "lucide-react";

const MAX_FILE_SIZE_BYTES = 4.5 * 1024 * 1024; // 4.5MB
const MAX_STORAGE_BYTES = 25 * 1024 * 1024; // 25MB

interface UserPhoto {
  id: string;
  cloudinary_url: string;
  file_size_bytes: number;
}

interface PhotoGalleryPickerProps {
  galleryPhotos: UserPhoto[];
  selectedPhotoIds: string[];
  storageUsedBytes: number;
  onSelectionChange: (ids: string[]) => void;
  onNewPhotoUploaded: (photo: UserPhoto) => void;
  pageId?: string; // Set when editing existing page
}

export default function PhotoGalleryPicker({
  galleryPhotos,
  selectedPhotoIds,
  storageUsedBytes,
  onSelectionChange,
  onNewPhotoUploaded,
  pageId,
}: PhotoGalleryPickerProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [pendingFile, setPendingFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [uploadProgress, setUploadProgress] = useState(0);

  const storagePercent = Math.round((storageUsedBytes / MAX_STORAGE_BYTES) * 100);
  const storageMB = (storageUsedBytes / 1024 / 1024).toFixed(1);
  const remainingBytes = MAX_STORAGE_BYTES - storageUsedBytes;

  const togglePhoto = (id: string) => {
    if (selectedPhotoIds.includes(id)) {
      onSelectionChange(selectedPhotoIds.filter((x) => x !== id));
    } else {
      onSelectionChange([...selectedPhotoIds, id]);
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadError(null);
    setPendingFile(file);
    // Reset input so same file can be selected again
    e.target.value = "";
  };

  const handleCropConfirm = async (croppedBlob: Blob) => {
    setUploadError(null);
    setIsUploading(true);
    setUploadProgress(10);

    try {
      let uploadBlob = croppedBlob;

      // Compress if over limit
      if (croppedBlob.size > MAX_FILE_SIZE_BYTES) {
        setUploadProgress(20);
        const compressed = await imageCompression(
          new File([croppedBlob], "photo.jpg", { type: "image/jpeg" }),
          {
            maxSizeMB: 4.5,
            maxWidthOrHeight: 1920,
            useWebWorker: true,
          }
        );
        uploadBlob = compressed;
      }

      setUploadProgress(35);

      // Check quota
      if (storageUsedBytes + uploadBlob.size > MAX_STORAGE_BYTES) {
        const remainingMB = (remainingBytes / 1024 / 1024).toFixed(1);
        throw new Error(`Kuota foto tidak cukup. Sisa: ${remainingMB}MB. Hapus foto lama untuk menambah ruang.`);
      }

      setUploadProgress(45);

      // Get signed upload params from server
      const sigResult = await getUploadSignature();
      if ("error" in sigResult) throw new Error(sigResult.error);

      setUploadProgress(55);

      // Direct upload to Cloudinary
      const formData = new FormData();
      formData.append("file", uploadBlob, "photo.jpg");
      formData.append("api_key", sigResult.apiKey);
      formData.append("timestamp", sigResult.timestamp.toString());
      formData.append("signature", sigResult.signature);
      formData.append("folder", sigResult.folder);

      const uploadRes = await fetch(
        `https://api.cloudinary.com/v1_1/${sigResult.cloudName}/image/upload`,
        { method: "POST", body: formData }
      );

      if (!uploadRes.ok) throw new Error("Upload ke Cloudinary gagal.");

      const cloudinaryData = await uploadRes.json();
      setUploadProgress(85);

      // Save metadata to Supabase
      const saveResult = await saveUserPhoto(
        cloudinaryData.secure_url,
        cloudinaryData.public_id,
        cloudinaryData.bytes,
        pageId
      );

      if ("error" in saveResult) throw new Error(saveResult.error);

      setUploadProgress(100);

      // Notify parent of new photo
      const newPhoto: UserPhoto = {
        id: saveResult.photoId!,
        cloudinary_url: cloudinaryData.secure_url,
        file_size_bytes: cloudinaryData.bytes,
      };

      onNewPhotoUploaded(newPhoto);
      onSelectionChange([...selectedPhotoIds, newPhoto.id]);
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : "Upload gagal.");
    } finally {
      setIsUploading(false);
      setPendingFile(null);
      setUploadProgress(0);
    }
  };

  return (
    <div className="space-y-4">
      {/* Storage quota indicator */}
      <div className="glass rounded-xl p-4">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm text-gray-400">Kuota Foto Akun</span>
          <span className="text-sm font-medium text-white">
            {storageMB}MB <span className="text-gray-500">/ 25MB</span>
          </span>
        </div>
        <div className="h-2 bg-white/10 rounded-full overflow-hidden">
          <div
            className={`h-full rounded-full transition-all duration-300 ${
              storagePercent > 85
                ? "bg-red-500"
                : storagePercent > 60
                ? "bg-yellow-500"
                : "bg-gradient-to-r from-pink-500 to-violet-500"
            }`}
            style={{ width: `${Math.min(storagePercent, 100)}%` }}
          />
        </div>
        <p className="text-xs text-gray-500 mt-1.5">
          Sisa {((remainingBytes) / 1024 / 1024).toFixed(1)}MB
        </p>
      </div>

      {/* Upload button */}
      <div>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={handleFileSelect}
          className="hidden"
        />
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          disabled={isUploading || remainingBytes <= 0}
          className="btn-secondary w-full gap-2 text-sm"
        >
          <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
            <polyline points="17 8 12 3 7 8"/>
            <line x1="12" y1="3" x2="12" y2="15"/>
          </svg>
          Upload Foto Baru
        </button>
      </div>

      {/* Upload progress */}
      {isUploading && (
        <div className="glass rounded-xl p-4">
          <div className="flex items-center gap-3 mb-2">
            <svg className="animate-spin w-4 h-4 text-pink-400 shrink-0" viewBox="0 0 24 24" fill="none">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
            </svg>
            <span className="text-sm text-gray-300">Mengupload foto... {uploadProgress}%</span>
          </div>
          <div className="h-1.5 bg-white/10 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-pink-500 to-violet-500 rounded-full transition-all duration-300"
              style={{ width: `${uploadProgress}%` }}
            />
          </div>
        </div>
      )}

      {/* Error alert */}
      {uploadError && (
        <div className="rounded-xl p-3 bg-red-500/10 border border-red-500/30 text-sm text-red-300">
          {uploadError}
        </div>
      )}

      {/* Gallery grid */}
      {galleryPhotos.length === 0 ? (
        <div className="rounded-xl border border-dashed border-white/15 p-8 text-center">
          <div className="w-12 h-12 rounded-2xl bg-violet-500/10 border border-violet-500/20 flex items-center justify-center mx-auto mb-3">
            <Images className="w-6 h-6 text-violet-400" />
          </div>
          <p className="text-gray-400 text-sm">Belum ada foto di galeri.</p>
          <p className="text-gray-500 text-xs mt-1">Upload foto baru untuk mulai.</p>
        </div>
      ) : (
        <div>
          <p className="text-xs text-gray-500 mb-3">
            Pilih dari galeri ({selectedPhotoIds.length} dipilih)
          </p>
          <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
            {galleryPhotos.map((photo) => {
              const isSelected = selectedPhotoIds.includes(photo.id);
              return (
                <button
                  key={photo.id}
                  type="button"
                  onClick={() => togglePhoto(photo.id)}
                  className={`relative aspect-square rounded-xl overflow-hidden transition-all duration-200 ${
                    isSelected
                      ? "ring-2 ring-pink-500 ring-offset-2 ring-offset-[#0f0a1a]"
                      : "opacity-70 hover:opacity-100"
                  }`}
                >
                  <Image
                    src={photo.cloudinary_url}
                    alt="Gallery photo"
                    fill
                    className="object-cover"
                    sizes="(max-width: 640px) 33vw, 25vw"
                  />
                  {isSelected && (
                    <div className="absolute inset-0 bg-pink-500/20 flex items-center justify-center">
                      <div className="bg-pink-500 rounded-full w-6 h-6 flex items-center justify-center">
                        <svg className="w-4 h-4 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                          <polyline points="20 6 9 17 4 12"/>
                        </svg>
                      </div>
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Crop modal */}
      {pendingFile && (
        <CropModal
          imageFile={pendingFile}
          onConfirm={handleCropConfirm}
          onCancel={() => setPendingFile(null)}
        />
      )}
    </div>
  );
}
