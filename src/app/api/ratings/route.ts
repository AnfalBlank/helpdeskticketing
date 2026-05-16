import { NextResponse } from "next/server";
import {
  createRating,
  findActiveRatingToken,
  markTokenUsed
} from "@/lib/repo";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    if (!body?.token || !body?.rating) {
      return NextResponse.json(
        { error: "token & rating wajib" },
        { status: 400 }
      );
    }
    const t = await findActiveRatingToken(body.token);
    if (!t)
      return NextResponse.json(
        { error: "Token tidak valid" },
        { status: 404 }
      );
    if (Number(t.is_used) === 1)
      return NextResponse.json(
        { error: "Token sudah digunakan" },
        { status: 409 }
      );
    if (new Date(String(t.expires_at)).getTime() < Date.now())
      return NextResponse.json(
        { error: "Token kadaluarsa" },
        { status: 410 }
      );

    await createRating({
      ticketId: String(t.ticket_id),
      rating: Number(body.rating),
      comment: body.comment ?? undefined,
      tags: body.tags ?? []
    });
    await markTokenUsed(body.token);
    return NextResponse.json({ ok: true }, { status: 201 });
  } catch (e) {
    return NextResponse.json(
      { error: (e as Error).message },
      { status: 500 }
    );
  }
}
