import test from 'node:test';import assert from 'node:assert/strict';
import fixture from './fixtures/native-shared-show-owner-source-current.json' with {type:'json'};
import {matchOwnedSharedShowLine,readNativeSharedShowOwnerSource} from '../src/native-shared-show-owner-source.mjs';
import {matchBoundedNativeLineShows} from '../src/native-recovered-line-matching.mjs';
import {projectOrdinarySharedSelectedClean,mergeCurrentOrdinarySelectedSource} from '../src/pdf-local-multiline-preview.mjs';
const make=f=>matchOwnedSharedShowLine(f.rows,f.scope,f.box,f.raw,f.indices,()=>true);
for(const original of fixture.cases)test('actual source SHOW boundary admits only the complete raw owner '+original.id,()=>{
 const f=structuredClone(original),prior=matchBoundedNativeLineShows(f.rows,f.scope,f.box.text,{microIdentity:true,genericOwned:true});assert.deepEqual(prior,[]);
 const p=make(f);assert.ok(p);assert.deepEqual(p.entries.map(e=>e.operatorIndex),f.operators);assert.deepEqual(p.entries.map(e=>e.roleText),f.roleText);assert.deepEqual(p.foreign.map(e=>e.text),[f.foreignText]);assert.equal(p.paintAuthority,false);assert.equal(p.saveAuthority,false);
 assert.ok(readNativeSharedShowOwnerSource(p,{rows:f.rows,raw:f.raw}));assert.equal(readNativeSharedShowOwnerSource(p,{rows:f.rows,raw:structuredClone(f.raw)}),null);
 for(const variant of [
  x=>x.raw[x.indices[0]].transform[4]+=1,
  x=>x.raw[x.indices[1]].str='WRONG',
  x=>x.rows.find(r=>r.i===x.operators[1]).text='WRONG',
  x=>x.raw.find(r=>r.str.trim()===x.foreignText).str='WRONG',
  x=>x.raw.find(r=>r.str.trim()===x.foreignText).transform[4]=x.scope[0],
  x=>x.rows.find(r=>r.i===x.operators[0]).eligible=false,
  x=>x.indices.shift(),
 ]){const q=structuredClone(original);variant(q);assert.equal(make(q),null);}
 f.raw[f.indices[0]].transform[4]+=.01;assert.equal(p.current(),false);assert.equal(readNativeSharedShowOwnerSource(p),null);
});
test('shared clean projection restores only selected source slices, never adjacent foreign glyph or prior host',()=>{
 // A controlled actual-pixel mask transaction tests the existing projection
 // contract independently of the source-only raw SHOW metadata above.
 const w=20,h=8,mounted=new Uint8ClampedArray(w*h*4).fill(255),clean=mounted.slice(),mark=(a,x,y)=>{const k=(y*w+x)*4;a[k]=a[k+1]=a[k+2]=0;};
 mark(mounted,3,3);mark(mounted,9,3);mark(mounted,16,3);
 const support=[[5,1,13,6]],selected=[[7,2,12,5]],foreign=[[2,2,5,5],[15,2,18,5]];
 const args={mounted,clean,width:w,height:h,supports:support,selectedShows:selected,foreign};
 const out=projectOrdinarySharedSelectedClean(args);assert.ok(out);assert.equal(out[(3*w+3)*4],0);assert.equal(out[(3*w+9)*4],255);assert.equal(out[(3*w+16)*4],0);
 assert.equal(projectOrdinarySharedSelectedClean({...args,selectedShows:[[3,2,12,5]]}),null);
 const inside=mounted.slice();mark(inside,6,3);assert.equal(projectOrdinarySharedSelectedClean({...args,mounted:inside}),null);
});

