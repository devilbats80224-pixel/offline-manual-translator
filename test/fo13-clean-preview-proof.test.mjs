import test from 'node:test';
import assert from 'node:assert/strict';
import {ownedOmissionRasterProof,projectFo13HostOwnerOnlyFrames,scopedFo13OriginalExteriorWitness,scopedOwnedOmissionCanvasWitness,scopedDirectCanvasWitness,beginCommittedOwnerDeltaLedger} from '../src/pdf-native-scoped-layout.mjs';
import {independentlyCompareFo13Frames} from './fo13-clean-preview-proof.mjs';
import * as independentProof from './fo13-clean-preview-proof.mjs';
test('source-owned removal over exact protected image is accepted only against independent clean frame, never arbitrary protected delta',()=>{
 const width=30,height=30,scopes=[[1,1,12,10],[1,12,12,23]],rasters=Array.from({length:7},(_,i)=>i===5?[1,13,3,16]:[20,i*3,22,i*3+2]);
 const make=()=>new Uint8ClampedArray(width*height*4).fill(255),original=make(),clean=make(),final=make();
 const put=(a,x,y,v=0)=>a[(y*width+x)*4]=v;
 for(const y of [2,13])for(let k=0;k<5;k++)for(let j=0;j<5;j++)put(original,1+j,y+k);
 for(const y of [2,13])for(let k=0;k<5;k++)for(let j=0;j<5;j++)put(final,7+j,y+k);
 const args={original,clean,final,width,height,scopes,rasters};
 const reproof=()=>({runtime:ownedOmissionRasterProof(args),independent:independentlyCompareFo13Frames({...args,actual:args.final})});
 assert.deepEqual(reproof(),{runtime:{omitted:[25,25],written:[25,25],protectedRemoval:[0,0,0,0,0,6,0]},independent:{removed:[25,25],written:[25,25],protectedChanges:[0,0,0,0,0,6,0]}});
 const view={scale:1,convertToViewportPoint:(x,y)=>[x,height-y]},toPdf=q=>[q[0],height-q[3],q[2],height-q[1]],canvas=pixels=>({width,height,getContext:()=>({getImageData:()=>({data:pixels.slice()})})});
 const before=canvas(original),after=canvas(final),omission=canvas(clean);
 // Old exact gate rejects even legitimate source overlay removal.
 assert.equal(scopedDirectCanvasWitness(before,after,scopes.map(toPdf),view,undefined,rasters.map(toPdf)),null);
 const accepted=scopedOwnedOmissionCanvasWitness(before,omission,after,scopes.map(toPdf),view,rasters.map(toPdf));assert.ok(accepted?.check());
 for(const [frame,x,y] of [[final,1,13],[clean,15,20],[final,20,1],[original,20,1]]){
  const at=(y*width+x)*4,old=frame[at];frame[at]=old===0?1:0;
  assert.deepEqual(reproof(),{runtime:null,independent:null});frame[at]=old;
 }
 put(final,1,13);assert.equal(accepted.check(),false);put(final,1,13,255);
 put(original,20,1);assert.equal(accepted.check(),false);
});

