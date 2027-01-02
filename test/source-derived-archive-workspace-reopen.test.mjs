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

test('Yale exact portable reviewed image owner releases only the superseded single source-reading pending flag',async()=>{
 const {retireCurrentWorkspaceArchiveImagePending}=await import('../src/ordinary-exact-public-figure-readiness.mjs');
 assert.equal(typeof retireCurrentWorkspaceArchiveImagePending,'function','workspace source reading readiness must retire without mounting optional archive frames');
 const p=packs.find(x=>x.id==='yale-kla-p7'),prior=readEarlyBundledDraft({sha:p.rawSHA,bytes:p.rawBytes,recipe:p.recipe}),sections=structuredClone(p.nativeSkeleton);
 let live=true;const overrides={body:prior.body.map(r=>r.lines.map(()=>null)),images:prior.images.map(r=>r.lines.map(()=>null))},storedBody=structuredClone(exportBodyReceipt(prior.body)),storedImages=structuredClone(exportImageReceipt(prior.images));
 const args={prior,documentSHA:p.rawSHA,sections,storedBody,storedImages,overrides,blocked:()=>false,current:()=>live};
 const workspace=readCurrentSourceDerivedArchiveWorkspace(args);assert.ok(workspace?.current());assert.equal(workspace.paintAuthority,false);assert.equal(workspace.saveAuthority,false);
 const job={doc:{fileDigest:p.rawSHA,sections,scanIllustrations:()=>{},hasEnglish:true},sections:workspace.body,imageSections:workspace.images,publicTechnicalImagePending:new Set([2,5])};
 const app=await (await import('node:fs/promises')).readFile(new URL('../src/app.mjs',import.meta.url),'utf8');
 const reading=app.slice(app.indexOf('const finished=j=>'),app.indexOf('function imageOnlyPreviewCurrent('));
 const ready=app.match(/const readyDocument=j=>[^\n]+/u)?.[0],save=app.slice(app.indexOf('function documentSaveAvailable('),app.indexOf('// The batch owns its entire lifetime'));
 assert.ok(ready&&save.includes('readyDocument(job)'));
 const nativePrep=app.slice(app.indexOf('function strictNativePreparationReady('),app.indexOf('function scheduleStrictNativePreviewPreparation('));
 const saveAvailable=new Function('loading','queuedExport','independentBatchExport','running','activeBatch','syntheticPublic',nativePrep+'\n'+reading+'\n'+ready+'\n'+save+'\nreturn documentSaveAvailable;')(false,null,null,null,null,false);
 assert.equal(saveAvailable(job),false);
 const retire=(o={})=>retireCurrentWorkspaceArchiveImagePending({job,prior,workspace,current:()=>live,...o});
 assert.equal(retire({workspace:{...workspace}}),0,'copied workspace cannot retire reading');
 assert.equal(retire({prior:structuredClone(prior)}),0,'foreign prior cannot retire reading');
 assert.equal(retire({workspace:readCurrentSourceDerivedArchiveWorkspace({...args,blocked:()=>true})}),0,'override invalidates whole workspace');
 const old=job.imageSections;job.imageSections=[...old];job.imageSections[4]=structuredClone(old[4]);assert.equal(retire(),0,'stored image clone is not current issued image');job.imageSections=old;
 const oldDoc=job.doc;job.doc={...oldDoc,sections:structuredClone(sections)};assert.equal(retire(),0,'foreign native sections');job.doc=oldDoc;
 assert.equal(retire(),1);assert.deepEqual([...job.publicTechnicalImagePending],[2]);assert.equal(saveAvailable(job),false,'unrelated pending reading still prevents Save');assert.equal(retire(),0);job.publicTechnicalImagePending.delete(2);assert.equal(saveAvailable(job),true,'only reading availability, not native export proof');
 job.publicTechnicalImagePending.add(5);storedImages[4].result[0]+='改';assert.equal(retire(),0);storedImages[4].result[0]=prior.images[4].result[0];assert.equal(retire(),0,'sticky stale workspace');live=false;assert.equal(retire(),0);
 // A changed real section identity under the same array also revokes the
 // independently issued workspace, and cannot be revived by ABA.
 const otherSections=structuredClone(p.nativeSkeleton),otherBody=structuredClone(exportBodyReceipt(prior.body)),otherImages=structuredClone(exportImageReceipt(prior.images)),other=readCurrentSourceDerivedArchiveWorkspace({...args,sections:otherSections,storedBody:otherBody,storedImages:otherImages,current:()=>true});assert.ok(other?.current());
 const foreign=otherSections[4];otherSections[4]=structuredClone(foreign);assert.equal(other.current(),false);otherSections[4]=foreign;assert.equal(other.current(),false);
 const start=app.indexOf('async function restoreBundledDraftReading('),stop=app.indexOf('async function prepareLazyDraftPage(',start),source=app.slice(start,stop);assert.match(source,/if\(archiveWorkspace\)retireCurrentWorkspaceArchiveImagePending\(\{job:j,prior,workspace:archiveWorkspace,current:valid\}\)/);assert.ok(source.indexOf('publishLazyPreparedDraftRows(')<source.indexOf('retireCurrentWorkspaceArchiveImagePending('));
});
