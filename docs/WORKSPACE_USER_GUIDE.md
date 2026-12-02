# manshoor.pk Verification Workspace — User Guide (EN / اردو)

A concise guide for non-technical team members at **The Enlight Lab**.

---

## 1. Signing In (لاگ ان اور دو مرحلہ تصدیق)

1. Open `/workspace/login` and enter your official email address.
2. Enter the 6-digit one-time code (OTP) sent to your email (or click the magic link).
3. **Mandatory 2FA (Journalist, Editor, Admin roles):**
   - On first login, open your Authenticator app (Google Authenticator, 1Password, or Bitwarden), add the displayed key (`Add Setup Key`), and enter the 6-digit code.
   - You will never be able to approve or publish statuses without 2FA enabled.

---

## 2. Step-by-Step Editorial Roles

### Research Consultants (Extract & Check Quotes)
1. Go to **Manifestos** (`/workspace/manifestos`) to upload or view the official election manifesto PDF.
2. Click **Edit** on any pledge in the **Dashboard** (`/workspace`) to inspect the side-by-side PDF page, verify the **verbatim quote** and **page number**, write neutral English & Urdu summaries, check duplicate warnings, and mark measurability.
3. *Rule:* Research Consultants cannot change `public_status` — all pledges enter as **Unverified**.

### Civic Innovators (Tier 1: Gather Evidence & Propose Status)
1. Click **Verify** on a pledge -> click **Claim Pledge**.
2. Add one or more dated sources under **Gather Dated Evidence** (`Budget Document`, `Gazette Notification`, `RTI Response`, `Credible News`, etc.). Every HTTP URL is automatically archived via the **Wayback Machine**.
3. Check the live **Evidence Gate**:
   - **Fulfilled** requires at least **2 sources**, including **1 primary official source**.
   - **Partially Fulfilled** / **Unfulfilled** require at least **1 dated source**.
4. Write neutral EN & UR rationales and submit your proposal to the Journalist queue. You cannot approve your own proposal.

### Independent Journalists (Tier 2: Review & Publish)
1. Open items from the **Pending Journalist Verification Queue** on `/workspace`.
2. Verify the proposal diff, cited evidence excerpts, and archived URLs.
3. If you have any personal, institutional, or advisory conflict on a pledge, enter a reason under **Conflict-of-Interest Recusal** and click **Declare Recusal** — your review controls will lock automatically.
4. Complete the 3-point checklist and click **Approve & Publish Status ✓**, **Request Changes**, or **Reject**.

### Editors & Administrators
- **Corrections (`/workspace/corrections`):** Propose a public correction with a mandatory `Public Correction Note`. History is append-only; nothing is deleted.
- **Public Tips (`/workspace/submissions`):** Triage citizen-submitted URLs and tips.
- **WhatsApp Digests (`/workspace/digests`):** Compose bilingual updates and click **Copy WhatsApp Broadcast Text**.
- **Safety & Identity (`/workspace/users`):** Click **One-Click Hide Identity** at any time to immediately anonymize any contributor (especially young women verifiers) to `Manshoor Verification Team`. Individual gender is never visible in user screens or exports.
- **Settings (`/workspace/settings`):** Control `Public Launch Enabled`, WhatsApp Channel link, funder placeholder text, and verification source thresholds.
- **Reports (`/workspace/reports`):** Export monthly grant throughput CSVs (strictly cohort-aggregated).
