import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { afterAll, describe, expect, it } from "vitest";
import { checkRateLimit, rateLimitedResponse } from "@/lib/api/rate-limit";
import { verifyTurnstileToken } from "@/lib/security/turnstile";
import { exportPublicSnapshot } from "../../scripts/export-snapshot";

let tempSnapDir: string | null = null;

afterAll(async () => {
  if (tempSnapDir) {
    await fs.rm(tempSnapDir, { recursive: true, force: true });
  }
});

describe("Phase 4 Open Data, Rate Limiting, Turnstile & Snapshot Export", () => {
  it("enforces sliding rate limits and emits standard 429 headers", () => {
    const key = `test-ip-${Date.now()}`;
    const r1 = checkRateLimit(key, 2, 60_000, 1000);
    const r2 = checkRateLimit(key, 2, 60_000, 1100);
    const r3 = checkRateLimit(key, 2, 60_000, 1200);

    expect(r1.allowed).toBe(true);
    expect(r1.remaining).toBe(1);
    expect(r2.allowed).toBe(true);
    expect(r2.remaining).toBe(0);
    expect(r3.allowed).toBe(false);

    const res = rateLimitedResponse(r3);
    expect(res.status).toBe(429);
    expect(res.headers.get("Retry-After")).toBeTruthy();
    expect(res.headers.get("Access-Control-Allow-Origin")).toBe("*");
  });

  it("requires valid Turnstile token when secret is configured, and skips cleanly in local sandbox", async () => {
    const prev = process.env.TURNSTILE_SECRET_KEY;
    delete process.env.TURNSTILE_SECRET_KEY;
    const sandboxRes = await verifyTurnstileToken({ token: null });
    expect(sandboxRes.ok).toBe(true);
    expect(sandboxRes.mode).toBe("sandbox_bypass");

    process.env.TURNSTILE_SECRET_KEY = "dummy-secret";
    const missingToken = await verifyTurnstileToken({ token: "" });
    expect(missingToken.ok).toBe(false);

    if (prev === undefined) {
      delete process.env.TURNSTILE_SECRET_KEY;
    } else {
      process.env.TURNSTILE_SECRET_KEY = prev;
    }
  });

  it("exports deterministic JSON + UTF-8 BOM CSV snapshot excluding DEMO rows & generating CHANGELOG", async () => {
    tempSnapDir = await fs.mkdtemp(path.join(os.tmpdir(), "manshoor-snap-"));
    const first = await exportPublicSnapshot({ outDir: tempSnapDir });
    expect(first.pledgeCount).toBe(28);
    expect(first.changelogDelta).toContain("Initial snapshot");

    const csvText = await fs.readFile(path.join(tempSnapDir, "pledges.csv"), "utf8");
    expect(csvText.charCodeAt(0)).toBe(0xfeff); // UTF-8 BOM
    expect(csvText).toContain("MNS-FED-0001");
    expect(csvText).not.toContain("DEMO-");

    const second = await exportPublicSnapshot({ outDir: tempSnapDir });
    expect(second.changelogDelta).toContain("+0 new pledge(s), 0 status change(s)");

    const changelog = await fs.readFile(path.join(tempSnapDir, "CHANGELOG.md"), "utf8");
    expect(changelog).toContain("manshoor-data Nightly Snapshot Changelog");
  });
});