test('current shared-source owner can preserve an already-clean neighboring host cell despite nominal envelope overlap',()=>{
 const actual=structuredClone(fixture.cases[0]),proof=make(actual);assert.ok(proof?.current());
 const w=20,h=8,mounted=new Uint8ClampedArray(w*h*4).fill(255),clean=mounted.slice(),mark=(a,x,y)=>{const k=(y*w+x)*4;a[k]=a[k+1]=a[k+2]=0;};
 // Controlled masks for the source-proved Fo07 nominal overlap: a
 // translated neighboring mark is already absent in the live host.
 mark(mounted,3,3);mark(mounted,9,3);mark(mounted,12,3);mark(mounted,16,3);
 const host=mounted.slice();host.set(clean.subarray((3*w+12)*4,(3*w+12)*4+4),(3*w+12)*4);
 const args={mounted,clean,host,width:w,height:h,supports:[[5,1,14,6]],selectedShows:[[7,2,13,5]],foreign:[[2,2,5,5],[12,2,14,5],[15,2,18,5]],sharedSourceOwners:[proof]};
 const out=projectOrdinarySharedSelectedClean(args);assert.ok(out);assert.equal(out[(3*w+9)*4],255);
 // Isolated clean projection retains the original foreign pixel; caller
 // merges that source-only result into the already-current blank host.
 assert.equal(out[(3*w+12)*4],0);assert.equal(out[(3*w+3)*4],0);assert.equal(out[(3*w+16)*4],0);
 const blocked=(x,y)=>args.foreign.some(q=>x>=q[0]&&x<q[2]&&y>=q[1]&&y<q[3]),mergeArgs={mounted,localOriginal:mounted,clean:out,host,width:w,height:h,supports:args.supports,blocked};
 const merged=mergeCurrentOrdinarySelectedSource(mergeArgs);assert.ok(merged);assert.equal(merged.pixels[(3*w+12)*4],255,'the existing neighboring host is retained');assert.equal(merged.pixels[(3*w+9)*4],255);assert.equal(merged.pixels[(3*w+3)*4],0);assert.equal(merged.pixels[(3*w+16)*4],0);
 const altered=host.slice();altered[(3*w+9)*4]=64;assert.equal(mergeCurrentOrdinarySelectedSource({...mergeArgs,host:altered}),null,'changed selected current source is not accepted');

 assert.equal(projectOrdinarySharedSelectedClean({...args,host:mounted}),null,'foreign ink still present in host');
 const otherInk=host.slice();mark(otherInk,12,3);assert.equal(projectOrdinarySharedSelectedClean({...args,host:otherInk}),null);
 assert.equal(projectOrdinarySharedSelectedClean({...args,sharedSourceOwners:[]}),null,'no independent shared source proof');
 const stale=structuredClone(actual);const staleProof=make(stale);stale.raw[stale.indices[0]].transform[4]+=.02;assert.equal(projectOrdinarySharedSelectedClean({...args,sharedSourceOwners:[staleProof]}),null);
});
test('a live foreign-cell refusal supplies only the exact local collision to the owner scheduler; after the independent owner commits the same source can proceed',()=>{
 const actual=structuredClone(fixture.cases[0]),proof=make(actual),w=20,h=8,mounted=new Uint8ClampedArray(w*h*4).fill(255),clean=mounted.slice(),mark=(a,x,y)=>{const k=(y*w+x)*4;a[k]=a[k+1]=a[k+2]=0;};
 mark(mounted,9,3);mark(mounted,12,3);
 const host=mounted.slice(),holds=[],args={mounted,clean,host,width:w,height:h,supports:[[5,1,14,6]],selectedShows:[[7,2,13,5]],foreign:[[12,2,14,5]],sharedSourceOwners:[proof],onHold:(reason,cell)=>holds.push({reason,cell})};
 assert.equal(projectOrdinarySharedSelectedClean(args),null);assert.deepEqual(holds,[{reason:'foreign-current',cell:{x:12,y:3}}]);
 host.set(clean.subarray((3*w+12)*4,(3*w+12)*4+4),(3*w+12)*4);
 assert.ok(projectOrdinarySharedSelectedClean(args),'same source and clean plane only after actual host changes');
});
test('actual Fo07 raised registered mark belongs to a distinct current owner; only its independently committed target releases the blocked owner',async()=>{
 const {recordNativeItemOwnership,nativeLineSourceProjection,bindNativeItemOwnershipDocument}=await import('../src/native-item-ownership.mjs'),{captureOrdinaryForeignOwnerDependency}=await import('../src/pdf-local-multiline-preview.mjs');
 const f=structuredClone(fixture.cases[0]);
 // Exact next-owner raw text runs from the independently retained current
 // Fo07 p8 source metadata (actual source items 40–43). No PDF render.
 f.raw.push(
 {str:'THIS CHARACTERISTIC MAKES THE MiraWIPE',dir:'ltr',transform:[12,0,0,12,126,584.5199999999999],width:289.4399999999998,height:12,fontName:'g_d0_f4',hasEOL:false},
 {str:'® ',dir:'ltr',transform:[7.98,0,0,7.98,415.44,590.04],width:13.659600000000038,height:7.98,fontName:'g_d0_f4',hasEOL:false},
 {str:'MORE EFFECTIVE IN',dir:'ltr',transform:[12,0,0,12,429.0996,584.52],width:128.88959999999994,height:12,fontName:'g_d0_f4',hasEOL:true},
 {str:'REMOVING PARTICLES',dir:'ltr',transform:[12,0,0,12,126,571.56],width:139.476,height:12,fontName:'g_d0_f4',hasEOL:false});
 let sourceCurrent=true;const shared=matchOwnedSharedShowLine(f.rows,f.scope,f.box,f.raw,f.indices,()=>sourceCurrent);assert.ok(shared);
 const bindings=new Map(),makeUnit=(indices,tr)=>{const boxes=indices.map(is=>{const b={...nativeLineSourceProjection(is.map(i=>f.raw[i])),noOverlay:false};bindings.set(b,is);return b;}),orig=boxes.map(x=>x.text).join(' ');return {orig,text:orig,boxes,tr};};
 const picked=makeUnit([[3,4,5],[6,8],[9]],'完整來源目標'),next=makeUnit([[10,11,12],[13]],'此特性使 MiraWIPE® 高纖無塵布更能有效清除微粒。'),section={p:8,view:{rotation:0,width:612,height:792,viewBox:[0,0,612,792],transform:[1,0,0,-1,0,792]},units:[picked,next]},sections=Array.from({length:8},(_,i)=>i===7?section:null),edition='47ebfb3224f0748255fbe6187fd5daa26be55b5535c892d8fcaee0adb8b9abef',doc={fileDigest:edition,sections,nativeSourceItemAt:bindNativeItemOwnershipDocument(sections,edition)};
 recordNativeItemOwnership({items:f.raw},section,bindings);
 const project=boxes=>boxes.map(([l,t,r,b])=>[Math.floor(l),Math.floor(t),Math.ceil(r),Math.ceil(b)]),native=[{kind:'native',index:11,scope:[415.44,588.2844,429.0996,597.0624]}],args={doc,section,ordinal:0,sharedSources:[shared],native,raster:[],links:[],project,cell:{x:417,y:595},current:()=>sourceCurrent};
 const dependency=captureOrdinaryForeignOwnerDependency(args);assert.ok(dependency?.current());assert.equal(dependency.ordinal,1);const placed={rowId:1,source:next.orig,translation:next.tr,boxes:[[190,296,845,335]]};
 assert.equal(dependency.committed([]),false);assert.equal(dependency.committed([{...placed,translation:'其他'}]),false);assert.equal(dependency.committed([{...placed,rowId:0}]),false);assert.equal(dependency.committed([placed,placed]),false);assert.ok(dependency.committed([placed]));
 assert.equal(captureOrdinaryForeignOwnerDependency({...args,raster:[native[0].scope]}),null);assert.equal(captureOrdinaryForeignOwnerDependency({...args,links:[native[0].scope]}),null);assert.equal(captureOrdinaryForeignOwnerDependency({...args,native:[{...native[0],index:4}]}),null);assert.equal(captureOrdinaryForeignOwnerDependency({...args,sharedSources:[]}),null);
 sourceCurrent=false;assert.equal(dependency.committed([placed]),false);sourceCurrent=true;assert.equal(dependency.current(),false);
});

