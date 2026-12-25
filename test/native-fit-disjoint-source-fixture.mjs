// Pinned actual publisher source, no browser, canvas, model, download or raw
// output. The same helper is used by the candidate physical renderer.
import assert from 'node:assert/strict';
import {readFile,realpath} from 'node:fs/promises';
import {join} from 'node:path';
import {createHash} from 'node:crypto';
import {getDocument,OPS,VerbosityLevel} from 'pdfjs-dist/legacy/build/pdf.mjs';
import {extractNativePdfPageText} from '../src/native-page-text.mjs';
import {preparePublicTechnicalPhrasePage,publicTechnicalPhraseReading} from '../src/public-technical-phrases.mjs';
import {prepareNativeFitDisjointSource,readNativeFitDisjointOmission,disjointNativeFitInterval} from '../src/native-fit-disjoint-source.mjs';
const H=x=>createHash('sha256').update(x).digest('hex');
const edition='fc1db5e63dbbd88707c247779d1a218aec441c8764069e7e9646553e3f3d0e1f';
const srcSHA='aa33545aebaef33ed18c837c1658a44b6e1d63fe4e1bcbc52664f0a2fd18ff98',trSHA='699e301650b2e44827cafed1387d75fe216d4d37c0378825c1807f3142af4efe';
const open=data=>getDocument({data,isEvalSupported:false,disableFontFace:true,useSystemFonts:false,verbosity:VerbosityLevel.ERRORS});
export async function readActualDisjointFit(root){
 root=await realpath(root);
 assert.equal(H(await readFile(join(root,'manifest.json'))),'18712042fed9d8f5d6cf903f365b2892f6be934f14910747b55de0e0e0e498a5');
 const path=join(root,'fixtures','foamtec-35.pdf');assert.equal(await realpath(path),path);
 const source=new Uint8Array(await readFile(path));assert.equal(H(source),edition);
 let task;try{
  task=open(source.slice());const doc=await task.promise,page=await doc.getPage(1),raw=await page.getTextContent();
  const {section}=await extractNativePdfPageText({pg:page,raw,view:page.getViewport({scale:1}),p:1,OPS}),u=section.units[25];
  assert.equal(H(u.text),srcSHA);assert.equal(u.boxes.length,1);assert.ok(u.boxes[0].h>8);
  const sections=Array(doc.numPages).fill(null);sections[0]=section;
  const reading=publicTechnicalPhraseReading(await preparePublicTechnicalPhrasePage({fileDigest:edition,sections},section),u);
  assert.equal(reading.targetSHA,trSHA);assert.equal(H(reading.text),trSHA);
  const nativeNeighbors=section.units.flatMap(v=>v===u?[]:v.boxes.map(b=>[b.x,b.y-b.h*.22,b.x+b.w,b.y+b.h]));
  const b=u.boxes[0],scale=4,right=b.x+Math.ceil((b.w+.4)*scale)/scale,bottom=b.y-b.h*.22,top=bottom+Math.ceil(b.h*1.12*scale)/scale;
  // Existing ordinary right-extension guard genuinely fails on this source.
  const blockers=nativeNeighbors.filter(q=>q[2]>right&&q[3]>bottom&&q[1]<top);
  assert.ok(blockers.some(q=>q[0]<right));
  return {source,sourceSha:edition,pageNumber:1,rowIndex:25,original:u.text,target:reading.text,open,OPS};
 }finally{await task?.destroy();}
}
export async function verifyActualDisjointFitSource(root){
 const input=await readActualDisjointFit(root),r=await prepareNativeFitDisjointSource(input);assert.ok(r);
 assert.equal(r.sourceSHA,srcSHA);assert.equal(r.targetSHA,trSHA);assert.equal(r.operators,1);
 assert.ok(await prepareNativeFitDisjointSource({...input,expectedBox:{...r.sourceBox}}));
 assert.equal(await prepareNativeFitDisjointSource({...input,expectedBox:{...r.sourceBox,x:r.sourceBox.x+.01}}),null);
 assert.equal(await prepareNativeFitDisjointSource({...input,expectedBox:{...r.sourceBox,get x(){throw Error('accessor must not run');}}}),null);
 assert.equal(r.sourceOnly,true);assert.equal(r.paintAuthority,false);assert.equal(r.physicalPending,true);
 assert.ok(r.placementScope[2]>r.sourceScope[2]+3);
 assert.ok(r.measuredFenceScope[2]>r.placementScope[2]+3);
 assert.deepEqual(r.measuredFenceScope.slice(0,2),r.placementScope.slice(0,2));assert.equal(r.measuredFenceScope[3],r.placementScope[3]);
 assert.deepEqual(r.placementScope.slice(0,2),r.sourceScope.slice(0,2));assert.equal(r.placementScope[3],r.sourceScope[3]);
 const omitted=readNativeFitDisjointOmission(r,input.source);assert.ok(omitted);assert.equal(H(omitted),r.omissionSha);
 assert.equal(readNativeFitDisjointOmission({...r},input.source),null);
 let negatives=3;
 for(const extra of [{rowIndex:24},{target:input.target+'。'},{original:input.original+'!'},{sourceSha:'0'.repeat(64)},{pageNumber:2}]){
  assert.equal(await prepareNativeFitDisjointSource({...input,...extra}),null);negatives++;
 }
 const drift=input.source.slice();drift[0]^=1;assert.equal(readNativeFitDisjointOmission(r,drift),null);negatives++;
 assert.equal(await prepareNativeFitDisjointSource({...input,source:drift}),null);negatives++;
 const sourceBounds=[10,20,60,30],sourceScope=[9,19,61,31],pageView=[0,0,200,200],base={sourceBounds,sourceScope,neighbors:[],protectedBoxes:[],pageView};
 assert.ok(disjointNativeFitInterval(base));
 assert.equal(disjointNativeFitInterval({...base,neighbors:[[20,25,25,35]]}),null);negatives++;
 assert.equal(disjointNativeFitInterval({...base,protectedBoxes:[[62,20,80,30]]}),null);negatives++;
 assert.equal(disjointNativeFitInterval({...base,neighbors:[null]}),null);negatives++;
 return {edition,sourceSHA:r.sourceSHA,targetSHA:r.targetSHA,sourceScope:r.sourceScope,placementScope:r.placementScope,measuredFenceScope:r.measuredFenceScope,omissionSha:r.omissionSha,operators:r.operators,negatives,sourceOnly:true,paintAuthority:false,physicalPending:true};
}
