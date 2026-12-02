import { describe, expect, it } from "vitest";
import { buildSecurityHeaders } from "@/lib/security/headers";
import { runBackupRestoreDrill } from "../../scripts/backup-and-restore-drill";

describe("Phase 5 Security Hardening & Backup/Restore Drill", () => {
  it("enforces strict CSP and frame-ancestors on public & workspace routes while permitting /embed/*", () => {
    const wsHeaders = Object.fromEntries(
      buildSecurityHeaders("/workspace/review/1").map((h) => [h.key, h.value])
    );
    expect(wsHeaders["X-Frame-Options"]).toBe("DENY");
    expect(wsHeaders["X-Content-Type-Options"]).toBe("nosniff");
    expect(wsHeaders["Content-Security-Policy"]).toContain("frame-ancestors 'none'");
    expect(wsHeaders["Content-Security-Policy"]).toContain("object-src 'self' blob:");
    expect(wsHeaders["Referrer-Policy"]).toBe("strict-origin-when-cross-origin");

    const embedHeaders = Object.fromEntries(
      buildSecurityHeaders("/embed/pledge/DEMO-KP-9001").map((h) => [h.key, h.value])
    );
    expect(embedHeaders["X-Frame-Options"]).toBeUndefined();
    expect(embedHeaders["Content-Security-Policy"]).toContain("frame-ancestors *");
  });

  it("completes full PostgreSQL/PGlite backup, SHA-256 verify, clean restore & trigger check", async () => {
    const drill = await runBackupRestoreDrill();
    expect(drill.checksumSha256).toMatch(/^[a-f0-9]{64}$/);
    expect(drill.restoredCounts).toEqual(drill.sourceCounts);
    expect(drill.restoredCounts.sectors).toBe(22);
    expect(drill.triggersVerifiedAfterRestore).toBe(true);
  });
});
