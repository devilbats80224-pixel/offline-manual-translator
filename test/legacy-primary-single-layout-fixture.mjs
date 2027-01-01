// One genuine original Fo21, with current approved source-only reading.
// The superseded single-primary native carrier is independently tested
// through the exact worker and raster/search proof, never mounted as the
// current translation. Node transport adapter, not packaged browser.
import assert from 'node:assert/strict';
import {readFile,realpath} from 'node:fs/promises';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {registerHooks} from 'node:module';
import path from 'node:path';
import {getDocument,OPS,VerbosityLevel} from 'pdfjs-dist/legacy/build/pdf.mjs';
import {createCanvas as nodeCanvas} from '@napi-rs/canvas';
import {createNativePdfWorkerClient,boundedScopedSaveWorkerRequest,isNativeWorkerReceipt} from '../src/pdf-native-worker-boundary.mjs';
import {prepareLegacyPrimarySingleNativeCandidate} from '../src/pdf-native-display-replacement.mjs';
import {legacyPrimarySingleWire,verifyLegacyPrimarySingleWorker,legacyPrimarySingleHostIntent} from '../src/native-legacy-primary-single.mjs';
import {preparePublicTechnicalPhrasePage,publicTechnicalPhraseReading,readPublicPrimaryBodyReading} from '../src/public-technical-phrases.mjs';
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
import {observeLegacyInitialReading} from './legacy-complete-primary-body-fixture.mjs';
const H=x=>createHash('sha256').update(x).digest('hex'),version='a'.repeat(64),page=6,ordinal=4;
const edition='009de74c2d94476e98ae357461c258600b53cdc404b2430caf2502e713240f73',sourceSHA='1343c8356914b5af70cc34a2553b59e8791b6038ccdc98b7e67c11abc264c71d',targetSHA='d865da6cb7f4f5940f85b2c626e8e5fd9132488ca28192254ffa7441af4e2d1f';
const open=data=>getDocument({data,disableFontFace:true,useSystemFonts:true,isEvalSupported:false,verbosity:VerbosityLevel.ERRORS});
const createCanvas=(w,h)=>{const c=nodeCanvas(w,h);c.toBlob=fn=>c.encode('png').then(x=>fn(new Blob([x],{type:'image/png'})),()=>fn(null));return c;};
export async function verifyLegacyPrimarySingleLayoutFixture(root){
 const manifest=await readFile(path.join(root,'manifest.json'));assert.equal(H(manifest),'18712042fed9d8f5d6cf903f365b2892f6be934f14910747b55de0e0e0e498a5');
 const filename=path.join(root,'fixtures','foamtec-21.pdf');assert.equal(await realpath(filename),filename);const bytes=new Uint8Array(await readFile(filename));assert.equal(H(bytes),edition);
 const hooks=registerHooks({load(url,context,next){if(!url.endsWith('.wasm'))return next(url,context);return {format:'module',source:'export default Uint8Array.from(atob('+JSON.stringify(readFileSync(new URL(url)).toString('base64'))+'),c=>c.charCodeAt(0))',shortCircuit:true};}});
 let openLayout;try{({openLayout}=await import('../src/layout.mjs'));}finally{hooks.deregister();}
 const requests=[],workerResults=[],failures=[];
 const client=createNativePdfWorkerClient({version,start(){return {terminate(){},async postMessage(message){
  const safe=boundedScopedSaveWorkerRequest(message,version);if(!safe||safe.scopedPage.rows[0]?.kind!=='legacy-primary-single'){message.replyPort.postMessage({kind:'no-op'});return;}
  requests.push(safe.scopedPage);
  const result=await prepareLegacyPrimarySingleNativeCandidate({source:safe.source,sourceSha:safe.sourceSha,request:safe.scopedPage,open,OPS,createCanvas,onStage:s=>failures.push(s)});
  if(!result){message.replyPort.postMessage({kind:'no-op'});return;}
  const r=safe.scopedPage.rows[0],b=result.binding;workerResults.push({sha:b.sha,changes:b.changes});
  message.replyPort.postMessage({kind:'scoped-reviewed',version,nonce:message.nonce,bytes:result.bytes,sourceSha:safe.sourceSha,finalSha:b.sha,pageNumber:safe.scopedPage.pageNumber,displayRotation:0,scopes:b.scopes,proofs:b.changes,legacyPrimaryProof:{group:r.group,revision:r.revision,rowIndex:r.rowIndex,sourceSHA:H(r.original),targetSHA:H(r.localized),sourceOnly:true,hostAdmitted:false,paintAuthority:false}});
 }};}});
 const oldWindow=globalThis.window,oldDocument=globalThis.document;
 globalThis.window={requestAnimationFrame:f=>setTimeout(f,0),cancelAnimationFrame:id=>clearTimeout(id),document:{createElement(tag){assert.equal(tag,'canvas');return createCanvas(1,1);}}};
 globalThis.document=globalThis.window.document;
 let doc;
 try{
  doc=await openLayout(new File([bytes],'foamtec-21.pdf'),undefined,{identify:true,nativeReplacementProducer:client,nativeHostPreview:{open,review:()=>{throw Error('unexpected unrelated review');}}});
  assert.equal(doc.fileDigest,edition);const sections=doc.sections,section=sections[page-1],u=section.units[ordinal];assert.equal(H(u.orig),sourceSHA);assert.equal(u.boxes.length,1);
  const profile=detectDocumentProfile(sections),scope=detectAutomaticMemoryScopeForDocument(doc,profile),defaults=parseGlossary(defaultTerms(profile)),catalogue=applyCatalogFacts(deriveConsumableTerms(sections),sections,[]),resolved=resolveScopedLexicalTerms({defaults,current:defaults,catalogue,reviewed:reviewedCorpusTerms(sections,edition),reviewedAuthoritative:!!verifiedPublicSource(edition)}),terms=resolved.terms;
  const corrections=[],active=[],job={doc,profile,automaticScope:scope,docConsumables:catalogue};
  const app=await readFile(new URL('../src/app.mjs',import.meta.url),'utf8'),i=app.indexOf('function publicTechnicalPageFor('),end=app.indexOf('function currentFilenameFooter(',i),c=app.indexOf('function maintenanceRenderingContext('),ce=app.indexOf('globalThis.pdfjsWorker=',c);assert.ok(i>=0&&end>i&&c>=0&&ce>c);
  const documentMaintenanceFor=()=>maintenanceContext(sections.slice(0,2).flatMap(s=>s.units.map(u=>u.text)));
  const context=new Function('maintenanceContext','documentMaintenanceFor','automaticRenderingScope',app.slice(c,ce)+'return maintenanceRenderingContext;')(maintenanceContext,documentMaintenanceFor,x=>x);
  const preparePage=new Function('preparePublicTechnicalPhrasePage','corrections','memoryScopeFor','fileCorrectionScope','scopeFor','activeGlossary','sourceConflictFor','findScopedCorrection','memoryPending','reviewedMemoryOverridePresent','activePrivateEntriesFor','nativeParagraphMemberEstablished','maintenanceRenderingContext','chamberScopeFor','documentMaintenanceFor',app.slice(i,end)+'return publicTechnicalPageFor;')(preparePublicTechnicalPhrasePage,corrections,()=>profile,()=>profile+':exact',()=>profile,()=>'fixture-current-terms',source=>Boolean(catalogConflict(source,catalogue)??scopedLexicalConflict(source,resolved)),()=>null,false,reviewedMemoryOverridePresent,()=>active,nativeParagraphMemberEstablished,context,()=>null,documentMaintenanceFor);
  const token=await preparePage(job,section,terms),reading=publicTechnicalPhraseReading(token,u),positive=readPositiveApprovedSense(u.orig,{edition,page,kind:'body'});
  assert.equal(positive?.scope,'exact-source-origin');assert.equal(positive.sourceSHA,sourceSHA);assert.notEqual(positive.targetSHA,targetSHA);
  assert.equal(positive.translation,'XGEN 腔室 PM 的刷洗階段應在 30 至 45 分鐘內完成。');
  const actual=await observeLegacyInitialReading(u.orig,terms,{...context(doc,page-1,null,documentMaintenanceFor(),null,scope),sourceOrdinal:ordinal});
  assert.equal(actual.providerBoundary,0);assert.equal(actual.sourceOnly,1);assert.equal(H(actual.draft.text),positive.targetSHA);assert.equal(actual.draft.text,positive.translation);assert.equal(actual.draft.verifiedProcedure,false);
  assert.equal(positive.paintAuthority,false);assert.equal(positive.saveAuthority,false);assert.equal(positive.automaticStore,false);
  assert.equal(reading,null,'the historical physical target cannot displace current approved wording');assert.equal(readPublicPrimaryBodyReading(u),null);assert.ok(!u.tr);
  const proof=doc.publicReconstructedBodyReadingAt(page);assert.ok(proof);
  const groups=readPublicReconstructedPrimaryGroups(proof,{edition,section,sections}),group=groups?.find(g=>g.legacyCompletePrimary&&g.nativeOnly&&g.rows.length===1&&g.rows[0].index===ordinal);
  assert.ok(group);assert.equal(group.rows[0].sourceSHA,sourceSHA);assert.equal(group.rows[0].targetSHA,targetSHA);
  assert.equal(legacyPrimarySingleHostIntent({edition,section,groups,readGroups:()=>groups,current:()=>true,revision:1}),null,'real current host must not dispatch the obsolete target');
  assert.equal(requests.length,0);
  // Preserve independent strict worker and current source/owner/geometry
  // coverage for the historical single-primary route. Its old approved
  // bytes were physically valid, but this diagnostic never grants host
  // admission to superseded wording or updates the current document.
  const box=u.boxes[0],wireRequest={pageNumber:page,view:section.view.viewBox.slice(),displayRotation:0,rows:[{kind:'legacy-primary-single',rowIndex:ordinal,original:u.orig,localized:group.rows[0].target,current:group.rows[0].target,group:group.group,revision:1,boxes:[{x:box.x,y:box.y,w:box.w,h:box.h}]}]};
  assert.ok(legacyPrimarySingleWire(edition,wireRequest));
  const receipt=await client({source:bytes.slice(),sourceSha:edition,scopedPage:wireRequest,signal:new AbortController().signal,directPreview:false});
  assert.ok(isNativeWorkerReceipt(receipt),JSON.stringify({requests:requests.length,workerResults:workerResults.length,last:failures.at(-1)}));assert.equal(receipt.sourceSha,edition);assert.equal(receipt.pageNumber,page);assert.equal(receipt.legacyPrimaryProof.targetSHA,targetSHA);assert.equal(receipt.legacyPrimaryProof.sourceSHA,sourceSHA);assert.equal(receipt.legacyPrimaryProof.hostAdmitted,false);assert.equal(receipt.legacyPrimaryProof.paintAuthority,false);
  const reopened=receipt.read();assert.equal(H(reopened),receipt.finalSha);assert.equal(receipt.scopes.length,1);
  const originalTask=open(bytes.slice()),finalTask=open(reopened.slice());let changed=0,foreign=0;
  try{
   const originalPdf=await originalTask.promise,finalPdf=await finalTask.promise;assert.equal(finalPdf.numPages,originalPdf.numPages);
   const oldPage=await originalPdf.getPage(page),finalPage=await finalPdf.getPage(page),items=(await finalPage.getTextContent()).items;
   assert.equal(items.filter(x=>H(x.str??'')===targetSHA).length,1);assert.equal(items.filter(x=>H(x.str??'')===sourceSHA).length,0);
   const view=oldPage.getViewport({scale:1.5}),finalView=finalPage.getViewport({scale:1.5});assert.deepEqual(finalView.viewBox,view.viewBox);assert.equal(finalView.rotation,view.rotation);
   const canvases=[createCanvas(Math.ceil(view.width),Math.ceil(view.height)),createCanvas(Math.ceil(view.width),Math.ceil(view.height))];
   try{
    await oldPage.render({canvas:canvases[0],canvasContext:canvases[0].getContext('2d'),viewport:view}).promise;await finalPage.render({canvas:canvases[1],canvasContext:canvases[1].getContext('2d'),viewport:finalView}).promise;
    const a=canvases[0].getContext('2d').getImageData(0,0,canvases[0].width,canvases[0].height).data,b=canvases[1].getContext('2d').getImageData(0,0,canvases[1].width,canvases[1].height).data;
    const [x0,y0,x1,y1]=receipt.scopes[0],p0=view.convertToViewportPoint(x0,y1),p1=view.convertToViewportPoint(x1,y0),l=Math.floor(p0[0]),t=Math.floor(p0[1]),r=Math.ceil(p1[0]),z=Math.ceil(p1[1]);
    for(let j=0;j<a.length;j+=4)if([0,1,2,3].some(k=>a[j+k]!==b[j+k])){changed++;const x=(j/4)%canvases[0].width,y=Math.floor(j/4/canvases[0].width);if(x<l||x>=r||y<t||y>=z)foreign++;}
    assert.ok(changed>0);assert.equal(foreign,0);
   }finally{for(const canvas of canvases)canvas.width=canvas.height=1;}
  }finally{await originalTask.destroy();await finalTask.destroy();}
  assert.equal(requests.length,1);assert.ok(requests.every(r=>r.rows[0].kind==='legacy-primary-single'));assert.ok(!u.tr);assert.equal(readPublicPrimaryBodyReading(u),null);
  const wire=requests[0];const newer=structuredClone(wire);newer.rows[0].localized=positive.translation;newer.rows[0].current=positive.translation;assert.equal(legacyPrimarySingleWire(edition,newer),null,'historical typed native proof cannot be borrowed for the new semantic target');for(const mutate of [r=>r.rows[0].localized+='不',r=>r.rows[0].rowIndex++,r=>r.rows[0].boxes[0].x+=.2,r=>r.rows.push(structuredClone(r.rows[0])),r=>r.rows[0].group+='x']){
   const bad=structuredClone(wire);mutate(bad);assert.equal(await verifyLegacyPrimarySingleWorker({source:bytes,sourceSha:edition,request:bad,open,OPS}),null);
  }
  assert.equal(legacyPrimarySingleWire('0'.repeat(64),wire),null);
  return {currentApprovedSourceOnly:true,currentApprovedTargetSHA:positive.targetSHA,historicalHostHeld:true,historicalWorkerCandidate:true,changed,foreign,searchableHistoricalCandidate:true,sourceSHA,targetSHA,finalSHA:H(reopened),requests:requests.length,workerResults,negatives:7,scope:'actual-local-historical-worker-renderer-not-current-save-or-hosted'};
 }finally{await doc?.closeComparison();globalThis.window=oldWindow;globalThis.document=oldDocument;}
}