import {createHash} from 'node:crypto';
test('only exact independently committed owner delta can explain legitimate disjoint final paint; no protected or unowned exemption',async()=>{
 const width=30,height=30,scopes=[[1,1,12,10],[1,12,12,23]],rasters=Array.from({length:7},(_,i)=>i===5?[1,13,3,16]:[20,i*3,22,i*3+2]);
 const make=()=>new Uint8ClampedArray(width*height*4).fill(255),original=make(),clean=make(),candidate=make(),put=(a,x,y,v=0)=>a[(y*width+x)*4]=v;
 for(const y of [2,13])for(let k=0;k<5;k++)for(let j=0;j<5;j++)put(original,1+j,y+k);
 for(const y of [2,13])for(let k=0;k<5;k++)for(let j=0;j<5;j++)put(candidate,7+j,y+k);
 let actual=candidate.slice();
 const target={canvas:{width,height},getImageData:()=>({data:actual.slice()})},ledger=beginCommittedOwnerDeltaLedger({target,sourceScopes:scopes,protectedScopes:rasters,current:()=>true});
 assert.ok(ledger);
 const next=candidate.slice();put(next,15,25);
 assert.equal(ledger.accept(candidate,next,[[14,24,16,26]]),true);actual=next;
 const delta=await ledger.seal();assert.equal(delta.count,1);assert.equal(delta.owners,1);
 const args={original,clean,actual,width,height,scopes,rasters};
 assert.equal(independentlyCompareFo13Frames(args),null); // prior exact proof rejected disjoint generic paint.
 const measured=independentlyCompareFo13Frames({...args,allowGeneric:true});
 assert.equal(measured.genericBytes.length,12);assert.equal(createHash('sha256').update(measured.genericBytes).digest('hex'),delta.sha);
 const forged=next.slice();put(forged,16,25);
 assert.equal(ledger.accept(next,forged,[[14,24,16,26]]),false);actual=forged;
 assert.equal(await ledger.seal(),null);
 const forgedProof=independentlyCompareFo13Frames({...args,actual:forged,allowGeneric:true});assert.notEqual(createHash('sha256').update(forgedProof.genericBytes).digest('hex'),delta.sha);
 const protectedChange=next.slice();put(protectedChange,20,1);assert.equal(independentlyCompareFo13Frames({...args,actual:protectedChange,allowGeneric:true}),null);
 const foreignOmission=clean.slice();put(foreignOmission,15,25);assert.equal(independentlyCompareFo13Frames({...args,clean:foreignOmission,allowGeneric:true}),null);
});
import {readFileSync} from 'node:fs';
test('actual independent Fo13 harness uses enclosing BrowserContext for both Page and SOP Frame; earliest bounded phase survives failures',async()=>{
 const script=readFileSync(new URL('./public-technical-phrase-browser.mjs',import.meta.url),'utf8');
 const start=script.indexOf('async function verifyFo13IndependentCleanPreview('),end=script.indexOf('async function verifyPreview(',start);assert.ok(start>=0&&end>start);
 const run=new Function('env',`const {getDocument,VerbosityLevel,input,H,fo13LineHashes,fo13NativeScopes,prepareSourceBoundPageOmission,row,OPS,need,readFo13PreviewFrames,readFile,base,independentFo13CleanPreviewProof,independentlyCompareFo13Frames,rebaseIndependentFo13Source}=env; ${script.slice(start,end)} return verifyFo13IndependentCleanPreview;`);
 const input=Buffer.from('synthetic'),env={input,VerbosityLevel:{ERRORS:0},H:x=>x,fo13LineHashes:['first','second'],fo13NativeScopes:[[0,0,1,1],[1,1,2,2]],getDocument:()=>({promise:Promise.resolve({getPage:async()=>({getTextContent:async()=>({items:Array.from({length:21},(_,i)=>({str:i===19?'first':'second'}))})})}),destroy:async()=>{}}),prepareSourceBoundPageOmission:async()=>({binding:{operators:9},bytes:input}),row:{sha256:'synthetic'},OPS:{},need:(v)=>{if(!v)throw Error('held');},readFo13PreviewFrames:()=>{},readFile:async()=>input,base:'http://localhost',independentFo13CleanPreviewProof:()=>{},independentlyCompareFo13Frames:()=>{},rebaseIndependentFo13Source:()=>{}};
 const verify=run(env),frame={evaluate:async()=>({original:'frame',final:'frame'})}; // no context() method, just like SOP Frame
 let closed=0;
 const context={newPage:async()=>({goto:async()=>{},evaluate:async()=>({stage:'proved',proof:{actual:7}}),close:async()=>{closed++;}})};
 assert.deepEqual(await verify(frame,context,918,1188,[],[],null),{stage:'proved',proof:{actual:7}});assert.equal(closed,1);
 assert.deepEqual(await verify(frame,{newPage:async()=>{throw Error('private raw error');}},918,1188,[],[],null),{stage:'independent-context-page',proof:null});
 assert.deepEqual(await verify({evaluate:async()=>{throw Error('private raw error');}},context,918,1188,[],[],null),{stage:'actual-frame-read',proof:null});
});

