import {readAcceptedPageAssociation,readPositiveApprovedSense,prepareAcceptedNativeBodyPage} from '../src/reviewed-accepted-page-associations.mjs';
import {bindNativeItemOwnershipDocument} from '../src/native-item-ownership.mjs';
// Two exact actual previous native/body QA witnesses, not synthetic evidence
// of an approved memory. The existing deterministic canonical verifier must
// independently succeed on the unchanged original and current bundled terms.
// Only closed hashes and source-only outcome counts are emitted.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFile,realpath} from 'node:fs/promises';
import path from 'node:path';
import {getDocument,OPS,VerbosityLevel} from 'pdfjs-dist/legacy/build/pdf.mjs';
import {extractNativePdfPageText} from '../src/native-page-text.mjs';
import {renderText,verifyAutomaticRelation,parseGlossary} from '../src/core.mjs';
import {defaultTerms} from '../src/glossary.mjs';
import {automaticReuseSourceEligible} from '../src/automatic-translation-memory.mjs';
import {captureReviewedPairDocument,compileReviewedPairRecords,buildReviewedPairIndex,lookupReviewedPairs} from '../src/reviewed-pair-index.mjs';
const H=x=>createHash('sha256').update(x).digest('hex'),J=x=>H(JSON.stringify(x));
const edition='bff1e8332c9d8b8d0adb7d3edeb743a56c362498d70a094d9d7c8c846f9b6b67',scope='fab:amat-endura-degas';
const sourceNativeSHA='e2c4e10691d216c26b9ac4306ec19f79c40ba3c335fb18264d4c9ea3e9faa3ac',sourceGeometrySHA='55630935be0587d2d56311968320628f7c071f53fe4243c0735e9f9a362946a9';
// Independent current fixed51 custody audit digest, never an owner approval.
const reviewEvidenceSHA='9f2cdd769e3ba39e75e49a4a6e4f30c12ef0a0b98b67c7154dbab0af714f40be';
const pins=[
 [9,30,33,'cc159ebcffa49357ada25651abd6f01775a65d2df872fc83da4c7b42978e738b','3daeba33482fb4debc1f2d0864f41dc7c39fcac5f521e72f81e02d2ff8784c4b','32e8f833577287e1d1b7fa6c97cd255982f51a162e3f2a6c8d51fa3954b6fbc8'],
 [11,35,38,'0532339c197e79ef0a5c664de8a31e59f0a31734b02f410bd25518751b81e328','b2e2ee5772f81e8f1c4dd4e14070424a3c9a14ac29ffb840edf4eb9fdffe9cf5','91227475ca58f930000bd55967fbe139abfde730022c34d632d6ac0d59bdbdeb']
];
const normal=s=>s.normalize('NFC').replace(/\s+/gu,' ').trim();
export async function verifyCurrentSourceScopedPairReading(source,terms,context,provider,sourceSHA,targetSHA){
 assert.equal(H(source),sourceSHA);const scope={edition:context.documentDigest,page:context.sourcePage,kind:'body',source};
 const relation=readAcceptedPageAssociation(scope),sense=readPositiveApprovedSense(source,scope),r=await renderText(source,terms,provider,context);
 assert.equal(r.sourceOnlyCandidate,true);assert.equal(r.positiveApprovedSense,'exact-source-origin');assert.equal(r.verifiedProcedure,false);assert.equal(H(r.text),targetSHA);assert.equal(relation?.targetSHA,targetSHA);assert.equal(sense?.scope,'exact-source-origin');assert.equal(sense.targetSHA,targetSHA);assert.equal(relation.paintAuthority,false);assert.equal(relation.saveAuthority,false);assert.equal(relation.automaticStore,false);
 assert.equal(automaticReuseSourceEligible(context.documentScope,source),true);assert.equal(await verifyAutomaticRelation(source,r.text,terms,context),false);assert.equal(readAcceptedPageAssociation({...scope,edition:'0'.repeat(64)}),null);return r.text;
}
export async function verifyReviewedPairSourceFixture(root){
 const file=path.join(root,'fixtures','foamtec-08.pdf');assert.equal(await realpath(file),file);
 const bytes=await readFile(file);assert.equal(H(bytes),edition);
 const task=getDocument({data:new Uint8Array(bytes),disableFontFace:true,useSystemFonts:false,isEvalSupported:false,verbosity:VerbosityLevel.ERRORS});let calls=0;
 try{
 const pdf=await task.promise,sections=[];assert.equal(pdf.numPages,18);let items;
 for(let p=1;p<=pdf.numPages;p++){
  const pg=await pdf.getPage(p),raw=await pg.getTextContent(),view=pg.getViewport({scale:1});
  if(p===2){
   assert.equal(J([pg.view,pg.rotate]),sourceGeometrySHA);const v=pg.getViewport({scale:2});
   items=raw.items.filter(i=>typeof i.str==='string'&&i.str.trim()).map(i=>{const x=i.transform[4],y=i.transform[5],w=i.width,h=i.height,points=[[x,y],[x+w,y],[x,y+h],[x+w,y+h]].map(([a,b])=>v.convertToViewportPoint(a,b));const pixelBox=[Math.min(...points.map(q=>q[0])),Math.min(...points.map(q=>q[1])),Math.max(...points.map(q=>q[0])),Math.max(...points.map(q=>q[1]))];return {text:i.str,x,y,w,h,pixelBox,upright:Math.abs(i.transform[1])<.02&&Math.abs(i.transform[2])<.02&&i.transform[0]>0&&i.transform[3]>0};});
   assert.equal(J(items),sourceNativeSHA);
  }
  sections.push((await extractNativePdfPageText({pg,raw,view,p,OPS})).section);
 }
 const doc={fileDigest:edition,sections,renderComparison(){},nativeSourceItemAt:bindNativeItemOwnershipDocument(sections,edition)},live=captureReviewedPairDocument(doc,{current:()=>true});assert.ok(live);assert.equal(live.scope,scope);
 const terms=parseGlossary(defaultTerms(live.profile)),nativePageLines=sections[1].units.map(u=>u.orig),ctx={documentScope:scope,nativePageLines,maintenanceContext:true,documentDigest:edition,sourcePage:2},provider=()=>{calls++;throw Error('unexpected provider');};
 const entries=[],memo=new Map(),sourceProofs=[];const section=sections[1],nativeContext={...ctx,nativeDocumentRef:doc,nativeSectionRef:section,nativePageUnits:section.units,nativePageView:section.view,nativePageRotation:section.view.rotation};
 for(const [ordinal,start,end,sourceSHA,targetSHA,nativeAnchorSHA] of pins){
  const u=sections[1].units[ordinal-1],span=items.slice(start,end+1);assert.equal(H(u.orig),sourceSHA);assert.equal(normal(span.map(i=>i.text).join(' ')),normal(u.orig));
  assert.equal(J({start,end,itemsSha:J(span),boxes:span.map(({x,y,w,h})=>[x,y,w,h])}),nativeAnchorSHA);
  const target=await verifyCurrentSourceScopedPairReading(u.orig,terms,ctx,provider,sourceSHA,targetSHA);
  const admission={doc,section,terms,context:nativeContext,current:()=>true,blocked:()=>false,ordinals:[ordinal-1]},proof=prepareAcceptedNativeBodyPage(admission).get(u);assert.ok(proof?.current());assert.equal(proof.text,target);assert.equal(proof.paintAuthority,false);assert.equal(proof.saveAuthority,false);assert.equal(proof.automaticStore,false);
  assert.equal(prepareAcceptedNativeBodyPage({...admission,blocked:()=>true}).get(u),undefined);sourceProofs.push(proof);
  const row={edition,page:2,ordinal,sourceSHA,targetSHA,target:null,sourceNativeSHA,sourceGeometrySHA,nativeAnchorSHA,role:'complete-native-prose',state:'verified-relation',reviewEvidenceSHA,unit:u};entries.push(row);memo.set(ordinal,row);
 }
 const compiled=await compileReviewedPairRecords(live,entries,{verifySourceReview:async(record,source,unit)=>{
  const r=memo.get(record.ordinal);if(!r||r.unit!==unit||H(source)!==r.sourceSHA||Object.keys(r).some(k=>k!=='unit'&&record[k]!==r[k]))return null;
  const rendered=await renderText(source,terms,provider,ctx);return H(rendered.text)===record.targetSHA&&await verifyAutomaticRelation(source,rendered.text,terms,ctx)?{state:record.state,text:rendered.text}:null;
 }});
 // These two exact source occurrences currently have no generic-learning
 // authority. The actual generic compiler must refuse both proposed rows;
 // separately the native source-scoped proof above remains valid.
 assert.equal(compiled.records.length,0);assert.equal(compiled.held,2);assert.equal(compiled.automaticStore,false);
 const units=entries.map(r=>r.unit),index=await buildReviewedPairIndex(compiled.records,{verifyReview:()=>null});
 assert.deepEqual(await lookupReviewedPairs(index,live,units,{verifyRelation:()=>true}),[]);
 assert.deepEqual(await lookupReviewedPairs(index,live,units),[]);
 for(const r of sourceProofs){const b=r.unit.boxes[0],x=b.x;b.x+=.01;assert.equal(r.current(),false);b.x=x;assert.equal(r.current(),false);}
 assert.equal(calls,0);return {actualVerifiedRelations:0,actualExactSourceReadings:2,negative:4,providerCalls:calls,automaticStore:false,paintAuthority:false};
 }finally{await task.destroy();}
}

