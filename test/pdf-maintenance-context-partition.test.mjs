import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {test} from 'node:test';
import assert from 'node:assert/strict';
const runner=fileURLToPath(new URL('./pdf-maintenance-context-suites.mjs',import.meta.url));
const list=(profile,group)=>JSON.parse(execFileSync(process.execPath,[runner,profile,'--list'],{
 env:{...process.env,PDF_CONTEXT_GROUP:group},encoding:'utf8'
}));
const expected=[
 'same-context full PDF reuse',
 'cassette context and changed-scope refusal',
 'same-context partial PDF reuse',
 'OCR image labels in their original place',
 'trim highlight while preserving nearby graphics',
 'complete residue statements without a final period',
 'bounded public sentence fallback',
 'automatic ordinary short excerpt fallback',
 'automatic ordinary equipment lookup',
 'complete portable backup and actual draft reuse',
 'offline UTF-8 text document',
 'current-file consent for unresolved excerpts',
];
for(const profile of ['ios-webkit','android-chromium','desktop'])test(profile+' split tests are exhaustive and nonoverlapping',()=>{
 const all=list(profile,'all'),core=list(profile,'core'),network=list(profile,'network');
 const baseline=profile==='desktop'?[...expected,'optional native Chrome sentence fallback']:expected;
 assert.deepEqual(all,baseline);
 assert.deepEqual(network,['bounded public sentence fallback','automatic ordinary short excerpt fallback','automatic ordinary equipment lookup','complete portable backup and actual draft reuse','current-file consent for unresolved excerpts']);
 assert.equal(core.length+network.length,all.length);
 assert.deepEqual([...core,...network].sort(),[...all].sort());
});
