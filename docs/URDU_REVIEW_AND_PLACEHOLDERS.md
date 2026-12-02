# Pre-Launch Review Checklist — Urdu Copy & Placeholders

Review and confirm each item below in `/workspace/settings` or source files before flipping `launch_enabled = true`.

---

## 1. Assets & External Accounts Needed Before Launch

| Item | Current Placeholder | Where to Update |
| --- | --- | --- |
| **Final Brand Logo** | Placeholder geometric SVG wordmark (`ManshoorLogo.tsx`) | Replace inside `src/components/ornaments/ManshoorLogo.tsx` |
| **PTI 2024 Manifesto PDF** | Not yet placed in `/data/manifestos/` (currently 3 DEMO KP items) | Upload via `/workspace/manifestos` and extract with `scripts/extract-pledges.ts` |
| **Phase 1 Pledge Count** | 28 real PML-N pledges + 4 DEMO items | Complete extraction target (`300–400` pledges) + verify `>=150` via `/workspace` |
| **WhatsApp Channel URL** | `https://whatsapp.com/channel/PLACEHOLDER` | Update in `/workspace/settings` |
| **Funder Acknowledgment** | Disabled by default | Enable & enter exact donor wording in `/workspace/settings` if required |
| **Team Attribution Names** | Seeded sample staff emails | Add real team members via DB seed / `/workspace/users` (`team_only` / `hideIdentityOverride` for safety) |
| **Methodology Final Copy** | Marked `DRAFT` in `DEFAULT_SETTINGS` | Confirm final English & Urdu methodology text |
| **Production API Keys** | Unset in `.env.local` | Set `DATABASE_URL`, `SESSION_SECRET`, `TOTP_ENCRYPTION_KEY`, `RESEND_API_KEY`, `TURNSTILE_SECRET_KEY`, `R2_*` |

## 2. Draft Urdu Translations Marked `TODO-UR-REVIEW`

Native Urdu editorial review recommended for final nuance before launch:
- **Tagline & Status Labels** (`src/lib/i18n/public-strings.ts`):
  - `کیا وعدہ کیا، کتنا نبھایا؟`
  - `پورا ہوا` / `جزوی طور پر پورا` / `پورا نہیں ہوا` / `غیر تصدیق شدہ`
  - Footer wink: `دیکھ مگر ثبوت سے`
- **Methodology & Sector Names** (`src/db/seed-data.ts`):
  - Draft Urdu criteria descriptions under `methodology_content`
  - 22 Sector labels (e.g. `ضم شدہ اضلاع`, `سماجی تحفظ`, `گورننس اور احتساب`)
- **Translated Pledge Summaries** (`src/data/pmln-2024-extracted.ts`):
  - All 28 Urdu `summaryUr` one-liners carry `// TODO-UR-REVIEW` comments for quick editorial review in `/workspace/pledges/[id]/edit`.