test('independently owned contiguous raw item can cross native SHOW spelling boundary while protecting preceding colon',()=>{
 // Real raw/SHOW geometry from current independent retained source proof;
 // sentence replaced with synthetic text preserving the exact split shape.
 const q=[126.0528,586.62,558.0252,599.8199999999999],raw=[{str:':',dir:'ltr',transform:[12,0,0,12,92.46,589.26],width:4.248,height:12,hasEOL:false},{str:' ',dir:'ltr',transform:[12,0,0,12,96.708,589.26],width:2.4454,height:0,hasEOL:false},{str:'Confirm A lightly scrub B',dir:'ltr',transform:[12,0,0,12,126.0528,589.26],width:431.9724,height:12,hasEOL:true}];
 const box={text:raw[2].str,x:126.0528,y:589.26,w:431.97240000000005,h:12},rows=[{i:201,text:': Confirm A li',eligible:true,bounds:[92.4600146484375,586.61998046875,337.5192146484376,599.81998046875]},{i:205,text:'ghtly scrub B ',eligible:true,bounds:[337.5000146484375,586.61998046875,558.0252146484377,599.81998046875]}];
 const current=()=>true,resolve=(a=rows,b=raw,c=box,d=[2])=>matchOwnedSharedShowLine(a,q,c,b,d,current),p=resolve();assert.ok(p?.current());assert.equal(p.paintAuthority,false);assert.equal(p.saveAuthority,false);assert.deepEqual(p.entries.map(x=>x.operatorIndex),[201,205]);assert.deepEqual(p.entries.map(x=>x.roleText),['Confirm A li','ghtly scrub B']);assert.deepEqual(p.foreign.map(x=>x.text),[':']);assert.equal(p.entries[0].selectedBounds[0],126.0528);
 for(const edited of [rows.map((r,i)=>i===1?{...r,bounds:[400,586.61998046875,558.0252146484377,599.81998046875]}:r),rows.map((r,i)=>i===1?{...r,bounds:[337.5000146484375,583,558.0252146484377,596]}:r),rows.map((r,i)=>i===1?{...r,text:'WRONG'}:r),[...rows,...rows]])assert.equal(resolve(edited),null);
 assert.equal(resolve(rows,raw.map((r,i)=>i===0?{...r,str:'X'}:r)),null);assert.equal(resolve(rows,raw.map((r,i)=>i===0?{...r,transform:[12,0,0,12,126.0528,589.26]}:r)),null);assert.equal(resolve(rows,raw,box,[0,2]),null);raw[2].str+='X';assert.equal(p.current(),false);
});

