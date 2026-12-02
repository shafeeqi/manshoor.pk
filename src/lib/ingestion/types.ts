import { z } from "zod";

export const DraftPledgeSchema = z.object({
  code: z.string().regex(/^MNS-(FED|KP|GEN)-\d{4}$/),
  manifesto_id: z.string().min(1),
  page: z.string().min(1),
  quote_original: z.string().trim().min(5),
  quote_language: z.enum(["en", "ur"]),
  summary_en: z.string().trim().min(3),
  summary_ur: z.string().trim().min(1),
  government_id: z.enum(["federal", "kp", "punjab"]),
  tracking_scope: z.enum(["in_scope", "out_of_scope_not_in_power", "future_phase"]),
  sector_id: z.string().min(1),
  subsector: z.string().nullable().default(null),
  tags: z.array(z.string()).default([]),
  priority_group: z.boolean().default(false),
  measurable: z.boolean().default(true),
  vagueness_note: z.string().nullable().default(null),
  target_value: z.number().nullable().default(null),
  target_unit: z.string().nullable().default(null),
  deadline: z.string().nullable().default(null),
  budget_stated: z.string().nullable().default(null),
  public_status: z.literal("unverified"),
  workflow_stage: z.literal("extracted"),
  extraction_method: z.enum(["human", "ai_assisted"]),
  extraction_confidence: z.number().min(0).max(1),
  content_hash: z.string().min(16),
});

export type DraftPledge = z.infer<typeof DraftPledgeSchema>;

export interface ExtractedPage {
  pdfPage: number;
  pageLabel: string;
  text: string;
  languageHint: "en" | "ur" | "mixed";
  ocrUsed: boolean;
  lowConfidence: boolean;
  reason?: string;
}

export interface SkippedPassage {
  manifestoId: string;
  page: string;
  reason: string;
  snippet: string;
}

export interface NearDuplicatePair {
  codeA: string;
  codeB: string;
  similarity: number;
  quoteA: string;
  quoteB: string;
}
