"use client";

import { useState, useTransition } from "react";
import { verifyPagePassword } from "@/app/actions/verify-password";
import { useRouter } from "next/navigation";
import { Lock, AlertCircle, Unlock } from "lucide-react";

interface PasswordFormProps {
  slug: string;
  recipientName?: string;
}

export default function PasswordForm({ slug, recipientName }: PasswordFormProps) {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    startTransition(async () => {
      const result = await verifyPagePassword(slug, password);
      if (result.error) {
        setError(result.error);
      } else {
        // Cookie is set by server action — refresh to re-render page server-side
        router.refresh();
      }
    });
  };

  return (
    <main className="min-h-screen flex items-center justify-center px-4 py-16 relative overflow-hidden">
      {/* Background blobs */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 right-0 w-96 h-96 bg-pink-500/15 rounded-full blur-3xl" />
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-violet-500/15 rounded-full blur-3xl" />
      </div>

      <div className="relative w-full max-w-sm text-center">
        <div className="flex justify-center mb-4 animate-float">
          <span className="w-16 h-16 rounded-3xl bg-gradient-to-br from-pink-500/20 to-violet-600/20 border border-pink-500/20 flex items-center justify-center shadow-lg shadow-pink-500/10">
            <Lock className="w-8 h-8 text-pink-400" />
          </span>
        </div>
        <h1 className="text-2xl font-black text-white mb-2">Ada Ucapan Untukmu!</h1>
        {recipientName && (
          <p className="text-violet-300 font-semibold mb-1">
            Untuk: {recipientName}
          </p>
        )}
        <p className="text-gray-400 text-sm mb-8">
          Halaman ini dilindungi password. Masukkan password dari pengirim untuk membukanya.
        </p>

        <div className="card">
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="rounded-xl p-3 bg-red-500/10 border border-red-500/30 text-sm text-red-300 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <div className="relative">
              <input
                id="page-password-input"
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Masukkan password..."
                required
                autoFocus
                className="form-input pr-12 text-center text-lg tracking-widest"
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

            <button
              type="submit"
              disabled={isPending || !password}
              id="unlock-btn"
              className="btn-primary w-full"
            >
              {isPending ? (
                <span className="flex items-center gap-2 justify-center">
                  <svg className="animate-spin w-4 h-4" viewBox="0 0 24 24" fill="none">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
                  </svg>
                  Memeriksa...
                </span>
              ) : (
                <span className="flex items-center gap-2 justify-center">
                  <Unlock className="w-4 h-4" />
                  Buka Ucapan
                </span>
              )}
            </button>
          </form>
        </div>

        <p className="text-xs text-gray-600 mt-6">
          Powered by{" "}
          <a href="/" className="text-pink-500 hover:text-pink-400 transition-colors">KadoWarni</a>
        </p>
      </div>
    </main>
  );
}
