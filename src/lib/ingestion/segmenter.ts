import crypto from "node:crypto";
import { containsUrdu, normalizeUrdu } from "@/lib/urdu";
import type { DraftPledge, ExtractedPage, NearDuplicatePair, SkippedPassage } from "./types";

const SECTOR_KEYWORDS: Array<{ sectorId: string; keywords: RegExp }> = [
  { sectorId: "health", keywords: /\b(health|hospital|bhu|rhc|clinic|polio|vaccine|doctor|nurse|nutrition|stunting)\b|صحت|ہسپتال/i },
  { sectorId: "education", keywords: /\b(school|university|education|literacy|teacher|scholarship|curriculum|tvet|stem)\b|تعلیم|اسکول/i },
  { sectorId: "energy", keywords: /\b(electricity|solar|power|tariff|grid|hydel|coal|gas|lng|ipps|discos)\b|بجلی|توانائی|شمسی/i },
  { sectorId: "water", keywords: /\b(water|dam|canal|climate|flood|smog|wetland|plastic|air quality)\b|پانی|ڈیم|موسمیات/i },
  { sectorId: "agriculture", keywords: /\b(farmer|kissan|agriculture|crop|wheat|cotton|seed|fertilizer|livestock|dairy)\b|زراعت|کسان/i },
  { sectorId: "digital", keywords: /\b(digital|broadband|5g|it exports|freelancer|tech|cyber|blockchain|raast|e-governance)\b|ڈیجیٹل|انٹرنیٹ/i },
  { sectorId: "infrastructure", keywords: /\b(motorway|highway|road|railway|airport|port|brt|metro|transport|tunnel)\b|سڑک|ریلوے/i },
  { sectorId: "employment", keywords: /\b(job|employment|labour|labor|minimum wage|eobi|worker|apprenticeship)\b|روزگار|مزدور/i },
  { sectorId: "women", keywords: /\b(women|girl|maternal|dowry|harassment|daycare|khawateen)\b|خواتین|لڑکیوں|گرلز/i },
  { sectorId: "youth", keywords: /\b(youth|student|sports|stadium|laptop|talent hunt)\b|نوجوان|کھیل/i },
  { sectorId: "minorities", keywords: /\b(minorities|minority|interfaith|transgender|special persons|disability)\b|اقلیت|معذور/i },
  { sectorId: "merged_districts", keywords: /\b(fata|merged districts|ex-fata)\b|ضم شدہ/i },
  { sectorId: "local_government", keywords: /\b(local government|union council|municipal|provincial finance commission)\b|مقامی حکومت/i },
  { sectorId: "justice", keywords: /\b(court|judicial|justice|adr|penal code|prisons|legal aid)\b|عدالت|انصاف/i },
  { sectorId: "security", keywords: /\b(terrorism|police|border|nuclear|defense|defence|security)\b|سلامتی|پولیس/i },
  { sectorId: "economy", keywords: /\b(gdp|inflation|tax|fiscal|export|remittance|poverty|investment|cpec)\b|معیشت|برآمدات/i },
  { sectorId: "foreign_policy", keywords: /\b(foreign policy|diplomatic|saarc|oic|kashmir|palestine|afghanistan)\b|خارجہ/i },
  { sectorId: "culture", keywords: /\b(culture|heritage|film|cinema|museum|tourism)\b|ثقافت|سیاحت/i },
  { sectorId: "housing", keywords: /\b(housing|shelter|urban)\b|رہائش/i },
  { sectorId: "social_protection", keywords: /\b(bisp|social protection|senior citizen|child labour)\b|سماجی تحفظ/i },
];

const PRIORITY_TAGS: Array<{ tag: string; pattern: RegExp }> = [
  { tag: "women", pattern: /\b(women|girl|maternal|female)\b|خواتین|لڑکیوں|گرلز/i },
  { tag: "disability", pattern: /\b(disability|special persons|special needs)\b|معذور/i },
  { tag: "minorities", pattern: /\b(minorit|interfaith)\b|اقلیت/i },
  { tag: "merged_districts", pattern: /\b(fata|merged districts)\b|ضم شدہ/i },
  { tag: "youth", pattern: /\b(youth|student)\b|نوجوان/i },
  { tag: "climate", pattern: /\b(climate|flood|smog|renewable)\b|موسمیات/i },
  { tag: "rural", pattern: /\b(rural|village|bhu|rhc|farmer)\b|دیہی/i },
];

export function computeContentHash(manifestoId: string, quoteOriginal: string): string {
  const normalized = normalizeUrdu(quoteOriginal).toLowerCase().replace(/[^\p{L}\p{N}\s]/gu, "");
  return crypto
    .createHash("sha256")
    .update(`${manifestoId}|${normalized}`)
    .digest("hex")
    .slice(0, 24);
}

