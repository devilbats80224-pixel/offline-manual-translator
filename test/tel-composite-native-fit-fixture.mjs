// Actual fixed public TEL original, one native page only with the verified
// host CJK font. This is a real worker candidate and independent reopen,
// not the ordinary/SOP browser and Poppler Save acceptance.
import assert from 'node:assert/strict';
import {diagnoseTelSeventhPainter} from './tel-seventh-owner-fit-diagnostic.mjs';
import {readFile,realpath,lstat} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import path from 'node:path';
import {getDocument,OPS,VerbosityLevel} from 'pdfjs-dist/legacy/build/pdf.mjs';
import {createCanvas} from '@napi-rs/canvas';
import {extractNativePdfPageText} from '../src/native-page-text.mjs';
import {verifyTelCompositeWorker,telCompositeEdition,telCompositeScopes,telCompositeProtectedNeighbor,exactTelCompositeFit,admitsTelCompositeOpticalFit,prepareTelCompositeOpticalFit} from '../src/public-tel-composite.mjs';
import {prepareDisplayBoundPageOmission} from '../src/pdf-native-scoped-omission.mjs';
import {paintDisplayNativeCjkCandidate} from '../src/pdf-native-chinese-carrier.mjs';
import {prepareDisplayNativePageReplacement,verifyDisplayNativeAfterPaint} from '../src/pdf-native-display-replacement.mjs';
import catalog from '../src/public-reconstructed-body-catalog.json' with {type:'json'};
const H=b=>createHash('sha256').update(b).digest('hex');
const root=await realpath(process.argv[2]??''),manifest=await readFile(path.join(root,'manifest.json'));
assert.equal(H(manifest),'18712042fed9d8f5d6cf903f365b2892f6be934f14910747b55de0e0e0e498a5');
const original=JSON.parse(manifest).rows.find(r=>r.id==='tel-oxs-appnote'),file=path.join(root,'fixtures','tel-oxs-appnote.pdf');
assert.equal(original.sha256,telCompositeEdition);assert.equal(await realpath(file),file);assert.ok((await lstat(file)).isFile());
const source=new Uint8Array(await readFile(file));assert.equal(source.length,original.bytes);assert.equal(H(source),telCompositeEdition);
const open=data=>getDocument({data,disableFontFace:true,useSystemFonts:true,isEvalSupported:false,verbosity:VerbosityLevel.ERRORS});
let worker;const task=open(source.slice());
try{
 const pdf=await task.promise,page=await pdf.getPage(1),raw=await page.getTextContent(),section=(await extractNativePdfPageText({pg:page,p:1,view:page.getViewport({scale:1}),raw,OPS})).section,unit=section.units[13];
 const expected=catalog.find(r=>r.edition===telCompositeEdition).members.find(r=>r.index===13),target=expected.target;
 assert.equal(H(unit.orig),expected.sourceSHA);assert.equal(H(target),expected.targetSHA);
 const scopedPage={pageNumber:1,displayRotation:0,view:page.view,rows:[{kind:'tel-composite',rowIndex:13,original:unit.orig,localized:target,current:target,boxes:unit.boxes}]};
 worker=await verifyTelCompositeWorker({source,sourceSha:telCompositeEdition,scopedPage,page,OPS});
 assert.ok(worker&&worker.boxes.length===6);
}finally{await task.destroy();}
const run=(extra={})=>prepareDisplayNativePageReplacement({source,sourceSha:telCompositeEdition,pageNumber:1,displayRotation:0,targets:[worker],open,OPS,createCanvas,...extra});
const phases=[],candidate=await run({onStage:p=>phases.push(p)});
assert.ok(candidate,'actual six-owner CJK fit: '+phases.join(' / '));
const b=candidate.binding;
assert.equal(H(candidate.bytes),b.sha);assert.deepEqual(b.scopes,telCompositeScopes);assert.ok(exactTelCompositeFit(b.telFit));
assert.equal(phases.at(-1),'pixel-proof');assert.equal(b.changes.length,2);
assert.ok(b.changes.every(p=>['removed','written','finalDelta'].every(k=>p[k].length===6&&p[k].every(n=>n>=20))));
const saved=open(candidate.bytes.slice());
try{
 const page=await (await saved.promise).getPage(1),text=(await page.getTextContent()).items;
 const norm=s=>s.normalize('NFC').replace(/\s/gu,'');
 for(const [i,m] of worker.boxes.entries()){
  const [l,b,r,t]=telCompositeScopes[i],near=text.filter(x=>typeof x.str==='string'&&x.transform[4]>=l-.2&&x.transform[4]<=r+.2&&x.transform[5]>=b-.2&&x.transform[5]<=t+.2);
  assert.equal(H(norm(near.map(x=>x.str).join(''))),H(norm(m.localized)));assert.ok(!norm(near.map(x=>x.str).join('')).includes(norm(m.original)));
 }
 assert.equal(text.filter(i=>typeof i.str==='string'&&H(i.str)==='05835ccb253f5efd06b65dbe4955b4976a2bb40d942e6653700062b56bf5dc13'&&H(JSON.stringify([i.transform,i.width,i.height]))==='de23a9f809bd824b7d0b3aa6aa92e173a14babc3e358445e18c1f1e747cd6943').length,1);
}finally{await saved.destroy();}
// Native host verifier no-change control, not a claim of application Save.
assert.equal(await verifyDisplayNativeAfterPaint({candidate:candidate.bytes,output:candidate.bytes,pageNumber:1,scopes:[...telCompositeScopes,telCompositeProtectedNeighbor],open,createCanvas,telComposite:true}),true);
let negatives=0;
const wrong=b.telFit.map(r=>({...r}));wrong[3].points=7.75;assert.equal(exactTelCompositeFit(wrong),false);negatives++;
wrong[3].points=8;wrong[3].widthFactor=.89;assert.equal(exactTelCompositeFit(wrong),false);negatives++;
assert.equal(exactTelCompositeFit(b.telFit.slice(0,-1)),false);negatives++;
assert.equal(await run({targets:[{...worker}]}),null);negatives++;
const proposed=worker.boxes.map((m,i)=>({kind:'display',original:m.original,localized:m.localized,box:telCompositeScopes[i],
 placement:{x:m.box.x,y:m.box.y,size:m.box.h},ink:m.ink,traits:m.traits,createCanvas}));
