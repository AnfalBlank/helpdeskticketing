import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center text-center">
      <p className="text-6xl font-bold text-brand-600">404</p>
      <h1 className="mt-2 text-xl font-semibold">Halaman tidak ditemukan</h1>
      <p className="mt-1 text-sm text-slate-500">
        Resource yang Anda cari mungkin sudah dipindahkan atau dihapus.
      </p>
      <Link
        href="/"
        className="mt-5 inline-flex items-center rounded-xl bg-brand-600 px-4 py-2 text-sm font-medium text-white hover:bg-brand-700"
      >
        Kembali ke Dashboard
      </Link>
    </div>
  );
}
