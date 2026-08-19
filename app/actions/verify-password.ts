"use server";

import { createAdminClient } from "@/lib/supabase/admin";
import bcryptjs from "bcryptjs";
import { SignJWT } from "jose";
import { cookies } from "next/headers";

const JWT_SECRET = new TextEncoder().encode(process.env.JWT_SECRET!);
const COOKIE_EXPIRY_SECONDS = 2 * 60 * 60; // 2 hours

export async function verifyPagePassword(slug: string, password: string) {
  const supabase = createAdminClient();

  // Fetch page data via admin client (bypasses RLS — intentional)
  const { data: page, error } = await supabase
    .from("birthday_pages")
    .select("id, password_hash")
    .eq("slug", slug)
    .single();

  if (error || !page) {
    return { error: "Halaman tidak ditemukan." };
  }

  const isMatch = await bcryptjs.compare(password, page.password_hash);

  if (!isMatch) {
    return { error: "Password salah, coba lagi." };
  }

  // Create JWT token
  const token = await new SignJWT({ pageId: page.id, slug })
    .setProtectedHeader({ alg: "HS256" })
    .setExpirationTime(`${COOKIE_EXPIRY_SECONDS}s`)
    .setIssuedAt()
    .sign(JWT_SECRET);

  // Set httpOnly cookie
  const cookieStore = await cookies();
  cookieStore.set(`page_access_${slug}`, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: COOKIE_EXPIRY_SECONDS,
    path: `/${slug}`,
  });

  return { success: true };
}
