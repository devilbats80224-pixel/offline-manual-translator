import test from 'node:test';
import assert from 'node:assert/strict';
import {PDFDocument,rgb,degrees} from 'pdf-lib';
import {getDocument} from 'pdfjs-dist/legacy/build/pdf.mjs';
import {createCanvas} from '@napi-rs/canvas';
import {reopenVerifiedFractionalOriginal} from '../src/pdf-native-fractional-crop.mjs';
const sha=async b=>Buffer.from(await crypto.subtle.digest('SHA-256',b)).toString('hex');
function assertExactRaster(actual,expected,label){
 assert.ok(actual,label+': exact raster missing');
 const {rgba:photo,...shape}=actual,{rgba:reference,...referenceShape}=expected;
 assert.deepEqual(shape,referenceShape,label+': viewport differs');
 assert.ok(photo instanceof Uint8Array&&reference instanceof Uint8Array,label+': expected native RGBA buffers');
 assert.equal(photo.byteLength,reference.byteLength,label+': RGBA length differs');
 const off=photo.findIndex((n,i)=>n!==reference[i]);
 assert.equal(off,-1,label+': first unequal RGBA byte index');
}

test('pinned PDF renderer produces exactly matching original ROI at actual fractional SOP viewport',async()=>{
 const d=await PDFDocument.create(),p=d.addPage([612,792]);
 p.drawRectangle({x:232,y:587,width:92,height:20,color:rgb(.22,.41,.79)});
 p.drawRectangle({x:111,y:574,width:60,height:22,color:rgb(.21,.2,.2)});
 p.drawRectangle({x:555.2,y:582.6,width:28.1,height:13.4,color:rgb(.61,.34,.1)});
 const source=await d.save(),sourceSha=await sha(source),input={source,sourceSha,pageNumber:1,pageCount:1,
  scope:[114,579,561,613],open:data=>getDocument({data,isEvalSupported:false}),createCanvas};
 const metrics={live:0,peak:0};
 const x=await reopenVerifiedFractionalOriginal({...input,onCanvas:e=>{metrics.live+=e;metrics.peak=Math.max(metrics.peak,metrics.live);}});
 assert.ok(x);assert.equal(x.scale,1200/792);assert.equal(x.width,928);assert.equal(x.height,1200);
 assert.ok(x.rgba.some(value=>value!==255));assert.equal(metrics.peak,1);assert.equal(metrics.live,0);
 assert.equal(await reopenVerifiedFractionalOriginal({...input,sourceSha:'0'.repeat(64)}),null);
 const mismatched=()=>((w,h)=>{
  const c=createCanvas(w,h);
  if(w!==928){
   const get=c.getContext.bind(c);
   c.getContext=(...args)=>{
    const g=get(...args);
    if(!g.__fixtureOneByteMismatch){
     Object.defineProperty(g,'__fixtureOneByteMismatch',{value:true});
     const read=g.getImageData.bind(g);
     g.getImageData=(...args)=>{const v=read(...args);v.data[0]^=1;return v;};
    }
    return g;
   };
  }
  return c;
 });
 let unequal=0;
 assert.equal(await reopenVerifiedFractionalOriginal({...input,createCanvas:mismatched(),onCompare:r=>unequal=r.different}),null);
 assert.equal(unequal,1);
 // PDF.js/WebKit may disagree when rendering an integer-translated
 // short canvas. Capture the actual full-viewport reference instead;
 // accepting or modifying the mismatching short pixels stays forbidden.
 const safe=await reopenVerifiedFractionalOriginal({...input,createCanvas:mismatched(),fullOnMismatch:true});
 assertExactRaster(safe,{...x,usedFullAuthority:true},'full viewport authority');

 const controller=new AbortController();controller.abort();
 assert.equal(await reopenVerifiedFractionalOriginal({...input,signal:controller.signal}),null);
 const running=new AbortController();
 let destroyed=0,entered,stop;
 const opening=new Promise(r=>{entered=r;}),deferred=new Promise((_,reject)=>{stop=reject;});
 const operation=reopenVerifiedFractionalOriginal({...input,signal:running.signal,open:()=>{
  entered();return {promise:deferred,destroy(){destroyed++;stop(new Error('source review aborted'));return Promise.resolve();}};
 }});
 await opening;running.abort();
 assert.equal(await operation,null);assert.equal(destroyed,1);
 p.setRotation(degrees(90));
 const rotated=await d.save();
 assert.equal(await reopenVerifiedFractionalOriginal({...input,source:rotated,sourceSha:await sha(rotated)}),null);


});

