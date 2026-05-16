import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { migrate } from "@/lib/schema";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    await migrate();
    const r = await db.execute("SELECT 1 as ok");
    return NextResponse.json({
      ok: r.rows.length > 0,
      time: new Date().toISOString()
    });
  } catch (e) {
    return NextResponse.json(
      { ok: false, error: (e as Error).message },
      { status: 500 }
    );
  }
}
