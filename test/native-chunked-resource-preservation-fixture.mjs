// Actual manifest-bound source only: one already independently verified
// native omission, no raster rendering, target placement or Save grant.
import assert from 'node:assert/strict';
import {readFile,realpath} from 'node:fs/promises';
import {join} from 'node:path';
import {createHash} from 'node:crypto';
import {PDFDocument,PDFName} from 'pdf-lib';
import {getDocument,OPS,VerbosityLevel} from 'pdfjs-dist/legacy/build/pdf.mjs';
import {extractNativePdfPageText,readNativeRecoveredLegacyOwnerMap} from '../src/native-page-text.mjs';
import {bindNativeItemOwnershipDocument,nativeItemOwnershipForPage} from '../src/native-item-ownership.mjs';
import {preparePublicReconstructedBodyReading,readPublicReconstructedBodyReading,publicReviewedNativeSingletonRows} from '../src/public-reconstructed-body-reading.mjs';
import {reviewedNativeSingletonGroupsForPage} from '../src/source-semantic-group.mjs';
import {prepareReviewedNativeSingletonSourceOmission} from '../src/pdf-native-scoped-omission.mjs';
import {proveNativeOriginalResourcePreservation,proveChunkedNativeOriginalResourcePreservation,proveBoundedNativePageGraphPreservation} from '../src/native-original-resource-preservation.mjs';
const H=x=>createHash('sha256').update(x).digest('hex');
export async function verifyChunkedNativeResourcePreservationFixture(root){
 root=await realpath(root);const mb=await readFile(join(root,'manifest.json'));assert.equal(H(mb),'18712042fed9d8f5d6cf903f365b2892f6be934f14910747b55de0e0e0e498a5');const file=join(root,'fixtures','foamtec-25.pdf');assert.equal(await realpath(file),file);const source=new Uint8Array(await readFile(file)),sourceSha=H(source);assert.equal(sourceSha,JSON.parse(mb).rows.find(r=>r.id==='foamtec-25').sha256);
 const open=data=>getDocument({data,disableFontFace:true,useSystemFonts:false,isEvalSupported:false,fontExtraProperties:true,verbosity:VerbosityLevel.ERRORS}),task=open(source.slice());try{
  const pdf=await task.promise,p=8,i=13,pg=await pdf.getPage(p),raw=await pg.getTextContent(),{section}=await extractNativePdfPageText({pg,raw,view:pg.getViewport({scale:1}),p,OPS}),sections=Array.from({length:pdf.numPages},(_,i)=>({p:i+1,units:[]}));sections[p-1]=section;
  // Same exact reviewed physical singleton at current ordinal 13, not
  // the old ordinal 14 after the preceding native rows were joined.
  const sourceSHA='daeb6bf4d1434dc286ce1e6c12ce885da25b67224b3785f71d5f29b67988db2a',previous=readNativeRecoveredLegacyOwnerMap(raw,section);
  assert.ok(previous?.current());assert.equal(H(previous.legacy.units[14].orig),sourceSHA);assert.equal(H(section.units[i].orig),sourceSHA);assert.notEqual(H(section.units[14].orig),sourceSHA);
  assert.deepEqual(nativeItemOwnershipForPage(section).rows[i].indices,nativeItemOwnershipForPage(previous.legacy).rows[14].indices);
  const token=await preparePublicReconstructedBodyReading({source,edition:sourceSha,pageCount:pdf.numPages,raw,section,sections}),doc={fileDigest:sourceSha,sections,renderComparison:true,nativeSourceItemAt:bindNativeItemOwnershipDocument(sections,sourceSha),publicReconstructedBodyReadingAt:n=>n===p?readPublicReconstructedBodyReading(token):null},pin=publicReviewedNativeSingletonRows.find(x=>x.edition===sourceSha&&x.page===p&&x.ordinal===i),group=reviewedNativeSingletonGroupsForPage(doc,p-1,{profile:pin.profile,scope:pin.scope}).find(g=>g.members[0].ordinal===i);assert.ok(group);
  const targets=section.units[i].boxes.map(b=>({original:b.text,scope:[b.x,b.y-b.h*.22,b.x+b.w,b.y+b.h*.88]})),omission=await prepareReviewedNativeSingletonSourceOmission({source,sourceSha,doc,group,open,OPS,pageNumber:p,targets,displayRotation:0});assert.ok(omission);assert.equal(omission.binding.operators,3);assert.deepEqual(omission.binding.selectedOperatorGroups.map(g=>g.length),[2,1]);
  const args={source,sourceSha,candidate:omission.bytes,selectedPage:p,current:()=>true};assert.equal(await proveNativeOriginalResourcePreservation(args),null,'existing 512-ref rejection retained');
  const proof=await proveChunkedNativeOriginalResourcePreservation(args);assert.ok(proof);assert.equal(proof.originalRefs,748);assert.equal(proof.candidateRefs,749);assert.equal(proof.originalStreamBytes,471483);assert.equal(proof.candidateStreamBytes,473846);assert.deepEqual(proof.chunks.map(c=>c.count),[512,236]);assert.equal(proof.freshChunk.count,1);assert.equal(proof.oldManifestSHA,'bf239a1a5170440dccb59bee30acbadc526263bb8fc4d368a0ceb29ff3be5ede');assert.equal(proof.originalGraphSHA,'6db18e2c410a21311593e829e51f77dd9ca791d9b273fbb189adb95bfdcb04fc');assert.equal(proof.candidateSHA,omission.binding.sha);assert.equal(proof.paintAuthority,false);assert.equal(proof.physicalAcceptance,'held');
  let negatives=0;for(const mutate of [d=>d.getPage(0).setCropBox(1,1,100,100),d=>d.context.register(d.context.obj({Unused:1}))]){const d=await PDFDocument.load(omission.bytes,{updateMetadata:false,throwOnInvalidObject:true});mutate(d);assert.equal(await proveChunkedNativeOriginalResourcePreservation({...args,candidate:await d.save({useObjectStreams:false})}),null);negatives++;}
  return {positive:1,negatives,originalRefs:proof.originalRefs,candidateRefs:proof.candidateRefs,chunkSizes:proof.chunks.map(c=>c.count),fresh:proof.freshChunk.count,originalGraphSHA:proof.originalGraphSHA,sourceOnly:true,paintAuthority:false,physicalAcceptance:'held'};
 }finally{await task.destroy();}
}

