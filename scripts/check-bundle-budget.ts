import fs from "node:fs/promises";
import path from "node:path";
import { gzipSync } from "node:zlib";
import { pathToFileURL } from "node:url";

export interface BundleBudgetReport {
  sharedChunkFiles: number;
  rawBytes: number;
  gzipBytes: number;
  gzipKb: number;
  budgetKb: number;
  withinBudget: boolean;
}

export async function checkGzipBundleBudget(budgetKb = 150): Promise<BundleBudgetReport> {
  const nextDir = path.resolve(process.cwd(), ".next");
  const manifestRaw = await fs.readFile(path.join(nextDir, "build-manifest.json"), "utf8");
  const manifest = JSON.parse(manifestRaw) as {
    rootMainFiles?: string[];
    polyfillFiles?: string[];
  };

  const sharedFiles = Array.from(
    new Set([...(manifest.rootMainFiles ?? []), ...(manifest.polyfillFiles ?? [])])
  ).filter((f) => f.endsWith(".js"));

  let rawBytes = 0;
  let gzipBytes = 0;
  for (const rel of sharedFiles) {
    const buf = await fs.readFile(path.join(nextDir, rel));
    rawBytes += buf.byteLength;
    gzipBytes += gzipSync(buf, { level: 9 }).byteLength;
  }

  const gzipKb = Math.round((gzipBytes / 1024) * 100) / 100;
  return {
    sharedChunkFiles: sharedFiles.length,
    rawBytes,
    gzipBytes,
    gzipKb,
    budgetKb,
    withinBudget: gzipKb <= budgetKb,
  };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  checkGzipBundleBudget().then((rep) => {
    console.log(JSON.stringify(rep, null, 2));
    if (!rep.withinBudget) {
      process.exitCode = 1;
    }
  });
}
