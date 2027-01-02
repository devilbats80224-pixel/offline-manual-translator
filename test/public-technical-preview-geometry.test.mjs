import test from 'node:test';
import assert from 'node:assert/strict';
import {exactPreviewPdfPixels,selectExactPreviewViewport,previewRasterChanges,protectedUrlExterior,readStablePreviewRaster} from './public-technical-preview-geometry.mjs';
const scale=1200/792,viewport={width:612*scale,height:792*scale,transform:[scale,0,0,-scale,0,792*scale]},width=928,height=1200;
const focus=[190.0268402,617.9784493,207.8403549,630.1933593];
const old=[Math.floor(focus[0]/612*width),Math.floor((792-focus[3])/792*height),Math.ceil(focus[2]/612*width),Math.ceil((792-focus[1])/792*height)];
function changed(q,[x,y]){
 const a=new Uint8Array(width*height*4),b=a.slice();
 b[(y*width+x)*4+1]=1; // even one channel-level change is a violation
 let count=0;for(let yy=q[1];yy<q[3];yy++)for(let xx=q[0];xx<q[2];xx++){
  const i=(yy*width+xx)*4;if([0,1,2,3].some(k=>a[i+k]!==b[i+k]))count++;
 }
 return count!==0;
}
test('actual Yale FOCUS includes left viewport pixel, not the fractional canvas extra right pixel',()=>{
 const exact=exactPreviewPdfPixels(focus,viewport,width,height);
 assert.deepEqual(old,[288,245,316,264]);assert.deepEqual(exact,[287,245,315,264]);
 // Old check would miss true protected ink and falsely count an outside
 // pixel. New coordinate proof still rejects every changed protected pixel.
 assert.equal(changed(old,[287,250]),false);assert.equal(changed(exact,[287,250]),true);
 assert.equal(changed(old,[315,250]),true);assert.equal(changed(exact,[315,250]),false);
 assert.equal(changed(exact,[314,250]),true);
});
test('projection rejects invalid viewport, dimension mismatch and out-of-page regions',()=>{
 for(const [v,w,h] of [[viewport,927,height],[viewport,width,1199],[{...viewport,transform:[1,0,0,NaN,0,0]},width,height],[null,width,height]])assert.equal(exactPreviewPdfPixels(focus,v,w,h),null);
 assert.equal(exactPreviewPdfPixels([0,0,613,792],viewport,width,height),null);
 assert.equal(exactPreviewPdfPixels([0,0,0,10],viewport,width,height),null);
});

// The actual browser comparator runs against two independent, equal-sized
// source/target canvas readbacks. Use the same function with bounded fake
// canvas data, distinguishing compact gray control ink from white paper.
function fakePlate(before,after,{compactStart=0,ready=true,boxes=[[0,0,before.length,1]]}={}){
 const width=before.length,height=1,page=6;
 const canvas=values=>({width,height,getContext:()=>({getImageData:(x,y,w,h)=>({data:new Uint8ClampedArray(values.slice(x,x+w).flatMap(v=>[v,v,v,255]))})})});
 const elems={'pdf-compare-before':canvas(before),'pdf-compare-after':canvas(after),'pdf-compare-stage':{dataset:{page:'6',ready:String(ready),imagesReady:'true'}},'pdf-compare-page':{value:'6'}};
 return previewRasterChanges({boxes,width,height,page,compactStart},{getElementById:id=>elems[id]});
}
const compactPass=n=>n.changed>=10&&n.removed>=2&&n.added>=2;
test('actual compact gray preview uses independent Save contrast, but ordinary white remains strict',()=>{
 const before=[...Array(5).fill(80),...Array(5).fill(195)],after=[...Array(5).fill(195),...Array(5).fill(80)];
 const old=fakePlate(before,after,{compactStart:1})[0],current=fakePlate(before,after)[0];
 assert.deepEqual(old,{changed:10,exactChanged:10,removed:0,added:0});
 assert.deepEqual(current,{changed:10,exactChanged:10,removed:5,added:5});
 assert.equal(compactPass(old),false);assert.equal(compactPass(current),true);
 const paper=fakePlate([80,240],[240,80],{compactStart:1})[0];
 assert.deepEqual(paper,{changed:2,exactChanged:2,removed:1,added:1});
});
test('compact unchanged, whiteout, dark-only and stale plates cannot qualify; exact protection unchanged',()=>{
 const before=[...Array(10).fill(80),...Array(10).fill(195)];
 for(const after of [before,[...Array(20).fill(240)],[...Array(20).fill(80)],[...Array(10).fill(120),...Array(10).fill(155)]])assert.equal(compactPass(fakePlate(before,after)[0]),false);
 assert.equal(fakePlate(before,before,{ready:false}),null);
 // A protected/ordinary region sees even a one-channel or gray-only
 // change in exactChanged, independent of the compact transition gate.
 const mixed=fakePlate([195,195,80,195],[196,195,195,80],{boxes:[[0,0,2,1],[2,0,4,1]],compactStart:1});
 assert.equal(mixed[0].exactChanged,1);assert.equal(mixed[0].removed,0);assert.equal(mixed[1].removed,1);assert.equal(mixed[1].added,1);
});

