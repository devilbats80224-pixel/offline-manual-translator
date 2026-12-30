# Draft capacity v2 (isolated implementation)

`openIndexedDraftStore()` is not yet called by the live application. It upgrades the existing `paperflow-vetted-memory-v1` database from version 1 to 2; it never opens another production database or edits the `memory/vetted` record. The runtime application must not call the old explicit version-1 reader after the upgrade. The approved-memory adapter and portable backup v2 must be integrated together before enabling this migration for real devices.

- `draftRows`: primary key is the exact existing source/context slot SHA; ordered compound indexes for scope/key, scope/state/key, scope/source SHA/key, and state. An active/recycled row preserves source, target, scope, context, edition, occurrence and provenance. A purged slot keeps a text-free tombstone, never a learned or approved entry. Online and local observations remain separate scope areas.
- `draftMeta`: global revision, clear epoch/barrier, separate scope revisions/barriers, and a byte-exact legacy rollback record + SHA and length. The preflight validates all old data and individual draft hashes. The versionchange transaction compares the same legacy snapshot, writes every row and metadata entry, reads back every row and the counts, and aborts atomically on mismatch or quota failure. The exact approved root is not rewritten.
- `readScope(scope,{after,limit,state,sourceSHA,token})`: a bounded page, not a database capacity limit. Continue with `next` and the returned private read token. A changed scope or global clear invalidates the old token. Use `listScopes` for a bounded, globally revision-bound backup enumeration and `readStatus` for its global token.
- `append(scope,proposals,token,{allowed})`: at most 128 rows **per transaction**, no total draft-count or total byte cap. Local model proposals must still carry the existing live source-only proposal custody. Existing exact rows are idempotent; conflicting, recycled or purged slots do not revive. The caller can continue another bounded transaction using the newly read-back token.
- `change(scope,token,{action,key,expected,...})`: edit (local observed only), recycle, restore, explicit confirmed purge. The selected current full row and slot identity must match; permission and mutation are rechecked during the IDB transaction. No action turns a draft into approved memory.
- `clearScope` and `clearAll` require explicit confirmation and a currently valid scope/global token; stream text-free tombstones in one native transaction and preserve the clear barrier. The approved layer remains unchanged.

The v1 migration rollback record and original untouched legacy array are intentionally retained until the future approved adapter and backup v2 have passed an independent complete restore/readback. That integration must then retire the obsolete legacy draft payload/temporary rollback copy under the existing backup/deletion policy; the rollback snapshot is never a reusable draft source and must not bypass a current tombstone or clear barrier. Do not enable this module on a user's actual database until that retirement and backup path are complete.

Source-only actual Chromium IndexedDB regression (disposable origin, no production package or original document):

```sh
CHROME_PATH=/path/to/chrome node test/indexed-draft-capacity-browser.mjs
```

The test exercises the old 1 MB array rejection with the same authentic local source-only observation proposals that the new database durably accepts, migration validation and atomic failure incl. stale v1 CAS and injected quota, restart and bounded query, concurrent tab CAS, scope enumeration, edit/recycle/restore/purge, scope/global clear, native transaction quota/abort/mutation, and approved isolation. The quota condition is a controlled injected `QuotaExceededError` in a real browser IndexedDB transaction, not a claim of physical storage exhaustion.
