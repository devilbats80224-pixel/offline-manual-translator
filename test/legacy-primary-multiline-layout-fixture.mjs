// Genuine original multiline BODY targets, real local
// native Preview/Save renderer; Node transport adapter, not packaged browser.
import assert from 'node:assert/strict';
import {readFile,realpath} from 'node:fs/promises';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {registerHooks} from 'node:module';
import path from 'node:path';
import {getDocument,OPS,VerbosityLevel} from 'pdfjs-dist/legacy/build/pdf.mjs';
import {createCanvas as nodeCanvas} from '@napi-rs/canvas';
import {createNativePdfWorkerClient,boundedScopedSaveWorkerRequest,isNativeWorkerReceipt} from '../src/pdf-native-worker-boundary.mjs';
import {prepareLegacyPrimaryMultiCandidate,legacyPrimaryTrademarkStar,legacyPrimaryTrademarkCurrent,legacyPrimaryTrademarkRowCurrent,legacyPrimaryEmphasisRelation,legacyPrimaryEmphasisCurrent,legacyPrimaryEmphasisSegments,legacyPrimaryProjectedCellOwner,proveLegacyPrimaryMultiScale} from '../src/native-legacy-primary-multiline.mjs';
import {exactNativeAdvanceDecimal} from '../src/pdf-native-scoped-omission.mjs';
import {legacyPrimaryMultiWire,legacyPrimaryMultiProof,legacyPrimaryMultiScaleScopes,legacyPrimaryMultiHostIntent} from '../src/native-legacy-primary-multiline.mjs';
import {preparePublicTechnicalPhrasePage,publicTechnicalPhraseReading,commitPublicPrimaryBodyReadings,readPublicPrimaryBodyReading} from '../src/public-technical-phrases.mjs';
import {parseGlossary,nativeParagraphMemberEstablished} from '../src/core.mjs';
import {defaultTerms} from '../src/glossary.mjs';
import {detectDocumentProfile} from '../src/document-profile.mjs';
import {detectAutomaticMemoryScopeForDocument} from '../src/automatic-translation-memory.mjs';
import {deriveConsumableTerms,catalogConflict} from '../src/document-consumables.mjs';
import {applyCatalogFacts} from '../src/public-catalog.mjs';
import {reviewedCorpusTerms} from '../src/verified-corpus-terms.mjs';
import {resolveScopedLexicalTerms,scopedLexicalConflict} from '../src/scoped-lexical-resolution.mjs';
import {verifiedPublicSource} from '../src/verified-public-query.mjs';
import {reviewedMemoryOverridePresent} from '../src/reviewed-memory-revalidation.mjs';
import {maintenanceContext} from '../src/translation-quality.mjs';
import {readPositiveApprovedSense} from '../src/reviewed-accepted-page-associations.mjs';
import {readPublicReconstructedPrimaryGroups} from '../src/public-reconstructed-body-reading.mjs';
import {nativeOwnedMultilineLineIndicesForDocument,readNativeOwnedMultilineLineIndices} from '../src/native-item-ownership.mjs';
import {observeLegacyInitialReading} from './legacy-complete-primary-body-fixture.mjs';

