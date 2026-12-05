# Inventory import: implementation status

The server importer is prepared and covered by local tests. It is not a deployed service on GitHub Pages. The public Pages build is static and does not provide API routes, a database or partner authentication.

The private review tool can read an XLSX file, map its columns, compare a supplied inventory snapshot and export a proposed change set. This does not update production inventory.

## Data rules

- Unit keys are project code plus the developer's stable unit reference. Duplicate references block the entire import.
- Numeric EUR prices support up to two decimals. A decimal comma is accepted in text cells; ambiguous currency/thousands strings are rejected rather than guessed. No VAT is added by the importer: the file must match the project's stored source-price basis.
- Empty price/status cells retain confirmed previously imported values. New or illustrative units require both fields. Omitted units are retained; omission never means Sold.
- The preview reports changed and unchanged rows. The server validates the submitted values, project, Origin and administrator role again.
- Each changed unit carries its current version. A stale version rejects the import. Database event-version checks also run inside the write batch.
- A successful batch records source filename, actor, time, project, count and before/after values in inventory_imports. Audit data and stock updates are committed together.

Cloudflare D1 documents batch execution as one SQLite transaction with rollback on failure: https://developers.cloudflare.com/d1/worker-api/d1-database/#batch

## Before production use

1. Configure a real server host and database; keep the public catalogue on GitHub Pages if desired.
2. Implement and verify the intended invitation-only partner identity and project permissions. The existing Site-specific ChatGPT auth adapter assumes a trusted platform proxy; it is not a standalone authentication solution for arbitrary hosting.
3. Apply the committed Drizzle migrations, including 0003_inventory-import-history, in an isolated test database before production migration.
4. Test with an approved current developer file, correct VAT basis and real accounts. Verify project isolation, concurrency, file limits and hosting query limits.
5. Connect authenticated CRM inventory exports as the comparison snapshot. Drive synchronisation is a separate integration and is not implemented here.

Local validation:

    node scripts/test-stock-import.cjs
    node_modules/.bin/tsc --noEmit --incremental false
    npm run build:pages

The test uses in-memory SQLite and mocks the authentication/provider boundary. It checks row rules, decimal precision, role/Origin rejection, stale versions, audit records and transaction rollback. It is not proof of deployed authentication, cloud permissions or production concurrency.
