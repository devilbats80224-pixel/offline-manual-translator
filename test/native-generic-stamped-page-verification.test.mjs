import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {PDFDocument,StandardFonts} from 'pdf-lib';
import {createCanvas} from '@napi-rs/canvas';
import {getDocument,OPS,VerbosityLevel} from 'pdfjs-dist/legacy/build/pdf.mjs';
import {extractNativePdfPageText} from '../src/native-page-text.mjs';
import {nativeItemOwnershipForPage,bindNativeItemOwnershipDocument} from '../src/native-item-ownership.mjs';
import {sourceGraphicInventory} from '../src/source-graphic-inventory.mjs';
import {rasterBounds} from '../src/pdf-image-bounds.mjs';
import {noteRenderUnitChange} from '../src/render-unit-revision.mjs';
import {appendOwnedGenericPagePaint,sealOwnedGenericPagePaint,readOwnedGenericPagePaint} from '../src/native-generic-page-paint.mjs';
import {captureReviewedGenericNativePage,captureReviewedGenericNativeStamp,reviewedGenericNativeStampCurrent,reproveReviewedGenericNativePageSource,reviewedGenericStampPixels,verifyReviewedGenericStampedPages} from '../src/native-generic-stamped-page-verification.mjs';
import {readReviewedSingletonHostPageAtScale} from '../src/pdf-native-display-replacement.mjs';
import {proveNativeLogicalRoleCarrierPreservation} from '../src/native-original-resource-preservation.mjs';
const H=b=>createHash('sha256').update(b).digest('hex'),fontDir=fileURLToPath(new URL('../node_modules/pdfjs-dist/standard_fonts/',import.meta.url));
const open=(data,extra={})=>getDocument({data,disableFontFace:false,useSystemFonts:false,isEvalSupported:false,standardFontDataUrl:fontDir,verbosity:VerbosityLevel.ERRORS,...extra});
async function fixture({graphic=false}={}){
 const d=await PDFDocument.create({updateMetadata:false}),font=await d.embedFont(StandardFonts.Helvetica);
 for(let i=0;i<2;i++){const p=d.addPage([160,100]);p.drawText('SAMPLE LABEL',{x:12,y:35,size:12,font});p.drawText('OTHER LABEL',{x:12,y:70,size:12,font});if(graphic&&i===0)p.drawRectangle({x:120,y:12,width:8,height:8});}
 const source=await d.save({useObjectStreams:false}),sourceSha=H(source),t=open(source.slice(),{disableFontFace:true}),sections=[],inventories=[];
 try{const pdf=await t.promise;for(let p=1;p<=2;p++){const pg=await pdf.getPage(p),raw=await pg.getTextContent(),list=await pg.getOperatorList(),{section}=await extractNativePdfPageText({pg,raw,view:pg.getViewport({scale:1}),p,OPS}),receipts=[],raster=rasterBounds(list,OPS,{onRasterPaint:r=>receipts.push(r)}),annotations=await pg.getAnnotations({intent:'any'});sections.push(section);inventories.push(sourceGraphicInventory(list,OPS,raster,receipts,annotations.length));assert.equal(nativeItemOwnershipForPage(section).unboundNonblankItemCount,0);}}finally{await t.destroy();}
 const doc={fileDigest:sourceSha,sections,nativeSourceItemAt:bindNativeItemOwnershipDocument(sections,sourceSha),graphicInventoryAt:p=>inventories[p-1]};return {source,sourceSha,doc};
}
function scopeOf(b){return [b.x,b.y-b.h*.22,b.x+b.w,b.y+b.h];}
function inset(b){return [b[0]+1,b[1]+1,b[0]+4,b[1]+4];}
const blackPng=()=>{const c=createCanvas(2,2),g=c.getContext('2d');g.fillStyle='black';g.fillRect(0,0,2,2);return c.toBuffer('image/png');};
function ownOperation(pageToken,page,scope,image,ordinal=0,tile=0){const operation={kind:'image',bounds:scope.slice(),scope:scope.slice(),clip:null,image,operationIdentity:Object.freeze({}),ownerReceipt:null};const receipt=captureReviewedGenericNativeStamp({pageToken,ordinal,tile,operation,current:()=>true});if(receipt)operation.ownerReceipt=receipt;return {page,operation,receipt};}
test('actual pure-native original source ownership plus private append seal and five independent real PDF pixel frames',async()=>{
 const {source,sourceSha,doc}=await fixture(),pdf=await PDFDocument.load(source.slice(),{updateMetadata:false,throwOnInvalidObject:true});
 const section=doc.sections[1],u=section.units[0],scope=inset(scopeOf(u.boxes[0])),other=scopeOf(section.units[1].boxes[0]);u.put('測試標籤');
 const pageToken=captureReviewedGenericNativePage({doc,page:2,current:()=>true});assert.ok(pageToken);
 const originalTask=open(source.slice(),{disableFontFace:true});try{const actual=await originalTask.promise;assert.equal(await reproveReviewedGenericNativePageSource({pageToken,sourcePage:await actual.getPage(2),OPS,current:()=>true}),true);assert.equal(await reproveReviewedGenericNativePageSource({pageToken,sourcePage:await actual.getPage(1),OPS,current:()=>true}),false);}finally{await originalTask.destroy();}
 const image=await pdf.embedPng(blackPng()),{operation,receipt}=ownOperation(pageToken,2,scope,image);assert.ok(receipt);assert.equal(reviewedGenericNativeStampCurrent(receipt),true);
 const assembly=appendOwnedGenericPagePaint(pdf,[{page:2,operations:[operation]}]);assert.ok(assembly);const seal=await sealOwnedGenericPagePaint({assembly,candidate:source,candidateSha:sourceSha,current:()=>reviewedGenericNativeStampCurrent(receipt)});assert.ok(seal);
 const read=readOwnedGenericPagePaint(seal),output=read.readOutput();assert.ok(read.matchesOperation(2,receipt,operation.operationIdentity,operation));assert.equal(read.matchesOperation(2,receipt,operation.operationIdentity,{...operation}),false);assert.equal(H(output),read.outputSHA);assert.equal(read.candidateSHA,sourceSha);assert.equal(await proveNativeLogicalRoleCarrierPreservation({clean:source,cleanSha:sourceSha,candidate:output,selectedPage:1,current:()=>true}),null,'RED: the old worker-page-only graph cannot admit a distinct appended native page');
 for(const scale of [1,1.8,2.7,4,5]){
  const a=await readReviewedSingletonHostPageAtScale(open,source,2,createCanvas,undefined,scale),b=await readReviewedSingletonHostPageAtScale(open,output,2,createCanvas,undefined,scale);assert.ok(a&&b);assert.deepEqual(a.nativeItems,b.nativeItems);assert.deepEqual(a.rawItems,b.rawItems);
  assert.ok(a.renders[0].pixels.some((v,i)=>v!==b.renders[0].pixels[i]),'actual appended visible tile differs');assert.equal(reviewedGenericStampPixels(a.renders[0],b.renders[0],[scope],[other]),true);assert.equal(reviewedGenericStampPixels(a.renders[0],b.renders[0],[scope],[scope]),false,'prior worker band remains protected');assert.equal(reviewedGenericStampPixels(a.renders[0],b.renders[0],[[120,80,125,85]],[other]),false,'foreign declaration cannot admit real change');
 }
 let opened=0;assert.equal(await verifyReviewedGenericStampedPages({host:{binding:{sourceSha,finalSha:sourceSha}},assembly:seal,doc,source,output,open(){opened++;},OPS,createCanvas,current:()=>true}),false);assert.equal(opened,0,'no private branded worker host, no Save authority');
 noteRenderUnitChange(u);u.put('新譯文');assert.equal(reviewedGenericNativeStampCurrent(receipt),false);u.put('測試標籤');assert.equal(reviewedGenericNativeStampCurrent(receipt),false);assert.equal(readOwnedGenericPagePaint(seal),null);
});
test('generic native owner refuses foreign bounds, graphic page, missing owner/target, copied identities and drift',async()=>{
 const {doc,source}=await fixture(),pdf=await PDFDocument.load(source.slice(),{updateMetadata:false}),page=doc.sections[0],u=page.units[0],image=await pdf.embedPng(blackPng()),scope=inset(scopeOf(u.boxes[0])),pageToken=captureReviewedGenericNativePage({doc,page:1,current:()=>true});assert.ok(pageToken);
 assert.equal(ownOperation(pageToken,1,scope,image).receipt,null);u.put('測試');
 assert.equal(ownOperation(pageToken,1,[120,80,125,85],image).receipt,null);assert.equal(ownOperation(pageToken,1,inset(scopeOf(page.units[1].boxes[0])),image).receipt,null);
 const o=ownOperation(pageToken,1,scope,image);assert.ok(o.receipt);assert.equal(captureReviewedGenericNativeStamp({pageToken,ordinal:0,tile:0,operation:o.operation,current:()=>true}),null);assert.equal(captureReviewedGenericNativeStamp({pageToken,ordinal:0,tile:0,operation:{...o.operation},current:()=>true}),null);
 o.operation.scope[0]+=.1;assert.equal(reviewedGenericNativeStampCurrent(o.receipt),false);o.operation.scope[0]-=.1;assert.equal(reviewedGenericNativeStampCurrent(o.receipt),false);
 const graphic=await fixture({graphic:true});assert.equal(captureReviewedGenericNativePage({doc:graphic.doc,page:1,current:()=>true}),null);
});

