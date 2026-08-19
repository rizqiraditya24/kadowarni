import { cookies } from "next/headers";
import { notFound } from "next/navigation";
import { jwtVerify } from "jose";
import { createAdminClient } from "@/lib/supabase/admin";
import { sanitizeMessage } from "@/lib/sanitize";
import PasswordForm from "./PasswordForm";
import ConfettiClient from "./ConfettiClient";
import type { Metadata } from "next";
import Image from "next/image";
import { PartyPopper, Heart } from "lucide-react";

interface Props {
  params: Promise<{ slug: string }>;
}

const JWT_SECRET = new TextEncoder().encode(process.env.JWT_SECRET!);

async function verifyAccessCookie(slug: string): Promise<boolean> {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(`page_access_${slug}`)?.value;
    if (!token) return false;

    const { payload } = await jwtVerify(token, JWT_SECRET);
    return payload.slug === slug;
  } catch {
    return false;
  }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const supabase = createAdminClient();

  const { data: page } = await supabase
    .from("birthday_pages")
    .select("recipient_name")
    .eq("slug", slug)
    .single();

  if (!page) {
    return { title: "Halaman Tidak Ditemukan — KadoWarni" };
  }

  return {
    title: `Ucapan Ulang Tahun untuk ${page.recipient_name} — KadoWarni`,
    description: `Ada pesan ulang tahun spesial untuk ${page.recipient_name}. Buka dengan password dari pengirim.`,
  };
}

export default async function SlugPage({ params }: Props) {
  const { slug } = await params;
  const supabase = createAdminClient();

  // First, check if the page even exists
  const { data: pageCheck } = await supabase
    .from("birthday_pages")
    .select("id, recipient_name")
    .eq("slug", slug)
    .single();

  if (!pageCheck) {
    notFound();
  }

  // Check access cookie
  const hasAccess = await verifyAccessCookie(slug);

  if (!hasAccess) {
    // Render password gate — DO NOT fetch sensitive data
    return <PasswordForm slug={slug} recipientName={pageCheck.recipient_name} />;
  }

  // Access granted — fetch full page data with photos
  const { data: page } = await supabase
    .from("birthday_pages")
    .select(`
      id,
      recipient_name,
      message,
      slug,
      page_photos(
        order_index,
        user_photos(cloudinary_url)
      )
    `)
    .eq("slug", slug)
    .single();

  if (!page) {
    notFound();
  }

  // Sanitize HTML to prevent XSS
  const sanitizedMessage = sanitizeMessage(page.message);

  // Sort photos by order_index
  const photos = ((page.page_photos as any[]) ?? [])
    .sort((a, b) => a.order_index - b.order_index)
    .map((pp: any) => pp.user_photos?.cloudinary_url)
    .filter(Boolean);

  return (
    <>
      <ConfettiClient />
      <main className="min-h-screen px-4 py-12 sm:py-20 relative overflow-hidden">
        {/* Background blobs */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute -top-40 right-0 w-96 h-96 bg-pink-500/10 rounded-full blur-3xl animate-float" />
          <div className="absolute bottom-0 -left-40 w-96 h-96 bg-violet-500/10 rounded-full blur-3xl animate-float" style={{ animationDelay: "2s" }} />
        </div>

        <div className="relative max-w-2xl mx-auto">
          {/* Header */}
          <div className="text-center mb-10">
            <div className="flex justify-center mb-5 animate-float">
              <span className="w-16 h-16 sm:w-20 sm:h-20 rounded-3xl bg-gradient-to-br from-pink-500/20 to-violet-600/20 border border-pink-500/25 flex items-center justify-center shadow-lg shadow-pink-500/10">
                <PartyPopper className="w-8 h-8 sm:w-10 sm:h-10 text-pink-400" />
              </span>
            </div>
            <p className="text-pink-400 font-semibold tracking-wide text-sm uppercase mb-2">
              Selamat Ulang Tahun
            </p>
            <h1 className="text-3xl sm:text-4xl md:text-5xl font-black text-white leading-tight">
              {page.recipient_name}
            </h1>
          </div>

          {/* Message */}
          <div
            className="message-content text-gray-200 text-base sm:text-lg leading-relaxed mb-10 card py-8 px-6 sm:px-8"
            dangerouslySetInnerHTML={{ __html: sanitizedMessage }}
          />

          {/* Photos — swipeable carousel */}
          {photos.length > 0 && (
            <div className="mb-10">
              {photos.length === 1 ? (
                <div className="rounded-2xl overflow-hidden">
                  <Image
                    src={photos[0]}
                    alt={`Foto untuk ${page.recipient_name}`}
                    width={800}
                    height={600}
                    className="w-full object-cover rounded-2xl max-h-[70vh]"
                    priority
                  />
                </div>
              ) : (
                <div>
                  <div className="photo-carousel pb-4">
                    {photos.map((url: string, i: number) => (
                      <div key={i} className="photo-carousel-item shrink-0 w-full rounded-2xl overflow-hidden">
                        <Image
                          src={url}
                          alt={`Foto ${i + 1} untuk ${page.recipient_name}`}
                          width={800}
                          height={600}
                          className="w-full object-cover rounded-2xl max-h-[70vh]"
                          priority={i === 0}
                        />
                      </div>
                    ))}
                  </div>
                  <p className="text-center text-xs text-gray-600 mt-2">
                    Geser untuk melihat semua {photos.length} foto →
                  </p>
                </div>
              )}
            </div>
          )}

          {/* Footer */}
          <div className="text-center pt-6 border-t border-white/5">
            <p className="text-gray-500 text-xs inline-flex items-center justify-center gap-1.5">
              <span>Dibuat dengan</span>
              <Heart className="w-3.5 h-3.5 text-pink-500 fill-pink-500" />
              <span>di</span>
              <a href="/" className="text-pink-400 hover:text-pink-300 transition-colors font-medium">
                KadoWarni
              </a>
            </p>
          </div>
        </div>
      </main>
    </>
  );
}