test('native local crop completion verifies exact translated local matrix and cannot repurpose full-frame recorder',async()=>{
 const {recoveredNativeDisplayTaskFinished,recoveredNativeDisplayCropTaskFinished}=await import('../src/native-recovered-display-binding.mjs');
 const page={pageNumber:2,objs:{},commonObjs:{}},canvas={width:638,height:70},vp={width:928,height:1200},list={lastChunk:true,fnArray:[1],argsArray:[null]},filter=()=>true,box={L:187,T:293,R:825,B:363};
 const r={running:false,cancelled:false,graphicsReady:true,_pageIndex:1,commonObjs:page.commonObjs,objs:page.objs,params:{canvas,viewport:vp,background:'white',transform:[1,0,0,1,-187,-293]},_operationsFilter:filter,operatorList:list,operatorListIdx:1},task={_internalRenderTask:r};
 assert.equal(recoveredNativeDisplayTaskFinished(task,page,canvas,vp,filter,list),false);assert.equal(recoveredNativeDisplayCropTaskFinished(task,page,canvas,vp,filter,list,box),true);
 assert.equal(recoveredNativeDisplayCropTaskFinished(task,page,canvas,vp,filter,list,{...box,L:188}),false);
 r.params.transform[4]++;assert.equal(recoveredNativeDisplayCropTaskFinished(task,page,canvas,vp,filter,list,box),false);r.params.transform[4]--;
 r.operatorListIdx=0;assert.equal(recoveredNativeDisplayCropTaskFinished(task,page,canvas,vp,filter,list,box),false);r.operatorListIdx=1;
 r.params.transform=null;assert.equal(recoveredNativeDisplayCropTaskFinished(task,page,canvas,vp,filter,list,box),false);assert.equal(recoveredNativeDisplayTaskFinished(task,page,canvas,vp,filter,list),true);
});

import unityWhitespace from './fixtures/unity3-shared-authored-space-source.json' with {type:'json'};
test('actual Unity3 native row14/18/20 shared colon SHOWs trim printed blank advance without owning neighbor ink',()=>{
 const expected=[[355,359,364,372,376,380],[415,420,428,432],[473,478,486,490,494]];
 for(const [k,c] of unityWhitespace.cases.entries()){
  const f=structuredClone(c),p=make(f);assert.ok(p?.current(),String(c.ordinal));
  assert.deepEqual(p.entries.map(e=>e.operatorIndex),expected[k]);assert.deepEqual(p.foreign.map(e=>e.text),[':']);assert.equal(p.paintAuthority,false);assert.equal(p.saveAuthority,false);
  const first=p.entries[0],second=p.entries[1],gap=[first.selectedBounds[2],first.selectedBounds[1],second.selectedBounds[0],first.selectedBounds[3]];
  assert.ok(gap[2]>gap[0]);assert.ok(!p.entries.some(e=>e.selectedBounds[0]<gap[2]&&e.selectedBounds[2]>gap[0]));
  const changed=structuredClone(c);changed.raw.push({str:'X',transform:[12,0,0,12,gap[0]+.2,f.box.y],width:Math.min(.5,gap[2]-gap[0]-.3),height:12,hasEOL:false});assert.equal(make(changed),null);
  const noWhitespace=structuredClone(c);const a=noWhitespace.rows.find(r=>r.i===expected[k][0]),b=noWhitespace.rows.find(r=>r.i===expected[k][1]);a.text=a.text.trimEnd();b.text=b.text.trimStart();assert.equal(make(noWhitespace),null);
  f.raw.push(changed.raw.at(-1));assert.equal(p.current(),false);f.raw.pop();assert.equal(p.current(),false);
 }
});

