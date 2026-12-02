# manshoor.pk — Pakistan's Public Ledger of Political Promises

> **The Enlight Lab (Peshawar, Khyber Pakhtunkhwa, Pakistan)**  
> A bilingual (English + Urdu RTL) public accountability ledger turning 2024 election manifestos into sourced, verifiable pledges with two-tier human verification and an append-only audit trail.

---

## Core Non-Negotiable Safeguards

- **Evidence before status:** Every extracted pledge enters as `Unverified`. No status can change publicly without cited, dated sources approved by an independent Journalist.
- **Two-tier verification:** Proposer (`Civic Innovator`) can never equal Approver (`Journalist`), enforced both in API guards and PostgreSQL SQL triggers (`drizzle/0001_triggers_and_fts.sql`).
- **Append-only history:** `evidence`, `status_changes`, and `audit_logs` are immutable (`prevent_append_only_mutation()` trigger blocks `UPDATE` and `DELETE`).
- **Neutrality by design:** Zero party colours, party logos, politician photos, or barred election symbols anywhere in schema or UI. Federal (PML-N-led) and KP (PTI-led) get equal weight.
- **Privacy & Safety:** Contributor identity hiding (`One-Click Hide Identity`), zero third-party trackers, and strictly cohort-aggregated reporting.

---

## Local Quick-Start

1. Copy `.env.example` to `.env.local` (leave `DATABASE_URL` blank to use the built-in local workspace fallback, or point it to Postgres 16+):
   ```bash
   cp .env.example .env.local
   ```
2. Install dependencies & run checks:
   ```bash
   pnpm install
   pnpm run typecheck
   pnpm run lint
   pnpm run test
   pnpm run build
   pnpm run start
   ```
3. Visit:
   - Public site (English): `http://localhost:3000/en`
   - Public site (Urdu RTL): `http://localhost:3000/ur`
   - Verification Workspace Login: `http://localhost:3000/workspace/login`

---

## Step-by-Step: Push to GitHub & Deploy Live

### Step 1: Record All Code & Future Changes on GitHub
1. Create an empty repository on GitHub (`https://github.com/new`), e.g. `manshoor-pk` (do **not** add a README/license there so history stays clean).
2. In PowerShell inside `c:\Users\sgigy\Downloads\Manshoor`:
   ```powershell
   & "C:\Program Files\Git\cmd\git.exe" init -b main
   & "C:\Program Files\Git\cmd\git.exe" config user.name "Your Name"
   & "C:\Program Files\Git\cmd\git.exe" config user.email "you@example.com"
   & "C:\Program Files\Git\cmd\git.exe" add .
   & "C:\Program Files\Git\cmd\git.exe" commit -m "feat: manshoor.pk bilingual accountability ledger and workspace"
   & "C:\Program Files\Git\cmd\git.exe" remote add origin https://github.com/<your-username>/<your-repo>.git
   & "C:\Program Files\Git\cmd\git.exe" push -u origin main
   ```
   *(Sign in when Git Credential Manager prompts in your browser. To enable GitHub Actions CI & nightly snapshots, enable `docs/github-workflows/ci.yml` and `docs/github-workflows/nightly-snapshot.yml` under `.github/workflows/` via GitHub Web UI or a token with `workflow` scope.)*

### Step 2: Deploy Production App (Recommended Stack: Vercel + Neon + Resend + Cloudflare)
1. **Create Free PostgreSQL Database (Neon):**
   - Sign in at `https://neon.tech` and create a Postgres 16 project (`manshoor-prod`).
   - Copy the pooled/direct `DATABASE_URL`.
   - Run database migrations and production seed locally once:
     ```powershell
     $env:DATABASE_URL="postgresql://..."
     pnpm run db:migrate
     pnpm run seed:production
     ```
2. **Connect GitHub Repo to Vercel:**
   - Sign in at `https://vercel.com/new` with GitHub and import your `manshoor-pk` repository.
   - Vercel detects Next.js automatically; set **Install Command** to `pnpm install --frozen-lockfile` and **Build Command** to `pnpm run build`.
3. **Add Environment Variables in Vercel Project Settings:**
   - `APP_ENV=production`
   - `APP_URL=https://manshoor.pk` (or your Vercel preview URL first)
   - `ALLOW_DEMO_SEED=false`
   - `DATABASE_URL=<your-neon-postgres-url>`
   - `SESSION_SECRET=<generate 64-char random hex>`
   - `TOTP_ENCRYPTION_KEY=<generate 32-byte base64 key>`
   - `RESEND_API_KEY=<from resend.com>` + `EMAIL_FROM=noreply@manshoor.pk`
   - `TURNSTILE_SECRET_KEY=<from Cloudflare Turnstile>` + `TURNSTILE_SITE_KEY`
4. **Domain, CDN & Bot Protection (Cloudflare):**
   - Point `manshoor.pk` DNS A/CNAME through **Cloudflare** (Free tier) with HTTPS Strict mode and Turnstile widget keys.
5. **Nightly Public Backup Archive (`manshoor-data`):**
   - Create a second **public** repo `manshoor-data`.
   - In your main GitHub repo Settings → Secrets and variables → Actions:
     - Variable `MANSHOOR_DATA_REPO`: `<your-org>/manshoor-data`
     - Secret `MANSHOOR_DATA_TOKEN`: GitHub Personal Access Token with `contents: write` on `manshoor-data`.
   - `.github/workflows/nightly-snapshot.yml` will automatically commit updated JSON + CSV exports nightly at 02:00 PKT.

### Alternative Self-Hosted VPS Deployment (~US$5.50/mo)
- Provision an Ubuntu VPS (e.g., Hetzner CX22 + Coolify), copy `.env.example` to `.env`, and run:
  ```bash
  docker compose up -d --build
  docker compose exec app pnpm run db:migrate && docker compose exec app pnpm run seed:production
  ```

---

## Useful CLI Scripts

| Command | Purpose |
| --- | --- |
| `pnpm run dev` | Local development server |
| `pnpm run build` / `pnpm run start` | Production build & server |
| `pnpm run typecheck` / `pnpm run lint` | TypeScript & ESLint verification |
| `pnpm run test` | Unit & security/DB trigger integration suite |
| `pnpm run extract:pledges` | Extract pledges from manifesto PDFs (`--pdf=...`) |
| `pnpm run import:pledges` | Idempotently import reviewed JSON batch as `unverified` |
| `pnpm run export:snapshot` | Generate `pledges.json`, UTF-8 BOM CSVs, and `CHANGELOG.md` |
| `pnpm run drill:backup` | Run automated schema backup, checksum, restore & trigger test |