test('page4 exact native descender omission holds all protected image pixels to independent clean source',()=>{
 const width=30,height=30,scopes=[[1,1,12,12]],rasters=[[1,2,2,5],...[0,1,2,3].map(i=>[20,i*3,22,i*3+2])];
 const make=()=>new Uint8ClampedArray(width*height*4).fill(255),original=make(),clean=make(),final=make(),put=(a,x,y,v=0)=>a[(y*width+x)*4]=v;
 for(let y=2;y<7;y++)for(let x=1;x<6;x++)put(original,x,y);
 for(let y=2;y<7;y++)for(let x=7;x<12;x++)put(final,x,y);
 const args={original,clean,final,width,height,scopes,rasters,page:4};
 const verify=()=>({runtime:ownedOmissionRasterProof(args),independent:independentlyCompareFo13Frames({...args,actual:final})});
 assert.deepEqual(verify(),{runtime:{omitted:[25],written:[25],protectedRemoval:[3,0,0,0,0]},independent:{removed:[25],written:[25],protectedChanges:[3,0,0,0,0]}});
 const view={scale:1,convertToViewportPoint:(x,y)=>[x,height-y]},toPdf=q=>[q[0],height-q[3],q[2],height-q[1]],canvas=pixels=>({width,height,getContext:()=>({getImageData:()=>({data:pixels.slice()})})});
 const before=canvas(original),after=canvas(final),omission=canvas(clean);
 assert.equal(scopedDirectCanvasWitness(before,after,scopes.map(toPdf),view,undefined,rasters.map(toPdf)),null);
 const witnessed=scopedOwnedOmissionCanvasWitness(before,omission,after,scopes.map(toPdf),view,rasters.map(toPdf),4);assert.ok(witnessed?.check());
 assert.equal(scopedOwnedOmissionCanvasWitness(before,omission,after,scopes.map(toPdf),view,rasters.map(toPdf),5),null);
 for(const [frame,x,y] of [[final,1,2],[clean,18,18],[final,20,1],[original,20,1]]){
  const at=(y*width+x)*4,old=frame[at];frame[at]=old===0?1:0;assert.deepEqual(verify(),{runtime:null,independent:null});frame[at]=old;
 }
 put(final,1,2);assert.equal(witnessed.check(),false);
});

