"use server";

import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { generateUniqueSlug } from "@/lib/slug";
import bcryptjs from "bcryptjs";
import { revalidatePath } from "next/cache";

const MAX_PAGES = 3;

export interface CreatePageData {
  recipientName: string;
  message: string; // HTML from Tiptap
  password: string;
  photoIds: string[]; // IDs from user_photos table
}

export interface UpdatePageData {
  recipientName: string;
  message: string;
  password?: string; // Optional — only update if provided
  photoIds: string[];
}

export async function getUserPages() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: "Tidak terautentikasi" };

  const { data: pages, error } = await supabase
    .from("birthday_pages")
    .select(`
      id,
      slug,
      recipient_name,
      created_at,
      updated_at,
      page_photos(count)
    `)
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  if (error) return { error: error.message };

  // Get total storage used
  const { data: storageData } = await supabase
    .from("user_photos")
    .select("file_size_bytes")
    .eq("user_id", user.id);

  const totalStorageBytes = storageData?.reduce(
    (sum, p) => sum + (p.file_size_bytes || 0),
    0
  ) ?? 0;

  return { pages, totalStorageBytes, pageCount: pages?.length ?? 0 };
}

export async function createPage(data: CreatePageData) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: "Tidak terautentikasi" };

  // Check page limit
  const { count } = await supabase
    .from("birthday_pages")
    .select("id", { count: "exact", head: true })
    .eq("user_id", user.id);

  if ((count ?? 0) >= MAX_PAGES) {
    return { error: `Kamu sudah mencapai batas ${MAX_PAGES} halaman ucapan.` };
  }

  // Validate password length
  if (data.password.length < 4) {
    return { error: "Password halaman minimal 4 karakter." };
  }

  // Generate unique slug
  const slug = await generateUniqueSlug(data.recipientName);

  // Hash password
  const passwordHash = await bcryptjs.hash(data.password, 10);

  // Insert birthday page
  const { data: page, error: pageError } = await supabase
    .from("birthday_pages")
    .insert({
      user_id: user.id,
      slug,
      recipient_name: data.recipientName,
      message: data.message,
      password_hash: passwordHash,
    })
    .select("id, slug")
    .single();

  if (pageError) return { error: pageError.message };

  // Link photos to page
  if (data.photoIds.length > 0) {
    const pagePhotos = data.photoIds.map((photoId, index) => ({
      page_id: page.id,
      photo_id: photoId,
      user_id: user.id,
      order_index: index,
    }));

    const { error: photosError } = await supabase
      .from("page_photos")
      .insert(pagePhotos);

    if (photosError) return { error: photosError.message };
  }

  revalidatePath("/dashboard");
  return { success: true, slug: page.slug, pageId: page.id };
}

export async function updatePage(pageId: string, data: UpdatePageData) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: "Tidak terautentikasi" };

  // Build update object
  const updateData: Record<string, string> = {
    recipient_name: data.recipientName,
    message: data.message,
    updated_at: new Date().toISOString(),
  };

  if (data.password) {
    if (data.password.length < 4) {
      return { error: "Password halaman minimal 4 karakter." };
    }
    updateData.password_hash = await bcryptjs.hash(data.password, 10);
  }

  const { error: pageError } = await supabase
    .from("birthday_pages")
    .update(updateData)
    .eq("id", pageId)
    .eq("user_id", user.id);

  if (pageError) return { error: pageError.message };

  // Replace all page_photos for this page
  await supabase
    .from("page_photos")
    .delete()
    .eq("page_id", pageId)
    .eq("user_id", user.id);

  if (data.photoIds.length > 0) {
    const pagePhotos = data.photoIds.map((photoId, index) => ({
      page_id: pageId,
      photo_id: photoId,
      user_id: user.id,
      order_index: index,
    }));

    const { error: photosError } = await supabase
      .from("page_photos")
      .insert(pagePhotos);

    if (photosError) return { error: photosError.message };
  }

  revalidatePath("/dashboard");
  revalidatePath(`/dashboard/${pageId}/edit`);
  return { success: true };
}

export async function deletePage(pageId: string) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: "Tidak terautentikasi" };

  // This cascades to page_photos — but user_photos are NOT deleted (photos stay in gallery)
  const { error } = await supabase
    .from("birthday_pages")
    .delete()
    .eq("id", pageId)
    .eq("user_id", user.id);

  if (error) return { error: error.message };

  revalidatePath("/dashboard");
  return { success: true };
}

export async function getPageById(pageId: string) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: "Tidak terautentikasi" };

  const { data: page, error } = await supabase
    .from("birthday_pages")
    .select(`
      id,
      slug,
      recipient_name,
      message,
      created_at,
      page_photos(
        id,
        order_index,
        photo_id,
        user_photos(id, cloudinary_url, file_size_bytes)
      )
    `)
    .eq("id", pageId)
    .eq("user_id", user.id)
    .single();

  if (error) return { error: error.message };
  return { page };
}