test('missing canvas attributes require real opaque same-canvas controls and never relax fractional readback',async()=>{
 const d=await PDFDocument.create(),p=d.addPage([120,160]);
 p.drawRectangle({x:32,y:72,width:40,height:10,color:rgb(0,.2,.8)});
 const source=await d.save(),sourceSha=await sha(source);
 const input={source,sourceSha,pageNumber:1,pageCount:1,scope:[20,57,89,97],open:data=>getDocument({data,isEvalSupported:false})};
 const withoutAttributes=(mode='opaque')=>(w,h)=>{
  const c=createCanvas(w,h),get=c.getContext.bind(c);
  c.getContext=(type,opts)=>{
   const ctx=get(type,mode==='transparent'?{...opts,alpha:true}:opts);
   if(!Object.hasOwn(ctx,'getContextAttributes')){
    const partial=mode.startsWith('partial-');
    const getter=partial?()=>mode==='partial-explicit'?{alpha:undefined}:mode==='partial-invalid'?{alpha:'false'}:{}:undefined;
    Object.defineProperty(ctx,'getContextAttributes',{value:getter});
   }
   if(mode==='composition'&&!Object.hasOwn(ctx,'fillRect')){
    const fill=ctx.fillRect.bind(ctx);
    let fills=0;
    Object.defineProperty(ctx,'fillRect',{value:(...r)=>{
     if(++fills===2)ctx.fillStyle='#ffffff';
     return fill(...r);
    }});
   }
   if(['nonwhite-paper','partial-bad-paper'].includes(mode)&&!Object.hasOwn(ctx,'fillRect')){
    const fill=ctx.fillRect.bind(ctx);
    Object.defineProperty(ctx,'fillRect',{value:(...r)=>{
     if(r[2]===w&&r[3]===h)ctx.fillStyle='#fffffe';
     return fill(...r);
    }});
   }
   if(mode==='foreign'&&opts) return createCanvas(w,h).getContext(type,opts);
   if(['readback-alpha','partial-bad-readback'].includes(mode)&&!Object.hasOwn(ctx,'getImageData')){
    const image=ctx.getImageData.bind(ctx);
    Object.defineProperty(ctx,'getImageData',{value:(...r)=>{const out=image(...r);if(r[2]>1)out.data[3]=254;return out;}});
   }
   return ctx;
  };
  return c;
 };
 const expected=await reopenVerifiedFractionalOriginal({...input,createCanvas});
 assert.ok(expected);
 const actual=await reopenVerifiedFractionalOriginal({...input,createCanvas:withoutAttributes()});
 assertExactRaster(actual,expected,'attribute-free opaque backdrop');
 assertExactRaster(await reopenVerifiedFractionalOriginal({...input,createCanvas:withoutAttributes('transparent')}),expected,
  'transparent backend with verified explicit white paper');
 for(const mode of ['partial-empty','partial-explicit']){
  assertExactRaster(await reopenVerifiedFractionalOriginal({...input,createCanvas:withoutAttributes(mode)}),expected,
   mode+': partial attributes must pass exact same-canvas paper controls');
 }
 for(const mode of ['composition','foreign','readback-alpha','nonwhite-paper','partial-invalid','partial-bad-paper','partial-bad-readback'])
  assert.equal(await reopenVerifiedFractionalOriginal({...input,createCanvas:withoutAttributes(mode)}),null,mode);
});

test('an independently reopened host original is owned by one source/page/scope/renderer/deadline only',async()=>{
 const api=await import('../src/pdf-native-fractional-crop.mjs');
 const pdf=await PDFDocument.create();pdf.addPage([612,792]).drawRectangle({x:60,y:583,width:33,height:13});
 const source=await pdf.save(),sourceSha=await sha(source);
 const deadline=new AbortController();let opens=0,rasters=0;
 const open=data=>{opens++;return getDocument({data,isEvalSupported:false});};
 const input={source,sourceSha,pageNumber:1,pageCount:1,scope:[50,570,130,612],open,createCanvas,signal:deadline.signal,fullOnMismatch:true,
  onCanvas:n=>{if(n===1)rasters++;}};
 // Both historic call sites independently invoked this same proof with
 // the same source, full/short settings, local opener and renderer. Put
 // that exact duplicate operation on the counter, not just a mock absent API.
 const oldA=await api.reopenVerifiedFractionalOriginal(input);
 const oldB=await api.reopenVerifiedFractionalOriginal(input);
 assert.deepEqual(oldA.rgba,oldB.rgba);
 assert.deepEqual([opens,rasters],[2,4],'old host gate and fractional ownership each reopen and render');
 opens=rasters=0;
 const first=await api.reopenVerifiedFractionalOriginal({...input,captureHostWitness:true});
 assert.ok(first?.hostWitness,'exact independent original must issue an opaque reusable host witness');
 assert.deepEqual([opens,rasters],[1,2],'full and short pixels must both still be checked');
 assert.equal(api.takeFractionalHostOriginal({...first.hostWitness},input),null);
 for(const other of [
  {...input,sourceSha:'0'.repeat(64)},{...input,pageNumber:2},{...input,pageCount:2},{...input,scope:[50,570,131,612]},
  {...input,open:data=>open(data)},{...input,createCanvas:(w,h)=>createCanvas(w,h)},{...input,signal:new AbortController().signal},
 ])assert.equal(api.takeFractionalHostOriginal(first.hostWitness,other),null);
 const intact=first.rgba.slice();
 first.rgba.fill(23);
 const once=api.takeFractionalHostOriginal(first.hostWitness,input);
 assert.ok(once);assert.deepEqual(once.rgba,intact);assert.deepEqual(once.authoritative,intact);
 assert.deepEqual([opens,rasters],[1,2],'release no duplicate original rendering for the same job');
 assert.equal(api.takeFractionalHostOriginal(first.hostWitness,input),null);
 const later=await api.reopenVerifiedFractionalOriginal({...input,captureHostWitness:true});
 deadline.abort();
 assert.equal(api.takeFractionalHostOriginal(later.hostWitness,input),null);
 assert.equal(await api.reopenVerifiedFractionalOriginal({...input,captureHostWitness:true}),null);
});
