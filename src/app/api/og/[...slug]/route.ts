import fs from "node:fs";
import path from "node:path";
import { NextResponse } from "next/server";
import { createCanvas, GlobalFonts, type SKRSContext2D } from "@napi-rs/canvas";
import {
  getGovernmentInfo,
  getLedgerSummary,
  getPartyInfo,
  getPledgeByCode,
  getSectorInfo,
} from "@/lib/ledger";
import { PUBLIC_STRINGS, type Locale } from "@/lib/i18n/public-strings";

export const runtime = "nodejs";

const CACHE_HEADERS = {
  "Cache-Control": "public, max-age=3600, s-maxage=86400, stale-while-revalidate=604800",
};

const STATUS_STYLE = {
  fulfilled: { bg: "#DCFCE7", fg: "#0A6647" },
  partially_fulfilled: { bg: "#FEF3C7", fg: "#8F4E00" },
  unfulfilled: { bg: "#FEE2E2", fg: "#991B1B" },
  unverified: { bg: "#E0E7FF", fg: "#1E3A8A" },
} as const;

let fontsRegistered = false;

function ensureOgFonts() {
  if (fontsRegistered) return;
  fontsRegistered = true;

  const fontFiles: Array<{ rel: string; alias: string }> = [
    { rel: "@fontsource/inter/files/inter-latin-700-normal.woff", alias: "ManshoorInter" },
    { rel: "@fontsource/inter/files/inter-latin-500-normal.woff", alias: "ManshoorInterMed" },
    { rel: "@fontsource/gulzar/files/gulzar-arabic-400-normal.woff", alias: "ManshoorGulzar" },
    {
      rel: "@fontsource/noto-nastaliq-urdu/files/noto-nastaliq-urdu-arabic-700-normal.woff",
      alias: "ManshoorUrdu",
    },
    {
      rel: "@fontsource/noto-nastaliq-urdu/files/noto-nastaliq-urdu-arabic-400-normal.woff",
      alias: "ManshoorUrduReg",
    },
  ];

  for (const f of fontFiles) {
    const abs = path.resolve(process.cwd(), "node_modules", f.rel);
    if (fs.existsSync(abs)) {
      GlobalFonts.registerFromPath(abs, f.alias);
    }
  }
}

function drawRoundedRect(
  ctx: SKRSContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.closePath();
}

function wrapLines(ctx: SKRSContext2D, text: string, maxWidth: number, maxLines: number): string[] {
  const words = text.trim().split(/\s+/);
  const lines: string[] = [];
  let current = "";

  for (const word of words) {
    const test = current ? `${current} ${word}` : word;
    if (ctx.measureText(test).width <= maxWidth) {
      current = test;
    } else {
      if (current) lines.push(current);
      current = word;
      if (lines.length >= maxLines) break;
    }
  }
  if (current && lines.length < maxLines) {
    lines.push(current);
  }
  if (lines.length === maxLines && words.length > lines.join(" ").split(/\s+/).length) {
    lines[maxLines - 1] = `${lines[maxLines - 1].slice(0, Math.max(0, lines[maxLines - 1].length - 1))}…`;
  }
  return lines;
}

