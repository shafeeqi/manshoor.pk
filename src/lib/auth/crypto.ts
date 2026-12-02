import {
  createCipheriv,
  createDecipheriv,
  createHmac,
  randomBytes,
  randomInt,
  timingSafeEqual,
} from "node:crypto";

const DEV_FALLBACK_SESSION_SECRET =
  "manshoor-dev-session-secret-replace-in-production-0000000000000000";
const DEV_FALLBACK_TOTP_KEY = "manshoor-dev-totp-key-32-bytes!!";

function getSessionSecret(): string {
  const configured = process.env.SESSION_SECRET?.trim();
  if (configured && configured.length >= 16) return configured;
  if (process.env.NODE_ENV === "production" && process.env.APP_ENV === "production") {
    throw new Error("SESSION_SECRET must be set in production.");
  }
  return DEV_FALLBACK_SESSION_SECRET;
}

function getTotpKeyBytes(): Buffer {
  const raw = process.env.TOTP_ENCRYPTION_KEY?.trim();
  if (raw) {
    const asBase64 = Buffer.from(raw, "base64");
    if (asBase64.length === 32) return asBase64;
    return createHmac("sha256", "manshoor-totp").update(raw).digest();
  }
  if (process.env.NODE_ENV === "production" && process.env.APP_ENV === "production") {
    throw new Error("TOTP_ENCRYPTION_KEY must be set in production.");
  }
  return createHmac("sha256", "manshoor-totp").update(DEV_FALLBACK_TOTP_KEY).digest();
}

/**
 * Signs a base64url JSON payload with HMAC-SHA256.
 */
export function signToken(payload: object): string {
  const body = Buffer.from(JSON.stringify(payload), "utf8").toString("base64url");
  const sig = createHmac("sha256", getSessionSecret()).update(body).digest("base64url");
  return `${body}.${sig}`;
}

/**
 * Verifies an HMAC-SHA256 signed token using constant-time comparison.
 */
export function verifySignedToken<T>(token: string | undefined | null): T | null {
  if (!token || !token.includes(".")) return null;
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [body, sig] = parts;
  if (!body || !sig) return null;

  const expected = createHmac("sha256", getSessionSecret()).update(body).digest("base64url");
  const sigBuf = Buffer.from(sig, "utf8");
  const expBuf = Buffer.from(expected, "utf8");
  if (sigBuf.length !== expBuf.length || !timingSafeEqual(sigBuf, expBuf)) {
    return null;
  }

  try {
    return JSON.parse(Buffer.from(body, "base64url").toString("utf8")) as T;
  } catch {
    return null;
  }
}

/**
 * Encrypts sensitive strings (e.g. TOTP secrets) with AES-256-GCM.
 */
export function encryptSecret(plaintext: string): string {
  const key = getTotpKeyBytes();
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", key, iv);
  const encrypted = Buffer.concat([cipher.update(plaintext, "utf8"), cipher.final()]);
  const tag = cipher.getAuthTag();
  return [iv.toString("base64url"), tag.toString("base64url"), encrypted.toString("base64url")].join(
    "."
  );
}

/**
 * Decrypts AES-256-GCM encrypted TOTP secrets.
 */
export function decryptSecret(ciphertext: string): string | null {
  const parts = ciphertext.split(".");
  if (parts.length !== 3) return null;
  const [ivStr, tagStr, encStr] = parts;
  try {
    const key = getTotpKeyBytes();
    const iv = Buffer.from(ivStr, "base64url");
    const tag = Buffer.from(tagStr, "base64url");
    const enc = Buffer.from(encStr, "base64url");
    const decipher = createDecipheriv("aes-256-gcm", key, iv);
    decipher.setAuthTag(tag);
    return Buffer.concat([decipher.update(enc), decipher.final()]).toString("utf8");
  } catch {
    return null;
  }
}

export function generateOtpCode(): string {
  return String(randomInt(0, 1_000_000)).padStart(6, "0");
}

export function hashOtp(email: string, code: string): string {
  return createHmac("sha256", getSessionSecret())
    .update(`${email.trim().toLowerCase()}:${code.trim()}`)
    .digest("hex");
}

export function constantTimeEqualHex(a: string, b: string): boolean {
  const bufA = Buffer.from(a, "hex");
  const bufB = Buffer.from(b, "hex");
  if (bufA.length !== bufB.length || bufA.length === 0) return false;
  return timingSafeEqual(bufA, bufB);
}
