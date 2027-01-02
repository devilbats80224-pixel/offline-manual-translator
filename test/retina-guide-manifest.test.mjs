import test from 'node:test';import assert from 'node:assert/strict';import{createHash}from'node:crypto';
import{retinaNames,validateRetinaGuideManifest}from'../scripts/retina-guide-manifest.mjs';
const s='a'.repeat(64),commit='b'.repeat(40),H=b=>createHash('sha256').update(b).digest('hex');
const box=(x,y,width,height)=>({x,y,width,height});
const labels={'01-chooser':['#drop'],'01-input':['#queue .doc-tab'],'01-start':['#go'],'03-region':['#region-mode'],'03-region-undo':['#region-undo'],'04-export':['#save'],'04-history':['#history-enabled'],'05-auto-start':['#auto-start'],'05-completion':['#count'],'05-page':['#pdf-compare-page','#pdf-compare-range'],'05-page-step':['#page-step'],'06-memory':['#memory-enabled'],'06-public':['#public-auto'],'06-reading':['#reading','#workspace-save','#workspace-open']};
const scenes={'05-page-original':'slider-original','05-page-translated':'slider-translated','03-region-baseline':'region-baseline','03-region-drag':'native-green-drag','03-region-result':'region-after'};
function fixture(){
 const captures=retinaNames.map(name=>{
  const mode=name.endsWith('-mobile.png')?'mobile':'desktop',mobile=mode==='mobile',dpr=mobile?3:2,v={width:mobile?390:1280,height:mobile?664:840},key=name.replace(/-(desktop|mobile)\.png$/u,'');
  const common={name,sha256:s,bytes:10000,dimensions:[v.width*dpr,v.height*dpr],mode,dpr};
  if(scenes[key])return{...common,scene:{kind:scenes[key],viewport:v,stage:box(20,20,300,500),roi:{x:50,y:120,w:150,h:100},selection:{x:.1,y:.2,w:.5,h:.2,diff:200,inkA:200,inkB:220,total:2000,canvasWidth:928,canvasHeight:1200,commonGutterPixels:15,sidePaddingPixels:7}}};
  const geometry=labels[key].map((id,i,a)=>{const y=40+i*60,n=a.length===1?null:i+1;return{id,n,control:box(50,y,100,30),actualHit:true,protectedClear:true,frame:box(47,y-3,106,36),badge:n===null?null:box(17,y+4,22,22),leader:n===null?null:box(39,y+15,8,2)};});
  return{...common,viewport:v,geometry,closedDetailsOmitted:0};
 });
 const actual=['desktop','mobile'].map(mode=>({mode,wholeMode:true,sourcePages:8,body:'正文 8 / 8',image:'圖片頁面 0 / 8',reachedWhole:true,firstBodyChinese:true,renderPath:'direct',sliderMoved:true,regionPreview:true,downloadNotClaimed:true,sliderEvidence:{changed:200,total:2000},regionEvidence:{changed:200,total:2000,outsideTotal:5000,outsideChanged:125,outsideMaxChannelDelta:1,outsideAllVisibleDevicePixels:true,outsidePixelStatus:'held-visible-exterior-delta'},regionCanvasWitness:{rawPairUnchanged:true,actualClipMatched:true}}));
 const capture={schema:'translator-actual-retina-public-manual-guide-v2',commit,htmlSHA:s,originalSHA:'4431086f75505db82509604209c2d959cff6cc6fc897aa3b67170e91cb85fc61',sourcePages:8,sourceName:'amat-dps-200mm-chamber.pdf',publicPublisherSource:true,deployedCommit:commit,nativeDevicePixels:true,physicalPhone:false,outwardRequests:0,errors:0,verifiedWholeTranslation:false,regionPreviewOnly:true,downloadNotClaimed:true,actual,captures};
 return{schema:'translator-retina-guide-manifest-v2',sourceShellSHA:s,provenance:{workflow:'illustrated-sop-public-manual.yml',runId:1,artifactId:2,bytes:100000,artifactSHA:s,capturedAt:'2026-01-01T00:00:00Z',producerCommit:commit,receiptSHA:H(JSON.stringify(capture,null,2)+'\n')},capture};
}
const verify=x=>validateRetinaGuideManifest(x,{expectedShell:s,expectedRuntime:{commit,index_sha256:s}});
function rehash(x){x.provenance.receiptSHA=H(JSON.stringify(x.capture,null,2)+'\n');return x;}
test('controlled schema accepts explicit held exterior, not document or Save acceptance',()=>{const x=fixture();assert.equal(verify(x).size,38);x.capture.actual[0].regionEvidence={changed:200,total:2000,outsideTotal:0,outsideChanged:null,outsideMaxChannelDelta:null,outsideAllVisibleDevicePixels:false,outsidePixelStatus:'held-stage-alignment'};assert.equal(verify(rehash(x)).size,38);});
test('actual proof schema rejects fabricated completeness/authority, blurry captures, wrong region and visible marker',()=>{
 const mutations=[x=>x.capture.verifiedWholeTranslation=true,x=>x.capture.deployedCommit='c'.repeat(40),x=>x.capture.htmlSHA='c'.repeat(64),x=>x.capture.downloadNotClaimed=false,x=>x.capture.originalSHA=s,x=>x.sourceShellSHA='f'.repeat(64),x=>x.provenance.runId=0,x=>x.capture.captures[0].dimensions=[1280,840],x=>x.capture.captures[0].geometry[0].actualHit=false,x=>x.capture.captures[0].geometry[0].protectedClear=false,x=>x.capture.captures.find(r=>r.scene).scene.selection.commonGutterPixels=0,x=>x.capture.captures.find(r=>r.scene).scene.roi.x+=10,x=>x.capture.actual[0].regionEvidence.outsidePixelStatus='exact',x=>x.capture.actual[0].regionEvidence.outsidePixelStatus='held-stage-alignment',x=>x.capture.actual[0].regionCanvasWitness.rawPairUnchanged=false,x=>x.capture.actual[0].regionCanvasWitness.rawSHA=s,x=>x.capture.captures[0].name='../private.png',x=>x.capture.captures.pop()];
 for(const f of mutations){const x=fixture();f(x);assert.throws(()=>verify(rehash(x)),/Retina guide receipt/);}
 const x=fixture();x.capture.actual[0].image='圖片頁面 1 / 8';assert.throws(()=>verify(x),/exact producer receipt hash/);
});
test('valid guide receipt does not depend on artifact capacity, canvas pixel count, or a fixed quantity/ratio of changed glyphs',()=>{
 const x=fixture();
 x.provenance.bytes=120*1024*1024;
 x.capture.captures[0].bytes=20*1024*1024;
 for(const row of x.capture.captures.filter(r=>r.scene))Object.assign(row.scene.selection,{canvasWidth:6000,canvasHeight:3000,diff:3,total:120000,inkA:4,inkB:5});
 for(const r of x.capture.actual){Object.assign(r.sliderEvidence,{changed:3,total:10000});Object.assign(r.regionEvidence,{changed:3,total:10000});}
 assert.equal(verify(rehash(x)).size,38);
 x.capture.actual[0].regionEvidence.changed=0;assert.throws(()=>verify(rehash(x)),/before\/after/);
 const b=fixture();for(const row of b.capture.captures.filter(r=>r.scene))row.scene.selection.total=100000000;assert.throws(()=>verify(rehash(b)),/actual complete ROI/);
});
