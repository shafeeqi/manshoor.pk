/**
 * Urdu search normalization matching PostgreSQL normalize_urdu(text).
 * Normalizes Arabic/Urdu script variants (ي/ى -> ی, ك -> ک, ه/ة/ۀ/ۃ -> ہ, أ/إ/آ -> ا),
 * strips diacritics/tashkeel and tatweel, and collapses whitespace.
 */
export function normalizeUrdu(input: string): string {
  const withoutDiacritics = input.replace(/[\u064B-\u065F\u0670\u0640]/g, "");
  const charMap: Record<string, string> = {
    "\u064A": "\u06CC", // ي -> ی
    "\u0649": "\u06CC", // ى -> ی
    "\u0643": "\u06A9", // ك -> ک
    "\u0629": "\u06C1", // ة -> ہ
    "\u0647": "\u06C1", // ه -> ہ
    "\u06C0": "\u06C1", // ۀ -> ہ
    "\u06C3": "\u06C1", // ۃ -> ہ
    "\u0623": "\u0627", // أ -> ا
    "\u0625": "\u0627", // إ -> ا
    "\u0622": "\u0627", // آ -> ا
  };

  let out = "";
  for (const ch of withoutDiacritics) {
    out += charMap[ch] ?? ch;
  }
  return out.replace(/\s+/g, " ").trim();
}

export function containsUrdu(input: string): boolean {
  return /[\u0600-\u06FF]/.test(input);
}

/**
 * Checks whether an Urdu search query matches target text after variant normalization.
 */
export function matchesUrduQuery(query: string, target: string): boolean {
  const normQuery = normalizeUrdu(query);
  if (!normQuery) return true;
  const normTarget = normalizeUrdu(target);
  const tokens = normQuery.split(" ").filter(Boolean);
  return tokens.every((tok) => normTarget.includes(tok));
}