function drawStatusMotif(
  ctx: SKRSContext2D,
  status: keyof typeof STATUS_STYLE,
  cx: number,
  cy: number,
  color: string
) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = 3;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  if (status === "fulfilled") {
    ctx.beginPath();
    ctx.arc(cx, cy, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#FFFFFF";
    ctx.beginPath();
    ctx.moveTo(cx - 6, cy + 1);
    ctx.lineTo(cx - 1, cy + 6);
    ctx.lineTo(cx + 7, cy - 5);
    ctx.stroke();
  } else if (status === "partially_fulfilled") {
    ctx.beginPath();
    ctx.arc(cx, cy, 12, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(cx, cy, 12, Math.PI * 0.5, Math.PI * 1.5);
    ctx.fill();
  } else if (status === "unfulfilled") {
    ctx.beginPath();
    ctx.arc(cx, cy, 12, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx - 5, cy - 5);
    ctx.lineTo(cx + 5, cy + 5);
    ctx.moveTo(cx + 5, cy - 5);
    ctx.lineTo(cx - 5, cy + 5);
    ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.moveTo(cx, cy - 13);
    ctx.lineTo(cx + 13, cy);
    ctx.lineTo(cx, cy + 13);
    ctx.lineTo(cx - 13, cy);
    ctx.closePath();
    ctx.stroke();
    ctx.font = "bold 16px ManshoorInter, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("?", cx, cy + 1);
  }
  ctx.restore();
}

export async function GET(
  _req: Request,
  context: { params: Promise<{ slug: string[] }> }
) {
  ensureOgFonts();

  const { slug } = await context.params;
  const locale: Locale = slug?.[0] === "ur" ? "ur" : "en";
  const kind = slug?.[1] || "home";
  const target = slug?.[2] || "";
  const t = PUBLIC_STRINGS[locale];
  const isUr = locale === "ur";

  let headline = isUr ? "کیا وعدہ کیا، کتنا نبھایا؟" : "Promises, On The Record.";
  let subline = isUr
    ? "وفاقی اور خیبر پختونخوا حکومتوں کے 2024 انتخابی وعدوں کا ثبوت پر مبنی عوامی ریکارڈ"
    : "Pakistan's bilingual evidence-backed public ledger of 2024 election promises.";
  let badgeCode = "MNS-2024";
  let statusKey: keyof typeof STATUS_STYLE = "unverified";
  let statusText: string = isUr ? "منشور 2024" : "2024 Public Ledger";
  let metaRight = "The Enlight Lab • manshoor.pk";

  if (kind === "pledge" && target) {
    const pledge = getPledgeByCode(target);
    if (pledge) {
      const party = getPartyInfo(pledge.partyId);
      const gov = getGovernmentInfo(pledge.governmentId);
      const sector = getSectorInfo(pledge.sectorId);
      badgeCode = `${pledge.code} • ${party.monogram}`;
      headline = isUr ? pledge.summaryUr : pledge.summaryEn;
      subline = `${isUr ? gov.nameUr : gov.nameEn} • ${
        isUr ? sector.nameUr : sector.nameEn
      } • ${isUr ? `صفحہ ${pledge.page}` : `Manifesto p. ${pledge.page}`}`;
      statusKey = pledge.publicStatus;
      statusText = t.statuses[pledge.publicStatus];
      metaRight = `${pledge.evidence.length} ${isUr ? "شواہد" : "evidence source(s)"} • manshoor.pk`;
    }
  } else if (kind === "government" && (target === "federal" || target === "kp")) {
    const gov = getGovernmentInfo(target);
    const summary = getLedgerSummary(target);
    badgeCode = target === "federal" ? "FEDERAL • PML-N" : "KP • PTI";
    headline = isUr ? gov.nameUr : gov.nameEn;
    subline = isUr
      ? `کل وعدے: ${summary.total} • پورا ہوا: ${summary.byStatus.fulfilled} • جزوی: ${summary.byStatus.partially_fulfilled} • غیر تصدیق شدہ: ${summary.byStatus.unverified}`
      : `Tracked: ${summary.total} • Fulfilled: ${summary.byStatus.fulfilled} • Partial: ${summary.byStatus.partially_fulfilled} • Unverified: ${summary.byStatus.unverified}`;
    statusKey = "partially_fulfilled";
    statusText = isUr ? "سرکاری اسکور کارڈ" : "Government Scorecard";
  }

  const canvas = createCanvas(1200, 630);
  const ctx = canvas.getContext("2d");

  // Background + M3 outer frame
  ctx.fillStyle = "#FDF9F0";
  ctx.fillRect(0, 0, 1200, 630);

  ctx.strokeStyle = "#1F4FD1";
  ctx.lineWidth = 14;
  ctx.strokeRect(7, 7, 1186, 616);

  // Top Chamak-Patti Geometric Truck-Art Band
  const bandColors = ["#1F4FD1", "#FFC300", "#D9381E", "#0B7A55"];
  for (let i = 0; i < 8; i++) {
    ctx.fillStyle = bandColors[i % 4];
    ctx.fillRect(14 + i * 146.5, 14, 146.5, 18);
  }

  // Brand pill top-left
  ctx.fillStyle = "#1F4FD1";
  drawRoundedRect(ctx, 56, 64, 210, 52, 16);
  ctx.fill();
  ctx.fillStyle = "#FFFDF7";
  ctx.font = "bold 24px ManshoorInter, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("MANSHOOR.PK", 161, 90);

  // Code + party monogram pill
  ctx.font = "bold 20px ManshoorInter, sans-serif";
  const badgeW = Math.max(150, ctx.measureText(badgeCode).width + 40);
  ctx.fillStyle = "#E8ECF8";
  drawRoundedRect(ctx, 282, 66, badgeW, 48, 24);
  ctx.fill();
  ctx.fillStyle = "#1F4FD1";
  ctx.textAlign = "center";
  ctx.fillText(badgeCode, 282 + badgeW / 2, 90);

  // Status Seal Pill (top-right, using canvas-drawn vector motif)
  const seal = STATUS_STYLE[statusKey];
  ctx.font = isUr
    ? "bold 22px ManshoorUrdu, ManshoorGulzar, sans-serif"
    : "bold 22px ManshoorInter, sans-serif";
  const sealTextW = ctx.measureText(statusText).width;
  const sealW = sealTextW + 84;
  const sealX = 1144 - sealW;
  ctx.fillStyle = seal.bg;
  drawRoundedRect(ctx, sealX, 62, sealW, 56, 28);
  ctx.fill();
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = seal.fg;
  ctx.stroke();

  drawStatusMotif(ctx, statusKey, sealX + 30, 90, seal.fg);
  ctx.fillStyle = seal.fg;
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  ctx.fillText(statusText, sealX + 54, isUr ? 88 : 91);

  // Headline (EN vs UR)
  ctx.save();
  ctx.direction = isUr ? "rtl" : "ltr";
  ctx.textAlign = isUr ? "right" : "left";
  ctx.textBaseline = "top";
  ctx.fillStyle = "#15110F";

  const headSize = isUr ? (headline.length > 70 ? 34 : 40) : headline.length > 85 ? 38 : 46;
  ctx.font = isUr
    ? `bold ${headSize}px ManshoorUrdu, ManshoorGulzar, sans-serif`
    : `bold ${headSize}px ManshoorInter, sans-serif`;

  const lines = wrapLines(ctx, headline, 1088, 3);
  const lineHeight = isUr ? headSize * 1.85 : headSize * 1.28;
  let y = isUr ? 168 : 185;
  const textAnchorX = isUr ? 1144 : 56;
  for (const line of lines) {
    ctx.fillText(line, textAnchorX, y);
    y += lineHeight;
  }

  // Subline
  ctx.fillStyle = "#4A4138";
  ctx.font = isUr
    ? "22px ManshoorUrduReg, ManshoorGulzar, ManshoorInterMed, sans-serif"
    : "23px ManshoorInterMed, sans-serif";
  const subLines = wrapLines(ctx, subline, 1088, 2);
  let subY = Math.max(y + 16, 408);
  for (const sline of subLines) {
    ctx.fillText(sline, textAnchorX, subY);
    subY += isUr ? 44 : 34;
  }
  ctx.restore();

  // Footer Divider & Attribution
  ctx.strokeStyle = "#D5CCB9";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(56, 536);
  ctx.lineTo(1144, 536);
  ctx.stroke();

  ctx.fillStyle = "#5E5449";
  ctx.textBaseline = "middle";
  ctx.font = isUr
    ? "bold 19px ManshoorUrduReg, ManshoorInterMed, sans-serif"
    : "bold 19px ManshoorInterMed, sans-serif";
  ctx.textAlign = "left";
  ctx.fillText(
    isUr ? "دیکھ مگر ثبوت سے • منشور عوامی ریکارڈ" : "Evidence Before Status • Neutrality By Design",
    56,
    576
  );

  ctx.font = "bold 19px ManshoorInterMed, sans-serif";
  ctx.textAlign = "right";
  ctx.fillText(metaRight, 1144, 576);

  const pngBuffer = canvas.toBuffer("image/png");
  return new NextResponse(new Uint8Array(pngBuffer), {
    status: 200,
    headers: {
      "Content-Type": "image/png",
      ...CACHE_HEADERS,
    },
  });
}
