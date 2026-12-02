import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { listSubmissions, triageSubmission } from "@/db/workspace-store";
import { handleServiceError, requireApiWorkspaceUser } from "@/lib/auth/api-guard";

const TriageSchema = z.object({
  submissionId: z.string().uuid(),
  triageStatus: z.enum(["new", "reviewing", "promoted_to_evidence", "dismissed"]),
});

export async function GET() {
  const auth = await requireApiWorkspaceUser();
  if (!auth.ok) return auth.response;
  const submissions = await listSubmissions();
  return NextResponse.json({ submissions });
}

export async function PATCH(req: NextRequest) {
  const auth = await requireApiWorkspaceUser();
  if (!auth.ok) return auth.response;

  try {
    const body = TriageSchema.parse(await req.json());
    await triageSubmission({
      actorId: auth.ctx.session.userId,
      actorRoles: auth.ctx.session.roles,
      submissionId: body.submissionId,
      triageStatus: body.triageStatus,
    });
    return NextResponse.json({ ok: true });
  } catch (err) {
    return handleServiceError(err);
  }
}
