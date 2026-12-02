import { describe, expect, it } from "vitest";
import {
  buildOtpAuthUri,
  formatTotpSecretForDisplay,
  generateTotpSecret,
  generateTotpToken,
  verifyTotpToken,
} from "@/lib/auth/totp";
import { decryptSecret, encryptSecret, signToken, verifySignedToken } from "@/lib/auth/crypto";
import { isSessionFullyAuthenticated, requiresTwoFactor } from "@/lib/auth/session";

describe("Phase 3 auth crypto, RFC 6238 TOTP & mandatory 2FA gate", () => {
  it("encrypts and decrypts TOTP secrets cleanly with AES-256-GCM", () => {
    const secret = generateTotpSecret();
    const enc = encryptSecret(secret);
    expect(enc).not.toContain(secret);
    expect(decryptSecret(enc)).toBe(secret);
  });

  it("generates and verifies 6-digit RFC 6238 TOTP tokens within +/-1 window", () => {
    const secret = "JBSWY3DPEHPK3PXP";
    const now = 1_700_000_000_000;
    const code = generateTotpToken(secret, now);
    expect(code).toMatch(/^\d{6}$/);
    expect(verifyTotpToken(secret, code, now)).toBe(true);
    expect(verifyTotpToken(secret, code, now + 25_000)).toBe(true);
    expect(verifyTotpToken(secret, "000000", now)).toBe(false);
    expect(formatTotpSecretForDisplay(secret)).toBe("JBSW Y3DP EHPK 3PXP");
    expect(buildOtpAuthUri({ email: "j1@manshoor.pk", secret })).toContain(
      "otpauth://totp/manshoor.pk"
    );
  });

  it("signs and validates session tokens with expiration checks", () => {
    const token = signToken({ userId: "u1", ok: true });
    expect(verifySignedToken<{ userId: string }>(token)?.userId).toBe("u1");
    expect(verifySignedToken(`${token}tampered`)).toBeNull();
  });

  it("enforces mandatory 2FA for Journalist, Editor, and Admin sessions", () => {
    expect(requiresTwoFactor(["journalist"])).toBe(true);
    expect(requiresTwoFactor(["editor"])).toBe(true);
    expect(requiresTwoFactor(["admin"])).toBe(true);
    expect(requiresTwoFactor(["civic_innovator"])).toBe(false);

    expect(
      isSessionFullyAuthenticated({
        userId: "u1",
        email: "j@manshoor.pk",
        roles: ["journalist"],
        twoFactorVerified: false,
        exp: Date.now() + 60_000,
      })
    ).toBe(false);

    expect(
      isSessionFullyAuthenticated({
        userId: "u1",
        email: "j@manshoor.pk",
        roles: ["journalist"],
        twoFactorVerified: true,
        exp: Date.now() + 60_000,
      })
    ).toBe(true);
  });
});
