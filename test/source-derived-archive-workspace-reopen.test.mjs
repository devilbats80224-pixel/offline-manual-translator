import test from 'node:test';import assert from 'node:assert/strict';
import packs from '../src/public-draft-result-pack.json' with {type:'json'};
import {readEarlyBundledDraft,readCurrentSourceDerivedArchiveWorkspace} from '../src/reviewed-results-pack.mjs';
import {exportBodyReceipt,exportImageReceipt} from '../src/workspace.mjs';
test('exact portable OXS and Fo04 archive readings rebind from installed source without accepting edits or foreign origin',()=>{
 for(const id of ['tel-oxs-appnote','foamtec-04']){
 const p=packs.find(x=>x.id===id),prior=readEarlyBundledDraft({sha:p.rawSHA,bytes:p.rawBytes,recipe:p.recipe}),sections=structuredClone(p.nativeSkeleton),storedBody=structuredClone(exportBodyReceipt(prior.body)),storedImages=structuredClone(exportImageReceipt(prior.images));
 const overrides={body:prior.body.map(r=>r.lines.map(()=>null)),images:prior.images.map(r=>r.lines.map(()=>null))};let live=true;
 const args={prior,documentSHA:p.rawSHA,sections,storedBody,storedImages,overrides,blocked:()=>false,current:()=>live};
 const r=readCurrentSourceDerivedArchiveWorkspace(args);assert.ok(r?.current(),id);assert.equal(r.body[0],prior.body[0]);assert.equal(r.images[0],prior.images[0]);assert.equal(r.paintAuthority,false);assert.equal(r.saveAuthority,false);
 const bad=structuredClone(storedBody);bad[0].result[0]=bad[0].lines[0];assert.equal(readCurrentSourceDerivedArchiveWorkspace({...args,storedBody:bad}),null);
 const img=structuredClone(storedImages);img[0].result[0]+='修改';assert.equal(readCurrentSourceDerivedArchiveWorkspace({...args,storedImages:img}),null);
 assert.equal(readCurrentSourceDerivedArchiveWorkspace({...args,documentSHA:'0'.repeat(64)}),null);assert.equal(readCurrentSourceDerivedArchiveWorkspace({...args,blocked:()=>true}),null);
 storedBody[0].result[0]+='changed';assert.equal(r.current(),false);storedBody[0].result[0]=prior.body[0].result[0];assert.equal(r.current(),false);
 }
});
