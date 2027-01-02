import {currentReviewedPublicGraphicTarget} from '../src/current-public-graphic-target.mjs';
import test from 'node:test';import assert from 'node:assert/strict';import {readFile} from 'node:fs/promises';
import packs from '../src/public-draft-result-pack.json' with {type:'json'};
import {publicImageReadingCatalog,publicImageReadingGroups,publicGraphicHeldRegions,publicImageProtectedContexts,publicGraphicSourceUnknown} from '../src/public-technical-image-reading-catalog.mjs';
import {publicTechnicalImageClaims,publicTechnicalImageClaim} from '../src/public-technical-image-claim.mjs';
import {readPublicImageOcrObservations} from '../src/public-image-ocr-observations.mjs';
import {readEarlyBundledDraft,retainedInstalledImageReading} from '../src/reviewed-results-pack.mjs';
import {makeWorkspace,readWorkspace} from '../src/workspace.mjs';

test('exact retained Yale/Arizona raster reading shapes serialize all 10/41 independent source-only markers, and strict receipt failures report closed area/page',async()=>{
 const {workspaceReceiptFailure}=await import('../src/workspace.mjs');assert.equal(typeof workspaceReceiptFailure,'function');
 const bulk=(await readFile(new URL('../src/public-technical-image-bulk.mjs',import.meta.url),'utf8')).replace(/^import .*;$/gmu,'').replace(/export /gu,'');
 const single=(await readFile(new URL('../src/public-technical-image.mjs',import.meta.url),'utf8')).replace(/^import .*;$/gmu,'').replace(/^export \{.*;$/gmu,'').replace(/export /gu,'');
 const token={};
 // Controlled source-reader seam only: exact installed catalogue claims,
 // not a new physical proof or a source PDF download.
 const revalidateBulk=new Function('currentReviewedPublicGraphicTarget','catalog','groupSizes','publicGraphicSourceUnknown','publicGraphicHeldRegions','publicImageProtectedContexts','readVerifiedPublicImageOwner','readPublicImageOcrObservations',bulk+';return revalidateBulkImageSection;')(currentReviewedPublicGraphicTarget,publicImageReadingCatalog,publicImageReadingGroups,publicGraphicSourceUnknown,publicGraphicHeldRegions,publicImageProtectedContexts,(t,c)=>t===token&&publicImageReadingCatalog.includes(c),readPublicImageOcrObservations);
 const revalidateSingle=new Function('currentReviewedPublicGraphicTarget','publicTechnicalImageClaim','publicTechnicalImageClaims','readVerifiedPublicImageOwner','readPublicImageOcrObservations',single+';return revalidatePublicTechnicalImageSection;')(currentReviewedPublicGraphicTarget,publicTechnicalImageClaim,publicTechnicalImageClaims,(t,c)=>t===token&&publicTechnicalImageClaims.includes(c),readPublicImageOcrObservations);
 for(const [id,count] of [['yale-kla-p7',10],['amat-p5000-arizona-pecvd',41]]){
  const q=packs.find(x=>x.id===id),prior=readEarlyBundledDraft({sha:q.rawSHA,bytes:q.rawBytes,recipe:q.recipe});assert.ok(prior);
  const images=prior.images.map((x,i)=>{
   const page=i+1,rotation=q.nativeSkeleton[i].view.rotation??0,reading=retainedInstalledImageReading(prior,q.rawSHA,page);
   const bulk=revalidateBulk(token,x,q.rawSHA,page,rotation,()=>false,reading);
   const claim=publicTechnicalImageClaims.find(c=>c.edition===q.rawSHA&&c.page===page&&c.rotation===rotation);
   return claim?revalidateSingle(token,bulk,claim,reading):bulk;
  });
  const job={file:new File(['synthetic shape only'],'fixture.pdf'),sections:prior.body,imageSections:images};
  const saved=(await readWorkspace(await makeWorkspace([job],'','auto'))).jobs[0];
  assert.equal(saved.imageSections.reduce((n,s)=>n+(s.publicImageSourceReadings?.length??0),0),count);
  for(const [i,row] of saved.imageSections.entries())assert.deepEqual(row.publicImageSourceReadings??[],images[i].publicImageSourceReadings??[]);
  const page=images.findIndex(x=>x.publicImageSourceReadings?.length),bad=structuredClone(images);bad[page].publicImageSourceReadings[0].owner='invalid';
  await assert.rejects(makeWorkspace([{...job,imageSections:bad}],'','auto'),e=>{
    assert.deepEqual(workspaceReceiptFailure(e),{code:'public-image-source',area:'image',page:page+1,job:1});return true;
  });
  assert.deepEqual(workspaceReceiptFailure(Error('arbitrary private detail')),{code:'unknown',area:'unknown',page:null,job:null});
 }
});

test('exact installed Fo20/Fo34 retained body and image receipt arrays survive strict workspace shape readback',async()=>{
 for(const id of ['foamtec-20','foamtec-34']){
  const q=packs.find(x=>x.id===id),prior=readEarlyBundledDraft({sha:q.rawSHA,bytes:q.rawBytes,recipe:q.recipe});assert.ok(prior);
  const f=new File(['shape-only synthetic source'],'fixture.pdf'),{jobs}=await readWorkspace(await makeWorkspace([{file:f,sections:prior.body,imageSections:prior.images}],'','auto'));
  assert.equal(jobs[0].sections.length,q.pages);assert.equal(jobs[0].imageSections.length,q.pages);
  for(const [i,row] of jobs[0].sections.entries()){assert.deepEqual(row.lines,prior.body[i].lines);assert.deepEqual(row.result,prior.body[i].result);assert.deepEqual(row.unresolved,prior.body[i].unresolved);}
  for(const [i,row] of jobs[0].imageSections.entries()){assert.deepEqual(row.lines,prior.images[i].lines);assert.deepEqual(row.result,prior.images[i].result);assert.deepEqual(row.unresolved,prior.images[i].unresolved);}
 }
});

test('actual workspace button publishes held/serialization/error/issued states without altering prior user-facing errors',async()=>{
 const {workspaceReceiptFailure}=await import('../src/workspace.mjs'),app=await readFile(new URL('../src/app.mjs',import.meta.url),'utf8');
 const a=app.indexOf("$('workspace-save').onclick=async()=>{"),b=app.indexOf("$('workspace-open').onchange",a);assert.ok(a>=0&&b>a);
 const testCase=(makeWorkspace,{loading=false,running=null,activeBatch=null,jobs=[{doc:{}}]}={})=>{
  const control={dataset:{}},statuses=[],saveCalls=[],deps={syntheticPublic:false,workspaceReceiptFailure,$:id=>id==='workspace-save'?control:{value:''},loading,running,activeBatch,jobs,setButtons:()=>{},makeWorkspace,save:(...v)=>saveCalls.push(v),status:(...v)=>statuses.push(v),lastPreset:'auto'};
  const click=new Function(...Object.keys(deps),app.slice(a,b)+"return $('workspace-save').onclick;")(...Object.values(deps));return {click,control,statuses,saveCalls};
 };
 const held=testCase(()=>assert.fail('held cannot serialize'),{running:{}});await held.click();assert.equal(held.control.dataset.workspaceSaveStage,'held-running');
 const error=testCase(()=>{throw Error('private incidental detail');});await error.click();assert.equal(error.control.dataset.workspaceSaveStage,'error');assert.deepEqual(JSON.parse(error.control.dataset.workspaceSaveFailure),{code:'unknown',area:'unknown',page:null,job:null});assert.deepEqual(error.statuses,[['private incidental detail',true]]);assert.deepEqual(error.saveCalls,[]);
 const ok=testCase(()=>new Blob(['ok']));await ok.click();assert.equal(ok.control.dataset.workspaceSaveStage,'download-issued');assert.equal(ok.saveCalls.length,1);assert.equal(ok.control.dataset.workspaceSaveFailure,undefined);
});


test('required browser download fails immediately on actual terminal workspace handler refusal rather than waiting on the download deadline',async()=>{
 const source=await readFile(new URL('./public-technical-phrase-browser.mjs',import.meta.url),'utf8');
 const a=source.indexOf('async function downloaded('),b=source.indexOf('async function sourceRegions(',a);
 const make=new Function('page','view','actionState','need','readFile',`let firstActionFailure=null;${source.slice(a,b)};return {run:()=>downloaded(page,view,'#workspace-save'),failure:()=>firstActionFailure};`);
 let clicked=false,waited=false;const listeners=new Map(),page={on(event,fn){listeners.set(event,fn);},off(event,fn){assert.equal(listeners.get(event),fn);listeners.delete(event);}};
 const view={locator:()=>({click:async()=>{clicked=true;}}),evaluate:async()=>{assert.ok(clicked);waited=true;return true;}};
 const api=make(page,view,async()=>({workspaceStage:clicked?'error':'serialized'}),()=>{},()=>assert.fail('no download to read'));
 await assert.rejects(api.run(),e=>e.name==='WorkspaceSaveHeld');
 assert.ok(waited);assert.match(source.slice(a,b),/setTimeout\(.*120000\)/u);assert.equal(listeners.size,0);assert.equal(api.failure().clicked,true);assert.equal(api.failure().received,false);assert.equal(api.failure().after.workspaceStage,'error');
});

test('ordinary PDF Save explicit handler refusal immediately ends required browser wait and keeps the actionable cause',async()=>{
 const source=await readFile(new URL('./public-technical-phrase-browser.mjs',import.meta.url),'utf8'),a=source.indexOf('async function downloaded('),b=source.indexOf('async function sourceRegions(',a);
 const boundedTimeout=(fn,ms)=>setTimeout(fn,ms===120000?200:ms);
 const make=new Function('page','view','actionState','need','readFile','setTimeout',`let firstActionFailure=null;${source.slice(a,b)};return {run:()=>downloaded(page,view,'#save'),failure:()=>firstActionFailure};`);
 let clicked=false,checked=false;const listeners=new Map(),page={on:(k,v)=>listeners.set(k,v),off:(k,v)=>{assert.equal(listeners.get(k),v);listeners.delete(k);}};
 const view={locator:()=>({click:async()=>{clicked=true;}}),evaluate:async()=>{assert.ok(clicked);checked=true;return true;}};
 const api=make(page,view,async()=>({saveFailure:clicked?'exception':undefined}),()=>{},()=>assert.fail('no download'),boundedTimeout);
 await assert.rejects(api.run(),e=>e.name==='PdfSaveHeld');
 assert.ok(checked);assert.equal(listeners.size,0);assert.equal(api.failure().after.saveFailure,'exception');assert.equal(api.failure().received,false);
});

test('actual Save failure evidence includes closed existing page holds even when all nine row counters are empty',async()=>{
 const source=await readFile(new URL('./public-technical-phrase-browser.mjs',import.meta.url),'utf8'),a=source.indexOf('async function actionState('),b=source.indexOf('async function downloaded(',a);assert.ok(a>=0&&b>a);
 const pageEvidence=[{page:7,rendered:true,partial:false,imageReviewHeld:false,counts:{holds:2},holds:[{state:'image-caption-unplaced',body:[],image:[6],raw:'private'},{state:'other',body:[],image:[],source:'private'}],retainedPlacementPending:[12],stages:[{stage:'ui-layout-ordinary-end',elapsedMs:20},{stage:'private raw',elapsedMs:21},{stage:'compose-end',elapsedMs:23}]}];
 const el={dataset:{exportFailure:'exception',exportStage:'visual-draft-frame-held'},disabled:false,hidden:false,getBoundingClientRect:()=>({x:0,y:0,width:100,height:40,right:100,bottom:40}),ownerDocument:{elementFromPoint:()=>null},contains:()=>false,closest:()=>null};
 const document={querySelector:()=>el,getElementById:id=>id==='count'?{dataset:{ordinaryVisualPageEvidence:JSON.stringify(pageEvidence)}}:null};
 const actionState=new Function('document','innerWidth','innerHeight',source.slice(a,b)+'\nreturn actionState;')(document,1000,1000);
 const state=await actionState({evaluate:async(fn,id)=>fn(id)},'#save');assert.equal(state.saveFailure,'exception');assert.equal(state.saveStage,'visual-draft-frame-held');
 const hold=state.savePageHolds[0];assert.equal(hold.page,7);assert.equal(hold.counts.holds,2);assert.equal(hold.counts.retainedPlacementPending,1);assert.deepEqual(hold.holdStates,{'image-caption-unplaced':1,other:1});assert.deepEqual(hold.stages,[{stage:'ui-layout-ordinary-end',elapsedMs:20},{stage:'compose-end',elapsedMs:23}]);assert.equal(JSON.stringify(hold).includes('private'),false);
});

test('publisher Save reports only closed mounted audit, actual input events and exact archive link refusal codes',async()=>{
 const source=await readFile(new URL('./public-technical-phrase-browser.mjs',import.meta.url),'utf8'),a=source.indexOf('async function actionState('),b=source.indexOf('async function downloaded(',a);assert.ok(a>=0&&b>a);
 const el={dataset:{exportStage:'download-issued',completeArchiveHold:'eligible-pending:2'},disabled:false,hidden:false,getBoundingClientRect:()=>({x:0,y:0,width:100,height:40,right:100,bottom:40}),ownerDocument:{elementFromPoint:()=>null},contains:()=>false,closest:()=>null};
 const stage={dataset:{page:'2',mountedCompletionAudit:JSON.stringify({page:2,ticket:7,phase:'association-entered',secret:'private'}),ready:'true',imagesReady:'true'}};
 const document={querySelector:()=>el,getElementById:id=>id==='pdf-compare-stage'?stage:null};
 const read=new Function('document','innerWidth','innerHeight','window',source.slice(a,b)+'\nreturn actionState;')(document,1000,1000,{__qaSaveInput:{pointerdown:1,click:0,secret:'private'}});
 const got=await read({evaluate:async(fn,id)=>fn(id)},'#save');
 assert.deepEqual(got.mountedAudit,{page:2,ticket:7,phase:'association-entered'});assert.deepEqual(got.saveInput,{pointerdown:1,click:0});assert.equal(got.completeArchiveHold,'eligible-pending:2');assert.equal(JSON.stringify(got).includes('private'),false);
 stage.dataset.mountedCompletionAudit=JSON.stringify({page:1,ticket:7,phase:'private'});assert.equal((await read({evaluate:async(fn,id)=>fn(id)},'#save')).mountedAudit,undefined);
});

test('native URL output failure reports exact missing literal versus its source placement without exposing strings',async()=>{
 const source=await readFile(new URL('./public-technical-phrase-browser.mjs',import.meta.url),'utf8'),a=source.indexOf('async function verifyUrlOutput('),b=source.indexOf('async function verifyFo17Output(',a);assert.ok(a>=0&&b>a);
 const sample={url:'https://private.example/path',box:[0,10,100,30],baseline:20},row={pages:7};
 const {nativeVisibleReading}=await import('./current-native-visible-reading.mjs');
 const make=new Function('nativeVisibleReading','urlSourceInfo','getDocument','VerbosityLevel','row','need',`let firstVisualFailure=null;\n${source.slice(a,b)}\nreturn {run:()=>verifyUrlOutput(new Uint8Array([1])),failure:()=>firstVisualFailure};`);
 for(const [items,kind] of [[[],'literal-multiplicity'],[[{str:sample.url,transform:[0,0,0,0,5,55],height:2,width:5}],'literal-placement']]){
  const page={rotate:0,view:[0,0,612,792],getTextContent:async()=>({items})},pdf={numPages:7,getPage:async()=>page},task={promise:Promise.resolve(pdf),destroy:async()=>{}};
  const api=make(nativeVisibleReading,async()=>({rows:[sample]}),()=>task,{ERRORS:0},row,(x)=>{if(!x)throw Error('held');});await assert.rejects(api.run(),/held/u);
  const failure=api.failure();assert.equal(failure.case,'save-native-url-'+kind);assert.equal(failure.page,2);assert.equal(failure.actualExact,items.length);assert.equal(JSON.stringify(failure).includes('private'),false);
 }
});
