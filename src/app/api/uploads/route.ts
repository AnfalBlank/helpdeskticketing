import { NextResponse } from "next/server";
import { mkdir, writeFile } from "fs/promises";
import path from "path";
import { uid } from "@/lib/id";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MAX_BYTES = 10 * 1024 * 1024; // 10 MB
const ALLOWED = new Set([
  "image/png",
  "image/jpeg",
  "image/jpg",
  "image/webp",
  "image/gif",
  "application/pdf",
  "application/zip",
  "application/x-zip-compressed",
  "text/plain",
  "text/csv",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "application/vnd.ms-excel",
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
]);

export async function POST(req: Request) {
  try {
    const form = await req.formData();
    const files = form.getAll("file").filter((f) => f instanceof File) as File[];
    if (files.length === 0)
      return NextResponse.json({ error: "Tidak ada file" }, { status: 400 });

    const uploadDir = path.join(process.cwd(), "public", "uploads");
    await mkdir(uploadDir, { recursive: true });

    const out: Array<{
      url: string;
      name: string;
      mime: string;
      size: number;
      kind: "image" | "file";
    }> = [];

    for (const file of files) {
      if (file.size > MAX_BYTES) {
        return NextResponse.json(
          { error: `File terlalu besar (max 10MB): ${file.name}` },
          { status: 413 }
        );
      }
      if (!ALLOWED.has(file.type)) {
        return NextResponse.json(
          { error: `Tipe file tidak didukung: ${file.type || "unknown"}` },
          { status: 415 }
        );
      }
      const id = uid("up");
      const safeName = (file.name || "file")
        .replace(/[^\w.\-]+/g, "_")
        .slice(0, 80);
      const filename = `${id}_${safeName}`;
      const filepath = path.join(uploadDir, filename);
      const buf = Buffer.from(await file.arrayBuffer());
      await writeFile(filepath, buf);
      out.push({
        url: `/uploads/${filename}`,
        name: file.name,
        mime: file.type,
        size: file.size,
        kind: file.type.startsWith("image/") ? "image" : "file"
      });
    }

    return NextResponse.json({ data: out }, { status: 201 });
  } catch (e) {
    return NextResponse.json(
      { error: (e as Error).message },
      { status: 500 }
    );
  }
}