test('selected-delta refusal retains exact first private cell and reports closed source-plane classes without admitting it',async()=>{
 const {ordinarySelectedDeltaObservation}=await import('../src/pdf-local-multiline-preview.mjs');
 const w=20,h=8,mounted=new Uint8ClampedArray(w*h*4).fill(255),clean=mounted.slice(),host=mounted.slice(),index=(3*w+6)*4;
 mounted.set([0,0,0,255],index);host.set([0,0,0,255],index);
 const holds=[],args={mounted,clean,host,width:w,height:h,supports:[[5,1,14,6]],selectedShows:[[7,2,13,5]],foreign:[],onHold:(reason,cell)=>holds.push({reason,cell})};
 assert.equal(projectOrdinarySharedSelectedClean(args),null);assert.deepEqual(holds,[{reason:'selected-delta',cell:{x:6,y:3}}]);
 const base={cell:holds[0].cell,mounted,clean,width:w,height:h,fullShows:[[5,2,13,5]]};
 assert.deepEqual(ordinarySelectedDeltaObservation({...base,fullTextMarkFree:mounted.slice()}),['selected-delta-full-show-envelope','selected-delta-text-plane-retained']);
 assert.deepEqual(ordinarySelectedDeltaObservation({...base,fullShows:[[7,2,13,5]],fullTextMarkFree:clean.slice()}),['selected-delta-outside-full-show-envelope','selected-delta-text-plane-clean']);
 const altered=mounted.slice();altered[index]=128;
 assert.deepEqual(ordinarySelectedDeltaObservation({...base,fullTextMarkFree:altered}),['selected-delta-full-show-envelope','selected-delta-text-plane-other']);
 assert.deepEqual(ordinarySelectedDeltaObservation(base),['selected-delta-full-show-envelope','selected-delta-text-plane-unavailable']);
 assert.deepEqual(ordinarySelectedDeltaObservation({...base,cell:{x:-1,y:3}}),[]);
});

test('real recorded shared SHOW owner proceeds through the production optional trademark admission without TypeError',async()=>{
 const {readFileSync}=await import('node:fs');
 const raw=structuredClone(fixture.cases[0]),partial=make(raw);assert.ok(partial?.current());
 const code=readFileSync(new URL('../src/pdf-local-multiline-preview.mjs',import.meta.url),'utf8');
 const start=code.indexOf('const trademarkMarker='),end=code.indexOf('const markerOwner=',start),branch=code.slice(end).match(/if\(trademarkMarker[^\n]+\)\{/u)?.[0];assert.ok(start>=0&&end>start&&branch);
 // Execute the exact production admission expression/branch with the real
 // recorded shared owner. No original reparse, geometry relaxation or
 // synthetic painter authority. A shared slice excludes a separate marker.
 const run=new Function('ordinaryScene','membership','partialShared','trailingUrl','ordinarySourceTrademarkMarker','orig','translated','items','trace','rawLines','groups','current',code.slice(start,end)+branch+"return 'marker-current';}return 'source-lines-current';");
 let called=0;const resolve=()=>{called++;return {current:()=>true};},args=[resolve,'source','target',raw.raw,{out:raw.rows},[],[],()=>partial.current()];
 assert.equal(run({}, {current:()=>true},true,null,...args),'source-lines-current');assert.equal(called,0);
 assert.equal(run({}, {current:()=>true},false,{},...args),'source-lines-current');assert.equal(called,0);
 assert.equal(run({}, {current:()=>false},false,null,...args),'source-lines-current');assert.equal(called,0);
 assert.equal(run({}, {current:()=>true},false,null,...args),'marker-current');assert.equal(called,1);
});
