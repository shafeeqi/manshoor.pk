# Emergency Mirror & Redeploy Runbook (`MIRROR.md`)

> **Resilience Guarantee:** Pakistan's civic space can experience intermittent blocking or downtime. Every published record on **manshoor.pk** is backed up nightly to the public **`manshoor-data`** repository and can be restored or mirrored independently in under 15 minutes.

---

## Scenario A — Primary App Domain Blocked (Instant Mirror Redeploy)

1. Point a backup domain (e.g. `manshoor-mirror.org` or a fresh `.vercel.app` / Cloudflare Pages URL) to the existing deployment or redeploy from the GitHub repository:
   - Connect the GitHub repository to a fresh **Vercel**, **Netlify**, or **Coolify** project.
   - Set `APP_URL=https://<mirror-domain>` and point `DATABASE_URL` to the primary or restored Neon Postgres backup branch.
   - All URLs (`/[locale]/pledges/[code]`, `/api/og/*`, `/api/v1/*`) use `APP_URL` dynamically and work immediately.

## Scenario B — Full Database Recovery (30-Day Retention Restore)

1. **Neon / Postgres PITR Restore:** Restore from daily snapshot in Neon Console (or `pg_restore` from encrypted R2 daily dump).
2. **Verify Append-Only Triggers & Data Integrity:**
   ```bash
   pnpm run db:migrate
   pnpm run drill:backup
   ```
   Confirm `triggersVerifiedAfterRestore: true` before reopening `/workspace`.

## Scenario C — Static Zero-Backend Emergency Ledger (from `manshoor-data`)

Even if Node.js hosting and Postgres are both offline:
1. Enable **GitHub Pages** directly on your public **`manshoor-data`** repository (`Settings -> Pages -> Deploy from main branch`).
2. Journalists and citizens can immediately download or inspect every sourced pledge, evidence URL, Wayback snapshot, and approval history from:
   - `https://<org>.github.io/manshoor-data/pledges.json`
   - `https://<org>.github.io/manshoor-data/pledges.csv`
   - `https://<org>.github.io/manshoor-data/evidence.csv`
   - `https://<org>.github.io/manshoor-data/status_changes.csv`
