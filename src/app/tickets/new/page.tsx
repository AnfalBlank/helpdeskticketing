"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { ArrowLeft, Sparkles, UploadCloud } from "lucide-react";
import PageHeader from "@/components/ui/PageHeader";
import { cn } from "@/lib/utils";
import { createTicketAction } from "@/app/actions";

const PRIORITIES = ["Low", "Medium", "High", "Critical"] as const;

export default function NewTicketPage() {
  const [priority, setPriority] =
    useState<(typeof PRIORITIES)[number]>("Medium");
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  function onSubmit(formData: FormData) {
    setError(null);
    formData.set("priority", priority);
    startTransition(async () => {
      const r = await createTicketAction(formData);
      // createTicketAction redirects on success. If we got here it failed.
      if (r && !r.ok) setError(r.error ?? "Gagal membuat ticket.");
    });
  }

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <Link
        href="/tickets"
        className="inline-flex items-center gap-1 text-sm text-slate-500 hover:text-slate-800"
      >
        <ArrowLeft className="h-4 w-4" /> Kembali
      </Link>

      <PageHeader
        title="Buat Ticket Baru"
        description="Isi detail issue, sistem akan otomatis merekomendasikan teknisi terbaik."
      />

      <form action={onSubmit} className="card space-y-5 p-5">
        {error && (
          <div className="rounded-lg bg-rose-50 p-3 text-xs text-rose-700">
            {error}
          </div>
        )}

        <Field label="Customer" required>
          <input
            name="customerName"
            required
            placeholder="Nama customer / perusahaan"
            className="input"
          />
        </Field>

        <Field label="Judul Issue" required>
          <input
            name="title"
            required
            placeholder="Contoh: Internet tidak bisa diakses"
            className="input"
          />
        </Field>

        <Field label="Deskripsi" required>
          <textarea
            name="description"
            required
            rows={4}
            placeholder="Jelaskan masalah secara detail..."
            className="input"
          />
        </Field>

        <div className="grid gap-5 md:grid-cols-2">
          <Field label="Kategori">
            <select name="category" className="input" defaultValue="Networking">
              <option>Networking</option>
              <option>CCTV</option>
              <option>Server</option>
              <option>Hardware</option>
              <option>Email</option>
              <option>Access Control</option>
              <option>Other</option>
            </select>
          </Field>
          <Field label="Channel">
            <select name="channel" className="input" defaultValue="Web">
              <option>Web</option>
              <option>WhatsApp</option>
              <option>Email</option>
              <option>Phone</option>
            </select>
          </Field>
        </div>

        <Field label="Prioritas">
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {PRIORITIES.map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => setPriority(p)}
                className={cn(
                  "rounded-xl border px-3 py-2.5 text-sm font-medium transition active:scale-[0.98]",
                  priority === p
                    ? "border-brand-600 bg-brand-50 text-brand-700"
                    : "border-slate-200 bg-white text-slate-600 hover:border-slate-300"
                )}
              >
                {p}
              </button>
            ))}
          </div>
        </Field>

        <Field label="Lampiran">
          <label className="flex cursor-pointer flex-col items-center justify-center gap-1 rounded-xl border-2 border-dashed border-slate-200 bg-slate-50 px-4 py-8 text-center transition hover:bg-slate-100">
            <UploadCloud className="h-6 w-6 text-slate-400" />
            <p className="text-sm font-medium">Klik untuk upload</p>
            <p className="text-xs text-slate-500">PNG, JPG, PDF (max 10MB)</p>
            <input type="file" className="hidden" />
          </label>
          <p className="mt-1 text-[11px] text-slate-400">
            Catatan: penyimpanan file belum aktif di tahap ini.
          </p>
        </Field>

        <div className="rounded-xl bg-brand-50/60 p-3 text-xs text-brand-800">
          <p className="flex items-center gap-1.5 font-semibold">
            <Sparkles className="h-3.5 w-3.5" /> Auto Recommendation
          </p>
          <p className="mt-0.5">
            Sistem akan menyarankan teknisi sesuai skill, availability, dan
            performa.
          </p>
        </div>

        <div className="flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:justify-end">
          <Link href="/tickets" className="btn-secondary">
            Batal
          </Link>
          <button type="submit" className="btn-primary" disabled={pending}>
            {pending ? "Menyimpan..." : "Submit Ticket"}
          </button>
        </div>
      </form>
    </div>
  );
}

function Field({
  label,
  required,
  children
}: {
  label: string;
  required?: boolean;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-xs font-semibold text-slate-700">
        {label}
        {required && <span className="ml-0.5 text-rose-500">*</span>}
      </span>
      {children}
    </label>
  );
}