/**
 * Verifies verbatim quote against source page text (anti-hallucination guard).
 */
export function verifyVerbatimQuote(quote: string, pageText: string): boolean {
  const normQuote = normalizeUrdu(quote).replace(/\s+/g, " ").trim();
  const normPage = normalizeUrdu(pageText).replace(/\s+/g, " ").trim();
  if (normQuote.length < 5) return false;
  return normPage.includes(normQuote);
}

export function inferSectorId(text: string): string {
  for (const entry of SECTOR_KEYWORDS) {
    if (entry.keywords.test(text)) return entry.sectorId;
  }
  return "other";
}

export function inferTags(text: string): { tags: string[]; priorityGroup: boolean } {
  const tags: string[] = [];
  for (const item of PRIORITY_TAGS) {
    if (item.pattern.test(text)) tags.push(item.tag);
  }
  const priorityGroup = tags.some((t) =>
    ["women", "disability", "minorities", "merged_districts"].includes(t)
  );
  return { tags, priorityGroup };
}

function inferMeasurability(text: string): {
  measurable: boolean;
  vaguenessNote: string | null;
  targetValue: number | null;
  targetUnit: string | null;
  deadline: string | null;
  budgetStated: string | null;
} {
  const numMatch = text.match(/\b(\d[\d,]*(?:\.\d+)?)\s*(%|percent|mw|billion|million|schools|rhcs|bhus|jobs|km|years?)\b/i);
  const yearMatch = text.match(/\b(202[4-9]|203[0-9]|2040|end of term)\b/i);
  const budgetMatch = text.match(/\b(?:Rs\.?|PKR|\$|USD)\s*\d[\d,.]*(?:\s*(?:billion|million|trillion|B|M|T))?/i);

  const hasActionableTarget = Boolean(numMatch || yearMatch || budgetMatch);
  const vaguePhrases = /\b(strive to|endeavor to|promote|encourage|strengthen ties|enhance cooperation)\b/i;
  const measurable = hasActionableTarget || !vaguePhrases.test(text);

  return {
    measurable,
    vaguenessNote: measurable ? null : "Broad directional commitment without numeric target or deadline.",
    targetValue: numMatch ? Number(numMatch[1].replace(/,/g, "")) : null,
    targetUnit: numMatch ? numMatch[2] : null,
    deadline: yearMatch ? yearMatch[1] : null,
    budgetStated: budgetMatch ? budgetMatch[0] : null,
  };
}

function inferScope(
  text: string,
  defaultGovernment: "federal" | "kp"
): { government_id: "federal" | "kp" | "punjab"; tracking_scope: "in_scope" | "out_of_scope_not_in_power" | "future_phase" } {
  if (defaultGovernment === "federal" && /\b(in punjab|across punjab|punjab government)\b/i.test(text)) {
    return { government_id: "punjab", tracking_scope: "future_phase" };
  }
  return { government_id: defaultGovernment, tracking_scope: "in_scope" };
}

/**
 * Rule-based deterministic segmenter (used as offline baseline and fallback when LLM is not configured).
 * Explicitly skips past-performance boxes (PERFORMANCE 2013-2018, 2022-2023, and misheaded PROMISE 2022-2023).
 */
