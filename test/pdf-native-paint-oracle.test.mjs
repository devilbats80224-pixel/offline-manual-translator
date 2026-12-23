import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {PDFDocument,PDFName,rgb} from 'pdf-lib';
import {canRetainNativeVectorPage} from '../src/pdf-native-reopen-bridge.mjs';
import {makeNativeWorkerBrowserFixture} from './native-worker-browser-fixture.mjs';
import {reopenPdfInkPlanes,takePreparedNativeReferencePage,releasePreparedNativeReferencePages} from '../src/pdf-native-paint-oracle.mjs';
import {proveIndependentNativeInkGroup} from '../src/pdf-native-owned-group.mjs';

const sha=x=>createHash('sha256').update(x).digest('hex');
const requiredScales=[1,1.8,2.7,4,5],sourceRect=[9,9,22,17];
async function make(kind,moveNeighbor=false){
 const pdf=await PDFDocument.create(),p=pdf.addPage([50,38]);
 pdf.setTitle(kind);
 if(kind==='source'||kind==='owned')p.drawRectangle({x:10,y:10,width:10,height:5,color:rgb(0,0,.8)});
 if(kind!=='owned')p.drawRectangle({x:moveNeighbor?31:30,y:23,width:9,height:5,color:rgb(0,0,0)});
 return pdf.save({useObjectStreams:false});
}
test('separately reopened, independently prepared four PDF rasters agree at every required scale',async t=>{
 let c;try{c=await import('@napi-rs/canvas');}catch{t.skip('PDF.js installed without the optional native test canvas');return;}
 const {getDocument}=await import('pdfjs-dist/legacy/build/pdf.mjs');
 const [source,owned,omitted,retained]=await Promise.all(['source','owned','omitted','retained'].map(k=>make(k)));
 const active=new Set();
 function open(data){
  const task=getDocument({data});active.add(task);
  return {promise:task.promise,async destroy(){active.delete(task);return task.destroy();}};
 }
 const input={source,owned,omitted,retained,binding:{sourceSha:sha(source),draftSha:sha(omitted),pageNumber:1},
  sourceRect,requiredScales,open,createCanvas:c.createCanvas};
 const approved=[];
 for await(const layer of reopenPdfInkPlanes(input))approved.push(proveIndependentNativeInkGroup(layer));
 assert.equal(approved.length,5);
 assert.ok(approved.every(p=>p?.changed>0&&p.retained>0));
 assert.equal(active.size,0);
 const wrong=await make('false-omitted',true);
 for await(const _ of reopenPdfInkPlanes({...input,omitted:wrong,binding:{...input.binding,draftSha:sha(wrong)}}))
  assert.fail('shifted foreign ink in the independently reopened omission must fail before supplying a proof layer');
 assert.equal(active.size,0);
 for await(const _ of reopenPdfInkPlanes({...input,owned:retained}))assert.fail('duplicate reference files may not be substituted');
 assert.equal(active.size,0);
});


