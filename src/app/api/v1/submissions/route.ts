import { NextResponse } from "next/server";
import { z } from "zod";
import { createPublicSubmission } from "@/db/workspace-store";
import {
  buildPublicApiHeaders,
  checkRateLimit,
  corsPreflightResponse,
  extractClientKey,
  rateLimitedResponse,
} from "@/lib/api/rate-limit";
import { verifyTurnstileToken } from "@/lib/security/turnstile";

const SubmissionSchema = z.object({
  pledgeCode: z.string().max(40).nullable().optional(),
  url: z.string().url().max(1000).or(z.literal("")).nullable().optional(),
  message: z.string().min(5).max(4000),
  submitterName: z.string().max(120).nullable().optional(),
  submitterContact: z.string().max(160).nullable().optional(),
  consentFlag: z.boolean().optional(),
  turnstileToken: z.string().nullable().optional(),
  websiteHoneypot: z.string().optional(),
});

export async function OPTIONS() {
  return corsPreflightResponse();
}

export async function POST(request: Request) {
  const rl = checkRateLimit(extractClientKey(request, "v1-submissions"), 10, 60_000);
  if (!rl.allowed) return rateLimitedResponse(rl);

  const headers = buildPublicApiHeaders(rl, 0);

  try {
    const body = SubmissionSchema.parse(await request.json());

    // Silent honeypot reject against naive bots
    if (body.websiteHoneypot?.trim()) {
      return NextResponse.json({ ok: true, status: "queued" }, { status: 201, headers });
    }

    const fwd = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || null;
    const turnstile = await verifyTurnstileToken({
      token: body.turnstileToken,
      remoteIp: fwd,
    });
    if (!turnstile.ok) {
      return NextResponse.json({ error: turnstile.error }, { status: 400, headers });
    }

    const record = await createPublicSubmission({
      pledgeCode: body.pledgeCode,
      url: body.url || null,
      message: body.message,
      submitterName: body.submitterName,
      submitterContact: body.submitterContact,
      consentFlag: body.consentFlag,
    });

    return NextResponse.json(
      {
        ok: true,
        id: record.id,
        triageStatus: record.triageStatus,
        turnstileMode: turnstile.mode,
      },
      { status: 201, headers }
    );
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Invalid submission.";
    return NextResponse.json({ error: msg }, { status: 400, headers });
  }
}
