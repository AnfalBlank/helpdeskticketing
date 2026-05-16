import { NextResponse } from "next/server";
import { listReviews } from "@/lib/repo";

export const dynamic = "force-dynamic";

export async function GET() {
  return NextResponse.json({ data: await listReviews() });
}
