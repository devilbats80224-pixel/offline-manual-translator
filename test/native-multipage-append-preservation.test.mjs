import test from 'node:test';
import assert from 'node:assert/strict';
import {PDFDocument,PDFName,PDFArray} from 'pdf-lib';
import {proveNativeLogicalRoleCarrierPreservation,proveNativeMultiPageCarrierPreservation,proveNativeMultiPageOmissionPreservation} from '../src/native-original-resource-preservation.mjs';
import {appendNativeLogicalRoleImageOperators} from '../src/pdf-native-chinese-carrier.mjs';
const N=PDFName.of,load=b=>PDFDocument.load(b,{updateMetadata:false,throwOnInvalidObject:true}),save=d=>d.save({useObjectStreams:false}),sha=async b=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',b)),v=>v.toString(16).padStart(2,'0')).join('');
const png=Uint8Array.from(Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jRZkAAAAASUVORK5CYII=','base64'));
async function fixture(indirect){const d=await PDFDocument.create();for(let i=0;i<3;i++){const p=d.addPage([40,30]),arr=d.context.obj([d.context.register(d.context.flateStream('q Q'))]);p.node.set(N('Contents'),indirect?d.context.register(arr):arr);const f=d.context.register(d.context.obj({Type:'Font',Subtype:'Type1',BaseFont:'Helvetica'}));p.node.set(N('Resources'),d.context.obj({Font:{Old:f}}));}return save(d);}
async function append(clean,mutate){const d=await load(clean);for(const i of [0,2]){const image=await d.embedPng(png);assert.ok(appendNativeLogicalRoleImageOperators(d,d.getPage(i),[{image,x:10,y:10,width:1,height:1}]));}await mutate?.(d);return save(d);}
test('two actual PDF-lib image appends: old single-page refusal, exact new selected set succeeds',async()=>{
 for(const indirect of [false,true]){const clean=await fixture(indirect),cleanSha=await sha(clean),candidate=await append(clean),run=(candidate,selectedPages=[1,3],current=()=>true)=>proveNativeMultiPageCarrierPreservation({clean,cleanSha,candidate,selectedPages,current});
  assert.equal(await proveNativeLogicalRoleCarrierPreservation({clean,cleanSha,candidate,selectedPage:1,current:()=>true}),null);const result=await run(candidate);assert.ok(result);assert.equal(result.candidateSHA,await sha(candidate));assert.equal(result.paintAuthority,false);
  for(const pages of [[1,2],[1,2,3],[1,1],[3,1],[0,3],[1,4],[1]])assert.equal(await run(candidate,pages),null);
  for(const mutate of [d=>d.getPage(1).setCropBox(1,1,20,20),d=>d.getPage(0).setCropBox(1,1,20,20),d=>d.getPage(2).node.Resources().lookup(N('Font')).delete(N('Old')),d=>d.context.register(d.context.obj({Unused:1})),d=>{const p=d.getPage(0),a=p.node.get(N('Contents')).asArray();p.node.set(N('Contents'),d.context.obj([d.context.register(d.context.flateStream('n\n')),...a.slice(1)]));},d=>{const p=d.getPage(2),a=p.node.get(N('Contents')).asArray();p.node.set(N('Contents'),d.context.obj(a.slice(1).reverse()));}])assert.equal(await run(await append(clean,mutate)),null);
  let checks=0;assert.equal(await run(candidate,[1,3],()=>++checks<3),null);
 }
});
test('joint omission pointer changes preserve exact all old graph objects and reject unrelated changes',async()=>{
 const source=await fixture(false),sourceSha=await sha(source),make=async mutate=>{const d=await load(source);for(const i of [0,2])d.getPage(i).node.set(N('Contents'),d.context.obj([d.context.register(d.context.flateStream('q n Q'))]));mutate?.(d);return save(d);};
 const run=candidate=>proveNativeMultiPageOmissionPreservation({source,sourceSha,candidate,selectedPages:[1,3],current:()=>true});assert.ok(await run(await make()));assert.equal(await run(await make(d=>d.getPage(1).setCropBox(0,0,30,20))),null);assert.equal(await run(await make(d=>d.getPage(0).node.Resources().lookup(N('Font')).delete(N('Old')))),null);
});

test('joint clean page stream binding rejects different omission and forged committed input',async()=>{
 const {equalNativeOmittedPageContent}=await import('../src/native-original-resource-preservation.mjs'),{proveReviewedMultiPageCarrier}=await import('../src/native-reviewed-singleton-carrier.mjs');
 const source=await fixture(false),make=async (indices,stream)=>{const d=await load(source);for(const i of indices)d.getPage(i).node.set(N('Contents'),d.context.obj([d.context.register(d.context.flateStream(stream))]));return save(d);};
 const joint=await make([0,2],'q n Q'),single=await make([2],'q n Q'),wrong=await make([2],'q Q');
 assert.equal(await equalNativeOmittedPageContent({joint,single,page:3,current:()=>true}),true);assert.equal(await equalNativeOmittedPageContent({joint,single:wrong,page:3,current:()=>true}),false);assert.equal(await equalNativeOmittedPageContent({joint,single,page:1,current:()=>true}),false);
 let invokes=0;assert.equal(await proveReviewedMultiPageCarrier({inputs:[{plan:{page:1}},{plan:{page:3}}],source,open:()=>{invokes++;},createCanvas:()=>{invokes++;},prepareDefaultFonts:()=>{invokes++;}}),null);assert.equal(invokes,0);
});

test('all five default/outline scale checks retain strict protected/exterior and alpha masks on every selected page',async()=>{
 const {proveReviewedSingletonRenderScale}=await import('../src/native-paragraph-physical-runtime.mjs');
 const make=()=>{const w=40,h=30,frame=()=>({w,h,pixels:new Uint8ClampedArray(w*h*4).fill(255),point:(x,y)=>[x,y]}),original=frame(),clean=frame(),expected=frame(),candidate=frame(),ink=(f,x,y)=>{const k=(y*w+x)*4;f.pixels[k]=f.pixels[k+1]=f.pixels[k+2]=0;};
  for(let y=3;y<8;y++)for(let x=4;x<9;x++)ink(original,x,y);for(let y=3;y<8;y++)for(let x=12;x<17;x++){ink(expected,x,y);ink(candidate,x,y);}return {original,clean,expected,candidate,scopes:[[2,2,25,15]],protectedSource:[[20,2,24,15]],used:[true],ink};};
 let proofs=0;for(const page of [1,3])for(const mode of ['default','outline'])for(const scale of [1,1.8,2.7,4,5]){const input=make();assert.ok(proveReviewedSingletonRenderScale(input,scale));proofs++;for(const mutate of [v=>v.ink(v.original,31,21),v=>{v.ink(v.expected,31,21);v.ink(v.candidate,31,21);},v=>v.ink(v.candidate,21,3),v=>{v.clean.pixels[3]=254;},v=>{v.candidate=v.expected;}]){const bad=make();mutate(bad);assert.equal(proveReviewedSingletonRenderScale(bad,scale),null);}}assert.equal(proofs,20);
});

test('deterministic layer join remaps colliding per-page fresh refs without changing any original object',async()=>{
 const {joinNativeMultiPageCarrierLayers}=await import('../src/native-original-resource-preservation.mjs'),{appendDisplayScopedPageCarriers}=await import('../src/pdf-native-chinese-carrier.mjs');
 for(const indirect of [false,true]){const source=await fixture(indirect),sourceSha=await sha(source),parts=[];
  for(const page of [1,3]){const cleanDoc=await load(source),p=cleanDoc.getPage(page-1),a=cleanDoc.context.obj([cleanDoc.context.register(cleanDoc.context.flateStream('q n Q'))]);p.node.set(N('Contents'),indirect?cleanDoc.context.register(a):a);const clean=await save(cleanDoc),d=await load(clean),image=await d.embedPng(png);assert.ok(appendNativeLogicalRoleImageOperators(d,d.getPage(page-1),[{image,x:10,y:10,width:1,height:1}]));const visible=await save(d),final=await appendDisplayScopedPageCarriers({visiblePdf:visible,visibleSha:await sha(visible),pageNumber:page,displayRotation:0,rows:[{box:[0,0,40,30],localized:'測試',placement:{x:10,y:10,size:8},measure:()=>1}]});assert.ok(final);parts.push({page,clean,visible,final});}
  const run=(parts,current=()=>true)=>joinNativeMultiPageCarrierLayers({source,sourceSha,parts,current});const result=await run(parts);assert.ok(result,'joint exact fresh-reference remap');assert.deepEqual(result.pages,[1,3]);assert.equal(result.paintAuthority,false);
  assert.equal((await run(parts)).finalSha,result.finalSha,'deterministic join');assert.ok(await proveNativeMultiPageCarrierPreservation({clean:result.clean,cleanSha:result.cleanSha,candidate:result.final,selectedPages:[1,3],current:()=>true}));
  assert.equal(await run(parts.slice().reverse()),null);assert.equal(await run([parts[0],{...parts[1],page:2}]),null);assert.equal(await run([parts[0],{...parts[1],final:parts[0].final}]),null);let n=0;assert.equal(await run(parts,()=>++n<5),null);
 }
});

test('actual normal host transaction orchestration joins all eligible pages or adopts none',async()=>{
 const {readFile}=await import('node:fs/promises'),code=await readFile(new URL('../src/layout.mjs',import.meta.url),'utf8'),start=code.indexOf('  async function checkedReviewedSingletonSave('),end=code.indexOf('\n  const result={sections,publicManual',start);assert.ok(start>=0&&end>start);
 const execute=async ({failPage=0,failJoin=false,late=false}={})=>{let live=true,joins=0;const dispatches=[],verified=[],hostA={binding:{used:[true]},rows:[{ordinal:0,line:0,scope:[0,0,1,1],translation:'測試'}],read:()=>new Uint8Array([1])},hostB={...hostA,read:()=>new Uint8Array([2])},multi={read:()=>new Uint8Array([3])},sections=[{units:[{tr:null}]},{units:[{tr:null}]},{units:[{tr:null}]}],signal=new AbortController().signal;
  const names=['documentBuffer','nativeReplacementProducer','pdfjs','pipePDF','inventoryEdition','document','beginReviewedSingletonHostDispatch','isNativeWorkerReceipt','verifyReviewedSingletonHostCarrier','reviewedSingletonHostCurrent','composeReviewedSingletonHosts','reviewedMultiPageHostCurrent','sections'];
  const values=[new ArrayBuffer(2),async ({scopedPage})=>{dispatches.push(scopedPage.page);return scopedPage.page===failPage?null:{page:scopedPage.page};},{},()=>({}),'abc',{},input=>input&&({wire:{page:input.page}}),r=>!!r,async ({receipt,retainLayers})=>{assert.equal(retainLayers,true);verified.push(receipt.page);return receipt.page===1?hostA:hostB;},h=>h===hostA||h===hostB,async ({hosts,current})=>{joins++;assert.deepEqual(hosts,[hostA,hostB]);assert.equal(current(),true);if(late)live=false;return failJoin?null:multi;},h=>h===multi,sections];
  const actual=new Function(...names,code.slice(start,end)+'\nreturn checkedReviewedSingletonSave;')(...values),intent={current:()=>live,revision:1,prepare:async()=>({pages:[{page:1,input:{page:1}},{page:3,input:{page:3}}],heldPages:[2]})},trace={},result=await actual(intent,null,signal,trace);return {result,trace,dispatches,verified,joins};};
 const ok=await execute();assert.deepEqual(ok.dispatches,[1,3]);assert.deepEqual(ok.verified,[1,3]);assert.equal(ok.joins,1);assert.deepEqual(ok.result.displayPages.map(p=>p.page),[1,3]);assert.deepEqual([...ok.result.read()],[3]);assert.equal(ok.result.compositeGuard(),true);assert.equal(ok.trace.heldPages,1);
 for(const options of [{failPage:1},{failPage:3},{failJoin:true},{late:true}]){const refused=await execute(options);assert.equal(refused.result,null);}
});
