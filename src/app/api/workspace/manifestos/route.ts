import fs from "node:fs/promises";
import path from "node:path";
import { NextResponse, type NextRequest } from "next/server";
import { listManifestos, registerManifestoRecord } from "@/db/workspace-store";
import { handleServiceError, requireApiWorkspaceUser } from "@/lib/auth/api-guard";
import { canPerformAction } from "@/lib/workflow";

export async function GET() {
  const auth = await requireApiWorkspaceUser();
  if (!auth.ok) return auth.response;
  const manifestos = await listManifestos();
  return NextResponse.json({ manifestos });
}

export async function POST(req: NextRequest) {
  const auth = await requireApiWorkspaceUser();
  if (!auth.ok) return auth.response;
  if (!canPerformAction(auth.ctx.session.roles, "edit_extracted_pledge")) {
    return NextResponse.json(
      { error: "Research Consultant, Editor, or Admin role required." },
      { status: 403 }
    );
  }

  try {
    const form = await req.formData();
    const partyId = String(form.get("partyId") || "pmln").trim();
    const electionYear = Number(form.get("electionYear") || 2024);
    const titleEn = String(form.get("titleEn") || "").trim();
    const titleUr = String(form.get("titleUr") || "").trim();
    const language = String(form.get("language") || "en").trim();
    const officialSourceUrl = String(form.get("officialSourceUrl") || "").trim() || null;
    const file = form.get("file");

    if (!titleEn || !titleUr) {
      return NextResponse.json({ error: "Both English and Urdu manifesto titles are required." }, { status: 400 });
    }

    let safeFileName: string | null = null;
    if (file instanceof File && file.size > 0) {
      if (file.size > 40 * 1024 * 1024) {
        return NextResponse.json({ error: "PDF file exceeds 40 MB limit." }, { status: 400 });
      }
      const bytes = Buffer.from(await file.arrayBuffer());
      // Validate PDF header (%PDF-)
      if (bytes.subarray(0, 5).toString("ascii") !== "%PDF-") {
        return NextResponse.json({ error: "Invalid file format: only genuine PDF files are allowed." }, { status: 400 });
      }
      const slugBase = `${partyId}-${electionYear}-${Date.now()}`.replace(/[^a-z0-9-_]/gi, "");
      safeFileName = `${slugBase}.pdf`;
      const dir = path.resolve(process.cwd(), "data", "manifestos");
      await fs.mkdir(dir, { recursive: true });
      await fs.writeFile(path.join(dir, safeFileName), bytes);
    }

    const id = `${partyId}-${electionYear}`.toLowerCase();
    await registerManifestoRecord({
      actorId: auth.ctx.session.userId,
      actorRoles: auth.ctx.session.roles,
      input: {
        id,
        partyId,
        electionYear,
        titleEn,
        titleUr,
        language,
        officialSourceUrl,
        archivedUrl: null,
        fileKey: safeFileName ?? `${id}.pdf`,
        pageCount: null,
      },
    });

    return NextResponse.json({ ok: true, id, fileKey: safeFileName }, { status: 201 });
  } catch (err) {
    return handleServiceError(err);
  }
}