const H=x=>createHash('sha256').update(x).digest('hex'),version='a'.repeat(64);
const cases=[['foamtec-26',3,7,'e5275a471fce53ee449046efbf9938043a8369fba389b71a51b9e86b1483f254','f805d91f08148162117a839724562bb6e7d531e31227b77d17c95925f7a7f67b'],['foamtec-21',4,4,'e1b3d73d8eb8dbf13f35ec26d5391177b4fe5bcbe0b6ed403b03cadec68a56b0','9b7d29a1f73f55ba165fcc6ae843825907b5e34ce70935d08754d1c2ead36e86'],['foamtec-03',9,8,'b9d0464dd4a140998d6ad05645486fd9001f2d49fe6f4937bbd5a355cb3ad09d','fb0efc74f925e8fd9e32831ef184672310ac0d1ced349276f48002df7c4605b4'],['foamtec-26',2,11,'1461873c9110645b7312c3cdb2be889ad9d81f7984a86f1b7f755c51e0210508','97a0d64a93868fe69f0d84aa0d0b225e88d95d68135c8f5dfcea8414197f7f7a'],['foamtec-27',2,12,'ebb1232d6f2028dadd7213faad4404c8676a1b6a39ee448f127e81765394789f','5a6ccaf62a555e1e29290e2048d2b43bc0a47dbf5f964325792b833b5eaa1542']];
// Current approved exact-source successors, independently keyed to the
// original edition/page/row/source SHA instead of replacing an old native pin.
const supersededTargets=new Map([
 ['foamtec-21:4:4','5a2fc20ba28cb312c6b7c97eacfbb72c09d2c9a25d668c3f35a9dc6b7055e33e'],
 ['foamtec-03:9:8','5b77e35400d38bca745e6904be3a5523590027b45a422dcc4cf13fe3ebcb4daa']
]);
const open=data=>getDocument({data,disableFontFace:true,useSystemFonts:true,isEvalSupported:false,verbosity:VerbosityLevel.ERRORS});
const createCanvas=(w,h)=>{const c=nodeCanvas(w,h);c.toBlob=fn=>c.encode('png').then(x=>fn(new Blob([x],{type:'image/png'})),()=>fn(null));return c;};
async function verifyOne(root,[id,page,ordinal,sourceSHA,targetSHA]){
 const manifest=await readFile(path.join(root,'manifest.json'));assert.equal(H(manifest),'18712042fed9d8f5d6cf903f365b2892f6be934f14910747b55de0e0e0e498a5');
 const filename=path.join(root,'fixtures',id+'.pdf');assert.equal(await realpath(filename),filename);const bytes=new Uint8Array(await readFile(filename));const edition=H(bytes),record=JSON.parse(manifest).rows.find(r=>r.id===id);assert.equal(edition,record.sha256);assert.equal(bytes.length,record.bytes);
 const hooks=registerHooks({load(url,context,next){if(!url.endsWith('.wasm'))return next(url,context);return {format:'module',source:'export default Uint8Array.from(atob('+JSON.stringify(readFileSync(new URL(url)).toString('base64'))+'),c=>c.charCodeAt(0))',shortCircuit:true};}});
 let openLayout;try{({openLayout}=await import('../src/layout.mjs'));}finally{hooks.deregister();}
 const requests=[],workerResults=[],failures=[],emphasisDraws=[];
 const color=id==='foamtec-26'&&page===3,spanSHA=color?'624c4ac75af8ce2624cbe7cc209bc83b969f6d1bdaaa753ac524de52a468db92':'034c2761bb1ce6b76c48c2a25d8c6ad404c59b6ab0acef466b7762cb7d0d0ef3';
 const trackedCanvas=(w,h)=>{const c=createCanvas(w,h);if(id==='foamtec-21'||color){const g=c.getContext('2d'),fill=g.fillText.bind(g);g.fillText=(text,...args)=>{if(H(text)===spanSHA)emphasisDraws.push({bold:/\bbold\b/u.test(g.font),width:c.width,height:c.height,ink:String(g.fillStyle)});return fill(text,...args);};}return c;};

 const client=createNativePdfWorkerClient({version,start(){return {terminate(){},async postMessage(message){
  const safe=boundedScopedSaveWorkerRequest(message,version);if(!safe||safe.scopedPage.rows[0]?.kind!=='legacy-primary-multiline'){message.replyPort.postMessage({kind:'no-op'});return;}
  requests.push(safe.scopedPage);
  const result=await prepareLegacyPrimaryMultiCandidate({source:safe.source,sourceSha:safe.sourceSha,request:safe.scopedPage,open,OPS,createCanvas:trackedCanvas,onStage:s=>failures.push(s)});
  if(!result){message.replyPort.postMessage({kind:'no-op'});return;}
  const r=safe.scopedPage.rows[0],b=result.binding;workerResults.push({sha:b.sha,proof:b.proof});
  message.replyPort.postMessage({kind:'scoped-reviewed',version,nonce:message.nonce,bytes:result.bytes,sourceSha:safe.sourceSha,finalSha:b.sha,pageNumber:safe.scopedPage.pageNumber,displayRotation:0,scopes:b.scopes,proofs:b.proof.scales.map(q=>({scale:q.scale,removed:q.counts.map(c=>c.removed),written:q.counts.map(c=>c.written),finalDelta:q.counts.map(c=>c.changed)})),legacyPrimaryMultiProof:b.proof});
 }};}});
 const oldWindow=globalThis.window,oldDocument=globalThis.document;
 globalThis.window={requestAnimationFrame:f=>setTimeout(f,0),cancelAnimationFrame:id=>clearTimeout(id),document:{createElement(tag){assert.equal(tag,'canvas');return createCanvas(1,1);}}};
 globalThis.document=globalThis.window.document;
 let doc;
 try{
  doc=await openLayout(new File([bytes],id+'.pdf'),undefined,{identify:true,nativeReplacementProducer:client,nativeHostPreview:{open,review:()=>{throw Error('unexpected unrelated review');}}});
  assert.equal(doc.fileDigest,edition);const sections=doc.sections,section=sections[page-1],u=section.units[ordinal];assert.equal(H(u.orig),sourceSHA);assert.equal(u.boxes.length,id==='foamtec-03'?3:2);
  const profile=detectDocumentProfile(sections),scope=detectAutomaticMemoryScopeForDocument(doc,profile),defaults=parseGlossary(defaultTerms(profile)),catalogue=applyCatalogFacts(deriveConsumableTerms(sections),sections,[]),resolved=resolveScopedLexicalTerms({defaults,current:defaults,catalogue,reviewed:reviewedCorpusTerms(sections,edition),reviewedAuthoritative:!!verifiedPublicSource(edition)}),terms=resolved.terms;
  const corrections=[],active=[],job={doc,profile,automaticScope:scope,docConsumables:catalogue};
  const app=await readFile(new URL('../src/app.mjs',import.meta.url),'utf8'),i=app.indexOf('function publicTechnicalPageFor('),end=app.indexOf('function currentFilenameFooter(',i),c=app.indexOf('function maintenanceRenderingContext('),ce=app.indexOf('globalThis.pdfjsWorker=',c);assert.ok(i>=0&&end>i&&c>=0&&ce>c);
  const documentMaintenanceFor=()=>maintenanceContext(sections.slice(0,2).flatMap(s=>s.units.map(u=>u.text)));
  const context=new Function('maintenanceContext','documentMaintenanceFor','automaticRenderingScope',app.slice(c,ce)+'return maintenanceRenderingContext;')(maintenanceContext,documentMaintenanceFor,x=>x);
  const preparePage=new Function('preparePublicTechnicalPhrasePage','corrections','memoryScopeFor','fileCorrectionScope','scopeFor','activeGlossary','sourceConflictFor','findScopedCorrection','memoryPending','reviewedMemoryOverridePresent','activePrivateEntriesFor','nativeParagraphMemberEstablished','maintenanceRenderingContext','chamberScopeFor','documentMaintenanceFor',app.slice(i,end)+'return publicTechnicalPageFor;')(preparePublicTechnicalPhrasePage,corrections,()=>profile,()=>profile+':exact',()=>profile,()=>'fixture-current-terms',source=>Boolean(catalogConflict(source,catalogue)??scopedLexicalConflict(source,resolved)),()=>null,false,reviewedMemoryOverridePresent,()=>active,nativeParagraphMemberEstablished,context,()=>null,documentMaintenanceFor);
  const token=await preparePage(job,section,terms),reading=publicTechnicalPhraseReading(token,u),positive=readPositiveApprovedSense(u.orig,{edition,page,kind:'body'}),successor=supersededTargets.get(id+':'+page+':'+ordinal);
  assert.equal(positive?.scope,'exact-source-origin');assert.equal(positive.sourceSHA,sourceSHA);assert.equal(positive.targetSHA,successor??targetSHA);
  let reopened,changed=0,foreign=0,historicalCandidate=false;
  if(successor){
   assert.notEqual(successor,targetSHA);assert.equal(positive.paintAuthority,false);assert.equal(positive.saveAuthority,false);assert.equal(positive.automaticStore,false);
   const actual=await observeLegacyInitialReading(u.orig,terms,{...context(doc,page-1,null,documentMaintenanceFor(),null,scope),sourceOrdinal:ordinal});
   assert.equal(actual.providerBoundary,0);assert.equal(actual.sourceOnly,1);assert.equal(actual.approved?.scope,'exact-source-origin');assert.equal(actual.approved?.targetSHA,successor);assert.equal(actual.draft.text,positive.translation);assert.equal(H(actual.draft.text),successor);assert.equal(actual.draft.verifiedProcedure,false);assert.equal(actual.draft.sourceOnlyCandidate,true);
   assert.equal(reading,null,'historical multiline target must not displace current approved wording');assert.equal(readPublicPrimaryBodyReading(u),null);assert.ok(!u.tr);
   const sourceProof=doc.publicReconstructedBodyReadingAt(page),groups=readPublicReconstructedPrimaryGroups(sourceProof,{edition,section,sections}),group=groups?.find(g=>g.legacyCompletePrimary&&g.nativeOnly&&g.rows.length===1&&g.rows[0].index===ordinal);
   assert.ok(group);assert.equal(group.rows[0].sourceSHA,sourceSHA);assert.equal(group.rows[0].targetSHA,targetSHA);
   assert.equal(legacyPrimaryMultiHostIntent({doc,edition,section,groups,readGroups:()=>groups,current:()=>true,revision:1}),null,'actual current host must not dispatch historical target');
   assert.equal(requests.length,0);
   const membership=readNativeOwnedMultilineLineIndices(nativeOwnedMultilineLineIndicesForDocument(doc,page,ordinal),{doc,page,ordinal});assert.ok(membership?.anchorSHA);
   const historicalRequest={pageNumber:page,view:section.view.viewBox.slice(),displayRotation:0,rows:[{kind:'legacy-primary-multiline',rowIndex:ordinal,original:u.orig,localized:group.rows[0].target,current:group.rows[0].target,group:group.group,revision:1,anchorSHA:membership.anchorSHA,boxes:u.boxes.map(b=>({x:b.x,y:b.y,w:b.w,h:b.h}))}]};
   assert.ok(legacyPrimaryMultiWire(edition,historicalRequest));
   const newRequest=structuredClone(historicalRequest);newRequest.rows[0].localized=newRequest.rows[0].current=positive.translation;assert.equal(legacyPrimaryMultiWire(edition,newRequest),null,'new current semantic target cannot borrow historical wire proof');
   const receipt=await client({source:bytes.slice(),sourceSha:edition,scopedPage:historicalRequest,signal:new AbortController().signal,directPreview:false});
   assert.ok(isNativeWorkerReceipt(receipt),JSON.stringify({requests:requests.length,workerResults:workerResults.length,last:failures.at(-1)}));assert.equal(receipt.sourceSha,edition);assert.equal(receipt.pageNumber,page);assert.equal(requests.length,1);
   reopened=receipt.read();assert.equal(H(reopened),receipt.finalSha);historicalCandidate=true;
   // Independently reopen both actual historical candidate and original at
   // the worker's real proof scale. This is not a live current Preview/Save.
   const originalTask=open(bytes.slice()),finalTask=open(reopened.slice());
   try{
    const originalDoc=await originalTask.promise,finalDoc=await finalTask.promise;assert.equal(originalDoc.numPages,finalDoc.numPages);
    const oldPage=await originalDoc.getPage(page),finalPage=await finalDoc.getPage(page),view=oldPage.getViewport({scale:1.5}),finalView=finalPage.getViewport({scale:1.5});assert.deepEqual(view.viewBox,finalView.viewBox);assert.equal(view.rotation,finalView.rotation);
    const canvases=[createCanvas(Math.ceil(view.width),Math.ceil(view.height)),createCanvas(Math.ceil(view.width),Math.ceil(view.height))];
    try{await oldPage.render({canvas:canvases[0],canvasContext:canvases[0].getContext('2d'),viewport:view}).promise;await finalPage.render({canvas:canvases[1],canvasContext:canvases[1].getContext('2d'),viewport:finalView}).promise;
     const [before,after]=canvases,a=before.getContext('2d').getImageData(0,0,before.width,before.height).data,b=after.getContext('2d').getImageData(0,0,after.width,after.height).data,ranges=workerResults[0].proof.scales.find(q=>q.width===before.width&&q.height===before.height).masks;
     assert.equal(ranges.length,u.boxes.length);
     for(let j=0;j<a.length;j+=4)if([0,1,2,3].some(k=>a[j+k]!==b[j+k])){changed++;const x=(j/4)%before.width,y=Math.floor(j/4/before.width);if(!ranges.some(([l,t,r,z])=>x>=l&&x<r&&y>=t&&y<z))foreign++;}assert.ok(changed>0);assert.equal(foreign,0);
    }finally{for(const canvas of canvases)canvas.width=canvas.height=1;}
   }finally{await originalTask.destroy();await finalTask.destroy();}
  }else{
   assert.ok(reading?.primaryOnly&&reading.nativeOnly);assert.equal(H(reading.text),targetSHA);assert.equal(commitPublicPrimaryBodyReadings(token,[{u,reading}]),true);assert.equal(readPublicPrimaryBodyReading(u),reading);assert.ok(!u.tr);
   const canvases=[createCanvas(1,1),createCanvas(1,1)],preview=await doc.export([],[],page,canvases,{nativeScopedPreview:true});
   assert.ok(preview?.direct);assert.ok(preview.layout.some(r=>r.kind==='native-searchable-legacy-primary-multiline'&&H(r.translation)===targetSHA),JSON.stringify({requests:requests.length,workerResults:workerResults.length,last:failures.at(-1),kinds:preview?.layout?.map(x=>x.kind),diagnostic:preview?.layout?.filter(x=>['native-display-boundary','native-scoped-boundary'].includes(x.kind))}));assert.equal(preview.nativeRegion.placements.filter(r=>r.rowId===ordinal&&H(r.translation)===targetSHA).length,1);
   const before=canvases[0],after=canvases[1];assert.equal(before.width,after.width);assert.equal(before.height,after.height);
   const a=before.getContext('2d').getImageData(0,0,before.width,before.height).data,b=after.getContext('2d').getImageData(0,0,after.width,after.height).data;
   const ranges=workerResults[0].proof.scales.find(q=>q.width===before.width&&q.height===before.height).masks;assert.equal(ranges.length,u.boxes.length);assert.equal(preview.nativeRegion.placements.find(r=>r.rowId===ordinal).boxes.length,workerResults[0].proof.used.filter(Boolean).length);
   for(let j=0;j<a.length;j+=4)if([0,1,2,3].some(k=>a[j+k]!==b[j+k])){changed++;const x=(j/4)%before.width,y=Math.floor(j/4/before.width);if(!ranges.some(([l,t,r,z])=>x>=l&&x<r&&y>=t&&y<z))foreign++;}assert.ok(changed>0);assert.equal(foreign,0);
   for(const canvas of canvases)canvas.width=canvas.height=1;
   const saved=await doc.export([],[],null,null,{nativeExplicitSave:true});assert.ok(saved?.blob);assert.ok(saved.layout.some(r=>r.kind==='native-searchable-legacy-primary-multiline'&&H(r.translation)===targetSHA));reopened=new Uint8Array(await saved.blob.arrayBuffer());
  }
  const q=open(reopened.slice());try{const p=await (await q.promise).getPage(page),items=(await p.getTextContent()).items;const proof=workerResults.at(-1).proof,hashes=proof.lineSHAs.filter((_,i)=>proof.used[i]),matched=items.filter(x=>hashes.includes(H(x.str??'')));assert.equal(matched.length,hashes.length);assert.equal(H(matched.map(x=>x.str).join('')),targetSHA);assert.ok(u.boxes.every(b=>!items.some(x=>x.str?.trim()===b.text.trim())));}finally{await q.destroy();}
  assert.ok(requests.length>=1&&requests.every(r=>r.rows[0].kind==='legacy-primary-multiline'));assert.ok(!u.tr);assert.equal(readPublicPrimaryBodyReading(u),reading);
  const wire=requests[0],proof=workerResults[0].proof,historicalText=wire.rows[0].localized;
  let addedNegatives=successor?1:0;
  if(id==='foamtec-21'||color){
   const relation=legacyPrimaryEmphasisRelation(u.orig,historicalText);assert.ok(relation);assert.equal(H(historicalText.slice(relation.start,relation.end)),spanSHA);
   assert.ok(emphasisDraws.some(x=>!x.bold)&&emphasisDraws.some(x=>x.bold&&x.width>Math.max(...emphasisDraws.filter(x=>!x.bold).map(x=>x.width))),'actual line bold draw plus distinct regular control');
   for(const [source,target] of [[u.orig+'x',historicalText],[u.orig,historicalText.replace(historicalText.slice(relation.start,relation.end),'清潔')],[u.orig,historicalText+historicalText.slice(relation.start,relation.end)]]){assert.equal(legacyPrimaryEmphasisRelation(source,target),null);addedNegatives++;}
   if(color){
    assert.equal(relation.ink,'#0070c0');assert.ok(emphasisDraws.every(r=>r.ink.toLowerCase()==='#0070c0'||r.ink.toLowerCase()==='rgb(0, 112, 192)'));
    assert.ok(proof.scales.every(q=>q.foregroundInk==='#0070c0'&&q.counts.every(c=>c.removedInk>=8&&c.projectedInk>=8&&c.projectedInk<=c.written)));
    assert.equal(proof.scales[0].counts[1].writtenInk,0);
    assert.deepEqual(proof.scales[0].opticalWitnessSHAs,proof.scales[1].opticalWitnessSHAs);
    const rehash=q=>{const {maskSHA,...v}=q;q.maskSHA=H(JSON.stringify(v));};
    for(const mutate of [p=>{p.scales[0].foregroundInk='#0070c1';rehash(p.scales[0]);},p=>{p.scales[0].counts[1].projectedInk=7;rehash(p.scales[0]);},p=>{p.scales[0].counts[1].projectedInk=p.scales[0].counts[1].written+1;rehash(p.scales[0]);},p=>{p.scales[0].counts[1].removedInk=7;rehash(p.scales[0]);},p=>{p.scales[1].opticalWitnessSHAs[0]='0'.repeat(64);rehash(p.scales[1]);},p=>{p.scales[0].projectionSHAs[1]=H('[]');rehash(p.scales[0]);}]){
     const bad=structuredClone(proof);mutate(bad);assert.equal(legacyPrimaryMultiProof(wire,edition,bad),null);addedNegatives++;
    }
    assert.ok(legacyPrimaryProjectedCellOwner([1],[1],[true,true],true));
    for(const args of [[[0],[1],[true,true],true],[[1],[1],[true,false],true],[[1],[1],[true,true],false],[[0,1],[1],[true,true],true],[[1],[0,1],[true,true],true],[[],[1],[true,true],true],[[2],[2],[true,true],true]]){
     assert.equal(legacyPrimaryProjectedCellOwner(...args),false);addedNegatives++;
    }
    assert.equal(proveLegacyPrimaryMultiScale({foregroundLease:Object.freeze({})}),null);addedNegatives++;
   }
   assert.equal(legacyPrimaryEmphasisCurrent(Object.freeze({})),false);assert.equal(legacyPrimaryEmphasisSegments(Object.freeze({}),{localized:historicalText,box:[0,0,1,1]}),null);addedNegatives+=2;
  }
  if(id==='foamtec-03'){
   const literal=legacyPrimaryTrademarkStar(u.orig,historicalText);assert.ok(literal);
   assert.ok(u.orig.includes(literal)&&historicalText.includes(literal));assert.deepEqual(proof.used,[true,true,false]);
   assert.equal(proof.lineSHAs[2],H(''));assert.ok(failures.includes('legacy-multi-exact-advance'));
   for(const q of proof.scales){assert.equal(q.counts[2].written,0);assert.equal(q.counts[2].writtenDark,0);assert.ok(q.counts[2].removed>=20&&q.counts[2].removedDark>=8);assert.equal(q.counts[2].changed,q.counts[2].removed);}
   for(const [source,target] of [[u.orig,historicalText.replace(literal,'OtherBrand®*')],[u.orig,historicalText.replace(literal,literal.slice(0,-1))],[u.orig,historicalText+'*'],[u.orig.replace(literal,'*'),historicalText]]){assert.equal(legacyPrimaryTrademarkStar(source,target),null);addedNegatives++;}
   assert.equal(legacyPrimaryTrademarkCurrent(Object.freeze({})),false);assert.equal(legacyPrimaryTrademarkRowCurrent(Object.freeze({}),{localized:literal,box:[0,0,1,1]}),false);addedNegatives+=2;
   for(const mutate of [p=>p.used[2]=true,p=>p.used[1]=false,p=>p.lineSHAs[2]=p.lineSHAs[0]]){const bad=structuredClone(proof);mutate(bad);assert.equal(legacyPrimaryMultiProof(wire,edition,bad),null);addedNegatives++;}
   for(const x of [1e-9,-1e-12,123.45678912345678,-.000000123456789123]){const encoded=exactNativeAdvanceDecimal(x);assert.ok(typeof encoded==='string'&&!/[Ee]/.test(encoded));assert.equal(Number(encoded),x);}
   assert.equal(exactNativeAdvanceDecimal(Infinity),null);assert.equal(exactNativeAdvanceDecimal(NaN),null);addedNegatives+=2;
  }
  for(const mutate of [r=>r.rows[0].localized+='不',r=>r.rows[0].rowIndex++,r=>r.rows.push(structuredClone(r.rows[0])),r=>r.rows[0].group+='x']){const bad=structuredClone(wire);mutate(bad);assert.ok(legacyPrimaryMultiWire(edition,bad)===null,'foreign request held');}
  for(const mutate of [p=>p.scales[1].scale=1,p=>p.scales[0].masks[1]=p.scales[0].masks[0].slice(),p=>p.scales[0].masks[0][0]--,p=>p.anchorSHA='0'.repeat(64)]){const bad=structuredClone(proof);mutate(bad);assert.ok(legacyPrimaryMultiProof(wire,edition,bad)===null,'altered scale-bound receipt held');}
  for(const mutate of [r=>r.rows[0].boxes[0].x+=.2,r=>r.rows[0].anchorSHA='0'.repeat(64)]){const bad=structuredClone(wire);mutate(bad);assert.ok(await prepareLegacyPrimaryMultiCandidate({source:bytes,sourceSha:edition,request:bad,open,OPS,createCanvas})===null,'foreign anchor or geometry held');}
  const verified=legacyPrimaryMultiProof(wire,edition,proof);assert.ok(verified);
  assert.equal(legacyPrimaryMultiScaleScopes(structuredClone(verified),{scale:1}),null);
  assert.equal(legacyPrimaryMultiScaleScopes(verified,{scale:1.25}),null);
  return {id,page,ordinal,...(historicalCandidate?{currentApprovedSourceOnly:true,currentApprovedTargetSHA:successor,historicalHostHeld:true,historicalWorkerCandidate:true,searchableHistoricalCandidate:true,preview:false,save:false}:{preview:true,save:true}),changed,foreign,sourceSHA,targetSHA,finalSHA:H(reopened),requests:requests.length,workerResults:workerResults.map(x=>({sha:x.sha,scales:x.proof.scales.map(s=>({scale:s.scale,counts:s.counts}))})),negatives:12+addedNegatives,used:proof.used,...((id==='foamtec-21'||color)?{emphasisDraws}:{}),scope:historicalCandidate?'actual-local-historical-worker-renderer-not-current-save-or-hosted':'actual-local-source-renderer-not-packaged-hosted'};
 }finally{await doc?.closeComparison();globalThis.window=oldWindow;globalThis.document=oldDocument;}
}

export async function verifyLegacyPrimaryMultilineLayoutFixture(root,{onlyId=null,onlyPage=null}={}){const selected=onlyId===null?cases:cases.filter(x=>x[0]===onlyId&&(onlyPage===null||x[1]===onlyPage));assert.ok(selected.length);const results=[];for(const item of selected)results.push(await verifyOne(root,item));return results;}