// A different real PDF, with exact native source ownership and a unique full
// native-show sequence. These independent edits are source-only controls;
// no runtime catalogue or graphic/target authority is conferred by this test.
export async function verifyFo17ChunkedResourceFixture(root){
 root=await realpath(root);const mb=await readFile(join(root,'manifest.json'));assert.equal(H(mb),'18712042fed9d8f5d6cf903f365b2892f6be934f14910747b55de0e0e0e498a5');
 const path=join(root,'fixtures','foamtec-17.pdf');assert.equal(await realpath(path),path);const source=new Uint8Array(await readFile(path)),sourceSha=H(source);assert.equal(sourceSha,JSON.parse(mb).rows.find(r=>r.id==='foamtec-17').sha256);
 const {captureBoundedNativeLogicalOmissionTranscript}=await import('../src/pdf-native-scoped-omission.mjs'),{readBoundedNativeContentStream}=await import('../src/pdf-native-resource-witness.mjs'),{tokenize,quotedShowOps}=await import('../src/pdf-native-row-span-pilot.mjs');
 const N=PDFName.of,normal=s=>s.normalize('NFC').replace(/\s/gu,''),withoutIndex=({i,...r})=>r;
 const inspect=async data=>{const t=getDocument({data:data.slice(),disableFontFace:true,useSystemFonts:true,isEvalSupported:false,verbosity:VerbosityLevel.ERRORS});try{const pg=await(await t.promise).getPage(1),raw=await pg.getTextContent(),list=await pg.getOperatorList(),{section}=await extractNativePdfPageText({pg,raw,view:pg.getViewport({scale:1}),p:1,OPS});return {items:raw.items.filter(r=>typeof r.str==='string').map(r=>[r.str,r.transform,r.width,r.height]),section,transcript:captureBoundedNativeLogicalOmissionTranscript(pg,list,OPS)};}finally{await t.destroy();}};
 const before=await inspect(source),unit=before.section.units[24],owner=nativeItemOwnershipForPage(before.section).rows[24];assert.equal(H(unit.orig),'4c80265cde9f094f314ae63d6e4055a2dc495e1ad805c3cb6fc02afeead371fe');assert.equal(owner.sourceSHA,H(unit.orig));assert.equal(owner.geometrySHA,'94cf39e47b283951270c9fbc695b89a33a89612b72ccc1edf290c302b604cd8f');
 const needle=normal(unit.orig),out=before.transcript.out,matches=[];for(let i=0;i<out.length;i++){if(!normal(out[i].text))continue;let text='',group=[];for(let j=i;j<Math.min(i+24,out.length);j++){const part=normal(out[j].text);if(!part)continue;if(!out[j].eligible)break;text+=part;group.push(j);if(text===needle){matches.push(group);break;}if(!needle.startsWith(text))break;}}
 assert.equal(matches.length,1);const selected=matches[0];assert.equal(selected.length,8);assert.equal(owner.indices.length,8);const string=normal(before.items.map(x=>x[0]).join(''));assert.equal(string.split(needle).length,2);const pos=string.indexOf(needle),expected=string.slice(0,pos)+string.slice(pos+needle.length);
 const d=await PDFDocument.load(source,{updateMetadata:false,throwOnInvalidObject:true}),page=d.getPage(0),old=page.node.get(N('Contents')),raw=await readBoundedNativeContentStream(d.context.lookup(old)),text=Array.from(raw,c=>String.fromCharCode(c)).join(''),slots=quotedShowOps(tokenize(text));assert.equal(slots.length,out.length);
 let proofs=[];for(const mode of ['probe','omission']){const doc=await PDFDocument.load(source,{updateMetadata:false,throwOnInvalidObject:true});let changed=text;
 for(const i of selected.toReversed()){const a=slots[i].from,b=mode==='probe'?a+1:slots[i].to,v=mode==='probe'?' 3 Tr 0 Tr '+text[a]:'['+(-out[i].units).toFixed(9)+'] TJ';changed=changed.slice(0,a)+v+changed.slice(b);}
 doc.getPage(0).node.set(N('Contents'),doc.context.register(doc.context.flateStream(Uint8Array.from(changed,c=>c.charCodeAt(0)))));const candidate=await doc.save({useObjectStreams:false}),args={source,sourceSha,candidate,selectedPage:1,current:()=>true};
 assert.equal(await proveNativeOriginalResourcePreservation(args),null,'old 512-ref path rejects this actual source');const proof=await proveBoundedNativePageGraphPreservation(args);assert.ok(proof);assert.equal(proof.originalRefs,582);assert.deepEqual(proof.chunks.map(c=>c.count),[512,70]);assert.equal(proof.nonselectedPages,3);assert.equal(proof.originalGraphSHA,'e7a39900513cb2eeb18bd31b76aee2bc6fea242f08f60d0c1aa3b85d4aa475f3');assert.equal(proof.paintAuthority,false);
 const after=await inspect(candidate);if(mode==='probe'){assert.deepEqual(after.items,before.items);assert.deepEqual(after.transcript.out.map(withoutIndex),out.map(withoutIndex));assert.deepEqual(after.transcript.modes,selected.flatMap(i=>[[after.transcript.out[i].i-2,3],[after.transcript.out[i].i-1,0]]));}else{assert.equal(normal(after.items.map(x=>x[0]).join('')),expected);assert.deepEqual(after.transcript.out.filter(r=>r.text).map(withoutIndex),out.filter((r,i)=>r.text&&!selected.includes(i)).map(withoutIndex));assert.equal(after.transcript.modes.length,0);}
 proofs.push(proof);
 }
 return {sourceOnly:true,paintAuthority:false,originalRefs:proofs[0].originalRefs,chunkSizes:proofs[0].chunks.map(c=>c.count),positive:2,sourceSha,originalGraphSHA:proofs[0].originalGraphSHA};
}