assert.ok(admitsTelCompositeOpticalFit(worker,proposed,1));
for(const bad of [
 proposed.map((r,i)=>i===0?{...r,box:[r.box[0],r.box[1],r.box[2]+2,r.box[3]]}:r),
 proposed.map((r,i)=>i===1?{...r,box:proposed[0].box}:r),
 proposed.map((r,i)=>i===2?{...r,localized:r.localized+'假'}:r),
 proposed.map((r,i)=>i===3?{...r,placement:{...r.placement,size:7.75}}:r),
 proposed.map((r,i)=>i===4?{...r,ink:'#ff0000'}:r)
]){assert.equal(admitsTelCompositeOpticalFit(worker,bad,1),false);negatives++;}
assert.equal(admitsTelCompositeOpticalFit({...worker},proposed,1),false);negatives++;
const sparse=proposed.slice();delete sparse[2];
const deceptive=proposed.slice(),shifted=proposed[0].box.slice();shifted[2]+=2;
Object.defineProperty(shifted,'toJSON',{value:()=>proposed[0].box});deceptive[0]={...proposed[0],box:shifted};
let getterCalls=0;const getter=proposed.slice();getter[0]={...proposed[0]};
Object.defineProperty(getter[0],'localized',{get(){getterCalls++;return proposed[0].localized;},enumerable:true});
const malformed=[sparse,deceptive,getter].map(rows=>admitsTelCompositeOpticalFit(worker,rows,1));
assert.deepEqual(malformed,[false,false,false],'sparse/false serialization/accessor must not gain exact geometry fit');
assert.equal(getterCalls,0);negatives+=3;
for(const key of ['box','placement','traits','createCanvas']){
 const drift=proposed.map(r=>({...r,box:r.box.slice(),placement:{...r.placement},traits:{...r.traits}}));
 const plan=prepareTelCompositeOpticalFit(worker,drift,1);
 assert.ok(plan?.current()&&Object.isFrozen(plan.rows)&&Object.isFrozen(plan.rows[0])&&Object.isFrozen(plan.rows[0].box)&&Object.isFrozen(plan.rows[0].placement)&&Object.isFrozen(plan.rows[0].traits));
 if(key==='box')drift[0].box=drift[0].box.slice();
 if(key==='placement')drift[0].placement={...drift[0].placement};
 if(key==='traits')drift[0].traits={...drift[0].traits};
 if(key==='createCanvas')drift[0].createCanvas=(...args)=>createCanvas(...args);
 assert.equal(plan.current(),false,key+' identity drift');
 assert.deepEqual(plan.rows[0].box,telCompositeScopes[0]);negatives++;
}
let fitGetter=0;const malformedFit=b.telFit.map(r=>({...r}));
Object.defineProperty(malformedFit[0],'points',{get(){fitGetter++;return 8;},enumerable:true});
assert.equal(exactTelCompositeFit(malformedFit),false);assert.equal(fitGetter,0);negatives++;
// Real async mutation after the sixth physical paint callback. The
// detached masks remain correct but supersession cannot return a painted PDF.
const omitted=await prepareDisplayBoundPageOmission({source,sourceSha:telCompositeEdition,pageNumber:1,displayRotation:0,
 targets:worker.boxes.map((m,i)=>({original:m.original,scope:telCompositeScopes[i]})),open,OPS});
