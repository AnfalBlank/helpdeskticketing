"use client";

import { useEffect } from "react";

export default function ErrorPage({
  error,
  reset
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center text-center">
      <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-50 text-rose-600">
        <span className="text-xl">!</span>
      </div>
      <h1 className="mt-3 text-xl font-semibold">Terjadi kesalahan</h1>
      <p className="mt-1 max-w-md text-sm text-slate-500">
        Maaf, ada masalah saat memuat halaman ini. Silakan coba lagi.
      </p>
      <button onClick={reset} className="btn-primary mt-5">
        Coba Lagi
      </button>
    </div>
  );
}
