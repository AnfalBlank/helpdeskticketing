import RatingForm from "./RatingForm";
import {
  findActiveRatingToken,
  getTechnician,
  getTicket
} from "@/lib/repo";
import { Headset, AlertTriangle } from "lucide-react";
import Link from "next/link";

export const dynamic = "force-dynamic";

export default async function RatingPage({
  params
}: {
  params: { token: string };
}) {
  const tokenRow = await findActiveRatingToken(params.token);
  const used = tokenRow && Number(tokenRow.is_used) === 1;
  const expired =
    tokenRow &&
    new Date(String(tokenRow.expires_at)).getTime() < Date.now();

  let ticketTitle: string | null = null;
  let technicianName: string | null = null;
  let technicianAvatar: string | null = null;
  if (tokenRow && !used && !expired) {
    const t = await getTicket(String(tokenRow.ticket_id));
    if (t) {
      ticketTitle = t.title;
      if (t.assignedTo) {
        const tech = await getTechnician(t.assignedTo);
        if (tech) {
          technicianName = tech.name;
          technicianAvatar = tech.avatar;
        }
      }
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-brand-50 via-white to-violet-50 px-4 py-10">
      <div className="mx-auto w-full max-w-md">
        <Link
          href="/"
          className="mb-6 flex items-center justify-center gap-2"
        >
          <div className="flex h-9 w-9 items-center justify-center rounded-xl brand-bar text-white shadow-sm">
            <Headset className="h-5 w-5" />
          </div>
          <p className="text-sm font-semibold tracking-tight">FieldOps</p>
        </Link>

        <div className="rounded-3xl border border-white/60 bg-white p-6 shadow-soft">
          {!tokenRow ? (
            <InvalidState
              title="Link tidak valid"
              description="Link rating yang Anda gunakan tidak ditemukan di sistem."
            />
          ) : used ? (
            <InvalidState
              title="Link sudah digunakan"
              description="Token rating ini sudah dipakai sebelumnya. Terima kasih atas penilaian Anda!"
            />
          ) : expired ? (
            <InvalidState
              title="Link kadaluarsa"
              description="Link rating sudah lewat masa berlakunya. Silakan minta link baru ke admin."
            />
          ) : (
            <RatingForm
              token={params.token}
              ticketTitle={ticketTitle}
              technicianName={technicianName}
              technicianAvatar={technicianAvatar}
            />
          )}
        </div>
      </div>
    </div>
  );
}

function InvalidState({
  title,
  description
}: {
  title: string;
  description: string;
}) {
  return (
    <div className="py-6 text-center">
      <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-50 text-amber-600">
        <AlertTriangle className="h-7 w-7" />
      </div>
      <h2 className="mt-4 text-xl font-semibold">{title}</h2>
      <p className="mt-1 text-sm text-slate-500">{description}</p>
    </div>
  );
}