test('independent actual URL preview/Poppler protected full row plus halo excludes only owned prefix',()=>{
 for(const channels of [3,4]){
  const width=30,height=16,source=new Uint8Array(width*height*channels).fill(255),candidate=source.slice(),ownedBox=[3,5,12,10],protectedBox=[3,5,25,10],args={source,candidate,width,height,channels,protectedBox,ownedBox};
  candidate[(6*width+4)*channels]=0;assert.ok(protectedUrlExterior(args)?.examined>0);assert.equal(protectedUrlExterior(args).changed,0);
  for(const [x,y] of [[12,6],[24,6],[25,6],[6,4],[6,10],[2,5]]){const i=(y*width+x)*channels;candidate[i]=254;assert.equal(protectedUrlExterior(args).changed,1);candidate[i]=255;}
  assert.equal(protectedUrlExterior({...args,ownedBox:protectedBox}),null);
 }
});

// Actual Fo26/27 direct owner frame. Default-only geometry rejected before
// pixel tests; exact 1.5 source viewport lets the same real gates run.
test('direct owner projection selects only the exact independently matched viewport',()=>{
 const native={width:918,height:1188,transform:[1.5,0,0,-1.5,0,1188]},one={width:612,height:792,transform:[1,0,0,-1,0,792]},actual={width:918,height:1188,afterWidth:918,afterHeight:1188,renderPath:'direct'};
 assert.equal(exactPreviewPdfPixels(focus,viewport,actual.width,actual.height),null);
 const chosen=selectExactPreviewViewport(viewport,[native,one],actual);assert.equal(chosen,native);assert.deepEqual(exactPreviewPdfPixels(focus,chosen,918,1188),[285,242,312,262]);
 assert.equal(selectExactPreviewViewport(viewport,[native,one],{...actual,renderPath:'pdf'}),null);
 assert.equal(selectExactPreviewViewport(viewport,[native,one],{...actual,afterWidth:917}),null);
 assert.equal(selectExactPreviewViewport(viewport,[native,one],{...actual,width:919,afterWidth:919}),null);
 assert.equal(selectExactPreviewViewport(viewport,[native,{...native,transform:[1.5,0,0,-1.5,.25,1188]}],actual),null);
 assert.equal(selectExactPreviewViewport(viewport,[native,one],{width:928,height:1200,afterWidth:928,afterHeight:1200,renderPath:'direct'}),viewport);
});

test('intervening progressive frame is sampled only after exact same page and dimensions settle, still rejects stale pixel pair',async()=>{
 const args={page:3,width:928,height:1200,boxes:[[0,0,10,10]],compactStart:1};
 const calls=[],current=[{changed:42,removed:14,added:14,exactChanged:42}];
 const oldDocument=globalThis.document;
 const elems={'pdf-compare-stage':{dataset:{page:'3',ready:'true',imagesReady:'true',updating:'true'}},'pdf-compare-page':{value:'3'},'pdf-compare-before':{width:928,height:1200},'pdf-compare-after':{width:928,height:1200}};
 globalThis.document={getElementById:id=>elems[id]};
 try{
  const view={waitForFunction:async(fn,v)=>{
   assert.equal(fn(v),false);elems['pdf-compare-stage'].dataset.updating='false';
   for(const [id,k,foreign] of [['pdf-compare-stage','page','4'],['pdf-compare-page','value','4'],['pdf-compare-after','width',927]]){
    const target=id==='pdf-compare-stage'?elems[id].dataset:elems[id],prev=target[k];target[k]=foreign;assert.equal(fn(v),false);target[k]=prev;
   }
   assert.equal(fn(v),true);calls.push('ready');
  },evaluate:async(fn,v)=>{assert.equal(fn,previewRasterChanges);assert.equal(v,args);calls.push('pixels');if(calls.length===2){elems['pdf-compare-stage'].dataset.updating='true';return null;}return current;}};
  assert.equal(await readStablePreviewRaster(view,args),current);assert.deepEqual(calls,['ready','pixels','ready','pixels']);
  assert.equal(await readStablePreviewRaster({waitForFunction:async()=>{},evaluate:async()=>null},args),null);
 }finally{if(oldDocument===undefined)delete globalThis.document;else globalThis.document=oldDocument;}
});
