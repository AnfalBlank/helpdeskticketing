import { NextResponse } from "next/server";
import { createRatingToken } from "@/lib/repo";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    if (!body?.ticketId) {
      return NextResponse.json(
        { error: "ticketId wajib" },
        { status: 400 }
      );
    }
    const token = await createRatingToken(body.ticketId);
    return NextResponse.json({ data: { token } }, { status: 201 });
  } catch (e) {
    return NextResponse.json(
      { error: (e as Error).message },
      { status: 500 }
    );
  }
}
