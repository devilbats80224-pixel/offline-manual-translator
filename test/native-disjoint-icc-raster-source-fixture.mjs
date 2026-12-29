// Existing manifest-bound actual source, no render/model or publication.
import assert from 'node:assert/strict';
import {readFile,realpath} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {join} from 'node:path';
import {getDocument,OPS,VerbosityLevel} from 'pdfjs-dist/legacy/build/pdf.mjs';
import {PDFDocument,PDFName,PDFBool} from 'pdf-lib';
import {extractNativePdfPageText} from '../src/native-page-text.mjs';
import {bindNativeItemOwnershipDocument} from '../src/native-item-ownership.mjs';
import {preparePublicReconstructedBodyReading,readPublicReconstructedBodyReading,publicReviewedNativeSingletonRows} from '../src/public-reconstructed-body-reading.mjs';
import {reviewedNativeSingletonGroupsForPage} from '../src/source-semantic-group.mjs';
import {prepareNativeParagraphPhysicalSource,nativeParagraphPhysicalSourceCurrent} from '../src/native-paragraph-physical-source.mjs';
import {prepareReviewedSingletonEffectiveStyle} from '../src/native-reviewed-singleton-effective-style.mjs';
import {proveNativeOriginalResourcePreservation} from '../src/native-original-resource-preservation.mjs';
import {proveDisjointNativeIccRasterSource} from '../src/native-disjoint-icc-raster-source.mjs';
const H=x=>createHash('sha256').update(x).digest('hex'),N=PDFName.of;
export async function verifyDisjointIccRasterSourceFixture(root){
 root=await realpath(root);const manifest=await readFile(join(root,'manifest.json'));assert.equal(H(manifest),'18712042fed9d8f5d6cf903f365b2892f6be934f14910747b55de0e0e0e498a5');
 const file=join(root,'fixtures','foamtec-22.pdf');assert.equal(await realpath(file),file);const source=new Uint8Array(await readFile(file)),sourceSha=H(source);assert.equal(sourceSha,JSON.parse(manifest).rows.find(r=>r.id==='foamtec-22').sha256);
 const open=data=>getDocument({data,disableFontFace:true,useSystemFonts:false,isEvalSupported:false,fontExtraProperties:true,verbosity:VerbosityLevel.ERRORS}),task=open(source.slice());let rasterProofs=0,omissionProofs=0,held=0,negative=0;
 try{const pdf=await task.promise;
  for(const [p,i,images] of [[1,14,5],[7,11,2]]){
   const pg=await pdf.getPage(p),raw=await pg.getTextContent(),list=await pg.getOperatorList(),{section}=await extractNativePdfPageText({pg,raw,view:pg.getViewport({scale:1}),p,OPS}),sections=Array.from({length:pdf.numPages},(_,i)=>({p:i+1,units:[]}));sections[p-1]=section;
   const token=await preparePublicReconstructedBodyReading({source,edition:sourceSha,pageCount:pdf.numPages,raw,section,sections}),doc={fileDigest:sourceSha,sections,renderComparison:true,nativeSourceItemAt:bindNativeItemOwnershipDocument(sections,sourceSha),publicReconstructedBodyReadingAt:n=>n===p?readPublicReconstructedBodyReading(token):null},pin=publicReviewedNativeSingletonRows.find(x=>x.edition===sourceSha&&x.page===p&&x.ordinal===i),group=reviewedNativeSingletonGroupsForPage(doc,p-1,{profile:pin.profile,scope:pin.scope}).find(g=>g.members[0].ordinal===i);assert.ok(group);
   const scopes=section.units[i].boxes.map(b=>[b.x,b.y-b.h*.22,b.x+b.w,b.y+b.h*.88]),args={source,sourceSha,pageNumber:p,list,OPS,view:pg.view,scopes,current:()=>true};
   const proof=await proveDisjointNativeIccRasterSource(args);assert.ok(proof);assert.equal(proof.rasterCount,images);assert.equal(proof.paintAuthority,false);rasterProofs++;
   for(const altered of [{...args,sourceSha:'0'.repeat(64)},{...args,scopes:[proof.protectedRaster[0].slice()]},{...args,current:()=>false},{...args,list:{fnArray:list.fnArray.filter((_,j)=>j!==list.fnArray.indexOf(OPS.paintImageXObject)),argsArray:list.argsArray.filter((_,j)=>j!==list.fnArray.indexOf(OPS.paintImageXObject))}}]){assert.equal(await proveDisjointNativeIccRasterSource(altered),null);negative++;}
   // Honest original/digest with one renderer-only transform mutation:
   // geometry cannot borrow the correct image count and resource closure.
   const changed=structuredClone(list),transform=changed.fnArray.lastIndexOf(OPS.transform,changed.fnArray.indexOf(OPS.paintImageXObject));assert.ok(transform>=0);changed.argsArray[transform][4]+=5;assert.equal(await proveDisjointNativeIccRasterSource({...args,list:changed}),null);negative++;
   const altered=await PDFDocument.load(source,{updateMetadata:false,throwOnInvalidObject:true}),state=altered.getPage(p-1).node.Resources().lookup(N('ExtGState'));state.lookup(state.keys()[0]).set(N('OP'),PDFBool.True);const changedBytes=await altered.save({useObjectStreams:false});assert.equal(await proveDisjointNativeIccRasterSource({...args,source:changedBytes,sourceSha:H(changedBytes)}),null);negative++;
   const plan=await prepareNativeParagraphPhysicalSource({source,sourceSha,doc,group,open,OPS});
   if(p===1){assert.equal(plan,null,'raw native glyph-group still requires independent proof');held++;continue;}
   assert.ok(plan&&nativeParagraphPhysicalSourceCurrent(plan));assert.equal(plan.omitted.binding.operators,3);assert.equal(plan.rasterProof.resourceSHA,proof.resourceSHA);assert.deepEqual(plan.rasterProof.protectedRaster,proof.protectedRaster);assert.ok(await proveNativeOriginalResourcePreservation({source,sourceSha,candidate:plan.omitted.bytes,selectedPage:p,current:()=>true}));omissionProofs++;
   assert.equal(await prepareReviewedSingletonEffectiveStyle({source,plan,open,OPS}),null,'raster source proof is not font/graphics-state style authority');held++;
  }
 }finally{await task.destroy();}
 return {rasterProofs,omissionProofs,held,negative,sourceOnly:true,paintAuthority:false,physicalAcceptance:'held'};
}
