"use client";

import { useState } from "react";
import Link from "next/link";
import { deletePage } from "@/app/actions/pages";
import { useRouter } from "next/navigation";
import { PartyPopper, X } from "lucide-react";

interface PageCardProps {
  page: {
    id: string;
    slug: string;
    recipient_name: string;
    created_at: string;
  };
}

export default function PageCardClient({ page }: PageCardProps) {
  const router = useRouter();
  const [copied, setCopied] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const pageUrl = typeof window !== "undefined"
    ? `${window.location.origin}/${page.slug}`
    : `/${page.slug}`;

  const copyLink = async () => {
    await navigator.clipboard.writeText(pageUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDelete = async () => {
    if (!confirmDelete) {
      setConfirmDelete(true);
      return;
    }

    setDeleting(true);
    const result = await deletePage(page.id);
    if ("error" in result) {
      alert(result.error);
    }
    setDeleting(false);
    setConfirmDelete(false);
    router.refresh();
  };

  const createdAt = new Date(page.created_at).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  return (
    <div className="card hover:border-violet-500/30 transition-all duration-300 group">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2.5 mb-1.5">
            <span className="w-8 h-8 rounded-lg bg-pink-500/10 border border-pink-500/20 flex items-center justify-center shrink-0">
              <PartyPopper className="w-4 h-4 text-pink-400" />
            </span>
            <h3 className="text-lg font-bold text-white truncate">{page.recipient_name}</h3>
          </div>
          <div className="flex flex-wrap items-center gap-2 sm:gap-3 text-xs sm:text-sm text-gray-400">
            <span>Dibuat {createdAt}</span>
            <span>·</span>
            <a
              href={`/${page.slug}`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-pink-400 hover:text-pink-300 font-medium transition-colors truncate max-w-[180px] sm:max-w-[240px]"
            >
              /{page.slug}
            </a>
          </div>
        </div>

        {/* Actions */}
        <div className="flex flex-wrap items-center gap-2 shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-white/5">
          {/* Copy link */}
          <button
            onClick={copyLink}
            title="Salin link"
            className={`btn-secondary text-xs px-3 py-2 gap-1.5 ${copied ? "text-emerald-400 border-emerald-500/40" : ""}`}
          >
            {copied ? (
              <>
                <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <polyline points="20 6 9 17 4 12"/>
                </svg>
                Disalin!
              </>
            ) : (
              <>
                <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <rect x="9" y="9" width="13" height="13" rx="2" ry="2"/>
                  <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>
                </svg>
                Link
              </>
            )}
          </button>

          {/* Edit */}
          <Link
            href={`/dashboard/${page.id}/edit`}
            className="btn-secondary text-xs px-3 py-2 gap-1.5"
          >
            <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
              <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
            </svg>
            Edit
          </Link>

          {/* Delete */}
          {confirmDelete ? (
            <div className="flex items-center gap-1">
              <button
                onClick={handleDelete}
                disabled={deleting}
                className="btn-danger text-xs px-3 py-2"
              >
                {deleting ? "..." : "Yakin?"}
              </button>
              <button
                onClick={() => setConfirmDelete(false)}
                className="btn-secondary text-xs px-2 py-2"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          ) : (
            <button
              onClick={handleDelete}
              title="Hapus halaman"
              className="text-gray-500 hover:text-red-400 transition-colors p-2 rounded-lg hover:bg-red-500/10"
            >
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <polyline points="3 6 5 6 21 6"/>
                <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/>
                <path d="M10 11v6M14 11v6"/>
                <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/>
              </svg>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