test('controlled host-bound seam runs actual generic verifier source, assembly, all five real reopens and current output negation',async()=>{
 const {readFile}=await import('node:fs/promises'),raw=await readFile(new URL('../src/native-generic-stamped-page-verification.mjs',import.meta.url),'utf8'),start=raw.indexOf('function hostInfo(host){'),end=raw.indexOf('// Pure five-scale pixel predicate:',start);assert.ok(start>=0&&end>start);
 // Replace only the prior verified host boundary in this isolated test
 // closure. Production still imports the private host brand and rejects a
 // lookalike in the first test above. Every source/assembly/pixel check below
 // executes the unchanged actual verifier and real PDF reader.
 const source=(raw.slice(0,start)+'const hostInfo=controlledHostInfo;\n'+raw.slice(end)).replace(/^import .*;$/gmu,'').replace(/^export /gmu,'');
 const env={fastExactPhysicalSourceBytesEqual:(await import('../src/native-paragraph-physical-source.mjs')).fastExactPhysicalSourceBytesEqual,...(await import('../src/native-item-ownership.mjs')),...(await import('../src/source-graphic-inventory.mjs')),...(await import('../src/render-unit-revision.mjs')),...(await import('../src/native-page-text.mjs')),...(await import('../src/pdf-image-bounds.mjs')),...(await import('../src/native-generic-page-paint.mjs')),...(await import('../src/pdf-native-display-replacement.mjs')),...(await import('../src/native-paragraph-physical-runtime.mjs')),...(await import('../src/native-generic-target-tile.mjs')),controlledHostInfo:h=>h};
 const api=new Function(...Object.keys(env),source+'\nreturn {captureReviewedGenericNativePage,captureReviewedGenericNativeStamp,reviewedGenericNativeStampCurrent,verifyReviewedGenericStampedPages};')(...Object.values(env));
 const {source:pdfSource,sourceSha,doc}=await fixture(),pdf=await PDFDocument.load(pdfSource.slice(),{updateMetadata:false,throwOnInvalidObject:true}),section=doc.sections[1],unit=section.units[0],scope=inset(scopeOf(unit.boxes[0])),image=await pdf.embedPng(blackPng());unit.put('測試標籤');
 const pageToken=api.captureReviewedGenericNativePage({doc,page:2,current:()=>true}),operation={kind:'image',bounds:scope.slice(),scope:scope.slice(),clip:null,image,operationIdentity:Object.freeze({}),ownerReceipt:null};assert.ok(pageToken);
 const owner=api.captureReviewedGenericNativeStamp({pageToken,ordinal:0,tile:0,operation,current:()=>true});assert.ok(owner);operation.ownerReceipt=owner;
 const assembly=appendOwnedGenericPagePaint(pdf,[{page:2,operations:[operation]}]),seal=await sealOwnedGenericPagePaint({assembly,candidate:pdfSource,candidateSha:sourceSha,current:()=>api.reviewedGenericNativeStampCurrent(owner)}),read=readOwnedGenericPagePaint(seal),output=read.readOutput();assert.ok(seal);
 let hostCurrent=true;const host={sourceSHA:sourceSha,candidateSHA:sourceSha,protected:new Map([[1,[scopeOf(doc.sections[0].units[0].boxes[0])]]]),live:()=>hostCurrent,read:()=>pdfSource.slice()};let opens=0;const args={host,assembly:seal,doc,source:pdfSource,output,OPS,open:(...x)=>{opens++;return open(...x);},createCanvas,current:()=>true};
 assert.equal(await api.verifyReviewedGenericStampedPages(args),true);assert.equal(opens,11,'one original source and exactly two independent renders per scale');
 const edited=output.slice();edited[0]^=1;opens=0;assert.equal(await api.verifyReviewedGenericStampedPages({...args,output:edited}),false);assert.equal(opens,0);
 hostCurrent=false;assert.equal(await api.verifyReviewedGenericStampedPages(args),false);assert.equal(opens,0);
});
