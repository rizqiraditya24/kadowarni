import { createAdminClient } from "@/lib/supabase/admin";

export function baseSlug(name: string): string {
  return name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

function randomSuffix(): string {
  return Math.random().toString(36).substring(2, 6);
}

export async function generateUniqueSlug(recipientName: string): Promise<string> {
  const supabase = createAdminClient();
  const base = baseSlug(recipientName);

  if (!base) {
    return `ucapan-${randomSuffix()}`;
  }

  for (let i = 0; i < 10; i++) {
    const candidate = i === 0 ? base : `${base}-${randomSuffix()}`;

    const { data } = await supabase
      .from("birthday_pages")
      .select("id")
      .eq("slug", candidate)
      .single();

    if (!data) {
      return candidate;
    }
  }

  // Fallback after 10 attempts
  return `${base}-${Date.now().toString(36)}`;
}
