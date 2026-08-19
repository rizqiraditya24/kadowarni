import { createClient } from "@/lib/supabase/server";
import { redirect, notFound } from "next/navigation";
import { getUserPhotos, getUserStorageUsed } from "@/app/actions/photos";
import { getPageById } from "@/app/actions/pages";
import EditPageForm from "./EditPageForm";
import Link from "next/link";

interface Props {
  params: Promise<{ id: string }>;
}

export default async function EditPagePage({ params }: Props) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const [pageResult, photosResult, storageUsed] = await Promise.all([
    getPageById(id),
    getUserPhotos(),
    getUserStorageUsed(),
  ]);

  if ("error" in pageResult || !pageResult.page) {
    notFound();
  }

  const page = pageResult.page;
  const photos = ("photos" in photosResult ? photosResult.photos : null) ?? [];

  const existingPhotoIds: string[] = (page.page_photos as any[])
    .sort((a, b) => a.order_index - b.order_index)
    .map((pp: any) => pp.photo_id);

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <Link href="/dashboard" className="text-sm text-gray-500 hover:text-gray-300 transition-colors inline-flex items-center gap-1.5 mb-4">
          <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <polyline points="15 18 9 12 15 6"/>
          </svg>
          Kembali ke Dashboard
        </Link>
        <h1 className="text-2xl sm:text-3xl font-bold text-white">Edit Halaman Ucapan</h1>
        <p className="text-gray-400 mt-1 text-sm">
          Untuk: <span className="text-violet-400">{page.recipient_name}</span>
        </p>
      </div>

      <div className="card">
        <EditPageForm
          pageId={id}
          initialData={{
            recipientName: page.recipient_name,
            message: page.message,
            slug: page.slug,
          }}
          existingPhotoIds={existingPhotoIds}
          galleryPhotos={photos.map((p: any) => ({
            id: p.id,
            cloudinary_url: p.cloudinary_url,
            file_size_bytes: p.file_size_bytes,
          }))}
          storageUsedBytes={storageUsed}
        />
      </div>
    </div>
  );
}
