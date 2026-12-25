// Mandatory actual source/worker proof for 12 exact genuine mixed pages.
// TEL RIE PC has no unique common ordinary source row; its independently
// verified standalone URL worker fixture remains mandatory separately.
// No host/ordinary/SOP Save claim, no output PDF retained.
import assert from 'node:assert/strict';
import {readFile,realpath,lstat} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import path from 'node:path';
import {getDocument,OPS,VerbosityLevel} from 'pdfjs-dist/legacy/build/pdf.mjs';
import {extractNativePdfPageText} from '../src/native-page-text.mjs';
import {renderText,parseGlossary} from '../src/core.mjs';
import {defaultTerms} from '../src/glossary.mjs';
import {prepareMixedTrailingUrlNativeReplacement} from '../src/pdf-native-display-replacement.mjs';
import {nativeDisplayFrame,uprightTrailingUrlSourcePlan} from '../src/native-artwork-source.mjs';
import {fenceDisplayScope} from '../src/display-neighbor-fence.mjs';
import {exactPublicTrailingUrlReplyGeometry} from '../src/pdf-native-worker-boundary.mjs';
import {publicTrailingUrlRows} from '../src/public-trailing-url-host-intent.mjs';
import {trailingUrlFixtureContract as contract} from './native-trailing-url-source-fixture.mjs';
const range=points=>[Math.min(...points.map(p=>p[0])),Math.min(...points.map(p=>p[1])),Math.max(...points.map(p=>p[0])),Math.max(...points.map(p=>p[1]))];
const nativeBounds=i=>{const [a,b,c,d,x,y]=i.transform,n=Math.hypot(a,b),v=Math.hypot(c,d),w=i.width,h=i.height;return range([[0,-h*.22],[w,-h*.22],[0,h*.88],[w,h*.88]].map(([u,t])=>[x+a*u/n+c*t/v,y+b*u/n+d*t/v]));};
const H=x=>createHash('sha256').update(x).digest('hex');
const ordinarySourceSHA='4f47bbe8198b05880409b72ee6a9b26592d1b2380f286b2008b1622389a2587c';
const ordinaryTargetSHA='1669f70de9a61a7ab136d86e381c818490a37670eefcdcf4a98257ecb32cd82a';
const rows=new Map([['tel-unity-drm',10],['foamtec-35',9],['foamtec-27',9],['foamtec-34',13],['foamtec-22',9],['foamtec-33',9],['foamtec-23',11],['foamtec-32',13],['foamtec-26',9],['foamtec-29',9],['foamtec-20',11],['foamtec-31',13]]);
const open=data=>getDocument({data,isEvalSupported:false,disableFontFace:true,useSystemFonts:true,verbosity:VerbosityLevel.ERRORS});
const sourceOnly=process.argv[3]==='--source-only';assert.ok(process.argv.length===(sourceOnly?4:3));
const createCanvas=sourceOnly?null:(await import('@napi-rs/canvas')).createCanvas;
const root=await realpath(process.argv[2]??''),manifest=await readFile(path.join(root,'manifest.json'));assert.equal(H(manifest),contract.manifestSHA);
const registry=JSON.parse(manifest).rows,fixtures=await realpath(path.join(root,'fixtures'));let model=0,proved=0,standalone=0,sourcePairs=0,jointOmission=0,negatives=0;
const holds=[];
for(const id of contract.ids){
 const m=registry.find(x=>x.id===id),file=path.join(fixtures,id+'.pdf');assert.equal(await realpath(file),file);
 const st=await lstat(file),source=new Uint8Array(await readFile(file));assert.ok(st.isFile()&&!st.isSymbolicLink());assert.equal(H(source),m.sha256);assert.equal(source.length,m.bytes);
 let targets,wire;const task=open(source.slice());
 try{
  const doc=await task.promise,page=await doc.getPage(2),raw=await page.getTextContent(),{section}=await extractNativePdfPageText({pg:page,raw,view:page.getViewport({scale:1}),p:2,OPS});assert.equal(doc.numPages,m.pages);
  const prefix=section.units.filter(u=>H(u.text)===contract.sourceSHA),ordinary=section.units.filter(u=>H(u.text)===ordinarySourceSHA);
  assert.equal(prefix.length,1);assert.equal(section.units.indexOf(prefix[0]),id==='tel-rie-pc'?5:4);
  if(!rows.has(id)){assert.equal(id,'tel-rie-pc');assert.notEqual(ordinary.length,1);standalone++;continue;}
  assert.equal(ordinary.length,1);assert.equal(section.units.indexOf(ordinary[0]),rows.get(id));
  targets=[];
  for(const [u,kind,targetSHA] of [[prefix[0],'trailing-url-prefix',contract.targetSHA],[ordinary[0],'display',ordinaryTargetSHA]]){
   assert.equal(u.boxes.length,1);const r=await renderText(u.text,parseGlossary(defaultTerms('fab')),async()=>{model++;throw Error('unexpected provider');},
    {maintenanceContext:true,documentMaintenanceContext:true,allowSentenceRetry:false,allowInstructionRetry:false,nativePageLines:raw.items.filter(i=>typeof i.str==='string').map(i=>i.str)});
   assert.equal(H(r.text),targetSHA);assert.ok(!r.issue&&!r.review&&!r.untranslated);
   const {x,y,w,h}=u.boxes[0];targets.push({kind,rowIndex:section.units.indexOf(u),original:u.text,target:r.text,box:{x,y,w,h}});
  }
  wire={pageNumber:2,displayRotation:0,view:Array.from(page.view),trailingUrl:{edition:m.sha256,layoutSHA:H(JSON.stringify(targets)),revision:1},rows:publicTrailingUrlRows(m.sha256).map((r,i)=>({...r,original:targets[i].original,localized:targets[i].target,current:targets[i].target,boxes:[targets[i].box]}))};
  const list=await page.getOperatorList(),vp=page.getViewport({scale:2}),sourceProof=[];
  for(const [i,t] of targets.entries()){
   const item=raw.items.find(r=>r.str===t.original);assert.ok(item);let scope,protectedScope;
   if(t.kind==='trailing-url-prefix'){
    const a=uprightTrailingUrlSourcePlan({source:t.original,target:t.target,items:raw.items,list,ops:OPS,rotation:page.rotate,annotations:await page.getAnnotations({intent:'any'})});assert.ok(a);
    scope=[a.prefixX,a.baseline-item.height*.22,a.prefixEnd,a.baseline+item.height*.88];protectedScope=[scope[0],scope[1],a.urlEnd,scope[3]];
   }else{
    const a=nativeDisplayFrame({source:t.original,target:t.target,box:t.box,items:raw.items,list,ops:OPS,viewport:vp,rotation:0});assert.ok(a);const [L,T,R,B]=a.frame.rect;
    scope=fenceDisplayScope(range([[L-2,T-2],[L-2,B+2],[R+2,T-2],[R+2,B+2]].map(q=>vp.convertToPdfPoint(...q))),nativeBounds(item),raw.items.filter(r=>r!==item&&typeof r.str==='string'&&r.str.trim()).map(nativeBounds));assert.ok(scope);
   }
   sourceProof.push({...publicTrailingUrlRows(m.sha256)[i],scope,...(protectedScope?{protectedScope}:{})});
  }
  assert.equal(exactPublicTrailingUrlReplyGeometry(wire,sourceProof,sourceProof.map(r=>r.scope)),true,'current original mixed frame passes host geometry');
  sourcePairs++;
 }finally{await task.destroy();}
 if(id===contract.ids[0]){
  for(const change of [
   {targets:[targets[0],targets[0]]},
   {targets:[targets[0],{...targets[1],kind:'public-bom'}]},
   {targets:[targets[0],{...targets[1],target:targets[1].target+'錯'}]},
   {targets:[targets[0],{...targets[1],box:{...targets[1].box,x:targets[1].box.x+.01}}]},
   {sourceSha:'0'.repeat(64)},
   {pageNumber:1}
  ]){
   let canvases=0;
   const result=await prepareMixedTrailingUrlNativeReplacement({source,sourceSha:m.sha256,pageNumber:2,targets,open,OPS,createCanvas:()=>{canvases++;throw Error('unexpected raster');},...change});
   assert.equal(Boolean(result),false);assert.equal(canvases,0);negatives++;
  }
  const mutable=targets.map(r=>({...r,box:{...r.box}}));let canvases=0;
  const stale=await prepareMixedTrailingUrlNativeReplacement({source,sourceSha:m.sha256,pageNumber:2,targets:mutable,open,OPS,
   createCanvas:()=>{canvases++;throw Error('unexpected raster');},onStage:()=>{mutable[1].target+=' stale';}});
  assert.equal(Boolean(stale),false);assert.equal(canvases,0);negatives++;
 }
 const stages=[];let canvases=0;
 const canvas=sourceOnly?()=>{canvases++;throw Error('source-only fixture stops before raster');}:createCanvas;
 const candidate=await prepareMixedTrailingUrlNativeReplacement({source,sourceSha:m.sha256,pageNumber:2,targets,open,OPS,createCanvas:canvas,onStage:s=>stages.push(s)});
 if(sourceOnly){
  assert.equal(Boolean(candidate),false);assert.equal(canvases,1);assert.equal(stages.at(-1),'mixed-original-clean');
  jointOmission++;continue;
 }
 if(!candidate){holds.push({id,stage:stages.at(-1)??'admission'});continue;}
 const b=candidate.binding;assert.equal(H(candidate.bytes),b.sha);assert.equal(b.sourceSha,m.sha256);assert.equal(b.pageNumber,2);
 assert.equal(b.transactionCount,1);assert.equal(b.carrierCount,2);assert.equal(b.hostAdmitted,false);assert.equal(b.paintAuthority,false);assert.equal(b.sourceOnly,true);
 assert.equal(b.rows.length,2);assert.deepEqual(b.rows.map(r=>r.kind),['trailing-url-prefix','display']);assert.ok(b.rows[0].protectedScope[2]>b.scopes[0][2]);
 assert.equal(exactPublicTrailingUrlReplyGeometry(wire,b.rows.map(r=>({kind:r.kind,rowIndex:r.rowIndex,sourceSHA:r.sourceSHA,targetSHA:r.targetSHA,scope:r.scope,...(r.protectedScope?{protectedScope:r.protectedScope}:{})})),b.scopes),true,'actual physical worker scopes must pass independent host geometry');
 assert.deepEqual(b.proofs.map(x=>x.scale),[1,1.5]);assert.ok(b.proofs.every(x=>['removed','written','finalDelta'].every(k=>x[k].length===2&&x[k].every(n=>n>=20))));
 assert.equal(stages.at(-1),'mixed-joint-pixels');proved++;
}
assert.equal(model,0);assert.equal(sourcePairs,12);assert.equal(standalone,1);assert.equal(negatives,7);
if(sourceOnly){
 assert.equal(jointOmission,12);assert.equal(proved,0);
 console.log(JSON.stringify({mixedUrlSourceOnly:{sourcePairs,jointOmission,standaloneOnly:standalone,negatives,model,rendered:false,hostAdmitted:false,paintAuthority:false}}));
}else{
 console.log(JSON.stringify({mixedUrlWorker:{expected:12,sourcePairs,proved,holds,standaloneOnly:standalone,negatives,model,hostAdmitted:false,paintAuthority:false}}));
 assert.equal(proved,12,'all twelve genuine joint source worker transactions');
}
