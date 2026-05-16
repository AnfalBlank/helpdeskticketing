"use client";

import { useState, useTransition } from "react";
import { CheckCircle2, Sparkles } from "lucide-react";
import Rating from "@/components/ui/Rating";
import { submitRatingAction } from "@/app/actions";

const QUICK_TAGS = [
  "Cepat",
  "Profesional",
  "Ramah",
  "Komunikatif",
  "Solutif",
  "Tepat waktu"
];

const LABELS = [
  "",
  "Sangat kurang",
  "Kurang",
  "Cukup",
  "Bagus",
  "Sangat bagus"
];

export default function RatingForm({
  token,
  ticketTitle,
  technicianName,
  technicianAvatar
}: {
  token: string;
  ticketTitle: string | null;
  technicianName: string | null;
  technicianAvatar: string | null;
}) {
  const [stars, setStars] = useState(0);
  const [comment, setComment] = useState("");
  const [tags, setTags] = useState<string[]>([]);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function toggleTag(t: string) {
    setTags((cur) =>
      cur.includes(t) ? cur.filter((x) => x !== t) : [...cur, t]
    );
  }

  function submit() {
    setError(null);
    if (stars === 0) {
      setError("Mohon pilih rating bintang");
      return;
    }
    startTransition(async () => {
      const r = await submitRatingAction({
        token,
        rating: stars,
        comment,
        tags
      });
      if (!r.ok) setError(r.error ?? "Gagal mengirim penilaian");
      else setSubmitted(true);
    });
  }

  if (submitted) {
    return (
      <div className="py-8 text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
          <CheckCircle2 className="h-7 w-7" />
        </div>
        <h2 className="mt-4 text-xl font-semibold">Terima kasih!</h2>
        <p className="mt-1 text-sm text-slate-500">
          Penilaian Anda membantu kami menjadi lebih baik.
        </p>
        {tags.length > 0 && (
          <div className="mt-4 flex flex-wrap justify-center gap-2">
            {tags.map((t) => (
              <span
                key={t}
                className="rounded-full bg-brand-50 px-3 py-1 text-xs font-medium text-brand-700"
              >
                {t}
              </span>
            ))}
          </div>
        )}
      </div>
    );
  }

  return (
    <>
      <div className="text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl brand-bar text-white shadow-md">
          <Sparkles className="h-6 w-6" />
        </div>
        <h1 className="mt-3 text-xl font-semibold">
          Bagaimana pelayanan kami?
        </h1>
        {ticketTitle && (
          <p className="mt-1 text-xs text-slate-500">
            Tentang: <span className="font-medium">{ticketTitle}</span>
          </p>
        )}
      </div>

      {technicianName && (
        <div className="mt-5 flex items-center justify-center gap-3 rounded-2xl bg-slate-50 p-3">
          {technicianAvatar && (
            <img
              src={technicianAvatar}
              alt={`Avatar ${technicianName}`}
              className="h-10 w-10 rounded-full object-cover"
            />
          )}
          <div className="text-left">
            <p className="text-[11px] uppercase tracking-wider text-slate-400">
              Teknisi yang menangani
            </p>
            <p className="text-sm font-semibold">{technicianName}</p>
          </div>
        </div>
      )}

      <div className="mt-6 flex justify-center">
        <Rating
          value={stars}
          size={36}
          readOnly={false}
          onChange={setStars}
        />
      </div>
      {stars > 0 && (
        <p className="mt-2 text-center text-sm font-medium text-brand-700">
          {LABELS[stars]}
        </p>
      )}

      <div className="mt-5">
        <p className="mb-2 text-xs font-semibold text-slate-700">
          Hal yang menonjol
        </p>
        <div className="flex flex-wrap gap-2">
          {QUICK_TAGS.map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => toggleTag(t)}
              className={
                "rounded-full border px-3 py-1.5 text-xs font-medium transition " +
                (tags.includes(t)
                  ? "border-brand-600 bg-brand-50 text-brand-700"
                  : "border-slate-200 bg-white text-slate-600 hover:border-slate-300")
              }
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      <textarea
        value={comment}
        onChange={(e) => setComment(e.target.value)}
        placeholder="Tulis pengalaman Anda (opsional)..."
        rows={4}
        className="mt-5 input"
      />

      {error && (
        <div className="mt-3 rounded-lg bg-rose-50 p-2 text-xs text-rose-700">
          {error}
        </div>
      )}

      <button
        disabled={pending || stars === 0}
        onClick={submit}
        className="mt-5 w-full rounded-2xl bg-brand-600 px-4 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-700 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-50"
      >
        {pending ? "Mengirim..." : "Kirim Penilaian"}
      </button>
      <p className="mt-3 text-center text-[11px] text-slate-400">
        Penilaian Anda anonim dan membantu meningkatkan layanan kami.
      </p>
    </>
  );
}
