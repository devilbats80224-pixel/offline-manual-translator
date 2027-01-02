import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';import {ordinaryAuthoredOwnerRefusalStage,isRetainedPhysicalStage} from '../src/ordinary-source-stage-diagnostic.mjs';
test('ordinary counted siblings expose the actual first local preparation or commit refusal under the same owner',()=>{
 const src=fs.readFileSync(new URL('../src/pdf-local-multiline-preview.mjs',import.meta.url),'utf8'),layout=fs.readFileSync(new URL('../src/layout.mjs',import.meta.url),'utf8');
 assert.match(src,/ownerRefusal=p=>\{if\(requireOrdinaryAuthoredInline\|\|ordinaryVisual===true\)/);
 assert.match(layout,/const ownerCommitRefusal=!live\(\)\?'commit-current':!retainedPreviewProtectedCurrent\(\)\?'commit-protected-owner':priorPending&&!adaptivePreviewGuards\.every\(check=>check\(\)\)\?'commit-prior-guard':null/);
 assert.match(layout,/if\(ownerCommitRefusal\)\{host\.putImageData\(backup,prepared\.x,prepared\.y\);adaptiveNote\('local-multiline-host-protection-held'\);return localOwnerHeld\(ownerCommitRefusal\);\}/);
 for(const r of ['mixed-natural-fit','host-protection','commit-current','commit-protected-owner','commit-prior-guard','commit-transaction','prior-overlap','prepared-current']){
  const stage=ordinaryAuthoredOwnerRefusalStage(26,r);assert.equal(stage,'local-authored-owner-26-'+r+'-held');assert.equal(isRetainedPhysicalStage(stage),true);
 }
 assert.equal(ordinaryAuthoredOwnerRefusalStage(26,'private-text'),null);
});
