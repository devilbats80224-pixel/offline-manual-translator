import test from 'node:test';
import assert from 'node:assert/strict';
import {planReviewedRoleTargetFlow} from '../src/native-logical-role-physical-candidate.mjs';
import {proveNativeLogicalRoleRenderScale,proveNativeLogicalRoleSourceInkRenderScale,proveNativeParagraphRenderScale} from '../src/native-paragraph-physical-runtime.mjs';
const line=(scope=[0,0,100,20])=>({scope,placement:{x:scope[0],y:scope[1]+5,size:12},ink:'#000000',traits:{bold:false,italic:false}});
const measure=(text,size)=>({width:text.length*size,left:0,right:text.length*size,ascent:size*.7,descent:size*.1,carrier:text.length*size});
test('complete reviewed target fits only owned scopes with exact lossless flow and 8pt floor',()=>{
 const g={ordinal:0,target:'測試內容',lines:[line()]},p=planReviewedRoleTargetFlow([g],measure);
 assert.ok(p);assert.equal(p.rows.map(r=>r.localized).join(''),g.target);assert.ok(p.rows.every(r=>r.placement.size>=8));
 for(const groups of [[{...g,lines:[line([0,0,8,20])]}],[{...g,lines:[{...line(),ink:'#ff0000'}]}],[g,{...g,ordinal:1}],[{...g,lines:[{...line(),placement:{x:0,y:5,size:7}}]}]])assert.equal(planReviewedRoleTargetFlow(groups,measure),null);
 assert.equal(planReviewedRoleTargetFlow([g],()=>null),null);
});
test('single role strict independent original-clean-visible-carrier pixels do not lower paragraph gate',()=>{
 const w=40,h=30,frame=()=>({w,h,pixels:new Uint8ClampedArray(w*h*4).fill(255),point:(x,y)=>[x,y]});
 const make=()=>{const original=frame(),clean=frame(),expected=frame(),candidate=frame(),ink=(f,x,y)=>{const k=(y*w+x)*4;f.pixels[k]=f.pixels[k+1]=f.pixels[k+2]=0;};
  for(let y=3;y<8;y++)for(let x=4;x<9;x++)ink(original,x,y);
  for(let y=3;y<8;y++)for(let x=12;x<17;x++){ink(expected,x,y);ink(candidate,x,y);}
  return {original,clean,expected,candidate,scopes:[[2,2,25,15]],protectedSource:[[20,2,24,15]],used:[true],ink};};
 const first=make();assert.equal(proveNativeParagraphRenderScale(first),null);assert.deepEqual(proveNativeLogicalRoleRenderScale(first)?.added,[25]);
 for(const mutate of [v=>{v.ink(v.candidate,30,20);},v=>{v.ink(v.original,21,3);},v=>{v.candidate=v.expected;},v=>{v.used=[false];},v=>{v.clean.pixels[3]=254;}]){const v=make();mutate(v);assert.equal(proveNativeLogicalRoleRenderScale(v),null);}
});
test('exact source cyan-blue coverage is independently proved on white, not generalized colored ink tolerance',()=>{
 const w=40,h=30,frame=()=>({w,h,pixels:new Uint8ClampedArray(w*h*4).fill(255),point:(x,y)=>[x,y]});
 const make=()=>{const original=frame(),clean=frame(),expected=frame(),candidate=frame(),ink=(f,x,y,rgb=[0,89,171])=>{const k=(y*w+x)*4;f.pixels.set(rgb,k);};
  for(let y=3;y<8;y++)for(let x=4;x<9;x++)ink(original,x,y);
  for(let y=3;y<8;y++)for(let x=12;x<17;x++){ink(expected,x,y);ink(candidate,x,y);}
  return {original,clean,expected,candidate,scopes:[[2,2,25,15]],protectedSource:[[20,2,24,15]],used:[true],ink};};
 const g=make();assert.equal(proveNativeLogicalRoleRenderScale(g),null);assert.deepEqual(proveNativeLogicalRoleSourceInkRenderScale(g,['#0059ab'])?.removed,[25]);
 for(const mutate of [v=>v.ink(v.original,4,3,[0,120,171]),v=>v.ink(v.clean,4,3,[254,254,254]),v=>{v.ink(v.expected,12,3,[0,90,100]);v.ink(v.candidate,12,3,[0,90,100]);},v=>v.ink(v.original,22,3)]){const v=make();mutate(v);assert.equal(proveNativeLogicalRoleSourceInkRenderScale(v,['#0059ab']),null);}
 assert.equal(proveNativeLogicalRoleSourceInkRenderScale(g,['#2c2e35']),null);
});
test('append-only graph accepts fresh selected resources/content but rejects old resource and other page mutation',async()=>{
 const {PDFDocument,PDFName,PDFArray}=await import('pdf-lib'),{proveNativeLogicalRoleCarrierPreservation}=await import('../src/native-original-resource-preservation.mjs');
 const N=PDFName.of,doc=await PDFDocument.create(),page=doc.addPage([40,30]),other=doc.addPage([40,30]);
 for(const p of [page,other]){p.node.set(N('Contents'),doc.context.obj([doc.context.register(doc.context.flateStream('q Q'))]));p.node.set(N('Resources'),doc.context.obj({Font:{}}));}
 const oldFont=doc.context.register(doc.context.obj({Type:'Font',Subtype:'Type1',BaseFont:'Helvetica'}));page.node.Resources().lookup(N('Font')).set(N('OldFont'),oldFont);
 const clean=await doc.save({useObjectStreams:false}),cleanSha=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',clean)),x=>x.toString(16).padStart(2,'0')).join('');
 const append=async mutate=>{const d=await PDFDocument.load(clean,{updateMetadata:false,throwOnInvalidObject:true}),p=d.getPage(0),a=p.node.get(N('Contents'));assert.ok(a instanceof PDFArray);
  const added=d.context.register(d.context.obj({Type:'ExtGState',ca:0,CA:0}));p.node.Resources().set(N('ExtGState'),d.context.obj({Fresh:added}));
  p.node.set(N('Contents'),d.context.obj([...a.asArray(),d.context.register(d.context.flateStream('q Q'))]));await mutate?.(d,p);return d.save({useObjectStreams:false});};
 const run=async candidate=>proveNativeLogicalRoleCarrierPreservation({clean,cleanSha,candidate,selectedPage:1,current:()=>true});
 const good=await append();assert.ok(await run(good));
 for(const mutate of [d=>d.getPage(1).setCropBox(1,1,20,20),(d,p)=>p.node.Resources().lookup(N('Font')).delete(N('OldFont')),d=>{d.context.register(d.context.obj({Unused:1}));}])assert.equal(await run(await append(mutate)),null);
});
test('actual exact source and signed regular/bold physical candidate stay mandatory in existing ordinary lane',async()=>{
 const {readFile}=await import('node:fs/promises'),workflow=await readFile(new URL('../.github/workflows/verify.yml',import.meta.url),'utf8');
 assert.match(workflow,/name: All selected exact native source groups and canonical image-owner proof\s+env:\s+NATIVE_LOGICAL_ROLE_HOSTED_PHYSICAL: '1'\s+if: matrix\.lane == 'ordinary'\s+run: node test\/public-technical-phrase-fixtures\.mjs fixed-public-fixtures/u);
 const harness=await readFile(new URL('./native-logical-role-hosted-physical.mjs',import.meta.url),'utf8');
 assert.match(harness,/for\(const style of \['Regular','Bold'\]\)/u);
 assert.match(harness,/assert\.ok\(counts\.provedRows>0/u);
 assert.match(harness,/saveAcceptance:'held'/u);
});
test('actual pdf-lib image assembly retains original page metadata and indirect contents for carrier append',async()=>{
 const {PDFDocument,PDFName,PDFArray,degrees}=await import('pdf-lib'),{appendNativeLogicalRoleImageOperators,appendDisplayScopedPageCarriers}=await import('../src/pdf-native-chinese-carrier.mjs'),{proveNativeLogicalRoleCarrierPreservation}=await import('../src/native-original-resource-preservation.mjs');
 const N=PDFName.of,load=b=>PDFDocument.load(b,{updateMetadata:false,throwOnInvalidObject:true}),sha=async b=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',b)),x=>x.toString(16).padStart(2,'0')).join('');
 const png=Uint8Array.from(Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jRZkAAAAASUVORK5CYII=','base64'));
 for(const indirect of [false,true]){
  const d=await PDFDocument.create(),p=d.addPage([40,30]),other=d.addPage([40,30]);
  for(const page of [p,other]){const arr=d.context.obj([d.context.register(d.context.flateStream('q Q'))]);page.node.set(N('Contents'),indirect?d.context.register(arr):arr);page.node.set(N('Resources'),d.context.obj({Font:{}}));}
  const clean=await d.save({useObjectStreams:false}),cleanSha=await sha(clean);
  const reasons=[],check=candidate=>proveNativeLogicalRoleCarrierPreservation({clean,cleanSha,candidate,selectedPage:1,current:()=>true,onRefusal:r=>reasons.push(r)});
  const legacy=await load(clean),lp=legacy.getPage(0),props=lp.node.Resources(),local=props.clone(legacy.context);
  local.set(N('XObject'),legacy.context.obj({}));lp.node.set(N('Resources'),local);
  lp.drawImage(await legacy.embedPng(png),{x:10,y:10,width:1,height:1,rotate:degrees(0)});
  assert.equal(await check(await legacy.save({useObjectStreams:false})),null,'old page normalization RED');
  assert.ok(['selected-page-metadata','original-object-changed'].includes(reasons.at(-1)));
  const doc=await load(clean),page=doc.getPage(0),image=await doc.embedPng(png);
  assert.ok(appendNativeLogicalRoleImageOperators(doc,page,[{image,x:10,y:10,width:1,height:1}]));
  const visible=await doc.save({useObjectStreams:false});assert.ok(await check(visible),'exact append-only image graph');
  const final=await appendDisplayScopedPageCarriers({visiblePdf:visible,visibleSha:await sha(visible),pageNumber:1,displayRotation:0,rows:[{box:[0,0,40,30],localized:'測試',placement:{x:10,y:10,size:8},measure:()=>1}]});
  assert.ok(final);assert.ok(await check(final),'existing real searchable carrier append preserves the full clean graph');
  const altered=await load(final);altered.getPage(0).node.set(N('Annots'),altered.context.obj([]));assert.equal(await check(await altered.save({useObjectStreams:false})),null);assert.equal(reasons.at(-1),'selected-page-metadata');
  const modified=await load(final);modified.getPage(1).setCropBox(1,1,25,25);assert.equal(await check(await modified.save({useObjectStreams:false})),null);assert.equal(reasons.at(-1),'original-object-changed');
 }
});