// Novel in-memory PDF documents, not copies of the source edition. The same
// canonical source and immediate context appear at a different physical
// ordinal; unrelated extra source content makes its edition genuinely new.
// Source-specific proof remains evidence, never the retrieval key.
export async function verifyNovelReviewedPairPdf(){
 const {PDFDocument,StandardFonts}=await import('pdf-lib');
 const source='Once the etch is complete, transfer the wafers back into the cassette.',previous='Review the original wafer handling instruction.',next='Document the result after transfer.';
 const heading='AMAT P5000 PE-CVD SOP',terms=parseGlossary(defaultTerms('fab'));let calls=0;
 async function make(lines){
  const p=await PDFDocument.create(),pg=p.addPage([612,792]),font=await p.embedFont(StandardFonts.Helvetica);
  for(const [i,text] of lines.entries())pg.drawText(text,{x:40,y:740-i*50,size:10,font});
  const bytes=await p.save(),task=getDocument({data:new Uint8Array(bytes),disableFontFace:true,useSystemFonts:false,isEvalSupported:false,verbosity:VerbosityLevel.ERRORS});
  try{const doc=await task.promise,native=await doc.getPage(1),raw=await native.getTextContent(),section=(await extractNativePdfPageText({pg:native,raw,view:native.getViewport({scale:1}),p:1,OPS})).section;
   const u=section.units.find(u=>u.orig===source);assert.ok(u);
   return {fileDigest:H(bytes),sections:[section],unit:u,renderComparison(){},sourceNativeSHA:J(raw.items),sourceGeometrySHA:J([native.view,native.rotate]),nativeAnchorSHA:J([u.orig,u.boxes.map(b=>[b.x,b.y,b.w,b.h])])};
  }finally{await task.destroy();}
 }
 const original=await make([heading,previous,source,next,'Record completion.']),novel=await make([heading,'Different introduction for a new manual.',previous,source,next,'Additional maintenance notes.']),foreign=await make([heading,'Different introduction for a new manual.',previous+' Revised.',source,next,'Additional maintenance notes.']);
 assert.notEqual(novel.fileDigest,original.fileDigest);assert.notEqual(novel.sections[0].units.indexOf(novel.unit),original.sections[0].units.indexOf(original.unit));
 const base=captureReviewedPairDocument(original,{current:()=>true}),later=captureReviewedPairDocument(novel,{current:()=>true}),other=captureReviewedPairDocument(foreign,{current:()=>true});assert.ok(base&&later&&other);assert.equal(base.scope,later.scope);
 const proofContext=doc=>({documentScope:base.scope,nativePageLines:doc.sections[0].units.map(u=>u.orig),maintenanceContext:true});
 const provider=()=>{calls++;throw Error('unexpected model');};
 async function prove(doc,s,sha){const ctx=proofContext(doc),r=await renderText(s,terms,provider,ctx);return (!sha||H(r.text)===sha)&&await verifyAutomaticRelation(s,r.text,terms,ctx)?r.text:null;}
 const canonical=await prove(original,source,null);assert.ok(canonical);
 const record={edition:original.fileDigest,page:1,ordinal:original.sections[0].units.indexOf(original.unit)+1,sourceSHA:H(source),targetSHA:H(canonical),target:null,sourceNativeSHA:original.sourceNativeSHA,sourceGeometrySHA:original.sourceGeometrySHA,nativeAnchorSHA:original.nativeAnchorSHA,role:'complete-native-prose',state:'verified-relation',reviewEvidenceSHA:H('synthetic-test-verified-relation-only'),unit:original.unit};
 const compiled=await compileReviewedPairRecords(base,[record],{verifySourceReview:async(r,s,u)=>u===original.unit&&r.edition===original.fileDigest&&r.nativeAnchorSHA===original.nativeAnchorSHA?{state:r.state,text:await prove(original,s,r.targetSHA)}:null});
 assert.equal(compiled.records.length,1);
 const index=await buildReviewedPairIndex(compiled.records,{verifyReview:r=>J(r)===J(compiled.records[0])?r.state:null});
 const request=[novel.unit],found=await lookupReviewedPairs(index,later,request,{verifyRelation:(s,sha)=>prove(novel,s,sha)});
 assert.equal(found.length,1);assert.equal(found[0].text,canonical);assert.equal(found[0].current(),true);assert.equal(found[0].automaticStore,false);
 assert.deepEqual(await lookupReviewedPairs(index,other,[foreign.unit],{verifyRelation:(s,sha)=>prove(foreign,s,sha)}),[]);
 assert.equal(calls,0);return {novelActualPdf:1,wrongContextHeld:1,providerCalls:calls,automaticStore:false,syntheticPublicSource:true};
}