export function segmentPageDeterministic(params: {
  manifestoId: string;
  defaultGovernment: "federal" | "kp";
  page: ExtractedPage;
  counterStart: number;
  existingHashes?: Map<string, string>;
}): {
  pledges: DraftPledge[];
  skipped: SkippedPassage[];
} {
  const { manifestoId, defaultGovernment, page, existingHashes } = params;
  const pledges: DraftPledge[] = [];
  const skipped: SkippedPassage[] = [];
  let seq = params.counterStart;

  // Detect if the page is predominantly past-performance claims
  const lines = page.text
    .split(/\n+/)
    .map((l) => l.trim())
    .filter(Boolean);

  let inPastBox = false;
  for (const line of lines) {
    if (/PERFORMANCE\s*20(13|22)|PROMISE\s*2022-2023/i.test(line)) {
      inPastBox = true;
      skipped.push({
        manifestoId,
        page: page.pageLabel,
        reason: "past_performance_section",
        snippet: line.slice(0, 120),
      });
      continue;
    }
    if (/PROMISES?\s*2024-2029/i.test(line)) {
      inPastBox = false;
      continue;
    }
    if (inPastBox) {
      continue;
    }

    // Extract bullet/commitment lines
    const clean = line.replace(/^[•●▪\-–—\d.)\s]+/, "").trim();
    if (clean.length < 25) {
      continue;
    }

    // Must contain commitment signal or action verb (skip pure headings/slogans)
    const looksLikePledge =
      /^(ensure|establish|build|construct|launch|increase|reduce|expand|enact|implement|provide|introduce|upgrade|create|protect|complete|revive|reform|solarize|solarise|automate|digitize|digitise|mandate|allocate|develop|formulate|eliminate|bring|make)\b/i.test(
        clean
      ) ||
      /\b(will|shall|by 202[5-9]|target|percent|%|Rs\.|PKR)\b/i.test(clean) ||
      /(پورا|تعمیر|فراہم|قائم|بنانا|شروع|کریں گے|کرے گی|کریں گی|جائے گا|جائیں گے)/.test(clean);

    if (!looksLikePledge) {
      skipped.push({
        manifestoId,
        page: page.pageLabel,
        reason: "non_commitment_or_heading",
        snippet: clean.slice(0, 120),
      });
      continue;
    }

    if (!verifyVerbatimQuote(clean, page.text)) {
      skipped.push({
        manifestoId,
        page: page.pageLabel,
        reason: "verbatim_check_failed",
        snippet: clean.slice(0, 120),
      });
      continue;
    }

    const hash = computeContentHash(manifestoId, clean);
    const { government_id, tracking_scope } = inferScope(clean, defaultGovernment);
    const prefix = government_id === "kp" ? "MNS-KP" : "MNS-FED";
    const existingCode = existingHashes?.get(hash);
    const code = existingCode ?? `${prefix}-${String(seq++).padStart(4, "0")}`;

    const quoteLanguage: "en" | "ur" = containsUrdu(clean) ? "ur" : "en";
    const { tags, priorityGroup } = inferTags(clean);
    const meas = inferMeasurability(clean);

    pledges.push({
      code,
      manifesto_id: manifestoId,
      page: page.pageLabel,
      quote_original: clean,
      quote_language: quoteLanguage,
      summary_en: quoteLanguage === "en" ? clean : `[DRAFT-EN-TRANSLATION] ${clean}`,
      summary_ur: quoteLanguage === "ur" ? clean : `[TODO-UR-REVIEW] ${clean}`,
      government_id,
      tracking_scope,
      sector_id: inferSectorId(clean),
      subsector: null,
      tags,
      priority_group: priorityGroup,
      measurable: meas.measurable,
      vagueness_note: meas.vaguenessNote,
      target_value: meas.targetValue,
      target_unit: meas.targetUnit,
      deadline: meas.deadline,
      budget_stated: meas.budgetStated,
      public_status: "unverified",
      workflow_stage: "extracted",
      extraction_method: "ai_assisted",
      extraction_confidence: page.lowConfidence ? 0.55 : 0.88,
      content_hash: hash,
    });
  }

  return { pledges, skipped };
}

/**
 * Calls configured LLM provider (Gemini / OpenAI) when LLM_API_KEY is present,
 * strictly enforcing verbatim quote verification against source page text.
 */
