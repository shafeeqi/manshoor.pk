import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import {
  addAppendOnlyEvidence,
  claimOrReleasePledge,
  createStatusProposal,
  declarePledgeRecusal,
  getWorkspacePledgeDetail,
  updateExtractedPledge,
} from "@/db/workspace-store";
import { saveUrlToWayback } from "@/lib/archive/wayback";
import { handleServiceError, requireApiWorkspaceUser } from "@/lib/auth/api-guard";

const EditSchema = z.object({
  page: z.string().min(1).max(32),
  quoteOriginal: z.string().min(5),
  summaryEn: z.string().min(5),
  summaryUr: z.string().min(3),
  sectorId: z.string().min(1),
  trackingScope: z.enum(["in_scope", "out_of_scope_not_in_power", "future_phase"]),
  measurable: z.boolean(),
  vaguenessNoteEn: z.string().nullable(),
  vaguenessNoteUr: z.string().nullable(),
  deadlineText: z.string().nullable(),
  markChecked: z.boolean().optional(),
});

const ActionSchema = z.discriminatedUnion("kind", [
  z.object({ kind: z.literal("claim") }),
  z.object({ kind: z.literal("release") }),
  z.object({
    kind: z.literal("add_evidence"),
    sourceType: z.enum([
      "budget_document",
      "assembly_proceedings",
      "gazette_notification",
      "official_website",
      "rti_response",
      "credible_news",
      "ngo_report",
      "field_observation",
      "other",
    ]),
    title: z.string().min(3),
    url: z.string().nullable(),
    autoArchiveWayback: z.boolean().optional(),
    publisher: z.string().min(2),
    publishedDate: z.string().nullable(),
    accessedDate: z.string().min(4),
    excerpt: z.string().min(5),
    page: z.string().nullable(),
    language: z.enum(["en", "ur"]).default("en"),
    relation: z.enum(["supports", "partially_supports", "contradicts", "context"]),
    isPrimaryOfficialSource: z.boolean(),
  }),
  z.object({
    kind: z.literal("propose_status"),
    toStatus: z.enum(["fulfilled", "partially_fulfilled", "unfulfilled", "unverified"]),
    rationaleEn: z.string().min(5),
    rationaleUr: z.string().min(3),
    evidenceIds: z.array(z.string().uuid()).min(1),
  }),
  z.object({
    kind: z.literal("recuse"),
    reason: z.string().min(5),
  }),
]);

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireApiWorkspaceUser();
  if (!auth.ok) return auth.response;

  const { id } = await context.params;
  const detail = await getWorkspacePledgeDetail(id);
  if (!detail) {
    return NextResponse.json({ error: "Pledge not found." }, { status: 404 });
  }
  return NextResponse.json(detail);
}

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireApiWorkspaceUser();
  if (!auth.ok) return auth.response;

  try {
    const { id } = await context.params;
    const body = EditSchema.parse(await req.json());
    await updateExtractedPledge({
      actorId: auth.ctx.session.userId,
      actorRoles: auth.ctx.session.roles,
      pledgeId: id,
      patch: body,
    });
    return NextResponse.json({ ok: true });
  } catch (err) {
    return handleServiceError(err);
  }
}

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireApiWorkspaceUser();
  if (!auth.ok) return auth.response;

  try {
    const { id } = await context.params;
    const body = ActionSchema.parse(await req.json());

    if (body.kind === "claim" || body.kind === "release") {
      await claimOrReleasePledge({
        actorId: auth.ctx.session.userId,
        actorRoles: auth.ctx.session.roles,
        pledgeId: id,
        action: body.kind,
      });
      return NextResponse.json({ ok: true });
    }

    if (body.kind === "add_evidence") {
      let archivedUrl: string | null = null;
      let archiveNote: string | null = null;
      if (body.url && body.autoArchiveWayback !== false) {
        const wb = await saveUrlToWayback(body.url);
        archivedUrl = wb.archivedUrl;
        archiveNote = wb.note;
      }

      const ev = await addAppendOnlyEvidence({
        actorId: auth.ctx.session.userId,
        actorRoles: auth.ctx.session.roles,
        pledgeId: id,
        input: {
          sourceType: body.sourceType,
          title: body.title,
          url: body.url,
          archivedUrl,
          publisher: body.publisher,
          publishedDate: body.publishedDate,
          accessedDate: body.accessedDate,
          excerpt: body.excerpt,
          page: body.page,
          language: body.language,
          relation: body.relation,
          isPrimaryOfficialSource: body.isPrimaryOfficialSource,
        },
      });
      return NextResponse.json({ ok: true, evidence: ev, archiveNote }, { status: 201 });
    }

    if (body.kind === "propose_status") {
      const proposal = await createStatusProposal({
        actorId: auth.ctx.session.userId,
        actorRoles: auth.ctx.session.roles,
        pledgeId: id,
        toStatus: body.toStatus,
        rationaleEn: body.rationaleEn,
        rationaleUr: body.rationaleUr,
        evidenceIds: body.evidenceIds,
      });
      return NextResponse.json({ ok: true, proposal }, { status: 201 });
    }

    await declarePledgeRecusal({
      actorId: auth.ctx.session.userId,
      actorRoles: auth.ctx.session.roles,
      pledgeId: id,
      reason: body.reason,
    });
    return NextResponse.json({ ok: true });
  } catch (err) {
    return handleServiceError(err);
  }
}
