import { NextResponse } from "next/server";
import { createTechnician, listTechnicians } from "@/lib/repo";

export const dynamic = "force-dynamic";

export async function GET() {
  return NextResponse.json({ data: await listTechnicians() });
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    if (!body?.name)
      return NextResponse.json({ error: "name wajib" }, { status: 400 });
    const t = await createTechnician({
      name: body.name,
      role: body.role,
      region: body.region,
      skills: body.skills ?? []
    });
    return NextResponse.json({ data: t }, { status: 201 });
  } catch (e) {
    return NextResponse.json(
      { error: (e as Error).message },
      { status: 500 }
    );
  }
}
