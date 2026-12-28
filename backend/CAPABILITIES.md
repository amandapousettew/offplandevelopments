# OffplanDevelopments capability and rollout checklist

Reviewed against Bricly's public product descriptions on 28 December 2026. This is a functional comparison, not a claim that we have inspected its private software or reproduced its complete service.

Sources: [Overview](https://bricly.com/), [Inventory](https://bricly.com/product-inventory), [Marketing](https://bricly.com/product-marketing), [Personalised sales and presentations](https://bricly.com/product-sales), [Contracts](https://bricly.com/product-contracts), [Reporting](https://bricly.com/product-reporting).

**Public** means implemented in the GitHub Pages build. **Local** means implemented and tested in the standalone Worker but not deployed to shared hosting. **Partial** identifies the exact supported subset. **Remaining** means it is not operational or not implemented. GitHub publication alone does not change Local to Live.

| Area / capability | Status | What is delivered / next action |
|---|---|---|
| Portfolio, photos, plans and project facts | Public | Existing multilingual catalogue with source caveats and scrollable photo galleries. |
| Map, location and preference filters | Public | Existing saved area/filter search, mobile map starts minimised. Unconfirmed rental permission and views are not presented as verified. |
| Buyer qualification | Public + Local | Wishlist captures intended use, location, budget, bedrooms, priorities and buying timeline. Portal has a structured buyer brief. The two are not yet connected automatically. |
| Multi-project shortlist and comparison | Public | Select several projects, compare facts and print/save the comparison. Contact submission includes the shortlist and search brief. |
| Reservation requests | Public | Request a specific advertised home; no payment and no promise of an approved hold. |
| Shared unit inventory | Local | Source prices, VAT basis, stock state, versions and import history. Requires current developer data and deployed database. |
| Reviewed Excel import | Local | Reviewed JSON changes prepared from the Excel control process; stale versions and partial writes rejected. It is not a direct automatic Excel upload/sync. |
| Developer Google Drive sync | Remaining | Obtain folder access and stable unit identifiers; implement source adapter, review conflicts, confirm availability ownership. |
| Agent logins and project permissions | Local | Single-use invitation links; company/project scopes; deactivation and session revocation. No public sign-up or password recovery service. |
| Buyer attribution and assignment | Local | Original introducing agent is retained; administrators assign a responsible person. |
| Buyer pipeline and activity notes | Local | Structured phase, source/campaign, buying brief, dated activity notes and existing follow-up tasks. |
| Website-to-CRM capture | Remaining | Public forms currently reach the existing email form service. Deploy and configure a protected intake endpoint, deduplication and consent before routing real leads into CRM. |
| Meta / property portal capture | Remaining | Requires selected providers, access and webhook adapters with deduplication and source attribution. |
| WhatsApp / SMS / email inbox | Partial | Existing public WhatsApp contact link and email form. Unified sent/received conversation history and provider delivery are not implemented. |
| AI reply drafts | Partial / Local | Optional server adapter; human review required, no automatic delivery. Not active until provider key/model are configured and tested. |
| Autonomous lead follow-up agents | Remaining | No background AI agent. Define approval rules, suppression/consent, contact hours, retry limits and message providers before implementation. |
| Automated appointment booking / reminders | Remaining | Existing calendar booking link is separate from CRM. No CRM calendar synchronisation or scheduled reminder delivery. |
| Personal buyer packs | Local | Select imported units; snapshots contain photos, public plans/payment information and caveats. Administrator review required before link creation. |
| Private pack link and access | Local | Seven-day bearer link, hashed token, revocation, no buyer contact/internal notes in viewer. Deliver privately; anyone holding a valid link can open it. |
| Proposal engagement | Local | Optional consented opens and plan clicks, explicit follow-up request. Counts are events, not verified unique buyers. |
| AI restyled interiors | Remaining | No generated render service. Requires approved image rights/provider and explicit labels distinguishing concepts from developer specifications. |
| Temporary holds and approval | Local | Agent request, administrator approval/decline/release, expiry and one approved hold per unit. Does not reserve externally with a developer. |
| Developer-confirmed reservation terms | Remaining | Confirm hold authority/duration and reservation agreement per developer. An internal approved hold is not a signed developer reservation. |
| Document checklist | Local | Requested/received/signed metadata, deadlines and restricted HTTPS references. Signed is a manually verified administrator record. |
| Private document uploads / search | Remaining | No KYC or contract file storage. Select private storage, retention/access controls and implement upload/search. Use restricted existing storage meanwhile. |
| Electronic signatures | Remaining | No signature provider or legal document generation. Choose agreement templates and provider, implement callbacks and signed evidence. |
| Confirmed sale recording | Local | Administrator confirms an existing signed agreement and amount; guarded transaction updates stock, pipeline, lead, hold and audit. No payment processing. |
| Reporting and campaign spend | Partial / Local | Actual introductions, qualifications, holds, confirmed purchase values and manually entered spend; JSON export. Source attribution must be recorded. |
| Sales targets, marketing ROI and commissions | Remaining | No revenue/commission ledger, provider spend sync or target dashboard. Do not equate property value with company revenue. |
| Present mode | Local | Consistent project photos, plans, payment facts and imported stock, optional full screen. No 3D tour or generated styling. |
| Hosting and real multi-user access | Remaining | Cloudflare is not authenticated on this computer. Create/login to an owner-controlled account, create staging D1, deploy Worker, test HTTPS sessions and backups. An owned domain is optional. |

## Rollout order

1. **Amanda/Potros — hosting and access:** owner-controlled account, authorised team and project grants, current source inventory. No real buyer records in test databases.
2. **Backend — staging deployment:** migrations, server secrets, initial owner, separate testing database, HTTPS regression checks, backup/recovery drill.
3. **Backend + frontend — lead intake:** link the public forms to the chosen server, validate source/consent and deduplicate, then confirm a real authorised end-to-end inquiry before switching delivery.
4. **Operations — pilot:** one developer and two agents exercise an introduction, current stock check, reviewed buyer pack, developer-authorised hold and manually recorded outcome.
5. **Integrations — communication:** selected email/WhatsApp/calendar providers, human-reviewed drafts and scheduled follow-up rules. Sending to customers requires an agreed operational policy.
6. **Contracts and data:** private files/e-signatures, developer Drive adapters, spend synchronisation and commission rules, each with a separate acceptance check.

The software is not yet a full Bricly-equivalent production service. This checklist is deliberately explicit about that boundary.