test('tiny independently sealed vector planes retain parsed state only until complete five-scale proof or abort',async()=>{
 const names=['source','owned','omitted','retained'],files=await Promise.all(names.map(v=>make(v)));
 assert.equal(await canRetainNativeVectorPage(Uint8Array.from(await makeNativeWorkerBrowserFixture()),1),true,'actual packaged native fixture must use lifecycle optimization');
 assert.deepEqual(await Promise.all(files.map(b=>canRetainNativeVectorPage(b,1))),[true,true,true,true]);
 const annotated=await PDFDocument.load(files[0]);annotated.getPage(0).node.set(PDFName.of('Annots'),annotated.context.obj([annotated.context.obj({Type:'Annot',Subtype:'Text',Rect:[0,0,1,1]})]));
 assert.equal(await canRetainNativeVectorPage(await annotated.save({useObjectStreams:false}),1),false);
 const unused=await PDFDocument.load(files[0]);
 const extra=await unused.embedFont('Helvetica');unused.getPage(0).node.setFontDictionary(PDFName.of('Unused'),extra.ref);
 assert.equal(await canRetainNativeVectorPage(await unused.save({useObjectStreams:false}),1),false,'unused declared font resources must not enlarge retained state');

 const imageDoc=await PDFDocument.create(),page=imageDoc.addPage([50,38]);
 const image=await imageDoc.embedPng(Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+aR1sAAAAASUVORK5CYII=','base64'));
 page.drawImage(image,{x:1,y:1,width:1,height:1});const imageBytes=await imageDoc.save({useObjectStreams:false});assert.equal(await canRetainNativeVectorPage(imageBytes,1),false);
 for(const [abort,fallback,mode] of [[false,false,'valid'],[true,false,'abort'],[false,true,'fallback'],...[ 'duplicate','bytes','binding','scope','signal','role','page','count','renderer','open','missing','late','decline','early'].map(m=>[false,false,m])]){
  const packets=fallback?[files[0],files[1],files[2],imageBytes]:files;
  const counters=names.map(()=>({renders:0,cleanup:0,destroy:0}));
  let created=0,disposed=0;
  const controller=new AbortController();
  const open=bytes=>{const i=packets.findIndex(b=>sha(b)===sha(bytes)),counter=counters[i];assert.ok(counter);
   return {promise:Promise.resolve({numPages:1,getPage:async()=>({rotate:0,view:[0,0,50,38],
    getViewport:({scale})=>({width:50,height:38,transform:[1,0,0,-1,0,38],convertToViewportPoint:(x,y)=>[x,38-y]}),
    render({canvas}){counter.renders++;canvas.kind=i;return{promise:Promise.resolve()};},cleanup(){counter.cleanup++;}})}),async destroy(){counter.destroy++;}};
  };
  const createCanvas=(w,h)=>{created++;
   return {width:w,get height(){return h;},set height(v){if(h!==1&&v===1)disposed++;h=v;},getContext(){return{getImageData:(x,y,ww,hh)=>{
    const a=new Uint8ClampedArray(ww*hh*4).fill(255);for(const [px,py,c] of [[15,24,[21,23,199,255]],[32,12,[0,0,0,255]]]){
     if(py<y||py>=y+hh||(px===15&&this.kind>=2)||(px===32&&this.kind===1))continue;
     a.set(c,((py-y)*ww+px-x)*4);
    }return{data:a};
   }}}};
  };
  const input={source:files[0],owned:files[1],omitted:files[2],retained:packets[3],binding:{sourceSha:sha(files[0]),draftSha:sha(files[2]),pageNumber:1},sourceRect,requiredScales,open,createCanvas,signal:controller.signal};
  let layers=0,token;
  for await(const proof of reopenPdfInkPlanes({...input,onPreparedReferences:t=>{token=t;return mode!=='decline';}})){assert.ok(proveIndependentNativeInkGroup(proof));layers++;if(abort)controller.abort();if(mode==='early')break;}
  assert.equal(layers,abort||mode==='early'?1:5);assert.equal(created,4*layers);assert.equal(disposed,created);
  if(abort||fallback||mode==='early')assert.equal(token,undefined);
  else{
   assert.ok(token);const opts={binding:input.binding,scope:sourceRect,pageNumber:1,pageCount:1,open,createCanvas,signal:controller.signal,role:'owned',bytes:files[1]};
   const take=o=>takePreparedNativeReferencePage(token,{...opts,...o});
   if(mode==='valid'){
    assert.deepEqual(counters.map(c=>c.destroy),[1,0,0,0]);
    for(const [i,role] of ['owned','omitted','retained'].entries()){const x=await take({role,bytes:files[i+1]});assert.ok(x);const canvas=createCanvas(50,38);await x.page.render({canvas,viewport:x.page.getViewport({scale:1.25})}).promise;canvas.height=1;assert.equal(counters[i+1].renders,6);}
   }else if(mode==='duplicate'){assert.ok(await take());assert.equal(await take(),null);}
   else if(mode==='late'){const pending=take();controller.abort();assert.equal(await pending,null);}
   else if(mode==='decline')assert.equal(await take(),null);
   else{const changed={bytes:{bytes:files[2]},binding:{binding:{...input.binding,groupSha:'wrong'}},scope:{scope:[8,9,22,17]},signal:{signal:new AbortController().signal},role:{role:'source'},page:{pageNumber:2},count:{pageCount:2},renderer:{createCanvas:()=>null},open:{open:()=>null},missing:{bytes:undefined}}[mode];assert.equal(await take(changed),null,mode);}
   await releasePreparedNativeReferencePages(token);await releasePreparedNativeReferencePages(token);
   assert.equal(await take(),null);
  }
  assert.deepEqual(counters,names.map((_,i)=>({renders:layers+(mode==='valid'&&i>0?1:0),cleanup:fallback?layers+1:1,destroy:1})));
 }
});