assert.ok(omitted?.binding?.operators===10);
let paintCanvases=0,mutated=false;
const driftCanvas=(w,h)=>{
 const cv=createCanvas(w,h);
 if(h===70&&w>400&&++paintCanvases===6){const blob=cv.toBlob.bind(cv);cv.toBlob=(done,type)=>blob(value=>{
  queueMicrotask(()=>{driftRows[0].box=driftRows[0].box.slice();mutated=true;});done(value);
 },type);}
 return cv;
};
const driftRows=proposed.map(r=>({...r,box:r.box.slice(),placement:{...r.placement},traits:{...r.traits},createCanvas:driftCanvas}));
assert.equal(Boolean(await paintDisplayNativeCjkCandidate({omissionPdf:omitted.bytes,omissionSha:omitted.binding.sha,pageNumber:1,displayRotation:0,
 rows:driftRows,telCompositeTarget:worker})),false);
assert.ok(mutated&&paintCanvases===6,'last actual paint callback changed live geometry owner');negatives++;



// Force excessive optical advance only inside the narrow measured paint
// canvas, not PDF.js original/omission raster canvases. Even the minimum
// admitted width factor cannot fit and cannot return a partial candidate.
let measured=0;const tooWide=(w,h)=>{
 const cv=createCanvas(w,h);
 if(h===70&&w>400){const ctx=cv.getContext('2d'),measure=ctx.measureText.bind(ctx);ctx.measureText=s=>{
  const m=measure(s);measured++;return {...m,width:m.width*1.7,actualBoundingBoxLeft:m.actualBoundingBoxLeft*1.7,actualBoundingBoxRight:m.actualBoundingBoxRight*1.7,
   actualBoundingBoxAscent:m.actualBoundingBoxAscent,actualBoundingBoxDescent:m.actualBoundingBoxDescent};
 };}
 return cv;
};
const refused=[];assert.equal(await run({createCanvas:tooWide,onStage:p=>refused.push(p)}),null);
assert.ok(measured>0&&refused.includes('visible-fit-floor'),'excessive exact-source measured width fails closed');negatives++;
console.log(JSON.stringify({sourceSha:telCompositeEdition,positive:1,negative:negatives,telFit:b.telFit,changes:b.changes,visualWorkerCandidate:true,ordinarySopSave:false}));
// Optional separate seventh feasibility evidence; it never replaces the mandatory six-owner gate above.
const telSeventhDiagnostic=await diagnoseTelSeventhPainter({source,worker,sixCandidate:candidate,open,OPS,createCanvas});
console.log(JSON.stringify({telSeventhDiagnostic}));