test('Fo13 exact retained vector exterior is copied from original, never accepted as target paint',()=>{
 const width=40,height=40,scopes=[[1,12,13,22],[1,24,13,34]],rasters=Array.from({length:7},(_,i)=>i===5?[1,25,3,28]:[22,i*3,24,i*3+2]),stroke=[15,2,20,8];
 const make=()=>new Uint8ClampedArray(width*height*4).fill(255),original=make(),clean=make(),candidate=make(),put=(a,x,y,v=0)=>a[(y*width+x)*4]=v;
 for(const y of [13,25])for(let k=0;k<5;k++)for(let j=0;j<5;j++){put(original,1+j,y+k);put(candidate,7+j,y+k);}
 // This foreign pixel stays exactly as originally shown, even when the
 // independently omitted/candidate render replay uses different tone.
 put(original,16,3,80);put(clean,16,3,81);put(candidate,16,3,79);
 const input={original,clean,candidate,width,height,scopes,rasters,stroke};const p=projectFo13HostOwnerOnlyFrames(input);
 assert.ok(p);assert.equal(p.clean[(3*width+16)*4],80);assert.equal(p.target[(3*width+16)*4],80);assert.equal(p.exteriorRestored,1);
 assert.ok(ownedOmissionRasterProof({original,clean:p.clean,final:p.target,width,height,scopes,rasters}));
 // Original vector geometry may itself overlap a raster. Discard the
 // differing renderer bytes and prove the exact original raster survives.
 const overlapRasters=rasters.map((r,i)=>i===0?[15,2,18,5]:r),protectedProjection=projectFo13HostOwnerOnlyFrames({...input,rasters:overlapRasters});
 assert.ok(protectedProjection,'exact retained source stroke overlap still preserves the original raster byte');
 assert.equal(protectedProjection.target[(3*width+16)*4],original[(3*width+16)*4]);
 assert.ok(ownedOmissionRasterProof({original,clean:protectedProjection.clean,final:protectedProjection.target,width,height,scopes,rasters:overlapRasters}));
 const expected={original:original.slice(),clean:clean.slice(),candidate:candidate.slice()};
 for(const [frame,x,y] of [[candidate,20,1],[clean,30,30],[candidate,1,25]]){const k=(y*width+x)*4,old=frame[k];frame[k]=0;let reason;assert.equal(projectFo13HostOwnerOnlyFrames({...input,onReason:(r,d)=>{reason={r,d};}}),null);assert.equal(reason.r,x===1?'protected-target':'source-exterior');assert.deepEqual([reason.d.x,reason.d.y],[x,y]);frame[k]=old;}
 assert.deepEqual({original,clean,candidate},expected);
});

test('real Canvas transaction adopts only exact native owner tiles and preserves original exterior pixels',async()=>{
 const {createCanvas}=await import('@napi-rs/canvas'),width=40,height=40,scopes=[[1,12,13,22],[1,24,13,34]],rasters=Array.from({length:7},(_,i)=>i===5?[1,25,3,28]:i===1?[15,2,18,5]:[22,i*3,24,i*3+2]),stroke=[15,2,20,8];
 const prepare=()=>{const c=createCanvas(width,height),g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,width,height);return [c,g];};
 const [before,a]=prepare(),[clean,b]=prepare(),[after,z]=prepare();
 for(const y of [13,25]){a.fillStyle='#000';a.fillRect(1,y,5,5);z.fillStyle='#000';z.fillRect(7,y,5,5);}
 for(const [g,v] of [[a,80],[b,81],[z,79]]){g.fillStyle=`rgb(${v},100,120)`;g.fillRect(16,3,1,1);}
 const toPdf=q=>[q[0],height-q[3],q[2],height-q[1]],viewport={scale:1,convertToViewportPoint:(x,y)=>[x,height-y]};let live=true;
 const args={before,clean,after,scopes:scopes.map(toPdf),viewport,protectedScopes:rasters.map(toPdf),graph:{stroke:toPdf(stroke),current:()=>live},current:()=>true};
 const source=a.getImageData(0,0,width,height).data,originalForeign=a.getImageData(16,3,1,1).data,priorForeign=z.getImageData(16,3,1,1).data;
 assert.notDeepEqual(originalForeign,priorForeign);let proof=scopedFo13OriginalExteriorWitness(args);
 assert.ok(proof?.check());assert.equal(proof.exteriorRestored,1);assert.deepEqual(z.getImageData(16,3,1,1).data,originalForeign);assert.deepEqual(a.getImageData(0,0,width,height).data,source);
 z.fillStyle='#000';z.fillRect(16,3,1,1);assert.equal(proof.check(),false);z.putImageData(a.getImageData(16,3,1,1),16,3);assert.ok(proof.check());z.fillRect(22,1,1,1);assert.equal(proof.check(),false);live=false;assert.equal(scopedFo13OriginalExteriorWitness(args),null);
});


