import fs from "node:fs/promises";
import path from "node:path";
import { NextResponse, type NextRequest } from "next/server";
import { requireApiWorkspaceUser } from "@/lib/auth/api-guard";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ file: string }> }
) {
  const auth = await requireApiWorkspaceUser();
  if (!auth.ok) return auth.response;

  const { file } = await context.params;
  const safeName = path.basename(file);
  if (!safeName.endsWith(".pdf") || !/^[a-zA-Z0-9._-]+$/.test(safeName)) {
    return NextResponse.json({ error: "Invalid PDF filename." }, { status: 400 });
  }

  const candidatePaths = [
    path.resolve(process.cwd(), "data", "manifestos", safeName),
    // Also support the uploaded PML-N PDF inside the brain dir if copied or tested
    path.resolve(process.cwd(), "public", "manifestos", safeName),
  ];

  for (const target of candidatePaths) {
    try {
      const bytes = await fs.readFile(target);
      return new NextResponse(new Uint8Array(bytes), {
        status: 200,
        headers: {
          "Content-Type": "application/pdf",
          "Content-Disposition": `inline; filename="${safeName}"`,
          "X-Content-Type-Options": "nosniff",
        },
      });
    } catch {
      // try next path
    }
  }

  return NextResponse.json(
    {
      error: `PDF file "${safeName}" is not stored in /data/manifestos/ yet. Upload it in Workspace -> Manifestos.`,
    },
    { status: 404 }
  );
}
