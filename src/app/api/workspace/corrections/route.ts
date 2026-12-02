import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { createStatusProposal } from "@/db/workspace-store";
import { handleServiceError, requireApiWorkspaceUser } from "@/lib/auth/api-guard";

const CorrectionSchema = z.object({
  pledgeId: z.string().min(1),
  toStatus: z.enum(["fulfilled", "partially_fulfilled", "unfulfilled", "unverified"]),
  rationaleEn: z.string().min(5),
  rationaleUr: z.string().min(3),
  correctionNotePublic: z.string().min(8),
  evidenceIds: z.array(z.string().uuid()).default([]),
});

export async function POST(req: NextRequest) {
  const auth = await requireApiWorkspaceUser();
  if (!auth.ok) return auth.response;

  try {
    const body = CorrectionSchema.parse(await req.json());
    const proposal = await createStatusProposal({
      actorId: auth.ctx.session.userId,
      actorRoles: auth.ctx.session.roles,
      pledgeId: body.pledgeId,
      toStatus: body.toStatus,
      rationaleEn: body.rationaleEn,
      rationaleUr: body.rationaleUr,
      evidenceIds: body.evidenceIds,
      isCorrection: true,
      correctionNotePublic: body.correctionNotePublic,
    });
    return NextResponse.json({ ok: true, proposal }, { status: 201 });
  } catch (err) {
    return handleServiceError(err);
  }
}
