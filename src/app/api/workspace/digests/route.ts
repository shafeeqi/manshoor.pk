import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { createDigestRecord, listDigestsAndRecentChanges } from "@/db/workspace-store";
import { handleServiceError, requireApiWorkspaceUser } from "@/lib/auth/api-guard";

const DigestSchema = z.object({
  periodStart: z.string().min(4),
  periodEnd: z.string().min(4),
  titleEn: z.string().min(3),
  titleUr: z.string().min(3),
  bodyEn: z.string().min(10),
  bodyUr: z.string().min(10),
  statusChangeIds: z.array(z.string()).default([]),
});

export async function GET() {
  const auth = await requireApiWorkspaceUser();
  if (!auth.ok) return auth.response;
  const data = await listDigestsAndRecentChanges();
  return NextResponse.json(data);
}

export async function POST(req: NextRequest) {
  const auth = await requireApiWorkspaceUser();
  if (!auth.ok) return auth.response;

  try {
    const body = DigestSchema.parse(await req.json());
    const digest = await createDigestRecord({
      actorId: auth.ctx.session.userId,
      actorRoles: auth.ctx.session.roles,
      ...body,
    });
    return NextResponse.json({ ok: true, digest }, { status: 201 });
  } catch (err) {
    return handleServiceError(err);
  }
}
