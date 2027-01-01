// An ordinary user-visible workspace input, not a native proof token or a
// privileged test switch. Source and every technical target are exact public
// fixture bytes; the real receiving app must revalidate the original PDF,
// native geometry, target, owner, protected pixels and independent Save.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import drafts from '../src/public-draft-result-pack.json' with {type:'json'};
import technical from '../src/public-technical-phrase-pack.json' with {type:'json'};
import {readEarlyBundledDraft} from '../src/reviewed-results-pack.mjs';
import {makeWorkspace,readReceipt,readWorkspace,exportBodyReceipt,exportImageReceipt} from '../src/workspace.mjs';
import {defaultTerms} from '../src/glossary.mjs';
import {fo13CanonicalSource,fo13CanonicalTarget,fo13NativeEdition,fo13TargetParts} from '../src/public-fo13-native-binding.mjs';
const H=x=>createHash('sha256').update(x).digest('hex');
export async function exactFo13NativeWorkspaceFixture(raw){
 assert.ok(raw instanceof Uint8Array);assert.equal(H(raw),fo13NativeEdition);
 const p=drafts.find(d=>d.rawSHA===fo13NativeEdition);assert.equal(raw.byteLength,p.rawBytes);assert.equal(p.pages,6);
 const verified=readEarlyBundledDraft({sha:p.rawSHA,bytes:p.rawBytes,recipe:p.recipe});assert.ok(verified?.completedFramePages?.length===p.pages);
 const body=readReceipt(exportBodyReceipt(verified.body)),imageSections=readReceipt(exportImageReceipt(verified.images)),groups=technical.filter(g=>g.edition===fo13NativeEdition);let covered=0,changed=0;
 for(const group of groups)for(const r of group.rows){const b=body[group.page-1];assert.equal(H(b.lines[r.index]),r.sourceSHA);assert.equal(H(r.target),r.targetSHA);if(b.result[r.index]!==r.target)changed++;b.result[r.index]=r.target;assert.equal(b.unresolved[r.index],false);covered++;}
 assert.equal(covered,5);assert.equal(changed,1);assert.equal(H(body[4].lines[8]),fo13CanonicalSource);assert.equal(H(body[4].result[8]),fo13CanonicalTarget);assert.ok(fo13TargetParts(body[4].result[8]));
 const terms=defaultTerms('auto'),file=new File([raw],'foamtec-13.pdf',{type:'application/pdf'}),snapshot=await makeWorkspace([{file,sections:body,imageSections,glossary:terms,imageGlossary:terms}],terms,'auto');
 const restored=await readWorkspace(snapshot);assert.deepEqual(restored.jobs[0].sections,body);assert.equal(H(new Uint8Array(await restored.jobs[0].file.arrayBuffer())),fo13NativeEdition);
 return snapshot;
}
