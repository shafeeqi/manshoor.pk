import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { reviewStatusProposal } from "@/db/workspace-store";
import { handleServiceError, requireApiWorkspaceUser } from "@/lib/auth/api-guard";

const ReviewSchema = z.object({
  decision: z.enum(["approved", "rejected", "changes_requested"]),
  reviewNotes: z.string().default(""),
});

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireApiWorkspaceUser();
  if (!auth.ok) return auth.response;

  try {
    const { id } = await context.params;
    const body = ReviewSchema.parse(await req.json());
    const change = await reviewStatusProposal({
      reviewerId: auth.ctx.session.userId,
      reviewerRoles: auth.ctx.session.roles,
      reviewerActive: auth.ctx.userActive,
      proposalId: id,
      decision: body.decision,
      reviewNotes: body.reviewNotes,
    });
    return NextResponse.json({ ok: true, statusChange: change }, { status: 201 });
  } catch (err) {
    return handleServiceError(err);
  }
}