test('independent exact Fo13 native source identity rebases the selected original glyph removal without blanket renderer byte equality',()=>{
 const make=()=>new Uint8Array(30*30*4).fill(255),width=30,height=30,scopes=[[1,1,12,12]],rasters=[[1,2,2,5],...[0,1,2,3].map(i=>[20,i*4,22,i*4+2])],original=make(),independentlyOriginal=make(),independentlyClean=make(),actual=make(),put=(a,x,y,v)=>a.set(v,(y*width+x)*4);
 for(let y=2;y<7;y++)for(let x=1;x<6;x++){put(original,x,y,[96,96,96,255]);put(independentlyOriginal,x,y,[0,0,0,255]);}
 for(let y=2;y<7;y++)for(let x=7;x<12;x++)put(actual,x,y,[0,0,0,255]);
 for(const [i,r] of rasters.entries())if(i){const [x,y]=r;for(const a of [original,independentlyOriginal,independentlyClean,actual])put(a,x,y,[25,80,130,255]);}
 // Old whole-frame parity fails from a legitimate unrelated renderer tone.
 put(original,29,29,[180,180,180,255]);put(actual,29,29,[180,180,180,255]);put(independentlyOriginal,29,29,[179,179,179,255]);put(independentlyClean,29,29,[179,179,179,255]);
 assert.notDeepEqual(original,independentlyOriginal);
 const rebase=independentProof.rebaseIndependentFo13Source;assert.equal(typeof rebase,'function');
 const args={original,independentlyOriginal,independentlyClean,width,height,scopes,rasters,page:4,sourceBound:true};
 const p=rebase(args);assert.ok(p);assert.deepEqual(p.clean.slice((29*width+29)*4),original.slice((29*width+29)*4));
 assert.deepEqual(independentlyCompareFo13Frames({original,clean:p.clean,actual,width,height,scopes,rasters,page:4}),{removed:[25],written:[25],protectedChanges:[3,0,0,0,0]});
 assert.equal(rebase({...args,sourceBound:false}),null);
 const missing=original.slice();put(missing,20,0,[255,255,255,255]);assert.equal(rebase({...args,original:missing}),null);
 const foreign=independentlyClean.slice();put(foreign,15,15,[0,0,0,255]);assert.equal(rebase({...args,independentlyClean:foreign}),null);
 const wrong=original.slice();put(wrong,1,2,[96,20,96,255]);let first=null;assert.equal(rebase({...args,original:wrong,onHeld:(reason,detail)=>{first={reason,...detail};}}),null);assert.equal(first.reason,'original-source-owner-ink');assert.deepEqual([first.x,first.y,first.page,first.owner],[1,2,4,0]);assert.equal(first.independentBlackInk,true);assert.equal(first.mountedBlackInk,false);assert.equal(first.crossRendererChanged,true);assert.equal(first.sourceBound,true);assert.ok(!Object.hasOwn(first,'pixels'));
 const removed=original.slice();for(let y=2;y<7;y++)for(let x=1;x<6;x++)put(removed,x,y,[255,255,255,255]);assert.equal(rebase({...args,original:removed}),null);
 const damaged=actual.slice();put(damaged,20,0,[0,0,0,255]);assert.equal(independentlyCompareFo13Frames({original,clean:p.clean,actual:damaged,width,height,scopes,rasters,page:4}),null);
});

