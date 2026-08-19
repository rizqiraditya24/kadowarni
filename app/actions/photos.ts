"use server";

import { createClient } from "@/lib/supabase/server";
import { cloudinary, getUserFolder } from "@/lib/cloudinary";
import { revalidatePath } from "next/cache";

const MAX_STORAGE_BYTES = 25 * 1024 * 1024; // 25MB

export async function getUploadSignature() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: "Tidak terautentikasi" };

  const timestamp = Math.round(new Date().getTime() / 1000);
  const folder = getUserFolder(user.id);

  const signature = cloudinary.utils.api_sign_request(
    { timestamp, folder },
    process.env.CLOUDINARY_API_SECRET!
  );

  return {
    signature,
    timestamp,
    apiKey: process.env.CLOUDINARY_API_KEY!,
    cloudName: process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME!,
    folder,
  };
}

export async function saveUserPhoto(
  cloudinaryUrl: string,
  cloudinaryPublicId: string,
  fileSizeBytes: number,
  pageId?: string
) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: "Tidak terautentikasi" };

  // Verify storage quota
  const { data: existing } = await supabase
    .from("user_photos")
    .select("file_size_bytes")
    .eq("user_id", user.id);

  const currentUsage = existing?.reduce(
    (sum, p) => sum + (p.file_size_bytes || 0),
    0
  ) ?? 0;

  if (currentUsage + fileSizeBytes > MAX_STORAGE_BYTES) {
    return { error: `Kuota foto (25MB) akan terlampaui. Sisa: ${Math.round((MAX_STORAGE_BYTES - currentUsage) / 1024)}KB.` };
  }

  // Save photo to gallery
  const { data: photo, error: photoError } = await supabase
    .from("user_photos")
    .insert({
      user_id: user.id,
      cloudinary_url: cloudinaryUrl,
      cloudinary_public_id: cloudinaryPublicId,
      file_size_bytes: fileSizeBytes,
    })
    .select("id")
    .single();

  if (photoError) return { error: photoError.message };

  // If creating within a page context, also link to that page
  if (pageId) {
    const { count } = await supabase
      .from("page_photos")
      .select("id", { count: "exact", head: true })
      .eq("page_id", pageId);

    await supabase.from("page_photos").insert({
      page_id: pageId,
      photo_id: photo.id,
      user_id: user.id,
      order_index: count ?? 0,
    });
  }

  revalidatePath("/dashboard");
  revalidatePath("/dashboard/gallery");
  return { success: true, photoId: photo.id };
}

export async function deleteUserPhoto(photoId: string) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: "Tidak terautentikasi" };

  // Get photo details (verify ownership + get cloudinary ID)
  const { data: photo } = await supabase
    .from("user_photos")
    .select("cloudinary_public_id, user_id")
    .eq("id", photoId)
    .single();

  if (!photo || photo.user_id !== user.id) {
    return { error: "Foto tidak ditemukan atau bukan milik kamu." };
  }

  // Count pages using this photo
  const { count: pageCount } = await supabase
    .from("page_photos")
    .select("id", { count: "exact", head: true })
    .eq("photo_id", photoId);

  // Delete from Supabase (cascades to page_photos)
  const { error: dbError } = await supabase
    .from("user_photos")
    .delete()
    .eq("id", photoId)
    .eq("user_id", user.id);

  if (dbError) return { error: dbError.message };

  // Delete from Cloudinary
  try {
    await cloudinary.uploader.destroy(photo.cloudinary_public_id);
  } catch (err) {
    console.error("Failed to delete from Cloudinary:", err);
    // DB already deleted, so we continue — Cloudinary cleanup is best-effort
  }

  revalidatePath("/dashboard");
  revalidatePath("/dashboard/gallery");
  return { success: true, pagesAffected: pageCount ?? 0 };
}

export async function unlinkPhotoFromPage(pageId: string, photoId: string) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: "Tidak terautentikasi" };

  // Only delete the page_photos row — gallery (user_photos) stays intact
  const { error } = await supabase
    .from("page_photos")
    .delete()
    .eq("page_id", pageId)
    .eq("photo_id", photoId)
    .eq("user_id", user.id);

  if (error) return { error: error.message };

  revalidatePath(`/dashboard/${pageId}/edit`);
  return { success: true };
}

export async function getUserPhotos() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: "Tidak terautentikasi" };

  const { data: photos, error } = await supabase
    .from("user_photos")
    .select(`
      id,
      cloudinary_url,
      cloudinary_public_id,
      file_size_bytes,
      created_at,
      page_photos(count)
    `)
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  if (error) return { error: error.message };

  return { photos };
}

export async function getUserStorageUsed(): Promise<number> {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return 0;

  const { data } = await supabase
    .from("user_photos")
    .select("file_size_bytes")
    .eq("user_id", user.id);

  return data?.reduce((sum, p) => sum + (p.file_size_bytes || 0), 0) ?? 0;
}
