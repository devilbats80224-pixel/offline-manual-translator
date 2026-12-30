import assert from 'node:assert/strict';
import test from 'node:test';
import {readFile} from 'node:fs/promises';
test('required Linux cold browser runs actual local draft retention against the exact package',async()=>{
 const workflow=await readFile(new URL('../.github/workflows/verify.yml',import.meta.url),'utf8');
 const cold=workflow.slice(workflow.indexOf('  browser:\n'),workflow.indexOf('  mobile:\n'));
 assert.match(cold,/id: local-observed-draft-package\n\s+if: matrix\.runner == 'ubuntu-24\.04'[\s\S]*?run: set -o pipefail; node test\/local-observed-draft-package-browser\.mjs/u);
 assert.match(cold,/LOCAL_OBSERVED_DRAFT_PACKAGE: \$\{\{ steps\.local-observed-draft-package\.outcome \}\}/u);
 assert.match(cold,/require_outcomes success AUTOMATIC_DEFAULT_DESKTOP LOCAL_OBSERVED_DRAFT_PACKAGE INDEXED_DRAFT_CAPACITY; else require_outcomes skipped AUTOMATIC_DEFAULT_DESKTOP LOCAL_OBSERVED_DRAFT_PACKAGE INDEXED_DRAFT_CAPACITY/u);
 assert.match(cold,/id: local-observed-draft-package\n\s+if: matrix\.runner == 'ubuntu-24\.04'\n\s+timeout-minutes: 4\n/u);
 assert.match(cold,/id: indexed-draft-capacity\n\s+if: matrix\.runner == 'ubuntu-24\.04'\n\s+timeout-minutes: 4[\s\S]*?node test\/indexed-draft-capacity-browser\.mjs[\s\S]*?node test\/indexed-draft-app-browser\.mjs[\s\S]*?node test\/indexed-draft-legacy-package-browser\.mjs/u);
 assert.match(cold,/INDEXED_DRAFT_CAPACITY: \$\{\{ steps\.indexed-draft-capacity\.outcome \}\}/u);
 const browser=await readFile(new URL('./local-observed-draft-package-browser.mjs',import.meta.url),'utf8');
 for(const evidence of ['SHA256SUMS','launchPersistentContext','local-observed-v1','__readLocalModelRequests','data-local-observed-draft-hits','sourceSHA','targetSHA','sameScopeReviewHit','otherScopeNoReviewHit','noDraftAutoPromotion','ctx.close()'])assert.ok(browser.includes(evidence),evidence);
});