test('live original source custody is captured only from the exact current mounted Fo13 frame',async()=>{
 const fn=new Function('document','btoa','return '+independentProof.readFo13PreviewFrames.toString()),pixels=new Uint8ClampedArray(4).fill(255),canvas={width:1,height:1,getContext:()=>({getImageData:()=>({data:pixels})})},proof={page:4,direct:true,host:'direct-witness-proved',placed:1,fallback:false,intent:true,enabled:true,stage:'worker-verified',pageStage:'worker-verified'};
 const dataset={page:'4',ready:'true',imagesReady:'true',updating:'false',renderPath:'direct',fo13Proof:JSON.stringify(proof)},get=()=>fn({getElementById:id=>id==='pdf-compare-stage'?{dataset}:canvas},v=>Buffer.from(v,'binary').toString('base64'))({width:1,height:1,page:4});
 assert.equal((await get()).sourceCurrent,true);
 for(const p of [{page:5},{fallback:true},{stage:'no-worker-proof'},{host:'direct-witness-foreign-exterior'}]){dataset.fo13Proof=JSON.stringify({...proof,...p});assert.equal((await get()).sourceCurrent,false);}
 dataset.fo13Proof=JSON.stringify(proof);dataset.page='5';assert.equal((await get()).sourceCurrent,false);
});


test('two independently identified native stroke envelopes retain original exterior only, unknown stroke/clip/owner pixels still refuse',async()=>{
 const {nativeSourceStrokeEnvelopes,fo13CurrentNativeStrokeInventory}=await import('../src/fo13-source-stroke-inventory.mjs');
 const OPS={save:1,restore:2,transform:3,setLineWidth:4,constructPath:5,stroke:6,fill:7,endPath:8},list={fnArray:[OPS.setLineWidth,OPS.constructPath,OPS.constructPath,OPS.save,OPS.transform,OPS.constructPath,OPS.constructPath,OPS.restore,OPS.setLineWidth,OPS.constructPath],argsArray:[[1],[OPS.stroke,[],[15.5,2.5,19.5,7.5]],[OPS.endPath,[],[0,0,39,39]],[],[1,0,0,1,10,0],[OPS.stroke,[],[20.5,2.5,24.5,7.5]],[OPS.fill,[],[1,1,2,2]],[],[0],[OPS.stroke,[],[5,5,6,6]]]};
 const records=nativeSourceStrokeEnvelopes(list,OPS);assert.deepEqual(records.map(r=>[r.index,r.scope]),[[1,[15,2,20,8]],[5,[30,2,35,8]]]);assert.equal(fo13CurrentNativeStrokeInventory({edition:'0'.repeat(64),list,OPS}),null);
 const width=40,height=40,scopes=[[1,12,13,22],[1,24,13,34]],rasters=Array.from({length:7},(_,i)=>i===5?[1,25,3,28]:[22,i*3,24,i*3+2]),make=()=>new Uint8ClampedArray(width*height*4).fill(255),original=make(),clean=make(),candidate=make(),put=(a,x,y,v=0)=>a[(y*width+x)*4]=v;
 for(const y of [13,25])for(let k=0;k<5;k++)for(let j=0;j<5;j++){put(original,1+j,y+k);put(candidate,7+j,y+k);}
 put(original,16,3,80);put(clean,16,3,80);put(candidate,16,3,79);put(original,31,3,80);put(clean,31,3,80);put(candidate,31,3,81);
 const input={original,clean,candidate,width,height,scopes,rasters};assert.equal(projectFo13HostOwnerOnlyFrames({...input,stroke:records[0].scope}),null);
 const multi=projectFo13HostOwnerOnlyFrames({...input,strokes:records.map(r=>r.scope)});assert.ok(multi);assert.equal(multi.exteriorRestored,2);for(const x of [16,31])assert.equal(multi.target[(3*width+x)*4],80);
 assert.ok(ownedOmissionRasterProof({original,clean:multi.clean,final:multi.target,width,height,scopes,rasters}));
 put(candidate,27,3,0);assert.equal(projectFo13HostOwnerOnlyFrames({...input,strokes:records.map(r=>r.scope)}),null);put(candidate,27,3,255);put(candidate,1,25,0);assert.equal(projectFo13HostOwnerOnlyFrames({...input,strokes:records.map(r=>r.scope)}),null);
});


