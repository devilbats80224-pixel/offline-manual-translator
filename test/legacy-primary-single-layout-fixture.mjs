// One genuine original Fo21 with current reviewed BODY target, real local
// native Preview/Save renderer; Node transport adapter, not packaged browser.
import assert from 'node:assert/strict';
import {readFile,realpath} from 'node:fs/promises';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {registerHooks} from 'node:module';
import path from 'node:path';
import {getDocument,OPS,VerbosityLevel} from 'pdfjs-dist/legacy/build/pdf.mjs';
import {createCanvas as nodeCanvas} from '@napi-rs/canvas';
import {createNativePdfWorkerClient,boundedScopedSaveWorkerRequest} from '../src/pdf-native-worker-boundary.mjs';
import {prepareLegacyPrimarySingleNativeCandidate} from '../src/pdf-native-display-replacement.mjs';
import {legacyPrimarySingleWire,verifyLegacyPrimarySingleWorker} from '../src/native-legacy-primary-single.mjs';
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
const H=x=>createHash('sha256').update(x).digest('hex'),version='a'.repeat(64),page=6,ordinal=4;
const edition='009de74c2d94476e98ae357461c258600b53cdc404b2430caf2502e713240f73',sourceSHA='1343c8356914b5af70cc34a2553b59e8791b6038ccdc98b7e67c11abc264c71d',targetSHA='cb1c921c1e417c2b2d447c61f32ec4b515fe2ef3da3576bf188b8f282ba042a0';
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
  const token=await preparePage(job,section,terms),reading=publicTechnicalPhraseReading(token,u);assert.ok(reading?.primaryOnly&&reading.nativeOnly);assert.equal(H(reading.text),targetSHA);assert.equal(commitPublicPrimaryBodyReadings(token,[{u,reading}]),true);assert.equal(readPublicPrimaryBodyReading(u),reading);assert.ok(!u.tr);
  const canvases=[createCanvas(1,1),createCanvas(1,1)],preview=await doc.export([],[],page,canvases,{nativeScopedPreview:true});
  assert.ok(preview?.direct);assert.ok(preview.layout.some(r=>r.kind==='native-searchable-legacy-primary-single'&&H(r.translation)===targetSHA),JSON.stringify({requests:requests.length,workerResults:workerResults.length,last:failures.at(-1),kinds:preview?.layout?.map(x=>x.kind),diagnostic:preview?.layout?.filter(x=>['native-display-boundary','native-scoped-boundary'].includes(x.kind))}));assert.equal(preview.nativeRegion.placements.filter(r=>r.rowId===ordinal&&H(r.translation)===targetSHA).length,1);
  const before=canvases[0],after=canvases[1];assert.equal(before.width,after.width);assert.equal(before.height,after.height);
  const a=before.getContext('2d').getImageData(0,0,before.width,before.height).data,b=after.getContext('2d').getImageData(0,0,after.width,after.height).data;
  const ranges=preview.nativeRegion.placements.find(r=>r.rowId===ordinal).boxes;assert.equal(ranges.length,1);const [l,t,r,z]=ranges[0];let changed=0,foreign=0;
  for(let j=0;j<a.length;j+=4)if([0,1,2,3].some(k=>a[j+k]!==b[j+k])){changed++;const x=(j/4)%before.width,y=Math.floor(j/4/before.width);if(x<l||x>=r||y<t||y>=z)foreign++;}assert.ok(changed>0);assert.equal(foreign,0);
  for(const canvas of canvases)canvas.width=canvas.height=1;
  const saved=await doc.export([],[],null,null,{nativeExplicitSave:true});assert.ok(saved?.blob);assert.ok(saved.layout.some(r=>r.kind==='native-searchable-legacy-primary-single'&&H(r.translation)===targetSHA));
  const reopened=new Uint8Array(await saved.blob.arrayBuffer()),q=open(reopened.slice());try{const p=await (await q.promise).getPage(page),items=(await p.getTextContent()).items;assert.equal(items.filter(x=>H(x.str??'')===targetSHA).length,1);assert.equal(items.filter(x=>H(x.str??'')===sourceSHA).length,0);}finally{await q.destroy();}
  assert.ok(requests.length>=1&&requests.every(r=>r.rows[0].kind==='legacy-primary-single'));assert.ok(!u.tr);assert.equal(readPublicPrimaryBodyReading(u),reading);
  const wire=requests[0];for(const mutate of [r=>r.rows[0].localized+='不',r=>r.rows[0].rowIndex++,r=>r.rows[0].boxes[0].x+=.2,r=>r.rows.push(structuredClone(r.rows[0])),r=>r.rows[0].group+='x']){
   const bad=structuredClone(wire);mutate(bad);assert.equal(await verifyLegacyPrimarySingleWorker({source:bytes,sourceSha:edition,request:bad,open,OPS}),null);
  }
  assert.equal(legacyPrimarySingleWire('0'.repeat(64),wire),null);
  return {preview:true,changed,foreign,save:true,sourceSHA,targetSHA,finalSHA:H(reopened),requests:requests.length,workerResults,negatives:6,scope:'actual-local-source-renderer-not-packaged-hosted'};
 }finally{await doc?.closeComparison();globalThis.window=oldWindow;globalThis.document=oldDocument;}
}
