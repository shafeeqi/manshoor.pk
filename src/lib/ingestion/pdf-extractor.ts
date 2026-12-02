import { createCanvas } from "@napi-rs/canvas";
import { createWorker } from "tesseract.js";
import { containsUrdu } from "@/lib/urdu";
import type { ExtractedPage } from "./types";

interface TextItemLike {
  str?: string;
  transform?: number[];
}

export interface PdfExtractionOptions {
  enableOcr?: boolean;
  ocrLang?: string;
  splitSpreads?: boolean;
}

/**
 * Checks whether extracted PDF text layer is missing or garbled (common in InPage Urdu exports).
 */
export function assessTextLayerQuality(text: string): {
  usable: boolean;
  reason?: string;
} {
  const trimmed = text.trim();
  if (trimmed.length < 25) {
    return { usable: false, reason: "empty_or_too_short_text_layer" };
  }

  let garbledCount = 0;
  for (const ch of trimmed) {
    const code = ch.charCodeAt(0);
    if (
      ch === "\uFFFD" ||
      (code >= 0xe000 && code <= 0xf8ff) || // private use glyphs
      (code < 32 && ch !== "\n" && ch !== "\r" && ch !== "\t")
    ) {
      garbledCount++;
    }
  }

  const ratio = garbledCount / trimmed.length;
  if (ratio > 0.12) {
    return { usable: false, reason: `garbled_text_layer_ratio_${ratio.toFixed(2)}` };
  }
  return { usable: true };
}

function detectLanguageHint(text: string): "en" | "ur" | "mixed" {
  const hasUr = containsUrdu(text);
  const hasEn = /[a-zA-Z]{3,}/.test(text);
  if (hasUr && hasEn) return "mixed";
  if (hasUr) return "ur";
  return "en";
}

function joinOrderedTextItems(items: TextItemLike[]): string {
  const sorted = [...items]
    .filter((i) => typeof i.str === "string" && i.str.trim().length > 0)
    .sort((a, b) => {
      const ay = a.transform?.[5] ?? 0;
      const by = b.transform?.[5] ?? 0;
      if (Math.abs(by - ay) > 4) return by - ay; // top-to-bottom
      const ax = a.transform?.[4] ?? 0;
      const bx = b.transform?.[4] ?? 0;
      return ax - bx;
    });

  let out = "";
  let prevY: number | null = null;
  for (const item of sorted) {
    const y = item.transform?.[5] ?? 0;
    const str = item.str ?? "";
    if (prevY !== null && Math.abs(prevY - y) > 6) {
      out += "\n";
    } else if (out.length > 0 && !out.endsWith("\n") && !out.endsWith(" ")) {
      out += " ";
    }
    out += str;
    prevY = y;
  }
  return out.replace(/[ \t]+/g, " ").trim();
}

/**
 * Extracts text with page numbers from a PDF buffer.
 * Handles 2-page landscape spreads and falls back to Tesseract OCR when text layer is missing/garbled.
 */
export async function extractPagesFromPdf(
  pdfBytes: Uint8Array,
  options: PdfExtractionOptions = {}
): Promise<{ pages: ExtractedPage[]; pageCount: number }> {
  const { enableOcr = true, ocrLang = "urd+eng", splitSpreads = true } = options;

  // Dynamic import avoids bundling pdfjs worker into Next.js server routes
  const pdfjs = await import("pdfjs-dist/legacy/build/pdf.mjs");
  const loadingTask = pdfjs.getDocument({
    data: pdfBytes,
    useSystemFonts: true,
    disableFontFace: true,
  });
  const doc = await loadingTask.promise;
  const results: ExtractedPage[] = [];

  let ocrWorker: Awaited<ReturnType<typeof createWorker>> | null = null;

  try {
    for (let pageNum = 1; pageNum <= doc.numPages; pageNum++) {
      const page = await doc.getPage(pageNum);
      const viewport = page.getViewport({ scale: 1.0 });
      const textContent = await page.getTextContent();
      const rawItems = textContent.items as TextItemLike[];

      const isLandscapeSpread = splitSpreads && viewport.width > viewport.height * 1.25;

      const halves: Array<{ label: string; items: TextItemLike[]; cropHalf?: "left" | "right" }> =
        isLandscapeSpread
          ? [
              {
                label: `${pageNum}L`,
                cropHalf: "left",
                items: rawItems.filter((i) => (i.transform?.[4] ?? 0) < viewport.width / 2),
              },
              {
                label: `${pageNum}R`,
                cropHalf: "right",
                items: rawItems.filter((i) => (i.transform?.[4] ?? 0) >= viewport.width / 2),
              },
            ]
          : [{ label: `${pageNum}`, items: rawItems }];

      for (const half of halves) {
        let text = joinOrderedTextItems(half.items);
        const quality = assessTextLayerQuality(text);
        let ocrUsed = false;
        let lowConfidence = false;
        let reason: string | undefined;

        if (!quality.usable && enableOcr) {
          try {
            if (!ocrWorker) {
              ocrWorker = await createWorker(ocrLang);
            }
            const renderViewport = page.getViewport({ scale: 2.0 });
            const fullCanvas = createCanvas(
              Math.ceil(renderViewport.width),
              Math.ceil(renderViewport.height)
            );
            const ctx = fullCanvas.getContext("2d");
            await page.render({
              canvas: fullCanvas as unknown as HTMLCanvasElement,
              canvasContext: ctx as unknown as CanvasRenderingContext2D,
              viewport: renderViewport,
            }).promise;

            let targetBuffer: Buffer;
            if (half.cropHalf) {
              const halfW = Math.floor(fullCanvas.width / 2);
              const subCanvas = createCanvas(halfW, fullCanvas.height);
              const subCtx = subCanvas.getContext("2d");
              const sx = half.cropHalf === "right" ? halfW : 0;
              subCtx.drawImage(fullCanvas, sx, 0, halfW, fullCanvas.height, 0, 0, halfW, fullCanvas.height);
              targetBuffer = subCanvas.toBuffer("image/png");
            } else {
              targetBuffer = fullCanvas.toBuffer("image/png");
            }

            const ocrResult = await ocrWorker.recognize(targetBuffer);
            text = ocrResult.data.text.trim();
            ocrUsed = true;
            lowConfidence = true;
            reason = quality.reason ?? "ocr_fallback";
          } catch (err) {
            lowConfidence = true;
            reason = `${quality.reason ?? "ocr_error"}: ${err instanceof Error ? err.message : String(err)}`;
          }
        } else if (!quality.usable) {
          lowConfidence = true;
          reason = quality.reason;
        }

        results.push({
          pdfPage: pageNum,
          pageLabel: half.label,
          text,
          languageHint: detectLanguageHint(text),
          ocrUsed,
          lowConfidence,
          reason,
        });
      }
    }
  } finally {
    if (ocrWorker) {
      await ocrWorker.terminate();
    }
    await loadingTask.destroy();
  }

  return { pages: results, pageCount: doc.numPages };
}