test('every current direct Fo13 native frame, including default viewport, must independently prove its actual source/protected photo geometry',async()=>{
 const {readFile}=await import('node:fs/promises'),script=await readFile(new URL('./public-technical-phrase-browser.mjs',import.meta.url),'utf8'),start=script.indexOf('async function verifyPreview('),end=script.indexOf('function raster(',start),slice=script.slice(start,end);
 assert.match(slice,/if\(exactFo13\)\{[\s\S]*?if\(matchedViewport[\s\S]*?chosen=matchedViewport;[\s\S]*?fo13DirectSource=d/);
 assert.match(slice,/if\(exactFo13\)\{\s+const scopes=page===4[\s\S]*?verifyFo13IndependentCleanPreview\([^\n]+chosen\.scale\)/);
 assert.match(slice,/if\(!fo13DirectSource\)/);
 const fixture=await readFile(new URL('./fo13-clean-preview-proof.mjs',import.meta.url),'utf8');assert.match(fixture,/getViewport\(\{scale:sourceScale\}\)/);assert.doesNotMatch(fixture,/width!==918\|\|height!==1188/);
});

test('actual sourceRegions preserves both genuine default and alternate PDF.js scale for independent Fo13 render',async()=>{
 const script=readFileSync(new URL('./public-technical-phrase-browser.mjs',import.meta.url),'utf8'),start=script.indexOf('async function sourceRegions('),end=script.indexOf('let bomGeometry;',start);
 const bind=new Function('env',`const {getDocument,input,VerbosityLevel,extractNativePdfPageText,OPS,groups,isFo13,isTelComposite}=env;${script.slice(start,end)}return sourceRegions;`);
 const getViewport=({scale})=>({scale,width:612*scale,height:792*scale,transform:[scale,0,0,-scale,0,792*scale]});
 const pg={getViewport,rotate:0,getTextContent:async()=>({items:[]}),cleanup(){}},source=bind({getDocument:()=>({promise:Promise.resolve({getPage:async()=>pg}),destroy:async()=>{}}),input:new Uint8Array(),VerbosityLevel:{ERRORS:0},extractNativePdfPageText:async()=>({section:{units:[]}}),OPS:{},groups:[],isFo13:true,isTelComposite:false});
 const {viewport,matchedViewport}=await source(4,{preview:true});assert.equal(viewport.scale,1200/792);assert.equal(matchedViewport.scale,1.5);assert.deepEqual([Math.ceil(viewport.width),Math.ceil(viewport.height)],[928,1200]);assert.deepEqual([Math.ceil(matchedViewport.width),Math.ceil(matchedViewport.height)],[918,1188]);
 for(const v of [viewport,matchedViewport]){const independent=getViewport({scale:v.scale});assert.deepEqual([independent.width,independent.height,independent.transform],[v.width,v.height,v.transform]);}
 const proof=await import('./fo13-clean-preview-proof.mjs'),body=proof.independentFo13CleanPreviewProof.toString(),check=body.match(/const viewportMatches=v=>([^;]+);/u);assert.ok(check);const matches=new Function('v','width','height','sourceScale','return '+check[1]);assert.equal(matches(getViewport({scale:1.5}),928,1200,1.5),false);assert.equal(matches(getViewport({scale:1.5}),918,1188,undefined),false);assert.equal(matches(getViewport({scale:1.5}),918,1188,1.5),true);assert.equal(matches(getViewport({scale:1200/792}),928,1200,1200/792),true);assert.deepEqual(await proof.independentFo13CleanPreviewProof({source:'',frames:{original:'AAAAAA==',final:'AAAAAA=='},width:1,height:1}),{stage:'frame-input',proof:null});
});

test('default actual Fo13 geometry requires exact committed ordinary delta and preserves every protected source photo',async()=>{
 const {fo13Page4Scope,fo13Page4RasterBounds,publicFo13Diagnostic}=await import('../src/public-fo13-native-binding.mjs'),scale=1200/792,width=Math.ceil(612*scale),height=Math.ceil(792*scale),project=([l,b,r,t])=>[Math.floor(l*scale),Math.floor((792-t)*scale),Math.ceil(r*scale),Math.ceil((792-b)*scale)],scopes=[project(fo13Page4Scope)],rasters=fo13Page4RasterBounds.map(project);
 const make=()=>new Uint8ClampedArray(width*height*4).fill(255),original=make(),clean=make(),candidate=make(),put=(a,x,y)=>a[(y*width+x)*4]=0;
 const [l,t,r,b]=scopes[0],photo=rasters[0],overlapX=Math.max(l,photo[0]),overlapY=Math.max(t,photo[1]);assert.ok(overlapX<Math.min(r,photo[2])&&overlapY<Math.min(b,photo[3]));put(original,overlapX,overlapY);
 for(let y=t+1;y<t+6;y++)for(let x=l+14;x<l+19;x++){put(original,x,y);put(candidate,x+25,y);}
 let actual=candidate.slice(),current=true;const target={canvas:{width,height},getImageData:()=>({data:actual.slice()})},ledger=beginCommittedOwnerDeltaLedger({target,sourceScopes:scopes,protectedScopes:rasters,current:()=>current});assert.ok(ledger);
 const ordinary=actual.slice(),x=800,y=200;put(ordinary,x,y);assert.equal(ledger.accept(actual,ordinary,[[x,y,x+1,y+1]]),true);actual=ordinary;
 const args={original,clean,actual,width,height,scopes,rasters,page:4};let discrepancy;assert.equal(independentlyCompareFo13Frames({...args,onHeld:(phase,detail)=>discrepancy={phase,detail}}),null);assert.deepEqual(discrepancy,{phase:'unexplained-exterior-delta',detail:{x,y,width,height,sourceChanged:false,targetChanged:true}});
 const delta=await ledger.seal(),receipt=publicFo13Diagnostic({page:4,intent:true,direct:true,enabled:true,stage:'worker-verified',gate:'worker-ready',workerStage:'pixel-proof',pageStage:'worker-verified',host:'direct-witness-proved',placed:1,fallback:false,hostGenericPaint:{...delta,width,height}})?.hostGenericPaint;assert.deepEqual(receipt,{...delta,width,height});
 const proof=independentlyCompareFo13Frames({...args,allowGeneric:true});assert.ok(proof);assert.equal(receipt.count,proof.genericBytes.length/12);assert.equal(receipt.sha,createHash('sha256').update(proof.genericBytes).digest('hex'));
 const foreign=actual.slice();put(foreign,x+2,y);assert.equal(ledger.accept(actual,foreign,[[x,y,x+1,y+1]]),false);const stamped=independentlyCompareFo13Frames({...args,actual:foreign,allowGeneric:true});assert.notEqual(createHash('sha256').update(stamped.genericBytes).digest('hex'),receipt.sha);
 const photoChanged=actual.slice();put(photoChanged,rasters[1][0]+1,rasters[1][1]+1);assert.equal(ledger.accept(actual,photoChanged,[rasters[1]]),false);assert.equal(independentlyCompareFo13Frames({...args,actual:photoChanged,allowGeneric:true}),null);
 current=false;assert.equal(await ledger.seal(),null);
 const script=readFileSync(new URL('../src/layout.mjs',import.meta.url),'utf8');assert.match(script,/const exactLedgerRequired=protectBodyOwners&&\(displayPage\?\.reviewedSingleton\|\|fo13Page\)/);assert.match(script,/protectedScopes:\[\.\.\.ownerFootprints,\.\.\.\(fo13Page\?fo13PageRasters\.map\(q=>physical\(q\)\):\[\]\)\]/);assert.match(script,/hostGenericPaint=fo13Page\?\{\.\.\.delta,width:ownerFrameTarget\.canvas\.width,height:ownerFrameTarget\.canvas\.height\}/);
});
