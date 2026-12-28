// Actual source-only OCR duplicate regression. The four OCR rectangles are
// from real pinned Tesseract observations on the exact original editions;
// replay them here to test native ownership and app dispatch, not OCR health.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFile} from 'node:fs/promises';
import {readFileSync} from 'node:fs';
import {registerHooks} from 'node:module';
import {createCanvas,GlobalFonts} from '@napi-rs/canvas';
import {PDFDocument,StandardFonts,rgb} from 'pdf-lib';
import {readNativeOcrLineDuplicate,reviewedNativeOcrDuplicateBody,observeNativeOcrLineDuplicates} from '../src/native-ocr-line-duplicate.mjs';
import {renderText,parseGlossary,revalidateClosedNativeStepBody,verifySavedProcedure,renderClosedNativeLabelGroup} from '../src/core.mjs';
import {defaultTerms} from '../src/glossary.mjs';
import {detectDocumentProfile} from '../src/document-profile.mjs';
import {deriveConsumableTerms,catalogConflict} from '../src/document-consumables.mjs';
import {applyCatalogFacts} from '../src/public-catalog.mjs';
import {reviewedCorpusTerms} from '../src/verified-corpus-terms.mjs';
import {verifiedPublicSource} from '../src/verified-public-query.mjs';
import {resolveScopedLexicalTerms,scopedLexicalConflict} from '../src/scoped-lexical-resolution.mjs';
import {maintenanceContext} from '../src/translation-quality.mjs';
import {checkedImageReview} from '../src/image-review.mjs';
import {pdfjs} from '../src/read.mjs';
const H=x=>createHash('sha256').update(x).digest('hex');
const cases=[
 ['foamtec-25',7,5,'b77de5a6d48c50b209f2e2e325d121d181bf1f6c906e74eb5fbce2162891e7a3',[
  ['8c612e306b98c804b32aab6b532adfd482598703ea968a080fa85c07f1e2eda4',94,147,227,1371,262,4,0,5,0]]],
 ['foamtec-03',8,16,'7aa52f4996f7c78b6d61d3768cba3408fa5bb1f2b7af23d18c473ad967b6c451',[
  ['32a1bc47d391195d01b55e98bea6e84a31710fe289de4b6b975c59f81348dba4',94,113,1738,1350,1773,15,0,16,0],
  ['1a0391a1a0ed7181ae59fd5f3d05a1652e9cdc3d9374c82078d3b783dba35254',95,270,1774,1350,1809,16,1]]],
 ['foamtec-27',6,14,'9c0cd91bef50a834fa9d6a4d501840527ef10d81ce1041571d9ec88535e9c784',[
  ['2c37493c1dc8ef984d90928fa32f155da72875d7a1e6a31305a1c141b127fd67',95,294,959,1393,993,14,2]],
  {sourceSHA:'71c8cd9a157762804f78851b25935e92e8dace7d1261a9bdd4b3a1203fbc9554',targetSHA:'5e48450801e9d703652cbd56dd077ddcb0545fbb9259c79ce1ed502208edc4a4'}]
];
const canvas=(w=1,h=1)=>{const c=createCanvas(w,h);c.toBlob=f=>void c.encode('png').then(b=>f(new Blob([b],{type:'image/png'})));return c;};
export async function verifyNativeOcrLineDuplicateFixture(root,{appSource=null}={}){
 assert.equal(H(await readFile(root+'/manifest.json')),'18712042fed9d8f5d6cf903f365b2892f6be934f14910747b55de0e0e0e498a5');
 const hooks=registerHooks({load(url,context,next){if(url.endsWith('.wasm')&&url.includes('/pdfjs-dist/wasm/'))return {shortCircuit:true,format:'module',source:'export default Uint8Array.from(Buffer.from('+JSON.stringify(readFileSync(new URL(url)).toString('base64'))+',"base64"));'};return next(url,context);}});
 const {openLayout,pipePDF}=await import('../src/layout.mjs');hooks.deregister();
 const keys=['document','window','FontFace'],saved=keys.map(k=>[k,globalThis[k]]);
 globalThis.document={fonts:{add(){},delete(){}},createElement:()=>canvas()};globalThis.window={document,requestAnimationFrame:f=>setTimeout(f,0),cancelAnimationFrame:clearTimeout};
 globalThis.FontFace=class{constructor(family,bytes){this.family=family;this.loaded=Promise.resolve(this);if(typeof bytes!=='string')assert.ok(GlobalFonts.register(Buffer.from(bytes),family));}load(){return this.loaded;}};
 const app=appSource??await readFile(new URL('../src/app.mjs',import.meta.url),'utf8'),start=app.indexOf('          if(!publicImageRecovery&&!bulkRecovery&&!graphicSourceUnknownAt(coverageDoc.fileDigest,index)&&!reviewedNativeOcrPage(j,index)&&readNativeOcrLineDuplicate'),end=app.indexOf('          const bulkReading=',start);
 assert.ok(start>0&&end>start);
 const openDoc=(bytes,name)=>openLayout({name:name+'.pdf',size:bytes.length,arrayBuffer:async()=>bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength)},undefined,{identify:true,allowOcr:true});
 let duplicates=0,negative=0,protectedCautionRows=0;
 try{
  for(const [id,page,index,edition,rows,cautionPin] of cases){
   const bytes=await readFile(root+'/fixtures/'+id+'.pdf');assert.equal(H(bytes),edition);const doc=await openDoc(bytes,id);
   try{
    const section=doc.sections[page-1],profile=detectDocumentProfile(doc.sections),defaults=parseGlossary(defaultTerms(profile)),catalogue=applyCatalogFacts(deriveConsumableTerms(doc.sections),doc.sections,[]),resolved=resolveScopedLexicalTerms({defaults,current:defaults,catalogue,reviewed:reviewedCorpusTerms(doc.sections,edition),reviewedAuthoritative:!!verifiedPublicSource(edition)}),terms=resolved.terms;
    const context={nativeDocumentRef:doc,nativeSectionRef:section,nativePageUnits:section.units,documentDigest:edition,sourcePage:page,nativePageLines:section.units.map(u=>u.text),nativeDocumentLines:doc.sections.slice(0,2).flatMap(s=>s.units.map(u=>u.text)),maintenanceContext:maintenanceContext(section.units.map(u=>u.text))};
    const blocked=s=>Boolean(catalogConflict(s,catalogue)??scopedLexicalConflict(s,resolved));
    const stepMarkers=[];
    for(const i of cautionPin?[index]:[index-1,index]){
     const u=section.units[i],ctx={...context,sourceOrdinal:i};let a=null;try{a=await renderText(u.text,terms,()=>{throw Error('no provider in original source fixture');},ctx);}catch{}
     if(!a&&!cautionPin){const group=await renderClosedNativeLabelGroup({doc,page,unit:u,terms,profile,context:ctx,current:()=>true,blocked});assert.ok(group?.current()&&group.draft.nativeClosedStepBody);a=group.draft;stepMarkers.push(i);}
     assert.ok(a&&!a.untranslated&&!a.review&&/\p{Script=Han}/u.test(a.text));
     // This one independently verified complete caution retains its
     // original emphasis; no generic caution or unresolved draft is admitted.
     if(cautionPin){assert.equal(H(u.orig),cautionPin.sourceSHA);assert.equal(H(a.text),cautionPin.targetSHA);assert.equal(a.caution,true);assert.equal(a.verifiedProcedure,true);assert.equal(a.issue,undefined);protectedCautionRows++;}
     else assert.ok(!a.caution);
     assert.ok(await verifySavedProcedure(u.text,a.text,terms,ctx)||stepMarkers.includes(i)&&await revalidateClosedNativeStepBody({doc,page,unit:u,terms,profile,context:ctx,current:()=>true,blocked},a.text));u.put(a.text);
    }
    const expected=rows.map(([digest,confidence,x0,y0,x1,y1,...pairs])=>{const parts=[];for(let i=0;i<pairs.length;i+=2)parts.push(section.units[pairs[i]].boxes[pairs[i+1]].text);const text=parts.join(' ');assert.equal(H(text),digest);return {text,confidence,bbox:{x0,y0,x1,y1}};});
    let calls=0,data;await doc.scanIllustrations(async()=>++calls===1?expected:[],page,page,(_n,v)=>{data=v;},()=>false,{signal:new AbortController().signal,graphicReadingRevision:[0]});
    assert.ok(data);const labels=data.labels.filter(x=>rows.some(q=>q[0]===H(x.text)));assert.equal(labels.length,rows.length);assert.equal(data.sourceCoverageHeld,1);
    const entry={lines:section.units.map(v=>v.text),result:section.units.map(v=>v.tr??v.text),unresolved:section.units.map(v=>!v.tr),...(stepMarkers.length?{nativeStepReadings:stepMarkers}:{}),...(cautionPin?{caution:true}:{})};
    const bindings={publicImageRecovery:null,bulkRecovery:null,graphicSourceUnknownAt:()=>0,coverageDoc:doc,index:page,reviewedNativeOcrPage:()=>false,readNativeOcrLineDuplicate,reviewedNativeOcrDuplicateBody,j:{doc,sections:[],profile},focusBody:entry,memoryScopeFor:()=>profile,fileCorrectionScope:()=>profile+':exact',scopeFor:()=>profile,alternateSourceCurrent:()=>true,activeGlossary:()=> 'exact',stamp:'exact',sourceConflictFor:blocked,corrections:[],reviewedMemoryOverridePresent:()=>false,activePrivateEntriesFor:()=>[],findScopedCorrection:()=>null,maintenanceRenderingContext:()=>context,chamberScopeFor:()=>null,documentMaintenanceFor:()=>false,terms};
    bindings.j.sections[page-1]=entry;
    const run=new (Object.getPrototypeOf(async function(){}).constructor)(...Object.keys(bindings),'labels','focus','const running=j,nativeDuplicateGuards=[];let ordinary=0;for(const x of labels){'+app.slice(start,end)+'ordinary++;}return {ordinary,guards:nativeDuplicateGuards};');
    for(const focus of [false,true]){
     const selected=await run(...Object.values(bindings),labels,focus);assert.equal(selected.guards.length,rows.length);assert.equal(selected.ordinary,0);duplicates+=rows.length;
     const old=entry.result[index];entry.result[index]='foreign';assert.ok(selected.guards.every(f=>!f()));entry.result[index]=old;assert.ok(selected.guards.every(f=>!f()));negative+=2;
     const copied=await run(...Object.values(bindings),labels.map(x=>({...x})),focus);assert.equal(copied.ordinary,rows.length);negative+=rows.length;
     assert.ok(!entry.lines.includes(labels[0].text));const correction=bindings.findScopedCorrection;bindings.findScopedCorrection=(_entries,_scope,source)=>source===labels[0].text?'使用者指定不同譯文':null;
     const corrected=await run(...Object.values(bindings),labels,focus);assert.equal(corrected.ordinary,1);assert.equal(corrected.guards.length,rows.length-1);bindings.findScopedCorrection=correction;negative++;
     const users=terms.userKeys;assert.ok(users instanceof Set&&!users.has('step'));users.add('step');const userTerm=await run(...Object.values(bindings),labels,focus);assert.ok(userTerm.ordinary>=1);assert.ok(userTerm.guards.length<rows.length);users.delete('step');negative++;
    }
    const p=readNativeOcrLineDuplicate(labels[0],doc,page);assert.ok(p);const foreign=section.units.find((u,i)=>!p.ordinals.includes(i)&&u.boxes.length);assert.ok(foreign);const box=foreign.boxes[0],x=box.x;box.x=x+.125;assert.equal(p.current(),false);box.x=x;assert.equal(p.current(),false);assert.equal(readNativeOcrLineDuplicate(labels[0],doc,page),null);negative+=3;
   }finally{await doc.closeComparison();}
  }
  // Real synthetic source geometry: identical text, same white canvas
  // rendering, but an actual vector rectangle under the second line.
  // Native text omission must leave the rectangle, so never classify it.
  for(const residual of [false,true]){
   const pdf=await PDFDocument.create(),pg=pdf.addPage([420,300]),font=await pdf.embedFont(StandardFonts.Helvetica);
   pg.drawRectangle({x:40,y:residual?194:90,width:200,height:24,color:rgb(.8,.8,.8)});pg.drawText('Calibration ready.',{x:48,y:200,size:12,font});
   const bytes=await pdf.save(),doc=await openDoc(bytes,'invented-duplicate-source'),task=pdfjs.getDocument({...pipePDF(),data:bytes.slice()}),source=canvas();
   try{const page=await(await task.promise).getPage(1),section=doc.sections[0],u=section.units.find(x=>x.text==='Calibration ready.'),q=u.boxes[0],view=page.getViewport({scale:2.5});source.width=Math.ceil(view.width);source.height=Math.ceil(view.height);const render=page.render({canvas:source,viewport:view,background:'white'});await render.promise;
    const [x0,y0]=view.convertToViewportPoint(q.x,q.y+q.h),[x1,y1]=view.convertToViewportPoint(q.x+q.w,q.y-q.h*.23),label={text:q.text,confidence:99,kind:'label',readingOnly:true,rect:{x:x0+1,y:y0+1,w:x1-x0-2,h:y1-y0-2}};
    const inventory=doc.graphicInventoryAt(1);assert.equal(inventory.vector,true);
    const count=await observeNativeOcrLineDuplicates({doc,page:1,originalPage:page,sourceTask:render,sourceCanvas:source,view,labels:[label],regions:[],inventory,OPS:pdfjs.OPS,createCanvas:canvas,current:()=>true});
    assert.equal(count,residual?0:1);assert.equal(Boolean(readNativeOcrLineDuplicate(label,doc,1)),!residual);if(residual)negative++;page.cleanup();
   }finally{source.width=source.height=1;await task.destroy();await doc.closeComparison();}
  }
  assert.equal(checkedImageReview({images:4,labels:0,uncertain:1,untranslated:0,nativeDuplicate:2}).nativeDuplicate,2);
  assert.throws(()=>checkedImageReview({images:4,labels:0,uncertain:1,untranslated:0,nativeDuplicate:-1}));
  assert.equal(duplicates,8);assert.equal(protectedCautionRows,1);return {actualOriginalRows:4,ordinarySopDispatch:duplicates,protectedCautionRows,negative,graphicCoverageStillHeld:true,actualPaint:false,automaticStore:false};
 }finally{for(const [k,v] of saved)if(v===undefined)delete globalThis[k];else globalThis[k]=v;}
}