export async function segmentPageWithOptionalLlm(params: {
  manifestoId: string;
  defaultGovernment: "federal" | "kp";
  page: ExtractedPage;
  counterStart: number;
  existingHashes?: Map<string, string>;
}): Promise<{ pledges: DraftPledge[]; skipped: SkippedPassage[]; usedLlm: boolean }> {
  const apiKey = process.env.LLM_API_KEY?.trim();
  const provider = (process.env.LLM_PROVIDER ?? "gemini").toLowerCase();

  if (!apiKey) {
    const res = segmentPageDeterministic(params);
    return { ...res, usedLlm: false };
  }

  const prompt = `You extract discrete 2024 election promises from a manifesto page.
STRICT RULES:
1. Never paraphrase quote_original: copy it verbatim from the page text below.
2. Skip slogans, historical performance claims (2013-2018 or 2022-2023), and headings.
3. Split compound promises into separate items.
4. NEVER assign a verification status (leave status out).
5. Return ONLY JSON: { "pledges": [ { "quote_original": string, "quote_language": "en"|"ur", "summary_en": string, "summary_ur": string, "sector_id": string, "measurable": boolean, "vagueness_note": string|null, "target_value": number|null, "target_unit": string|null, "deadline": string|null, "budget_stated": string|null } ], "skipped": [ { "reason": string, "snippet": string } ] }

Page (${params.page.pageLabel}):
${params.page.text}`;

  try {
    let rawJson = "";
    if (provider === "gemini") {
      const resp = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(apiKey)}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
            generationConfig: { responseMimeType: "application/json", temperature: 0.1 },
          }),
        }
      );
      if (!resp.ok) throw new Error(`Gemini HTTP ${resp.status}`);
      const data = (await resp.json()) as {
        candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
      };
      rawJson = data.candidates?.[0]?.content?.parts?.[0]?.text ?? "";
    } else if (provider === "openai") {
      const resp = await fetch("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model: "gpt-4o-mini",
          temperature: 0.1,
          response_format: { type: "json_object" },
          messages: [{ role: "user", content: prompt }],
        }),
      });
      if (!resp.ok) throw new Error(`OpenAI HTTP ${resp.status}`);
      const data = (await resp.json()) as {
        choices?: Array<{ message?: { content?: string } }>;
      };
      rawJson = data.choices?.[0]?.message?.content ?? "";
    }

    const parsed = JSON.parse(rawJson) as {
      pledges?: Array<Record<string, unknown>>;
      skipped?: Array<{ reason?: string; snippet?: string }>;
    };

    const pledges: DraftPledge[] = [];
    const skipped: SkippedPassage[] = (parsed.skipped ?? []).map((s) => ({
      manifestoId: params.manifestoId,
      page: params.page.pageLabel,
      reason: String(s.reason ?? "llm_skipped"),
      snippet: String(s.snippet ?? "").slice(0, 120),
    }));

    let seq = params.counterStart;
    for (const item of parsed.pledges ?? []) {
      const quote = String(item.quote_original ?? "").trim();
      if (!verifyVerbatimQuote(quote, params.page.text)) {
        skipped.push({
          manifestoId: params.manifestoId,
          page: params.page.pageLabel,
          reason: "llm_quote_failed_verbatim_check",
          snippet: quote.slice(0, 120),
        });
        continue;
      }

      const hash = computeContentHash(params.manifestoId, quote);
      const { government_id, tracking_scope } = inferScope(quote, params.defaultGovernment);
      const prefix = government_id === "kp" ? "MNS-KP" : "MNS-FED";
      const code = params.existingHashes?.get(hash) ?? `${prefix}-${String(seq++).padStart(4, "0")}`;
      const { tags, priorityGroup } = inferTags(quote);

      pledges.push({
        code,
        manifesto_id: params.manifestoId,
        page: params.page.pageLabel,
        quote_original: quote,
        quote_language: item.quote_language === "ur" ? "ur" : "en",
        summary_en: String(item.summary_en ?? quote),
        summary_ur: String(item.summary_ur ?? `[TODO-UR-REVIEW] ${quote}`),
        government_id,
        tracking_scope,
        sector_id: String(item.sector_id ?? inferSectorId(quote)),
        subsector: null,
        tags,
        priority_group: priorityGroup,
        measurable: Boolean(item.measurable ?? true),
        vagueness_note: item.vagueness_note ? String(item.vagueness_note) : null,
        target_value: typeof item.target_value === "number" ? item.target_value : null,
        target_unit: item.target_unit ? String(item.target_unit) : null,
        deadline: item.deadline ? String(item.deadline) : null,
        budget_stated: item.budget_stated ? String(item.budget_stated) : null,
        public_status: "unverified",
        workflow_stage: "extracted",
        extraction_method: "ai_assisted",
        extraction_confidence: params.page.lowConfidence ? 0.6 : 0.92,
        content_hash: hash,
      });
    }

    return { pledges, skipped, usedLlm: true };
  } catch {
    const fallback = segmentPageDeterministic(params);
    return { ...fallback, usedLlm: false };
  }
}

function trigramSet(text: string): Set<string> {
  const clean = normalizeUrdu(text).toLowerCase().replace(/\s+/g, " ");
  const out = new Set<string>();
  for (let i = 0; i <= clean.length - 3; i++) {
    out.add(clean.slice(i, i + 3));
  }
  return out;
}

export function jaccardTrigramSimilarity(a: string, b: string): number {
  const sa = trigramSet(a);
  const sb = trigramSet(b);
  if (sa.size === 0 || sb.size === 0) return 0;
  let inter = 0;
  for (const t of sa) {
    if (sb.has(t)) inter++;
  }
  return inter / (sa.size + sb.size - inter);
}

/**
 * Deduplicates exact content_hash collisions and reports near-duplicates (>= 0.82 similarity).
 */
export function deduplicatePledges(items: DraftPledge[]): {
  unique: DraftPledge[];
  nearDuplicates: NearDuplicatePair[];
} {
  const seenHashes = new Set<string>();
  const unique: DraftPledge[] = [];

  for (const item of items) {
    if (seenHashes.has(item.content_hash)) continue;
    seenHashes.add(item.content_hash);
    unique.push(item);
  }

  const nearDuplicates: NearDuplicatePair[] = [];
  for (let i = 0; i < unique.length; i++) {
    for (let j = i + 1; j < unique.length; j++) {
      if (unique[i].manifesto_id !== unique[j].manifesto_id) continue;
      const sim = jaccardTrigramSimilarity(unique[i].quote_original, unique[j].quote_original);
      if (sim >= 0.82) {
        nearDuplicates.push({
          codeA: unique[i].code,
          codeB: unique[j].code,
          similarity: Number(sim.toFixed(2)),
          quoteA: unique[i].quote_original,
          quoteB: unique[j].quote_original,
        });
      }
    }
  }

  return { unique, nearDuplicates };
}
