# OffplanDevelopments partner workspace

This standalone Worker provides invitation-only sign-in, company/project permissions, buyer introductions, follow-up assignments and versioned inventory imports. It does not use ChatGPT authentication or trust identity headers from the browser.

The public property website remains on GitHub Pages. No domain is needed to run this local workspace. A shared server deployment later needs a hosting account; the provider's default HTTPS address can be used before purchasing a domain.

## Run locally

From the repository root:

    node backend/dev.cjs

Open http://127.0.0.1:8782 and use **Open local administrator preview**. This creates the owner account and nine project records. No sample units or buyer records are added. Data persists in `.wrangler/portal-local` on this computer.

The launcher creates an ignored `backend/.dev.vars` file containing a random local setup key, with owner-only file permissions. Do not commit this file or local database state. The development administrator shortcut requires both local-development configuration and a loopback URL. It is unavailable on public server addresses.

Local invitation links only work on this computer. Use separate browser profiles to test different agents; they are not shareable with colleagues on other computers until server hosting is configured.

## Workflow

1. Administrator creates a single-use invitation, selects its role and project access, copies the link and delivers it privately. No automatic invitation email is sent. Links expire after 48 hours.
2. The invited person activates the link with their name. The token is removed from the URL before network calls; only its SHA-256 hash is stored. The server issues a seven-day HttpOnly session cookie. Public server cookies are Secure and host-only.
3. Activating a new invitation applies exactly the selected projects and revokes older sessions for that account in the company. Administrators can separately change project access, deactivate/reactivate accounts and cancel invitations.
4. Agents see assigned projects and their own or assigned buyer introductions. Buyer introductions retain the original introducing agent when responsibility changes.
5. Administrators approve/decline introductions, match units and assign a responsible team member. Next activities and due dates are linked to each lead. Agents can update follow-ups on their permitted cases, but cannot approve introductions or reassign records.
6. Export inventory JSON and use the private Excel control tool to prepare a reviewed change proposal. Upload its JSON in Inventory import. Review and apply batches of up to 20 changes.
7. Administrators can change a unit's status directly in Inventory. This uses the same versioned transaction and import history. A lead's approval does not reserve or sell a unit; changing stock status does not change lead stage.

All access is checked on the server against current company membership and project grants. Deactivation and project changes revoke sessions. Stock imports check project, source-price/VAT basis, duplicate references and expected unit versions; a failed batch rolls back together with its audit record. Missing rows are never interpreted as Sold.

There is no password or public sign-up flow. To sign in again after session expiry, the administrator issues a new private link. Automatic email delivery, self-service recovery, a public catalogue-to-CRM integration and Google Drive synchronisation are not included.

## Tests

    node backend/tests/portal.test.cjs
    node_modules/.bin/tsc --noEmit --incremental false
    node_modules/.bin/wrangler deploy --dry-run --config backend/wrangler.jsonc

The unit/integration suite runs real SQL in in-memory SQLite. It tests invitation expiry, replay and concurrent exchange, cookie flags, company/project isolation, lead attribution, assignment, deactivation, source-header rejection and atomic stock writes.

For native Worker/D1 and browser checks, start a separate local test state:

    OFFPLAN_LOCAL_PORT=8783 OFFPLAN_LOCAL_STATE=/tmp/offplan-portal-qa-state node backend/dev.cjs
    node backend/tests/portal-browser.cjs

Configure OFFPLAN_BROWSER_MODULE and OFFPLAN_CHROME_PATH if Playwright Core / Chrome are installed elsewhere. Screenshots default to ignored `.wrangler/portal-test-output`; OFFPLAN_QA_OUTPUT can override that location.

The browser suite uses synthetic `example.invalid` contacts in the isolated test database. It exercises two independent agent sessions, invitation activation, unit imports, reassignment, follow-ups, manual status updates and revocation. It does not send emails or modify the production catalogue. Tests do not constitute a formal security audit.

## Later server deployment

`wrangler.jsonc` is a local-development configuration with a placeholder database ID. Do not treat it as an existing cloud resource. Copy `wrangler.production.example.jsonc`, provide a real D1 database ID and keep LOCAL_DEVELOPMENT false.

After an owner-controlled Cloudflare account exists: authenticate the CLI, create D1, apply `backend/migrations` to a staging database and set a random BOOTSTRAP_TOKEN as a server secret. Call `/api/bootstrap` once from the same origin with the bearer setup key to initialise the owner and catalogue. Remove the bootstrap secret after setup. Initial owner email is configured in ADMIN_EMAIL. Deploy and test real accounts over HTTPS before using customer records.

Keep the original GitHub Pages frontend separate until the server address and inquiry integration are explicitly configured. The older `app/partners` Site-specific adapter is not used by this standalone backend.
