import test from 'node:test';
import assert from 'node:assert/strict';
import {planReviewedRoleTargetFlow,reviewedDamagedCarrierRowsForPlan,proveReviewedDamagedVisibleNativeSequence,readReviewedDamagedLogicalRolePreviewHost,readReviewedDamagedLogicalRoleHost,verifyReviewedDamagedLogicalRoleCarrierReopen} from '../src/native-logical-role-physical-candidate.mjs';
import {proveNativeLogicalRoleRenderScale,proveNativeLogicalRoleSourceInkRenderScale,proveNativeReviewedDamagedCompositorScale,proveNativeParagraphRenderScale} from '../src/native-paragraph-physical-runtime.mjs';
const line=(scope=[0,0,100,20])=>({scope,placement:{x:scope[0],y:scope[1]+5,size:12},ink:'#000000',traits:{bold:false,italic:false}});
const measure=(text,size)=>({width:text.length*size,left:0,right:text.length*size,ascent:size*.7,descent:size*.1,carrier:text.length*size});
test('complete reviewed target fits only measured owned scopes with exact lossless flow',()=>{
 const g={ordinal:0,target:'測試內容',lines:[line()]},p=planReviewedRoleTargetFlow([g],measure);
 assert.ok(p);assert.equal(p.rows.map(r=>r.localized).join(''),g.target);assert.ok(p.rows.every(r=>r.placement.size>0));
 for(const groups of [[{...g,lines:[line([0,0,1,20])]}],[{...g,lines:[{...line(),ink:'#ff0000'}]}],[g,{...g,ordinal:1}],[{...g,lines:[{...line(),placement:{x:0,y:5,size:0}}]}]])assert.equal(planReviewedRoleTargetFlow(groups,measure),null);const small=planReviewedRoleTargetFlow([{...g,lines:[{...line(),placement:{x:0,y:5,size:7}}]}],measure);assert.equal(small.rows[0].placement.size,7);const narrow=planReviewedRoleTargetFlow([{...g,lines:[line([0,0,8,20])]}],measure);assert.ok(narrow.rows[0].placement.size>0&&narrow.rows[0].placement.size<8);assert.equal(narrow.rows[0].localized,g.target);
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
 const reasons=[];assert.equal(proveNativeLogicalRoleSourceInkRenderScale(g,['#2c2e35'],r=>reasons.push(r)),null);assert.equal(reasons.at(-1),'source-ink-mixture');
 for(const [kind,mutate] of [['source',v=>v.ink(v.original,30,20)],['target',v=>{v.ink(v.expected,30,20);v.ink(v.candidate,30,20);}],['carrier',v=>v.ink(v.candidate,30,20)],['multiple',v=>{v.ink(v.original,30,20);v.ink(v.expected,30,20);v.ink(v.candidate,30,20);}]]){
  const exterior=make();mutate(exterior);let diagnostic;assert.equal(proveNativeLogicalRoleSourceInkRenderScale(exterior,['#0059ab'],(r,d)=>{reasons.push(r);diagnostic=d;}),null);assert.equal(reasons.at(-1),'exterior-'+kind);
  for(const name of ['source','target','carrier'])assert.deepEqual(diagnostic[name],{exterior:kind===name||kind==='multiple'&&name!=='carrier'?1:0,protectedPixels:0,maxDistance:kind===name||kind==='multiple'&&name!=='carrier'?6:0});
 }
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
test('actual Type3 carrier all ten reviewed headings preserve exact whitespace fragments and independent position',async()=>{
 const {PDFDocument,PDFName,StandardFonts}=await import('pdf-lib'),{getDocument,VerbosityLevel}=await import('pdfjs-dist/legacy/build/pdf.mjs'),{appendDisplayScopedPageCarriers}=await import('../src/pdf-native-chinese-carrier.mjs'),{reviewedLogicalRolePins,reviewedLogicalRoleTargets}=await import('../src/logical-role-source-pins.mjs'),{proveNativeLogicalRoleCarrierSequence}=await import('../src/native-logical-role-physical-candidate.mjs');
 const N=PDFName.of,sha=async b=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',b)),v=>v.toString(16).padStart(2,'0')).join('');
 const pins=reviewedLogicalRolePins.filter(p=>p.members.length===1&&p.role.endsWith('-heading')),groups=new Map();
 for(const p of pins){const k=p.edition+':'+p.page;groups.set(k,[...(groups.get(k)??[]),p]);}
 assert.equal(pins.length,10);assert.equal(groups.size,8);
 const read=async data=>{const task=getDocument({data:new Uint8Array(data),disableFontFace:false,useSystemFonts:false,isEvalSupported:false,verbosity:VerbosityLevel.ERRORS});try{
  const pg=await(await task.promise).getPage(1),raw=(await pg.getTextContent()).items.filter(i=>typeof i.str==='string'&&i.str.length>0);
  const map=i=>[i.str,i.transform,i.width,i.height];return {rawItems:raw.map(map),items:raw.filter(i=>i.str.trim()).map(map)};
 }finally{await task.destroy();}};
 let oldRedPages=0,newGreenRows=0,rejections=0;
 for(const wide of [true,false])for(const list of groups.values()){
  const doc=await PDFDocument.create(),page=doc.addPage([600,120]),font=await doc.embedFont(StandardFonts.Helvetica);page.drawText('Original',{x:50,y:95,size:8,font});
  const cleanBytes=await doc.save({useObjectStreams:false}),clean=await read(cleanBytes),rows=list.map((p,i)=>({box:[0,5+i*30,550,30+i*30],localized:reviewedLogicalRoleTargets[p.targetSHA],placement:{x:5,y:15+i*30,size:8},measure:ch=>wide?.8:ch===' '?.224:/[0-9.]/u.test(ch)?.56:1}));
  const bytes=await appendDisplayScopedPageCarriers({visiblePdf:cleanBytes,visibleSha:await sha(cleanBytes),pageNumber:1,displayRotation:0,rows});
  assert.ok(bytes);const final=await read(bytes),oldItems=final.items.slice(clean.items.length);
  const oldRed=oldItems.length!==rows.length||oldItems.some((v,i)=>v[0]!==rows[i].localized);assert.equal(oldRed,wide);if(oldRed)oldRedPages++;
  assert.ok(proveNativeLogicalRoleCarrierSequence(clean,clean,final,rows));newGreenRows+=rows.length;
  const first=clean.rawItems.length,space=final.rawItems.findIndex((item,i)=>i>=first&&item[0]===' ');
  if(wide&&space>=0){
   const clone=()=>structuredClone(final),mutations=[
    [f=>f.rawItems.splice(space,1),'carrier-text'],
    [f=>{f.rawItems[space][1][4]+=.5;},'carrier-fragment-position'],
    [f=>{f.rawItems[space][2]+=.5;},'carrier-fragment-advance'],
    [f=>f.rawItems.splice(space,0,structuredClone(f.rawItems[space])),'carrier-text'],
    [f=>{f.rawItems[0][1][4]+=.5;},'original-native-changed'],
    [f=>f.rawItems.push(structuredClone(f.rawItems.at(-1))),'carrier-extra']
   ];
   for(const [mutate,reason] of mutations){const bad=clone(),reasons=[];mutate(bad);bad.items=bad.rawItems.filter(item=>item[0].trim());assert.equal(proveNativeLogicalRoleCarrierSequence(clean,clean,bad,rows,r=>reasons.push(r)),false);assert.equal(reasons.at(-1),reason);rejections++;}
  }
 }
 assert.equal(oldRedPages,8);assert.equal(newGreenRows,20);assert.equal(rejections,48);
});

test('bounded reviewed flow recovery preserves whitespace and protected atoms when maximal prefix strands the next line',()=>{
 const {target,lines}={target:'甲乙丙丁 Food 戊己',lines:[line([0,0,34,20]),line([0,25,100,45])]};
 const g={ordinal:9,target,lines},plan=planReviewedRoleTargetFlow([g],measure);
 assert.ok(plan);assert.equal(plan.rows.map(r=>r.localized).join(''),target);
 assert.equal(plan.rows[0].localized,'甲乙丙');assert.equal(plan.rows[1].localized,'丁 Food 戊己');
 assert.deepEqual(plan.rows.map(r=>r.box),lines.map(l=>l.scope));
 assert.ok(plan.rows.every(r=>r.localized.trim()===r.localized&&r.placement.size>=8&&r.placement.x===.75));
 const fallback=planReviewedRoleTargetFlow([{...g,lines:[lines[0],line([0,25,20,45])]}],measure);assert.ok(fallback.rows.some(r=>r.placement.size<8));assert.equal(fallback.rows.map(r=>r.localized).join(''),target);assert.equal(planReviewedRoleTargetFlow([{...g,lines:[lines[0],line([0,25,20,45])]}],()=>({width:1000,left:0,right:1000,ascent:1,descent:1,carrier:1000})),null);
 assert.equal(planReviewedRoleTargetFlow([{...g,lines:[lines[0],{...lines[1],scope:[0,15,100,35]}]}],measure),null);
 assert.equal(planReviewedRoleTargetFlow([{...g,target:'甲乙丙丁 100 mm 戊己'}],()=>({width:0,left:0,right:0,ascent:NaN,descent:0,carrier:0})),null);
});

test('separate exact authored compositor pixel witness retains every old foreground/exterior/source gate',()=>{
 const w=40,h=30,frame=()=>({w,h,pixels:new Uint8ClampedArray(w*h*4).fill(255),point:(x,y)=>[x,y]});
 const make=()=>{const original=frame(),clean=frame(),expected=frame(),candidate=frame(),visible=frame(),mask=frame();
  const pixel=(f,x,y,rgb)=>f.pixels.set(rgb,(y*w+x)*4);
  for(let y=3;y<8;y++)for(let x=4;x<9;x++)pixel(original,x,y,[44,46,53]);
  for(let y=3;y<8;y++)for(let x=12;x<17;x++){
   const color=x===12?[168,169,170]:[44,46,53];
   for(const f of [expected,candidate,visible])pixel(f,x,y,color);
   pixel(mask,x,y,x===12?[160,160,160]:[0,0,0]);
  }
  return {original,clean,expected,candidate,visible,mask,scopes:[[2,2,25,15]],protectedSource:[[20,2,24,15]],used:[true],pixel};
 };
 const first=make();assert.equal(proveNativeLogicalRoleSourceInkRenderScale(first,['#2c2e35']),null);
 const run=v=>proveNativeReviewedDamagedCompositorScale(v,['#2c2e35'],{visible:v.visible,mask:v.mask});
 assert.deepEqual(run(first)?.added,[20]);assert.deepEqual(run(first)?.written,[25]);
 for(const mutate of [
  v=>v.pixel(v.visible,12,3,[167,169,170]),
  v=>v.pixel(v.expected,12,3,[167,169,170]),
  v=>v.pixel(v.mask,12,3,[255,255,255]),
  v=>v.pixel(v.mask,12,3,[160,161,160]),
  v=>v.pixel(v.mask,30,20,[1,1,1]),
  v=>{for(const f of [v.expected,v.candidate,v.visible,v.mask])v.pixel(f,21,3,[0,0,0]);},
  v=>{for(const f of [v.expected,v.candidate,v.visible,v.mask])v.pixel(f,30,20,[0,0,0]);},
  v=>v.pixel(v.original,4,3,[0,80,90]),
  v=>{v.mask=v.expected;},
  v=>{v.visible=v.candidate;},
  v=>{v.mask.pixels[3]=254;},
  v=>{for(let y=3;y<8;y++)for(let x=12;x<17;x++)v.pixel(v.mask,x,y,[64,64,64]);}
 ]){const v=make();mutate(v);assert.equal(run(v),null);}
});

test('reviewed fixed native byte admission rejects grouped typed/backing overrides before access',async()=>{
 const {reviewedFixedBytes,copyReviewedFixedBytes,equalReviewedFixedBytes}=await import('../src/native-reviewed-fixed-bytes.mjs');
 const typed=['buffer','length','byteLength','byteOffset','slice','subarray','some','every','set','constructor',Symbol.iterator],backing=['byteLength','maxByteLength','resizable','detached','slice','resize','transfer','transferToFixedLength','constructor',Symbol.iterator];
 for(const clamped of [false,true]){
  const Type=clamped?Uint8ClampedArray:Uint8Array;
  for(const [isBacking,keys] of [[false,typed],[true,backing]])for(const k of keys){const bytes=new Type([1,2,3]);let calls=0;const object=isBacking?bytes.buffer:bytes;Object.defineProperty(object,k,{configurable:true,get(){calls++;throw Error('must not invoke');}});
   assert.equal(reviewedFixedBytes(bytes,clamped),false);assert.throws(()=>copyReviewedFixedBytes(bytes,clamped));assert.equal(calls,0);
  }
 }
 const clean=new Uint8Array([1,2,3]),copy=copyReviewedFixedBytes(clean);assert.notEqual(clean.buffer,copy.buffer);assert.equal(equalReviewedFixedBytes(clean,copy),true);
});

test('reviewed damaged carrier stores full group once and only actual used fragments per line',()=>{
 const g={ordinal:3,target:'完整中文',targetSHA:'a'.repeat(64),lines:[line([0,0,100,20]),line([0,21,100,41]),line([0,42,100,62])]},p={rows:[{ordinal:3,box:g.lines[0].scope,localized:'完整'},{ordinal:3,box:g.lines[1].scope,localized:'中文'}],slots:g.lines.map((l,i)=>({scope:l.scope,ink:l.ink,used:i<2}))};
 const out=reviewedDamagedCarrierRowsForPlan([g],p);assert.deepEqual(out?.rows.map(r=>[r.translation,r.used]),[['完整',true],['中文',true],[null,false]]);assert.deepEqual(out?.groups,[{ordinal:3,target:'完整中文',targetSHA:g.targetSHA}]);
 assert.equal(reviewedDamagedCarrierRowsForPlan([g],{...p,rows:p.rows.map(r=>({...r,localized:g.target}))}),null);
 assert.equal(reviewedDamagedCarrierRowsForPlan([g],{...p,rows:[...p.rows,{ordinal:3,box:g.lines[2].scope,localized:g.target}]}),null);
 assert.equal(reviewedDamagedCarrierRowsForPlan([g],{...p,slots:p.slots.map(s=>({...s,used:true}))}),null);
});

test('reviewed fixed byte equality compares every aligned word, unaligned byte and tail',async()=>{
 const {equalReviewedFixedBytes}=await import('../src/native-reviewed-fixed-bytes.mjs');let checked=0;
 for(let n=0;n<80;n++)for(let offset=0;offset<4;offset++){const a=new Uint8Array(n+4).subarray(offset,offset+n),b=new Uint8Array(n+4).subarray(offset,offset+n);assert.equal(equalReviewedFixedBytes(a,b),true);for(let i=0;i<n;i++){b[i]=1;assert.equal(equalReviewedFixedBytes(a,b),false);b[i]=0;checked++;}}
 assert.equal(checked,12640);
});
test('reviewed emphasized target is one indivisible atom and measured with actual span traits',()=>{
 const span='完整中文',g={ordinal:1,target:span+'測試內文',emphasis:{span},lines:[line([0,0,100,20]),line([0,21,100,41])]},seen=[];
 const p=planReviewedRoleTargetFlow([g],(text,size,tr,segments)=>{seen.push(segments);return measure(text,size);});
 assert.ok(p);assert.equal(p.rows.map(r=>r.localized).join(''),g.target);assert.equal(p.rows.filter(r=>r.localized.includes(span)).length,1);assert.ok(seen.some(s=>s?.some(r=>r.text===span&&r.traits.bold===true)));
});


test('generic damaged join requires exact private prepared host doc/source; copied raw carrier and same original second doc denied',async()=>{
 const {readReviewedGenericWorkerJoinParts,readReviewedGenericWorkerSamePageLayers}=await import('../src/native-generic-stamped-page-verification.mjs');
 const source=new Uint8Array([1,2,3]),docA={fileDigest:'0'.repeat(64)},docB={fileDigest:docA.fileDigest},fake=Object.freeze({role:'reviewed-damaged-logical-carrier',binding:Object.freeze({pageNumber:1,sourceSha:docA.fileDigest,finalSha:'1'.repeat(64),scopes:Object.freeze([[1,2,3,4]])}),current:()=>true,read:()=>source});
 for(const t of [fake,{...fake},null,{},Object.freeze({hosts:[fake]})]){assert.equal(readReviewedGenericWorkerJoinParts(t,source,docA),null);assert.equal(readReviewedGenericWorkerSamePageLayers(t,source,1,docA),null);}
 const code=await (await import('node:fs/promises')).readFile(new URL('../src/native-generic-stamped-page-verification.mjs',import.meta.url),'utf8'),start=code.indexOf('export function readReviewedGenericWorkerJoinParts('),end=code.indexOf('// Join exact previously proved worker layers',start);
 assert.ok(start>=0&&end>start);
 // Controlled two-private-reader seam only; no real carrier minted here.
 const a=Object.freeze({}),b=Object.freeze({}),carrier=Object.freeze({}),state={a:true,b:true,host:true},viewA={current:()=>state.a,pages:[1]},viewB={current:()=>state.b,pages:[2],readParts:()=>['exact'],readClean:()=>source,readFinal:()=>source},single=(h,s)=>h===a&&s===source?viewA:null,damaged=(h,s)=>h===carrier&&s===source?viewB:null,bind=(h,d,s)=>state.host&&h===b&&d===docA&&s===source?carrier:null;
 const route=new Function('readReviewedWorkerJoinParts','readReviewedDamagedLogicalRoleJoinParts','readReviewedWorkerSamePageLayers','readReviewedDamagedLogicalRoleSamePageLayers','readReviewedDamagedHostBoundCarrier','readReviewedDamagedHostBoundCarriers','dense',code.slice(start,end).replaceAll('export function','function')+'return {readReviewedGenericWorkerJoinParts,readReviewedGenericWorkerSamePageLayers};')(single,damaged,(h,s,p)=>p===1?single(h,s):null,(h,s,p)=>p===2?damaged(h,s):null,bind,()=>null,Array.isArray);
 assert.equal(route.readReviewedGenericWorkerJoinParts(a,source),viewA);
 const joined=route.readReviewedGenericWorkerJoinParts(b,source,docA),samePage=route.readReviewedGenericWorkerSamePageLayers(b,source,2,docA);
 assert.ok(joined?.current()&&samePage?.current());assert.deepEqual(joined.readParts(),['exact']);assert.equal(samePage.readClean(),source);
 assert.equal(route.readReviewedGenericWorkerSamePageLayers(a,source,1),viewA);
 assert.equal(route.readReviewedGenericWorkerJoinParts(b,source.slice(),docA),null);assert.equal(route.readReviewedGenericWorkerJoinParts(b,source,docB),null);assert.equal(route.readReviewedGenericWorkerJoinParts(carrier,source,docA),null);assert.equal(route.readReviewedGenericWorkerJoinParts(b,source),null);assert.equal(route.readReviewedGenericWorkerSamePageLayers(b,source,2,docB),null);assert.equal(route.readReviewedGenericWorkerSamePageLayers(b,source,1,docA),null);
 state.host=false;assert.equal(joined.readParts(),null);assert.equal(samePage.readFinal(),null);state.host=true;assert.equal(joined.current(),false);assert.equal(samePage.current(),false);
 const ambiguous=new Function('readReviewedWorkerJoinParts','readReviewedDamagedLogicalRoleJoinParts','readReviewedDamagedHostBoundCarrier','readReviewedDamagedHostBoundCarriers',code.slice(start,code.indexOf('export function readReviewedGenericWorkerSamePageLayers',start)).replace('export function','function')+'return readReviewedGenericWorkerJoinParts;')(()=>viewA,()=>viewA,()=>carrier,()=>null);
 assert.equal(ambiguous(a,source,docA),null);
});

test('complete genuine damaged collection reads every unique sorted page, rejects subset/foreign/stale and cannot masquerade as same-page host',async()=>{
 const code=await (await import('node:fs/promises')).readFile(new URL('../src/native-generic-stamped-page-verification.mjs',import.meta.url),'utf8'),start=code.indexOf('export function readReviewedGenericWorkerJoinParts('),end=code.indexOf('// Join exact previously proved worker layers',start);
 const doc={},foreign={},source=new Uint8Array([1]),host={},carriers=Object.freeze([{},{}]),views=carriers.map((_,i)=>({role:'reviewed-damaged-logical-carrier',sourceSHA:'0'.repeat(64),pages:[i+1],current:()=>true,readParts:()=>[{page:i+1}]}));let current=carriers,active=true;
 const bind=(h,d,s)=>active&&h===host&&d===doc&&s===source?Object.freeze(current.slice()):null,read=(h,s)=>s===source?views[carriers.indexOf(h)]??null:null;
 const route=new Function('readReviewedWorkerJoinParts','readReviewedDamagedLogicalRoleJoinParts','readReviewedWorkerSamePageLayers','readReviewedDamagedLogicalRoleSamePageLayers','readReviewedDamagedHostBoundCarrier','readReviewedDamagedHostBoundCarriers','dense',code.slice(start,end).replaceAll('export function','function')+'return {readReviewedGenericWorkerJoinParts,readReviewedGenericWorkerSamePageLayers};')(()=>null,read,()=>null,()=>null,()=>null,bind,Array.isArray);
 const view=route.readReviewedGenericWorkerJoinParts(host,source,doc);assert.ok(view?.current());assert.deepEqual(view.pages,[1,2]);assert.deepEqual(view.readParts(),[{page:1},{page:2}]);
 assert.equal(route.readReviewedGenericWorkerJoinParts(host,source,foreign),null);assert.equal(route.readReviewedGenericWorkerJoinParts(host,source.slice(),doc),null);assert.equal(route.readReviewedGenericWorkerJoinParts(carriers,source,doc),null);assert.equal(route.readReviewedGenericWorkerSamePageLayers(host,source,1,doc),null);
 current=Object.freeze([carriers[0]]);assert.equal(view.readParts(),null);assert.equal(route.readReviewedGenericWorkerJoinParts(host,source,doc),null);current=carriers;assert.equal(view.current(),false);
 current=Object.freeze([carriers[1],carriers[0]]);assert.equal(route.readReviewedGenericWorkerJoinParts(host,source,doc),null);
 current=Object.freeze([carriers[0],carriers[0]]);assert.equal(route.readReviewedGenericWorkerJoinParts(host,source,doc),null);
 current=carriers;views[1].readParts=()=>[];const incomplete=route.readReviewedGenericWorkerJoinParts(host,source,doc);assert.ok(incomplete?.current());assert.equal(incomplete.readParts(),null);views[1].readParts=()=>[{page:2}];assert.equal(incomplete.current(),false);
});

test('display-only native transcript requires two independent exact visible readings, never searchable additions',async()=>{
 const frame=()=>{const rawItems=[['original',[12,0,0,12,1,2],10,12],[' ',[12,0,0,12,11,2],3,12]];return {rawItems,items:rawItems.filter(i=>i[0].trim())};};
 const clean=frame(),visible=frame(),repeat=frame();
 assert.equal(proveReviewedDamagedVisibleNativeSequence(clean,visible,repeat),true);
 assert.equal(proveReviewedDamagedVisibleNativeSequence(clean,visible,visible),false);
 repeat.rawItems[0][1][4]++;assert.equal(proveReviewedDamagedVisibleNativeSequence(clean,visible,repeat),false);
 const added=frame();added.rawItems.push(['中文',[12,0,0,12,20,2],24,12]);added.items=added.rawItems.filter(i=>i[0].trim());assert.equal(proveReviewedDamagedVisibleNativeSequence(clean,visible,added),false);
 const fake={binding:{previewOnly:true,displayScale:1,saveAuthority:false}};assert.equal(readReviewedDamagedLogicalRolePreviewHost(fake,new Uint8Array()),null);assert.equal(readReviewedDamagedLogicalRoleHost(fake,new Uint8Array()),null);assert.equal(await verifyReviewedDamagedLogicalRoleCarrierReopen({token:fake,source:new Uint8Array(),output:new Uint8Array()}),false);
});
test('actual direct host dispatch bypasses searchable carrier and all-scale loop only for display-only path',async()=>{
 const {readFile}=await import('node:fs/promises'),physical=await readFile(new URL('../src/native-logical-role-physical-candidate.mjs',import.meta.url),'utf8'),host=await readFile(new URL('../src/native-reviewed-damaged-host.mjs',import.meta.url),'utf8'),layout=await readFile(new URL('../src/layout.mjs',import.meta.url),'utf8');
 assert.match(layout,/damageDirect\?damagedIntent\.preparePreview:damagedIntent\.prepare/);
 assert.match(physical,/const final=previewOnly\?null:await appendDisplayScopedPageCarriers/);
 assert.match(physical,/previewOnly\?\[\['default',false\]\]/);
 assert.match(physical,/previewOnly\?\[displayScale\]:damagedScales/);
 assert.match(physical,/damagedPreviews\.set\(token/);
 assert.match(host,/\(previewOnly\?preparedPreviews:preparedHosts\)\.set/);
 assert.match(host,/saveReviewedDamagedHost[\s\S]*?!preparedHosts\.has\(prepared\)/);
});

import {mergeReviewedDamagedPreviewPixels} from '../src/native-reviewed-damaged-host.mjs';
test('visible damaged delta preserves ordinary pixels and holds any prior owner or protected overlap',()=>{
 const original=new Uint8Array(16).fill(255),base=original.slice(),visible=original.slice();base.set([12,34,56,255],0);visible.set([80,90,100,255],8);
 const proof=mergeReviewedDamagedPreviewPixels(original,base,visible,4,1,[[0,0,1,1]]);assert.ok(proof);assert.equal(proof.changed,1);assert.deepEqual([...proof.merged],[12,34,56,255,255,255,255,255,80,90,100,255,255,255,255,255]);
 assert.equal(mergeReviewedDamagedPreviewPixels(original,base,visible,4,1,[[2,0,3,1]]),null);
 const conflict=base.slice();conflict[8]=0;assert.equal(mergeReviewedDamagedPreviewPixels(original,conflict,visible,4,1,[]),null);
 assert.equal(mergeReviewedDamagedPreviewPixels(original,base,original,4,1,[]),null);
 assert.equal(mergeReviewedDamagedPreviewPixels(original,base,visible,4,1,[[2.9,0,3.5,1]]),null);
 // Pixel 2 is still original blank in C, but the adjacent prior owner
 // at pixel 1 has a one-pixel protection halo containing pixel 2.
 assert.ok(mergeReviewedDamagedPreviewPixels(original,base,visible,4,1,[[1,0,2,1]]));
 assert.equal(mergeReviewedDamagedPreviewPixels(original,base,visible,4,1,[[0,0,3,1]]),null);
});

test('retained visual prior plate snapshots before callbacks and stops the first observed mutation without invoking restoring callback',async()=>{
 const {readFile}=await import('node:fs/promises'),{reviewedFixedBytes,copyReviewedFixedBytes,equalReviewedFixedBytes}=await import('../src/native-reviewed-fixed-bytes.mjs');
 const text=await readFile(new URL('../src/native-reviewed-damaged-host.mjs',import.meta.url),'utf8'),a=text.indexOf('export async function mergeReviewedDamagedHostPreview('),b=text.indexOf('export async function saveReviewedDamagedHost(',a);assert.ok(a>=0&&b>a);
 const A=new Uint8ClampedArray(4).fill(255),C=A.slice();let calls=0,created=0,restored=0;
 const canvas=p=>({width:1,height:1,getContext:()=>({getImageData:()=>({data:p.slice()})})});
 const prepared={current:()=>{if(++calls===1)C[0]=7;return true;},host:{read:()=>new Uint8Array(1),binding:{displayScale:1}}};
 const merge=new Function('preparedPreviews','exactArray','snapshotArray','arrayCurrent','reviewedFixedBytes','copyReviewedFixedBytes','equalReviewedFixedBytes','prepareReviewedSingletonHostRasterContext',text.slice(a,b).replace('export async function','async function')+'\nreturn mergeReviewedDamagedHostPreview;')(new WeakSet([prepared]),Array.isArray,x=>x.slice(),(x,y)=>x.length===y.length&&x.every((v,i)=>v===y[i]),reviewedFixedBytes,copyReviewedFixedBytes,equalReviewedFixedBytes,()=>false);
 await assert.rejects(merge({prepared,before:canvas(A),after:canvas(C),viewport:{scale:1,transform:[1,0,0,1,0,0]},protectedBoxes:[],current:()=>{C[0]=255;restored++;return true;},createCanvas:()=>{created++;return {width:1,height:1};}}),/damaged-preview-prior-frame-drift/);
 assert.equal(created,0);assert.equal(restored,0);assert.equal(calls,1);
 C[0]=255;prepared.current=()=>{C[0]=9;throw Error('callback');};
 await assert.rejects(merge({prepared,before:canvas(A),after:canvas(C),viewport:{scale:1,transform:[1,0,0,1,0,0]},protectedBoxes:[],current:()=>{restored++;return true;},createCanvas:()=>{created++;return {width:1,height:1};}}),/damaged-preview-prior-frame-drift/);
 assert.equal(created,0);assert.equal(restored,0);
});

test('retained damaged preview includes all prior protected visual footprints and checks existing owners on merged plate',async()=>{
 const {readFile}=await import('node:fs/promises'),layout=await readFile(new URL('../src/layout.mjs',import.meta.url),'utf8'),host=await readFile(new URL('../src/native-reviewed-damaged-host.mjs',import.meta.url),'utf8');
 const a=layout.indexOf('const retainedPreviewHardBoxes='),b=layout.indexOf('const retainedPreviewProtectedCurrent=',a);assert.ok(a>=0&&b>a);const block=layout.slice(a,b);
 for(const role of ['stampedRegions','nativeRegion.placements','protectedPaint:nativeRegion.protectedPaint','displayRows','compositeProtected','directProtectedHalos','fo13PageRasters:fo13Page?fo13PageRasters:[]','mixedScopes:displayPage?.mixedScopes','scoped','scopedRanges:scopedDirect?.ranges','fo17CompactProtectedBand()','dualBomProtectedBand()'])assert.ok(block.includes(role),role);
 const {collectReviewedPreviewHardFootprints}=await import('../src/native-reviewed-damaged-host.mjs');
 const raw=n=>[n,n,n+1,n+1],physical=(q,pad=0)=>[q[0]-pad,q[1]-pad,q[2]+pad,q[3]+pad],fixtures={stampedRegions:[raw(1)],placements:[{boxes:[raw(4)]}],protectedPaint:[raw(7)],displayRows:[{scope:raw(100),protectedScope:raw(10)}],compositeProtected:[raw(13)],directProtectedHalos:[raw(16)],fo13PageRasters:[raw(19)],mixedScopes:[raw(22)],scoped:[{scope:raw(25)}],scopedRanges:[raw(28)],bands:[raw(31),raw(34)],physical};
 assert.deepEqual(collectReviewedPreviewHardFootprints(fixtures),[raw(1),raw(4),raw(7),raw(10),raw(13),physical(raw(16),1),raw(19),raw(22),raw(25),raw(28),raw(31),raw(34)]);
 assert.ok(layout.includes('const boxes=retainedPreviewHardBoxes();'));
 assert.ok(layout.includes('const retainedPreviewProtectedCurrent=()=>!displayRows.length||verifyProtectedOwners()'));
 assert.ok(layout.includes('postCommit:retainedPreviewProtectedCurrent'));
 assert.ok(host.includes('const priorProtected=postCommit();if(!frameCurrent()||priorProtected!==true){rollback();rollback=null;return held("post-commit");}'));
});

test('complete approved leading label transfers exact authored bold prefix only, never arbitrary punctuation or style',async()=>{
 const {matchReviewedLeadingLabelEmphasis,reviewedDamagedSemanticEmphasisSegments}=await import('../src/native-logical-role-page-omission.mjs');
 const {boundedSourceSHA256}=await import('../src/bounded-source-sha.mjs');
 const H=boundedSourceSHA256;
 const bold={ink:'#2c2e35',font:'Authored-Bold',bold:true,italic:false},plain={ink:'#2c2e35',font:'Authored-Regular',bold:false,italic:false};
 const source='Sample label: Complete text continues.',target='範例標籤：完整中文內容。';
 const good=()=>({originalSourceSHA:H(source),logicalSource:source,logicalSourceSHA:H(source),target,targetSHA:H(target),rawLines:['Sample label: Complete text','continues.'],lineRecords:[[{i:1,text:'Sample label:',eligible:true,style:{...bold}},{i:2,text:' Complete text',eligible:true,style:{...plain}}],[{i:3,text:'continues.',eligible:true,style:{...plain}}]]});
 const x=matchReviewedLeadingLabelEmphasis(good());assert.equal(x?.span,'範例標籤：');
 assert.deepEqual(reviewedDamagedSemanticEmphasisSegments(target,x,{bold:false,italic:false},plain.ink).map(s=>[s.text,s.traits.bold]),[['範例標籤：',true],['完整中文內容。',false]]);
 for(const mutate of [
  v=>v.originalSourceSHA='0'.repeat(64),v=>v.logicalSourceSHA='0'.repeat(64),v=>{v.logicalSource='Other label: Complete text continues.';v.logicalSourceSHA=H(v.logicalSource)},v=>v.targetSHA='0'.repeat(64),v=>v.rawLines[0]='Other label: Complete text',
  v=>v.lineRecords[0][0].text='Sample',v=>v.lineRecords[0][0].style.bold=false,
  v=>v.lineRecords[0][1].style.italic=true,v=>v.lineRecords[1][0].style.bold=true,
  v=>v.lineRecords[1][0].style.ink='#000000',v=>v.lineRecords[1][0].style.font='Foreign-Regular',
  v=>v.lineRecords[0][0].eligible=false,v=>v.lineRecords[1][0].i=2,
  v=>{v.target='範例標籤：另一標籤：內容。';v.targetSHA=H(v.target)},v=>{v.target='範例標籤：範例標籤';v.targetSHA=H(v.target+'：')},
  v=>{v.logicalSource='Sample label: Another: text';v.logicalSourceSHA=H(v.logicalSource)}
 ]){const v=good();mutate(v);assert.equal(matchReviewedLeadingLabelEmphasis(v),null);}
 const lig=good();lig.logicalSource='Office label: Complete text continues.';lig.logicalSourceSHA=H(lig.logicalSource);lig.rawLines[0]='Office label: Complete text';lig.originalSourceSHA=H(lig.rawLines.join(' '));lig.lineRecords[0][0].text='Oﬃce label:';
 assert.equal(matchReviewedLeadingLabelEmphasis(lig),null);lig.observedLigatureExpansion=true;assert.equal(matchReviewedLeadingLabelEmphasis(lig)?.span,'範例標籤：');
});

test('reviewed logical visible alphabet admits exact approved separator and quotation marks; ordinary alphabet unchanged',async()=>{
 const {reviewedLogicalVisibleGlyphSupported,scopedReviewedLogicalPunctuationCoverage}=await import('../src/pdf-native-chinese-carrier.mjs');
 const {reviewedReadingTargets}=await import('../src/reviewed-reconstructed-reading-pins.mjs');
 const {boundedSourceSHA256:H}=await import('../src/bounded-source-sha.mjs');
 const hashes=['1e151c655d545a712e78c0e734fc5ca0447e1bc36b53aad60212232af2eb30fa','6440a731b2977bbfda7080daeb394e19f4349dadcc3869361e1fba688991d064'];
 for(const h of hashes){const target=reviewedReadingTargets[h];assert.equal(H(target),h);assert.ok([...target].some(ch=>!reviewedLogicalVisibleGlyphSupported(ch,false)));assert.ok([...target].every(ch=>reviewedLogicalVisibleGlyphSupported(ch,true)));}
 for(const ch of ['*','�','\u0378','\n','\u202e','🧪','','||'])assert.equal(reviewedLogicalVisibleGlyphSupported(ch,true),false);
 const canvasFactory=mode=>(width,height)=>{let text='';const ctx={clearRect(){},fillText(t){text=t},getImageData(){const data=new Uint8ClampedArray(64*64*4);const at=mode==='tofu'?0:text==='|'?32:text==='「'?64:text==='」'?128:0;if(mode!=='blank')for(let i=at;i<at+24;i++)data[i*4+3]=255;return {data}}};return {width,height,getContext:()=>ctx};};
 assert.equal(scopedReviewedLogicalPunctuationCoverage(canvasFactory('good'),['|','「','」']),true);
 for(const mode of ['tofu','blank'])assert.equal(scopedReviewedLogicalPunctuationCoverage(canvasFactory(mode),['|','「','」']),false);
 assert.equal(scopedReviewedLogicalPunctuationCoverage(canvasFactory('good'),['|','|']),false);
 assert.equal(scopedReviewedLogicalPunctuationCoverage(canvasFactory('good'),['*']),false);
});

test('reviewed optical planning and painter share actual 4x rounded geometry and per-style occurrence advances',async()=>{
 const {measureReviewedLogicalRoleOpticalRow}=await import('../src/pdf-native-chinese-carrier.mjs');
 const {reviewedRoleOpticalFit}=await import('../src/native-logical-role-physical-candidate.mjs');
 const regular={bold:false,italic:false},bold={bold:true,italic:false},text='標籤：標記',segments=[{text:'標籤：',traits:bold,ink:'#2c2e35'},{text:'標記',traits:regular,ink:'#2c2e35'}];
 let measured=[];const context={font:'',measureText(s){measured.push(this.font);let width=[...s].reduce((n,ch)=>n+(ch==='標'&&this.font.startsWith('bold ')?37:32),0);return {width,actualBoundingBoxLeft:0,actualBoundingBoxRight:width,actualBoundingBoxAscent:30,actualBoundingBoxDescent:7};}};
 assert.equal(measureReviewedLogicalRoleOpticalRow({context,text,points:8,traits:regular,segments}),null);
 const m=measureReviewedLogicalRoleOpticalRow({context,text,points:8,traits:regular,segments,previewOnly:true});
 assert.ok(m);assert.equal(m.selectable,false);assert.equal(m.paintRuns.length,2);assert.equal(m.paintRuns[1].pen,101);assert.equal(m.actual.width,165);assert.ok(measured.every(f=>/32px/u.test(f)));
 const dims={width:m.actual.width/4,left:m.actual.actualBoundingBoxLeft/4,right:m.actual.actualBoundingBoxRight/4,ascent:m.actual.actualBoundingBoxAscent/4,descent:m.actual.actualBoundingBoxDescent/4,carrier:m.carrier};
 assert.equal(reviewedRoleOpticalFit([0,0,44,13],{x:.75,y:4},8,dims),true);
 const edge={...dims,width:42.12,right:42.12,carrier:42.12};assert.equal(reviewedRoleOpticalFit([0,0,43.49,13],{x:.75,y:4},8,edge),false);
 assert.equal(reviewedRoleOpticalFit([0,0,43.5,13],{x:.75,y:4},8,edge),true);
 assert.equal(measureReviewedLogicalRoleOpticalRow({context,text,points:8,traits:regular,segments:[{...segments[0],text:'丟失'},{...segments[1]}],previewOnly:true}),null);
});

test('reviewed damaged adaptive compositor proves independent source and target rows in both reflow directions',async()=>{
 const {proveReviewedDamagedAdaptiveCompositorScale:prove}=await import('../src/native-paragraph-physical-runtime.mjs');
 const w=90,h=80,frame=()=>({w,h,pixels:new Uint8ClampedArray(w*h*4).fill(255),point:(x,y)=>[x,y]}),color=[44,46,53];
 const make=(sourceCount,targetCount)=>{const original=frame(),clean=frame(),expected=frame(),candidate=frame(),visible=frame(),mask=frame(),sourceScopes=[],targetScopes=[],protectedSource=[[70,0,80,80]];
  const ink=(f,x,y,rgb)=>f.pixels.set(rgb,(y*w+x)*4);
  for(let i=0;i<sourceCount;i++){const q=[5,5+i*15,50,15+i*15];sourceScopes.push(q);for(let y=q[1]+2;y<q[1]+7;y++)for(let x=8;x<14;x++)ink(original,x,y,color);}
  for(let i=0;i<targetCount;i++){const q=[5,5+i*12,55,13+i*12];targetScopes.push(q);for(let y=q[1]+1;y<q[1]+6;y++)for(let x=22;x<28;x++){for(const f of [expected,candidate,visible])ink(f,x,y,color);ink(mask,x,y,[0,0,0]);}}
  return {original,clean,expected,candidate,visible,mask,sourceScopes,targetScopes,protectedSource,inks:sourceScopes.map(()=> '#2c2e35'),ink};
 };
 const run=v=>prove({original:v.original,clean:v.clean,expected:v.expected,candidate:v.candidate,sourceScopes:v.sourceScopes,targetScopes:v.targetScopes,protectedSource:v.protectedSource},v.inks,{visible:v.visible,mask:v.mask});
 for(const [a,b] of [[2,3],[3,2]]){const v=make(a,b),p=run(v);assert.ok(p);assert.equal(p.removed.length,a);assert.equal(p.added.length,b);assert.equal(p.exteriorChanged,0);assert.equal(p.protectedChanged,0);}
 for(const mutate of [
  v=>v.ink(v.original,58,30,color),v=>v.ink(v.candidate,72,10,color),v=>v.ink(v.visible,22,6,[0,0,0]),
  v=>v.ink(v.mask,22,6,[255,255,255]),v=>v.targetScopes.push(v.targetScopes[0]),v=>v.ink(v.clean,22,30,[250,250,250]),
  v=>{const i=(30*w+22)*4;for(const f of [v.original,v.clean,v.expected,v.candidate,v.visible,v.mask])f.pixels[i+3]=254;}
 ]){const v=make(2,3);mutate(v);assert.equal(run(v),null);}
});

test('adaptive source and target region union is exact, disjoint and never fills gaps',async()=>{
 const {unionReviewedDamagedRegions:union}=await import('../src/native-reviewed-damaged-host.mjs');
 const input=[[1,1,5,4],[3,2,7,6],[8,2,10,4]],out=union(input);assert.ok(out);
 const covered=(rs,x,y)=>rs.filter(([l,t,r,b])=>x>=l&&x<r&&y>=t&&y<b).length;
 for(let y=0;y<8;y++)for(let x=0;x<12;x++)assert.equal(covered(out,x,y),Number(covered(input,x,y)>0));
 assert.equal(union([[1,1,1,4]]),null);
});

test('private reviewed adaptive plan requires complete current owner and exact independently vacant frames',async()=>{
 const {readFile}=await import('node:fs/promises'),{planAdaptivePdfParagraph,prepareAdaptiveParagraphVacancy}=await import('../src/pdf-paragraph-reflow.mjs'),{equalReviewedFixedBytes}=await import('../src/native-reviewed-fixed-bytes.mjs'),{boundedSourceSHA256:sha}=await import('../src/bounded-source-sha.mjs');
 const code=await readFile(new URL('../src/native-logical-role-page-omission.mjs',import.meta.url),'utf8'),start=code.indexOf('export async function prepareReviewedDamagedAdaptivePaintPlan'),end=code.indexOf('// Exact private source style',start);assert.ok(start>=0&&end>start);
 const map=new WeakMap(),proofs=new WeakMap(),plans=new WeakMap(),same=(a,b)=>JSON.stringify(a)===JSON.stringify(b),freezePlain=o=>{if(o&&typeof o==='object'){for(const v of Object.values(o))freezePlain(v);Object.freeze(o);}return o;};
 const get=new Function('reviewedDamagedPaintInputs','proofs','reviewedDamagedAdaptivePlans','nativeReviewedDamagedPageOmissionCurrent','readReviewedVisiblePreviewFrameGeometry','prepareAdaptiveParagraphPixelOccupancy','prepareAdaptiveParagraphVacancy','planAdaptivePdfParagraph','equalReviewedFixedBytes','same','sha','freezePlain',code.slice(start,end).replaceAll('export ','')+'return {prepareReviewedDamagedAdaptivePaintPlan,reviewedDamagedAdaptivePaintPlanCurrent}')(map,proofs,plans,async(o,s)=>proofs.get(o)?.source===s&&proofs.get(o).valid,()=>null,()=>null,prepareAdaptiveParagraphVacancy,planAdaptivePdfParagraph,equalReviewedFixedBytes,same,sha,freezePlain);
 const w=100,h=120,frame=()=>({w,h,pixels:new Uint8ClampedArray(w*h*4).fill(255),point:(x,y)=>[x,h-y]}),make=()=>{
  const source=Uint8Array.of(1,2,3),omission={bytes:Uint8Array.of(4,5,6)},before=frame(),clean=frame(),page=[0,0,w,h],target='自然排列完整測試內容文字符號保留原始語意';
  const groups=freezePlain([{ordinal:0,target,targetSHA:sha(target),protectedSource:[[60,0,100,120]],lines:[line([5,70,49,85]),line([5,53,49,68])]}]);
  map.set(groups,{valid:true,result:omission,source,stamp:JSON.stringify(groups)});proofs.set(omission,{source,valid:true,reviewed:true,live:()=>true,sealedReviewedOutput:omission.bytes.slice()});
  const args={groups,omission,source,before,clean,page,measure:(text,size)=>({width:text.length*size*.45,left:0,right:text.length*size*.45,ascent:size*.8,descent:size*.15}),current:()=>true};return {args};
 };
 const {prepareReviewedDamagedAdaptivePaintPlan:prepare,reviewedDamagedAdaptivePaintPlanCurrent:current}=get;
 const x=make(),a=x.args;const plan=await prepare(a);assert.ok(plan);assert.equal(plan.rows.map(r=>r.localized).join(''),a.groups[0].target);assert.equal(plan.sourceScopes.length,2);assert.equal(plan.targetScopes.length,3);assert.ok(plan.targetScopes.every(q=>q[2]<60));assert.equal(current(plan,a.groups,a.omission,a.source),true);
 assert.equal(current({...plan},a.groups,a.omission,a.source),false);assert.equal(await prepare({...a,groups:[...a.groups]}),null);
 a.clean.pixels[0]=254;assert.equal(current(plan,a.groups,a.omission,a.source),false);a.clean.pixels[0]=255;assert.equal(current(plan,a.groups,a.omission,a.source),false);
 const y=make();assert.equal(await prepare({...y.args,current:()=>false}),null);
 const z=make();z.args.clean=z.args.before;assert.equal(await prepare(z.args),null);
});

test('direct Canvas independently renders three target rows, preserves two source rows and protected graphic pixels',async()=>{
 const {createCanvas}=await import('@napi-rs/canvas'),{proveReviewedDamagedDirectCanvas:prove}=await import('../src/native-logical-role-physical-candidate.mjs');
 const w=100,h=100,sourceScopes=[[5,70,60,85],[5,50,60,65]],targetScopes=[[5,70,60,85],[5,50,60,65],[5,30,60,45]],protectedSource=[[70,20,90,45]],point=(x,y)=>[x,h-y];
 const frame=source=>{const c=createCanvas(w,h),g=c.getContext('2d',{alpha:true,colorSpace:'srgb',willReadFrequently:true});g.fillStyle='white';g.fillRect(0,0,w,h);g.fillStyle='#ab6000';g.fillRect(75,60,8,8);if(source){g.fillStyle='#000000';g.font='12px sans-serif';g.fillText('ABC',9,26);g.fillText('XYZ',9,46);}
  const pixels=g.getImageData(0,0,w,h).data;c.width=c.height=1;return {w,h,pixels,point};};
 const tiles=()=>targetScopes.map((q,i)=>{const width=(q[2]-q[0])*4,height=(q[3]-q[1])*4,c=createCanvas(width,height),g=c.getContext('2d');g.font='40px "PingFang TC","Noto Sans CJK TC",sans-serif';g.fillStyle='#2c2e35';g.fillText(['完整','自然','排列'][i],8,45);const raw=g.getImageData(0,0,width,height).data,alpha=Uint8Array.from({length:width*height},(_,k)=>raw[k*4+3]);c.width=c.height=1;return {width,height,x:q[0],y:q[1],drawWidth:width/4,drawHeight:height/4,ink:'#2c2e35',alpha};});
 const make=()=>({original:frame(true),clean:frame(false),actualTiles:tiles(),independentTiles:tiles(),sourceScopes,targetScopes,sourceInks:['#000000','#000000'],protectedSource,createCanvas,current:()=>true});
 const input=make(),p=prove(input);assert.ok(p);assert.equal(p.proof.removed.length,2);assert.equal(p.proof.added.length,3);assert.equal(p.proof.protectedChanged,0);assert.equal(p.proof.exteriorChanged,0);assert.equal(p.saveAuthority,false);
 // Common wrong hue in every independently composited color frame
 // must not pass merely because their RGBA bytes mutually agree.
 const corrupt=(kind)=>(width,height)=>{const c=createCanvas(width,height),get=c.getContext.bind(c);c.getContext=(...args)=>{const g=get(...args);if(g.__reviewCorrupt)return g;g.__reviewCorrupt=true;const read=g.getImageData.bind(g);g.getImageData=(...q)=>{const data=read(...q);if(kind==='tile'&&width!==w||kind==='final'&&width===w)for(let k=0;k<data.data.length;k+=4)if(data.data[k]===44&&data.data[k+1]===46&&data.data[k+2]===53&&data.data[k+3]===255)data.data[k]=80;return data;};return g;};return c;};
 for(const kind of ['tile','final']){const v=make();v.createCanvas=corrupt(kind);assert.equal(prove(v)===null,true,kind+' common wrong authored RGB');}

 for(const mutate of [v=>v.independentTiles=v.actualTiles,v=>v.independentTiles[2].alpha[0]^=1,v=>{v.clean.pixels[0]=254;},v=>{v.current=()=>{v.original.pixels[0]=254;return true;};},v=>{v.protectedSource=[[5,30,60,45],...protectedSource];}]){
  const v=make();mutate(v);assert.equal(prove(v),null);
 }
});

test('direct Canvas large valid frame keeps measured source ownership and actual foreign protection',async()=>{
 const {createCanvas}=await import('@napi-rs/canvas'),{proveReviewedDamagedDirectCanvas:prove}=await import('../src/native-logical-role-physical-candidate.mjs');
 const w=1320,h=1180,point=(x,y)=>[x,h-y],scope=[5,h-40,100,h-10],sourceScopes=[scope],targetScopes=[scope],protectedSource=[[110,h-200,150,h-160]];
 const frame=source=>{const c=createCanvas(w,h),g=c.getContext('2d',{alpha:true,colorSpace:'srgb'});g.fillStyle='white';g.fillRect(0,0,w,h);g.fillStyle='#ab6000';g.fillRect(115,165,20,20);if(source){g.fillStyle='#000';g.font='12px sans-serif';g.fillText('ABC',10,25);}return {w,h,point,pixels:g.getImageData(0,0,w,h).data};};
 const tile=()=>{const width=380,height=120,c=createCanvas(width,height),g=c.getContext('2d');g.font='40px "PingFang TC","Noto Sans CJK TC",sans-serif';g.fillStyle='#202020';g.fillText('完整',20,60);const raw=g.getImageData(0,0,width,height).data;return {width,height,x:scope[0],y:scope[1],drawWidth:95,drawHeight:30,ink:'#202020',alpha:Uint8Array.from({length:width*height},(_,i)=>raw[i*4+3])};};
 const input={original:frame(true),clean:frame(false),actualTiles:[tile()],independentTiles:[tile()],sourceScopes,targetScopes,sourceInks:['#000000'],protectedSource,createCanvas,current:()=>true};
 const r=prove(input);assert.ok(r);assert.equal(r.proof.exteriorChanged,0);assert.equal(r.proof.protectedChanged,0);assert.equal(r.saveAuthority,false);
 input.clean.pixels[(170*w+120)*4]^=1;assert.equal(prove(input),null);
});

test('direct private host frame uses no candidate PDF open, preserves existing plate and rolls back failed terminal owner',async()=>{
 const {readFile}=await import('node:fs/promises'),{createCanvas,ImageData}=await import('@napi-rs/canvas'),{reviewedFixedBytes,copyReviewedFixedBytes,equalReviewedFixedBytes}=await import('../src/native-reviewed-fixed-bytes.mjs'),{boundedSourceSHA256:sha}=await import('../src/bounded-source-sha.mjs'),{mergeReviewedDamagedPreviewPixels,unionReviewedDamagedRegions,projectReviewedDamagedMergedRegions}=await import('../src/native-reviewed-damaged-host.mjs');
 const text=await readFile(new URL('../src/native-reviewed-damaged-host.mjs',import.meta.url),'utf8'),a=text.indexOf('export async function mergeReviewedDamagedHostPreview('),b=text.indexOf('export async function saveReviewedDamagedHost(',a);assert.ok(a>=0&&b>a);
 const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b),current=(a,b)=>same(a,b),w=40,h=40,canvas=()=>{const c=createCanvas(w,h),g=c.getContext('2d',{alpha:true,colorSpace:'srgb',willReadFrequently:true});g.fillStyle='white';g.fillRect(0,0,w,h);return c;},read=c=>copyReviewedFixedBytes(c.getContext('2d').getImageData(0,0,w,h).data,true);
 const make=()=>{const before=canvas(),after=canvas(),original=read(before),base=read(after),candidate=original.slice(),transform=Object.freeze([1,0,0,-1,0,h]);
  for(let y=18;y<24;y++)for(let x=8;x<18;x++)candidate.set([0,0,0,255],(y*w+x)*4);
  const prior=after.getContext('2d');prior.fillStyle='#123456';prior.fillRect(30,30,4,4);const priorBytes=read(after);
  const source=Uint8Array.of(1,2),carrier=Object.freeze({}),target='測試',host=Object.freeze({binding:Object.freeze({sourceSha:'a'.repeat(64),directCanvas:true,displayScale:1}),read:()=>{throw Error('PDF read forbidden');},readFrame:()=>({w,h,transform,pixels:candidate.slice()}),groups:[{ordinal:0,target,targetSHA:sha(target),sourceScopes:[[6,15,20,24]],targetScopes:[[6,15,20,24]]}],rows:[]});
  const prepared=Object.freeze({host,carrier,source,page:1,current:()=>true,section:{units:[{orig:'source'}]}}),viewport={scale:1,transform,convertToViewportPoint(){throw Error('direct transform must be exact affine');}};
  const map=new WeakMap([[prepared,{}]]),observations=new WeakMap(),verify=async({token,source:s,before:x,after:y})=>token===carrier&&s===source&&equalReviewedFixedBytes(read(x),original)&&equalReviewedFixedBytes(read(y),candidate);
  const merge=new Function('preparedPreviews','exactArray','snapshotArray','arrayCurrent','reviewedFixedBytes','copyReviewedFixedBytes','equalReviewedFixedBytes','prepareReviewedSingletonHostRasterContext','same','verifyReviewedDamagedLogicalRoleVisiblePreview','mergeReviewedDamagedPreviewPixels','unionReviewedDamagedRegions','projectReviewedDamagedMergedRegions','sha','damagedPreviewFrames','ImageData',text.slice(a,b).replace('export async function','async function')+'return mergeReviewedDamagedHostPreview;')(map,Array.isArray,x=>x.slice(),current,reviewedFixedBytes,copyReviewedFixedBytes,equalReviewedFixedBytes,c=>!!c.getContext('2d',{alpha:true,colorSpace:'srgb',willReadFrequently:true}),same,verify,mergeReviewedDamagedPreviewPixels,unionReviewedDamagedRegions,projectReviewedDamagedMergedRegions,sha,observations,ImageData);
  return {before,after,original,priorBytes,candidate,merge,observations,args:{prepared,before,after,viewport,protectedBoxes:[[29,29,35,35]],open(){throw Error('PDF open forbidden');},createCanvas,current:()=>true}};
 };
 const positive=make(),p=await positive.merge(positive.args);assert.ok(p?.current());assert.equal(p.changed,60);assert.ok(positive.observations.get(positive.after));assert.deepEqual([...read(positive.after).subarray((30*w+30)*4,(30*w+30)*4+4)],[18,52,86,255]);assert.deepEqual([...read(positive.after).subarray((18*w+8)*4,(18*w+8)*4+4)],[0,0,0,255]);
 const neg=make();assert.equal(await neg.merge({...neg.args,postCommit:()=>false}),null);assert.deepEqual(read(neg.after),neg.priorBytes);assert.equal(neg.observations.get(neg.after),undefined);
});

test('direct Save native readback requires every exact occurrence, original prefix and actual geometry; forged token cannot write',async()=>{
 const {proveReviewedDirectSaveNativeReadback,proveReviewedDamagedDirectLayoutSave}=await import('../src/native-logical-role-physical-candidate.mjs');
 const original=[['retained',[10,0,0,10,2,5],8,10]],rows=[{localized:'同同 | 字',placement:{x:20,y:35,size:10},advances:[1000,950,250,400,250,1000]}];
 const addition=[['同',[10,0,0,10,20,35],10,10],['同 | 字',[10,0,0,10,30,35],28.5,10]],good=[...original,...addition];
 assert.equal(proveReviewedDirectSaveNativeReadback(original,good,rows),true);
 for(const bad of [[...original,addition[0]],[...original,...addition,['x',[10,0,0,10,60,35],10,10]],[...original,addition[0],['同 | 字',[10,0,0,10,30,35],29,10]],[...original,addition[0],['同 | 字',[10,0,0,10,31,35],28.5,10]],[['changed',...original[0].slice(1)],...addition]])assert.equal(proveReviewedDirectSaveNativeReadback(original,bad,rows),false);
 let calls=0;assert.equal(await proveReviewedDamagedDirectLayoutSave({token:{binding:{}},source:new Uint8Array(20),open:()=>calls++,createCanvas:()=>calls++}),null);assert.equal(calls,0);
});

test('actual reader whitespace normalization never discards a nonspace Unicode or changes numeric geometry',async()=>{
 const {proveReviewedDirectSaveNativeReadback}=await import('../src/native-logical-role-physical-candidate.mjs'),row={localized:' 字  12 nm ',placement:{x:30,y:25,size:10},advances:[250,1000,250,250,500,500,250,500,500,250]},item=['字 12 nm',[10,0,0,10,32.5,25],37.5,10];
 assert.equal(proveReviewedDirectSaveNativeReadback([], [item],[row]),true);
 for(const bad of [['字 21 nm',item[1],item[2],10],['字 12 mm',item[1],item[2],10],['字 12 nm',[10,0,0,10,30,25],item[2],10],['字 12 nm',item[1],37,10]])assert.equal(proveReviewedDirectSaveNativeReadback([], [bad],[row]),false);
});

test('prior current body-only privately prepared damage proof reuses only same current document, actual frame, exact selected+held members and scale',async()=>{
 const {readFile}=await import('node:fs/promises'),src=await readFile(new URL('../src/native-reviewed-damaged-host.mjs',import.meta.url),'utf8'),a=src.indexOf('export function readReusableReviewedDamagedBodyPreview('),b=src.indexOf('// Shared retained Preview footprint collector.',a);assert.ok(a>=0&&b>a);
 const before={},after={},edition='a'.repeat(64),doc={fileDigest:edition},ordinals=[4,5,8],selected=[4,8];let live=true,calls=0;const prepared={page:2,host:{binding:{sourceSha:edition,directCanvas:true,displayScale:1.5,ordinals:selected},groups:selected.map(ordinal=>({ordinal}))},heldOrdinals:[5],current:()=>live},record={before,edition,page:2,prepared,groups:selected.map(ordinal=>({ordinal})),current:()=>{calls++;return live}},observed=new WeakMap([[after,record]]),privatePrepared=new WeakMap([[prepared,{doc}]]),same=(x,y)=>JSON.stringify(x)===JSON.stringify(y),current=(x,y)=>same(x,y);
 const read=new Function('damagedPreviewFrames','preparedPreviews','own','exactArray','snapshotArray','arrayCurrent','same',src.slice(a,b).replace('export function','function')+'return readReusableReviewedDamagedBodyPreview;')(observed,privatePrepared,(o,k)=>o[k],Array.isArray,x=>x.slice(),current,same),args={doc,before,after,edition,page:2,ordinals,displayScale:1.5};
 assert.equal(read(args),prepared);assert.equal(calls,2);for(const q of [{doc:{...doc}},{before:{}},{after:{}},{page:1},{displayScale:1.8},{ordinals:[4,8]},{ordinals:[4,5,8,9]}])assert.equal(read({...args,...q}),null);
 live=false;assert.equal(read(args),null);live=true;record.current=()=>{ordinals[0]=1;return true};assert.equal(read(args),null);ordinals[0]=4;
});

test('actual hosted glyph-layer integer rounding is bounded to partly covered authored ink only; opaque, zero and missing glyphs stay held',async()=>{
 const {reviewedGlyphLayerColorPixel:q}=await import('../src/native-logical-role-physical-candidate.mjs'),ink=[44,46,53];
 const gray=126,expected=ink.map(v=>Math.round(v+(255-v)*gray/255));assert.equal(q(gray,ink,[expected[0]+2,expected[1],expected[2]]),'ink');assert.equal(q(gray,ink,[expected[0]+2,expected[1],expected[2]],1),null);assert.equal(q(gray,ink,[expected[0]+3,expected[1],expected[2]]),null);
 assert.equal(q(0,ink,ink),'ink');assert.equal(q(0,ink,[45,46,53]),null);assert.equal(q(255,ink,[255,255,255]),'white');assert.equal(q(255,ink,[254,255,255]),null);assert.equal(q(254,ink,[255,255,255]),'unpainted-edge');assert.equal(q(230,ink,[255,255,255]),null);assert.equal(q(gray,ink,[0,expected[1],expected[2]]),null);
});

test('raw authenticated glyph color does not use the separately sampled mask as a partial RGB oracle',async()=>{
 const {reviewedGlyphLayerColorPixel:old,reviewedRawGlyphLayerColorPixel:next,proveReviewedDamagedDirectCanvas:prove}=await import('../src/native-logical-role-physical-candidate.mjs');
 const ink=[44,46,53],color=ink.map(k=>Math.round(k+(255-k)*.46)),copies=()=>[color.slice(),color.slice(),color.slice()];
 assert.equal(old(126,ink,color,2),null);assert.equal(next(126,ink,copies(),2),'raw-partial');
 assert.equal(next(0,ink,copies(),2),null);assert.equal(next(255,ink,copies(),2),null);
 assert.equal(next(126,ink,[color,color,[200,144,148]],2),null);
 for(const wrong of [[0,144,148],[240,75,90],[142,144,53]])assert.equal(next(126,ink,[wrong,wrong,wrong],2),null);assert.equal(next(230,ink,Array.from({length:3},()=>[255,255,255]),2),null);
 assert.equal(next(0,ink,[ink,ink,ink],2),'ink');
 // Public comparison helper is not a raw layer brand.
 assert.equal(prove({layers:copies()}),null);
});
test('fractional disjoint PDF scopes may share a blank rounded pixel but never changed ink',async()=>{
 const {proveReviewedDamagedAdaptiveCompositorScale:prove}=await import('../src/native-paragraph-physical-runtime.mjs');
 const w=24,h=20,point=(x,y)=>[x,h-y],white=()=>new Uint8ClampedArray(w*h*4).fill(255),frame=pixels=>({w,h,point,pixels});
 const scope=[[1,2,10.4,17],[10.4,2,22,17]],paint=(p,x0,x1)=>{for(let y=4;y<12;y++)for(let x=x0;x<x1;x++)p.set([0,0,0,255],(y*w+x)*4);};
 const make=()=>{const o=white(),c=white(),e=white();paint(o,2,7);paint(o,13,18);paint(e,2,7);paint(e,13,18);return {input:{original:frame(o),clean:frame(c),expected:frame(e),candidate:frame(e.slice()),sourceScopes:scope,targetScopes:scope,protectedSource:[]},compositor:{visible:frame(e.slice()),mask:frame(e.slice())}}};
 let x=make(),reason;const invoke=(v,allow)=>prove(v.input,['#000000','#000000'],v.compositor,r=>reason=r,allow);
 assert.equal(invoke(x,false),null);assert.equal(reason,'scope-geometry');assert.ok(invoke(x,true));
 x=make();paint(x.input.original.pixels,10,11);assert.equal(invoke(x,true),null);assert.equal(reason,'scope-overlap-ink');
 x=make();x.input.targetScopes=[[1,2,11,17],[10.4,2,22,17]];assert.equal(invoke(x,true),null);assert.equal(reason,'scope-geometry');
 x=make();x.input.protectedSource=[[2,8,7,16]];assert.equal(invoke(x,true),null);assert.equal(reason,'protected-delta');
});

test('fast direct damaged host uses sealed actual frames rather than absent carrier bytes',async()=>{
 const {readFile}=await import('node:fs/promises'),{createCanvas}=await import('@napi-rs/canvas'),{reviewedFixedBytes,copyReviewedFixedBytes,equalReviewedFixedBytes}=await import('../src/native-reviewed-fixed-bytes.mjs');
 const src=await readFile(new URL('../src/native-reviewed-damaged-host.mjs',import.meta.url),'utf8'),a=src.indexOf('export async function renderReviewedDamagedHostPreview('),b=src.indexOf('// Pixel-only composition:',a);assert.ok(a>=0&&b>a);
 const w=40,h=40,viewport={scale:1.5,width:w,height:h,transform:[1.5,0,0,-1.5,0,h]},same=(x,y)=>JSON.stringify(x)===JSON.stringify(y),currentArray=(x,y)=>x.length===y.length&&x.every((v,i)=>v===y[i]);
 const make=()=>{const canvases=[createCanvas(1,1),createCanvas(1,1)],source=new Uint8Array([1,2]),prepared={source,page:1,host:{binding:{directCanvas:true,displayScale:1.5},read(){return null;}},current:()=>true};let opens=0,closes=0,merges=0;
  const open=()=>{opens++;return {promise:Promise.resolve({getPage:async()=>({rotate:0,getViewport:({scale})=>{assert.equal(scale,1.5);return viewport;},render:({canvas})=>{const g=canvas.getContext('2d');g.fillStyle='white';g.fillRect(0,0,w,h);g.fillStyle='#000000';g.fillRect(3,3,5,5);return {promise:Promise.resolve()};},cleanup(){}})}),destroy(){closes++;}}};
  const merge=async({before,after,viewport:v,protectedBoxes,current})=>{merges++;assert.equal(v,viewport);assert.deepEqual(protectedBoxes,[]);assert.ok(equalReviewedFixedBytes(copyReviewedFixedBytes(before.getContext('2d').getImageData(0,0,w,h).data,true),copyReviewedFixedBytes(after.getContext('2d').getImageData(0,0,w,h).data,true)));if(!current())return null;const g=after.getContext('2d');g.fillStyle='#123456';g.fillRect(3,3,5,5);return {current};};
  const gate=()=>true,render=new Function('preparedHosts','preparedPreviews','exactArray','snapshotArray','arrayCurrent','copyReviewedFixedBytes','reviewedFixedBytes','equalReviewedFixedBytes','prepareReviewedSingletonHostRasterContext','same','mergeReviewedDamagedHostPreview','verifyReviewedDamagedLogicalRoleVisiblePreview','verifyReviewedDamagedLogicalRoleCarrierPreview',src.slice(a,b).replace('export async function','async function')+'return renderReviewedDamagedHostPreview;')(new WeakMap(),new WeakMap([[prepared,{}]]),Array.isArray,x=>x.slice(),currentArray,copyReviewedFixedBytes,reviewedFixedBytes,equalReviewedFixedBytes,c=>!!c.getContext('2d',{alpha:true,colorSpace:'srgb',willReadFrequently:true}),same,merge,()=>{throw Error('generic branch forbidden');},()=>false);
  return {args:{prepared,canvases,open,createCanvas,current:gate},render,counts:()=>[opens,closes,merges]};};
 const x=make(),r=await x.render(x.args);assert.ok(r?.current());assert.deepEqual(x.counts(),[1,1,1]);assert.deepEqual([...x.args.canvases[1].getContext('2d').getImageData(4,4,1,1).data],[18,52,86,255]);
 const stale=make();stale.args.current=()=>false;assert.equal(await stale.render(stale.args),null);assert.deepEqual(stale.counts(),[0,0,0]);
 const forged=make();forged.args.prepared={...forged.args.prepared};assert.equal(await forged.render(forged.args),null);assert.deepEqual(forged.counts(),[0,0,0]);
});

test('light foreground over exact dark source and independent target mask, protected and mixed background negatives',async()=>{
 const {proveReviewedDamagedAdaptiveCompositorScale:old,proveReviewedDamagedBackgroundCompositorScale:next}=await import('../src/native-paragraph-physical-runtime.mjs');
 const w=30,h=20,point=(x,y)=>[x,h-y],scope=[[2,2,14,18]],target=[[15,2,27,18]],bg=[44,46,53],frame=pixels=>({w,h,point,pixels});
 const make=(dark=true)=>{const back=dark?bg:[255,255,255],ink=dark?[255,255,255]:[0,0,0],clean=new Uint8ClampedArray(w*h*4);for(let i=0;i<clean.length;i+=4)clean.set([...back,255],i);const o=clean.slice(),e=clean.slice(),m=new Uint8ClampedArray(w*h*4).fill(255);for(let y=4;y<12;y++)for(let x=4;x<9;x++){o.set([...ink,255],(y*w+x)*4);e.set([...ink,255],(y*w+x+13)*4);m.set([0,0,0,255],(y*w+x+13)*4);}return {input:{original:frame(o),clean:frame(clean),expected:frame(e),candidate:frame(e.slice()),sourceScopes:scope,targetScopes:target,protectedSource:[]},inks:[dark?'#ffffff':'#000000'],comp:{visible:frame(e.slice()),mask:frame(m),sourceBackgrounds:[dark?'#2c2e35':'#ffffff'],targetBackgrounds:[dark?'#2c2e35':'#ffffff']}};};
 const invoke=v=>next(v.input,v.inks,v.comp);let v=make();assert.equal(old(v.input,v.inks,v.comp),null);assert.ok(invoke(v));assert.ok(invoke(make(false)));
 v=make();v.input.protectedSource=[[16,7,25,17]];assert.equal(invoke(v),null);
 v=make();v.input.clean.pixels[(4*w+17)*4]=123;assert.equal(invoke(v),null);
 v=make();v.input.candidate.pixels[0]^=1;assert.equal(invoke(v),null);
 v=make();v.comp.mask.pixels[(4*w+17)*4]=255;assert.equal(invoke(v),null);
 const {reviewedRawBackgroundGlyphColorPixel:q}=await import('../src/native-logical-role-physical-candidate.mjs');assert.equal(q(0,[255,255,255],bg,[[255,255,255],[255,255,255],[255,255,255]],2),'ink');assert.equal(q(126,[255,255,255],bg,[[0,120,200],[0,120,200],[0,120,200]],2),null);
});

test('merged region receipts partition only unchanged projected overlap, retain prior pixels and reject real ambiguous ink',async()=>{
 const {projectReviewedDamagedMergedRegions:project,mergeReviewedDamagedPreviewPixels:merge}=await import('../src/native-reviewed-damaged-host.mjs');
 const w=20,h=12,original=new Uint8Array(w*h*4).fill(255),base=original.slice(),merged=original.slice(),paint=(p,x,y)=>p.set([0,0,0,255],(y*w+x)*4);
 paint(merged,3,3);paint(merged,13,3);
 const groups=[{ordinal:1,sourceSHA:'a'.repeat(64),targetSHA:'b'.repeat(64),rects:[[2,2,11,9]]},{ordinal:2,sourceSHA:'c'.repeat(64),targetSHA:'d'.repeat(64),rects:[[10,2,18,9]]}],args={original,base,merged,width:w,height:h,groups,changed:2};let reason;
 const a=await project({...args,onRefusal:r=>reason=r});assert.ok(a);assert.deepEqual(a.map(x=>x.changedPixels),[1,1]);assert.deepEqual(a[1].rects,[[11,2,18,9]]);
 const wrong=merged.slice();paint(wrong,10,3);assert.equal(await project({...args,merged:wrong,changed:3,onRefusal:r=>reason=r}),null);assert.equal(reason,'region-overlap-ink');
 const prior=base.slice();paint(prior,6,3);assert.equal(await project({...args,base:prior,onRefusal:r=>reason=r}),null);assert.equal(reason,'region-prior');
 assert.equal(merge(original,base,merged,w,h,[[3,3,4,4]],r=>reason=r),null);assert.equal(reason,'protected-delta');
 const conflict=base.slice();paint(conflict,3,3);assert.equal(merge(original,conflict,merged,w,h,[],r=>reason=r),null);assert.equal(reason,'base-delta');
});

test('style-held subset reuses only exact private current original source proof and cannot recapture or grant omitted owners',async()=>{
 const {readFile}=await import('node:fs/promises'),text=await readFile(new URL('../src/native-reviewed-damaged-physical-source.mjs',import.meta.url),'utf8'),at=text.indexOf('export function deriveNativeReviewedDamagedPhysicalSubset(');assert.ok(at>=0);
 const make=()=>{let live=true,calls=0;const source=Uint8Array.of(1,2),intent=Object.freeze({sourceSha:'a'.repeat(64),page:1,ordinals:Object.freeze([4,5,9,11]),sourceOnly:true,paintAuthority:false,physicalAcceptance:'held'}),targets=Object.freeze(intent.ordinals.map(ordinal=>Object.freeze({ordinal,targetSHA:'b'.repeat(64)}))),proof=Object.freeze({sourceSha:intent.sourceSha,page:1,targets,sourceOnly:true,paintAuthority:false,physicalAcceptance:'held'}),rows=intent.ordinals.map(ordinal=>({ordinal})),intents=new WeakMap([[intent,{rows,live:()=>live}]]),proofs=new WeakMap([[proof,{intent,source,live:()=>{calls++;return live;}}]]),derive=new Function('proofs','intents','exactArray','same',text.slice(at).replace('export function','function')+'return deriveNativeReviewedDamagedPhysicalSubset;')(proofs,intents,Array.isArray,(a,b)=>JSON.stringify(a)===JSON.stringify(b));
 return {args:{source,intent,proof,ordinals:[4,5,9]},proofs,intents,derive,stop:()=>live=false,calls:()=>calls};};
 const x=make(),r=x.derive(x.args);assert.ok(r);assert.deepEqual(r.heldOrdinals,[11]);assert.deepEqual(r.intent.ordinals,[4,5,9]);assert.equal(r.proof.targets[2],x.args.proof.targets[2]);assert.equal(r.paintAuthority,false);assert.equal(x.proofs.get(r.proof).source,x.args.source);assert.equal(x.proofs.get(r.proof).live,x.proofs.get(x.args.proof).live);assert.equal(x.intents.get(r.intent).rows.length,3);
 assert.equal(x.derive({...x.args,proof:{...x.args.proof}}),null);assert.equal(x.derive({...x.args,source:x.args.source.slice()}),null);assert.equal(x.derive({...x.args,ordinals:[4,5,9,11]}),null);assert.equal(x.derive({...x.args,ordinals:[9,5]}),null);assert.equal(x.derive({...x.args,ordinals:[4,7]}),null);x.stop();assert.equal(x.derive(x.args),null);assert.equal(x.proofs.get(r.proof).live(),false);
});

test('actual host style refusal retains exact original owner and only rebuilds the subset omission, no source recapture',async()=>{
 const {readFile}=await import('node:fs/promises'),{reviewedFixedBytes,copyReviewedFixedBytes,equalReviewedFixedBytes}=await import('../src/native-reviewed-fixed-bytes.mjs'),text=await readFile(new URL('../src/native-reviewed-damaged-host.mjs',import.meta.url),'utf8'),a=text.indexOf('async function prepareHost(r,current,'),b=text.indexOf('async function prepareHostCollection',a);assert.ok(a>=0&&b>a);
 const make=(known=true)=>{const source=Uint8Array.of(1,2),sourceSha='a'.repeat(64),doc={fileDigest:sourceSha},r={doc,section:{units:Array.from({length:12},()=>({}))},body:{},view:{},page:1,ordinals:[4,5,9,11]},intent={ordinals:r.ordinals},proof={},calls=[],preparedPreviews=new WeakMap();
 const capture=()=>{calls.push('intent');return intent;},prepareSource=async()=>{calls.push('source');return proof;},subset=x=>{assert.equal(x.proof,proof);assert.equal(x.intent,intent);assert.equal(x.source,source);calls.push('subset');return {intent:{ordinals:x.ordinals},proof:{subset:true},heldOrdinals:[11]};},omit=async x=>{calls.push(['omission',...x.ordinals]);return {ordinals:x.ordinals};},carrier=async x=>{calls.push(['carrier',...x.omission.ordinals]);if(x.omission.ordinals.includes(11)){if(known)x.onStyleHold(Object.freeze([11]));return null;}return {ordinals:x.omission.ordinals};},readHost=c=>({binding:{ordinals:c.ordinals},current:()=>true}),same=(x,y)=>JSON.stringify(x)===JSON.stringify(y);
 const currentStart=text.indexOf('const retainedPreviewSourceLeases=new WeakMap();'),currentEnd=text.indexOf('async function prepareRetainedHostPreview(',currentStart);assert.ok(currentStart>=0&&currentEnd>currentStart);
 const run=new Function('reviewedFixedBytes','copyReviewedFixedBytes','equalReviewedFixedBytes','own','exactArray','snapshotArray','arrayCurrent','same','captureNativeReviewedDamagedPhysicalIntent','prepareNativeReviewedDamagedPhysicalSource','deriveNativeReviewedDamagedPhysicalSubset','prepareReviewedLogicalRolePageOmission','prepareReviewedDamagedLogicalRolePreview','prepareReviewedDamagedLogicalRoleCarrier','readReviewedDamagedLogicalRolePreviewHost','readReviewedDamagedLogicalRoleHost','preparedPreviews','preparedHosts',text.slice(currentStart,currentEnd)+text.slice(a,b)+'return prepareHost;')(reviewedFixedBytes,copyReviewedFixedBytes,equalReviewedFixedBytes,(o,k)=>o[k],Array.isArray,x=>x.slice(),same,same,capture,prepareSource,subset,omit,carrier,()=>{throw Error('Save forbidden');},readHost,()=>null,preparedPreviews,new WeakMap());
 return {run,r,source,sourceSha,calls,preparedPreviews};};
 const x=make(),p=await x.run(x.r,()=>true,{source:x.source,sourceSha:x.sourceSha,ordinaryOrdinals:[],open(){},OPS:{},createCanvas(){}},null,true);assert.ok(p?.current());assert.deepEqual(p.heldOrdinals,[11]);assert.deepEqual(p.host.binding.ordinals,[4,5,9]);assert.deepEqual(x.calls,['intent','source',['omission',4,5,9,11],['carrier',4,5,9,11],'subset',['omission',4,5,9],['carrier',4,5,9]]);
 const y=make(false);assert.equal(await y.run(y.r,()=>true,{source:y.source,sourceSha:y.sourceSha,ordinaryOrdinals:[],open(){},OPS:{},createCanvas(){}},null,true),null);assert.equal(y.calls.includes('subset'),false);
});

test('structured approved maintenance field labels retain exact authored emphasis and current complete canonical target',async()=>{
 const {matchReviewedStructuredFieldEmphasis,matchReviewedLeadingLabelEmphasis}=await import('../src/native-logical-role-page-omission.mjs');
 const {recoveredMaintenanceReading}=await import('../src/recovered-maintenance-reading.mjs'),{boundedSourceSHA256:H}=await import('../src/bounded-source-sha.mjs');
 const labels=['Model:','Process Residue:','Vacuum Chamber Component:'],values=[' AMAT PVD TxZ Chamber',' Process-induced residue from PVD process',' Chamber, Lid, Gas Box, Electrostatic Chuck (ESC)'],source=labels.map((l,i)=>l+values[i]).join(' '),target=recoveredMaintenanceReading(source)?.text;
 const bold={ink:'#2c2e35',font:'Authored-Bold',bold:true,italic:false},plain={ink:'#2c2e35',font:'Authored-Regular',bold:false,italic:false};
 const good=()=>({originalSourceSHA:H(source),logicalSource:source,logicalSourceSHA:H(source),target,targetSHA:H(target),rawLines:labels.map((l,i)=>l+values[i]),lineRecords:labels.map((l,i)=>[{i:3*i+1,text:l,eligible:true,style:{...bold}},{i:3*i+2,text:values[i],eligible:true,style:{...plain}}])});
 assert.equal(matchReviewedLeadingLabelEmphasis(good()),null);
 const verified=matchReviewedStructuredFieldEmphasis(good());assert.deepEqual(verified?.spans.map(x=>target.slice(x.start,x.end)),['機型：','製程殘留物：','真空腔室零組件：']);assert.ok(verified.spans.every(s=>H(s.span)===s.spanSHA));
 for(const mutate of [
  v=>v.targetSHA='0'.repeat(64),v=>v.logicalSourceSHA='0'.repeat(64),v=>v.originalSourceSHA='0'.repeat(64),
  v=>{v.target=v.target.replace('真空腔室零組件：','真空 Chamber 部件：');v.targetSHA=H(v.target)},
  v=>{v.target=v.target.replace('PVD','etch');v.targetSHA=H(v.target)},
  v=>v.lineRecords[1][0].text='Process:',v=>v.lineRecords[1][1].style.bold=true,v=>v.lineRecords[2][0].style.italic=true,
  v=>v.lineRecords[1][0].style.ink='#000000',v=>v.lineRecords[1][1].style.font='Foreign-Regular',v=>v.lineRecords[1][0].i=2,
  v=>v.lineRecords[0][1].eligible=false,v=>v.lineRecords[1].reverse(),v=>{v.rawLines[2]='Wrong label:'+values[2];v.originalSourceSHA=H(v.rawLines.join(' '))}
 ]){const v=good();mutate(v);assert.equal(matchReviewedStructuredFieldEmphasis(v),null);}
});

test('actual authored adaptive row current uses the same exact omission policy through the private plan once, local rows before and after',async()=>{
 const {readFileSync}=await import('node:fs'),{reviewedFixedBytes,copyReviewedFixedBytes,equalReviewedFixedBytes}=await import('../src/native-reviewed-fixed-bytes.mjs');
 const src=readFileSync(new URL('../src/native-logical-role-page-omission.mjs',import.meta.url),'utf8'),a=src.indexOf('export async function captureReviewedDamagedAuthoredInkRows('),b=src.indexOf('export function readReviewedDamagedAuthoredInkSegments(',a);
 const groups=[{ordinal:2,target:'譯文'}],source=new Uint8Array([1,2]),omission={bytes:new Uint8Array([3,4])},row={ordinal:2,box:[1,2,3,4],localized:'譯文',placement:{x:1,y:2,size:10},ink:'#000000',traits:{bold:false,italic:false},createCanvas:()=>({})},rows=[row],plan={rows:[{...row}]},native={valid:true,reviewed:true,live:()=>{sourceChecks++;return true;}},input={valid:true,result:omission,source,stamp:JSON.stringify(groups)};
 let sourceChecks=0,planChecks=0,mutate=false;const proofMap=new WeakMap([[omission,native]]),paintInputs=new WeakMap([[groups,input]]),plans=new WeakMap([[plan,{groups,omission,source,rows}]]),paintRows=new WeakMap();
 const rowIdentity=rs=>JSON.stringify(rs.map(r=>[r.ordinal,r.box,r.localized,r.placement,r.ink,r.traits]));
 const deps={reviewedDamagedPaintInputs:paintInputs,reviewedDamagedAdaptivePlans:plans,reviewedDamagedPaintRows:paintRows,proofs:proofMap,reviewedFixedBytes,copyReviewedFixedBytes,equalReviewedFixedBytes,dense:Array.isArray,exactRow:()=>true,rowIdentity,nativeReviewedDamagedPageOmissionCurrent:async()=>native.live(),reviewedDamagedAdaptivePaintPlanCurrent:(p,g,o,s)=>{assert.equal(p,plan);assert.equal(g,groups);assert.equal(o,omission);assert.equal(s,source);planChecks++;const ok=native.live();if(mutate)row.localized='foreign';return ok&&native.live();}};
 const make=new Function(...Object.keys(deps),src.slice(a,b).replace('export async function','async function')+'return captureReviewedDamagedAuthoredInkRows;')(...Object.values(deps));
 const token=await make({groups,rows,omission,source,adaptivePlan:plan});assert.ok(token);const r=paintRows.get(token),before=sourceChecks,plansBefore=planChecks;
 assert.equal(r.sync(),true);assert.equal(planChecks-plansBefore,1);assert.equal(sourceChecks-before,2,'same source current already paired by private adaptive plan, no extra third read');
 mutate=true;assert.equal(r.sync(),false,'row mutation during plan callback is rejected at terminal local fence');mutate=false;row.localized='譯文';assert.equal(r.sync(),false,'observed drift remains revoked');
});

test('private PDF.js affine projection preserves exact compositor pixels; unbranded or replaced geometry keeps independent checks',async()=>{
 const {createCanvas}=await import('@napi-rs/canvas'),{PDFDocument,StandardFonts,rgb}=await import('pdf-lib'),{getDocument,VerbosityLevel}=await import('pdfjs-dist/legacy/build/pdf.mjs');
 const {readReviewedVisiblePreviewPageAtScale:read,readReviewedVisiblePreviewFrameGeometry:geometry}=await import('../src/pdf-native-display-replacement.mjs'),{proveReviewedDamagedDirectCanvas:prove}=await import('../src/native-logical-role-physical-candidate.mjs');
 const sourceScopes=[[5,70,60,85],[5,50,60,65]],targetScopes=[[5,70,60,85],[5,50,60,65],[5,30,60,45]],protectedSource=[[70,20,90,45]];
 const pdf=async source=>{const d=await PDFDocument.create(),p=d.addPage([100,100]);p.drawRectangle({x:75,y:32,width:8,height:8,color:rgb(171/255,96/255,0)});if(source){const f=await d.embedFont(StandardFonts.Helvetica);p.drawText('ABC',{x:9,y:74,size:12,font:f,color:rgb(0,0,0)});p.drawText('XYZ',{x:9,y:54,size:12,font:f,color:rgb(0,0,0)});}return d.save({useObjectStreams:false});};
 const open=b=>getDocument({data:b,disableFontFace:false,useSystemFonts:true,isEvalSupported:false,verbosity:VerbosityLevel.ERRORS}),original=(await read(open,await pdf(true),1,createCanvas,undefined,1)).renders[0],clean=(await read(open,await pdf(false),1,createCanvas,undefined,1)).renders[0];assert.ok(geometry(original)?.current()&&geometry(clean)?.current());
 const tiles=()=>targetScopes.map((q,i)=>{const width=(q[2]-q[0])*4,height=(q[3]-q[1])*4,c=createCanvas(width,height),g=c.getContext('2d');g.font='40px "PingFang TC","Noto Sans CJK TC",sans-serif';g.fillStyle='#2c2e35';g.fillText(['完整','自然','排列'][i],8,45);const raw=g.getImageData(0,0,width,height).data,alpha=Uint8Array.from({length:width*height},(_,k)=>raw[k*4+3]);c.width=c.height=1;return {width,height,x:q[0],y:q[1],drawWidth:width/4,drawHeight:height/4,ink:'#2c2e35',alpha};});
 const args={original,clean,actualTiles:tiles(),independentTiles:tiles(),sourceScopes,targetScopes,sourceInks:['#000000','#000000'],protectedSource,createCanvas,current:()=>true};
 let calls=0;const copyFrame=f=>({...f,point:(x,y)=>{calls++;return f.point(x,y);}}),fallback=prove({...args,original:copyFrame(original),clean:copyFrame(clean)}),fast=prove(args);assert.ok(fallback&&fast);assert.ok(calls>=12);assert.deepEqual(fallback.candidate.pixels,fast.candidate.pixels);assert.deepEqual(fallback.proof,fast.proof);
 const foreign={...clean,point:(x,y)=>[x+1,100-y]};assert.equal(geometry(foreign),null);assert.equal(prove({...args,clean:foreign}),null);
 const point=original.point;let checked=false;assert.equal(prove({...args,current:()=>{if(!checked){checked=true;original.point=(x,y)=>point(x,y);}return true;}}),null);original.point=point;assert.equal(geometry(original),null); // observed private geometry drift sticky
});

test('Canvas-only authenticated glyph row removes repeated async whole-source checks, keeps exact alpha/exterior and sticky drift',async()=>{
 const {readFileSync}=await import('node:fs'),{createCanvas}=await import('@napi-rs/canvas'),{reviewedFixedBytes,copyReviewedFixedBytes,equalReviewedFixedBytes}=await import('../src/native-reviewed-fixed-bytes.mjs'),{proveReviewedDamagedDirectCanvas:prove}=await import('../src/native-logical-role-physical-candidate.mjs');
 const src=readFileSync(new URL('../src/native-logical-role-page-omission.mjs',import.meta.url),'utf8'),
  part=(a,b)=>src.slice(src.indexOf(a),src.indexOf(b,src.indexOf(a))).replace(/^export /gm,'');
 const sourceScopes=[[5,70,60,85],[5,50,60,65]],targetScopes=[[5,70,60,85],[5,50,60,65],[5,30,60,45]],protectedSource=[[70,20,90,45]],words=['完整','自然','排列'],ink='#2c2e35';
 const rows=targetScopes.map((box,i)=>({ordinal:2,box,localized:words[i],placement:{x:box[0]+2,y:box[1]+4,size:10},ink,traits:{bold:false,italic:false},createCanvas}));
 const snapshots=rows.map(({box,localized})=>{const width=(box[2]-box[0])*4,height=(box[3]-box[1])*4,c=createCanvas(width,height),g=c.getContext('2d');g.font='40px "PingFang TC","Noto Sans CJK TC",sans-serif';g.fillStyle=ink;g.fillText(localized,8,45);const pixels=g.getImageData(0,0,width,height).data;c.width=c.height=1;return {width,height,pixels};});
 const groups=[{ordinal:2,target:words.join('')}],source=new Uint8Array([1,2]),omission={bytes:new Uint8Array([3,4]),binding:{sha:'a'.repeat(64),pageNumber:1}},plan={rows:rows.map(row=>({...row}))},request={rows,omissionPdf:omission.bytes,omissionSha:omission.binding.sha,pageNumber:1};
 let callbacks=0,mutate=null;const native={valid:true,reviewed:true,source,sealedReviewedOutput:omission.bytes.slice(),live:()=>{callbacks++;if(mutate){const f=mutate;mutate=null;f();}return true;}},input={valid:true,result:omission,source,stamp:JSON.stringify(groups)};
 const proofs=new WeakMap([[omission,native]]),paintRows=new WeakMap(),plans=new WeakMap([[plan,{groups,omission,source,segments:rows.map(()=>Object.freeze([])),live:()=>native.live()&&native.live()}]]),paintInputs=new WeakMap([[groups,input]]);
 const rowIdentity=rs=>JSON.stringify(rs.map(r=>[r.ordinal,r.box,r.localized,r.placement,r.ink,r.traits]));
 const deps={reviewedDamagedPaintInputs:paintInputs,reviewedDamagedAdaptivePlans:plans,reviewedDamagedPaintRows:paintRows,proofs,reviewedFixedBytes,copyReviewedFixedBytes,equalReviewedFixedBytes,dense:Array.isArray,exactRow:()=>true};
 const code=part('export async function nativeLogicalRolePageOmissionCurrent','export async function prepareReviewedLogicalRolePageOmission')+part('export async function nativeReviewedDamagedPageOmissionCurrent','// Independently reviewed exact bilingual emphasis role')+part('export function reviewedDamagedAdaptivePaintPlanCurrent','// PDF.js may coalesce adjacent native shows');
 const api=new Function(...Object.keys(deps),code+'\nreturn {captureReviewedDamagedAuthoredInkRows,readReviewedDamagedAuthoredInkRows,readReviewedDamagedCanvasRowAlpha};')(...Object.values(deps));
 const token=await api.captureReviewedDamagedAuthoredInkRows({groups,rows,omission,source,adaptivePlan:plan});assert.ok(token);
 const old=[],next=[];for(const [i,{pixels,width,height}] of snapshots.entries()){
  let before=callbacks;assert.equal(await api.readReviewedDamagedAuthoredInkRows(token,request),true);
  const alpha=Uint8Array.from({length:width*height},(_,k)=>pixels[k*4+3]);let opaque=0;for(let k=0;k<alpha.length;k++)if(alpha[k]===255){assert.deepEqual([...pixels.subarray(k*4,k*4+3)],[44,46,53]);opaque++;}
  assert.ok(opaque>=8);assert.equal(await api.readReviewedDamagedAuthoredInkRows(token,request),true);assert.ok(alpha.every((v,k)=>pixels[k*4+3]===v));assert.equal(callbacks-before,12);
  before=callbacks;const optimized=api.readReviewedDamagedCanvasRowAlpha(token,request,rows[i],pixels,width,height);assert.deepEqual(optimized,alpha);assert.equal(callbacks-before,2);
  const make=a=>({width,height,x:rows[i].box[0],y:rows[i].box[1],drawWidth:width/4,drawHeight:height/4,ink,alpha:a});old.push(make(alpha));next.push(make(optimized));
 }
 const w=100,h=100,point=(x,y)=>[x,h-y],frame=source=>{const c=createCanvas(w,h),g=c.getContext('2d',{alpha:true,colorSpace:'srgb',willReadFrequently:true});g.fillStyle='white';g.fillRect(0,0,w,h);g.fillStyle='#ab6000';g.fillRect(75,60,8,8);if(source){g.fillStyle='#000000';g.font='12px sans-serif';g.fillText('ABC',9,26);g.fillText('XYZ',9,46);}const pixels=g.getImageData(0,0,w,h).data;c.width=c.height=1;return {w,h,pixels,point};};
 const exact={original:frame(true),clean:frame(false),sourceScopes,targetScopes,protectedSource,sourceInks:['#000000','#000000'],createCanvas,current:()=>true},make=tiles=>prove({...exact,actualTiles:tiles,independentTiles:tiles.map(t=>({...t,alpha:t.alpha.slice()}))}),prior=make(old),optimized=make(next);assert.ok(prior&&optimized);assert.deepEqual(prior.candidate.pixels,optimized.candidate.pixels);assert.deepEqual(prior.proof,optimized.proof);assert.equal(optimized.proof.exteriorChanged,0);assert.equal(optimized.proof.protectedChanged,0);
 const {pixels,width,height}=snapshots[0];assert.equal(api.readReviewedDamagedCanvasRowAlpha(token,{...request,pageNumber:2},rows[0],pixels,width,height),null);assert.equal(api.readReviewedDamagedCanvasRowAlpha(token,request,{...rows[0]},pixels,width,height),null);assert.equal(api.readReviewedDamagedCanvasRowAlpha({},request,rows[0],pixels,width,height),null);
 const prev=pixels[0];mutate=()=>pixels[0]^=1;assert.equal(api.readReviewedDamagedCanvasRowAlpha(token,request,rows[0],pixels,width,height),null);pixels[0]=prev;assert.equal(api.readReviewedDamagedCanvasRowAlpha(token,request,rows[0],pixels,width,height),null);assert.ok(api.readReviewedDamagedCanvasRowAlpha(token,request,rows[0],pixels.slice(),width,height));
 const text=rows[0].localized;mutate=()=>{rows[0].localized='外來';};assert.equal(api.readReviewedDamagedCanvasRowAlpha(token,request,rows[0],pixels.slice(),width,height),null);rows[0].localized=text;assert.equal(api.readReviewedDamagedCanvasRowAlpha(token,request,rows[0],pixels.slice(),width,height),null);
});

test('private same-host omission source fence shares exact source comparison, keeps local seal and sticky current',async()=>{
 const {readFileSync}=await import('node:fs'),{equalReviewedFixedBytes}=await import('../src/native-reviewed-fixed-bytes.mjs');
 const src=readFileSync(new URL('../src/native-logical-role-page-omission.mjs',import.meta.url),'utf8'),a=src.indexOf('const sameOrdinals='),b=src.indexOf('if(!live()||await hash(sealed)',a);
 const body=src.slice(a,src.indexOf('  const reviewed=',a))+src.slice(src.indexOf('  const live=',a),b),source=new Uint8Array(1000000),sealed=source.slice(),physicalSeal=source.slice(),ordinals=[1],selectedOrdinals=[1],reviewed={};let compares=0,mutate=null;
 // Same actual private source reader already checks source before and
 // after host callback. The controlled reader does not supply the result
 // to the caller; it exercises actual source-fence control flow.
 const current=()=>{if(mutate){const f=mutate;mutate=null;f();}return true;},eq=(x,y)=>{compares++;return equalReviewedFixedBytes(x,y);},read=()=>eq(source,physicalSeal)&&current()&&eq(source,physicalSeal)?reviewed:null;
 const make=sameHost=>new Function('source','sealed','ordinals','selectedOrdinals','dense','same','equalReviewedFixedBytes','privateRequested','readNativeReviewedDamagedPhysicalSource','reviewedDamagedSource','reviewedDamagedIntent','reviewed','sameHost','current','equalBytes','let valid=true;'+body+'return live;')(source,sealed,ordinals,selectedOrdinals,Array.isArray,(x,y)=>JSON.stringify(x)===JSON.stringify(y),eq,true,read,{}, {},reviewed,sameHost,current,eq);
 // The same private source and caller policy remain exact; alternate
 // callback path still uses all original independent comparisons.
 const fast=make(true);assert.equal(fast(),true);assert.equal(compares,3);compares=0;assert.equal(make(false)(),true);assert.equal(compares,5);
 mutate=()=>{source[7]=1;};assert.equal(fast(),false);source[7]=0;assert.equal(fast(),false);
 const fresh=make(true);sealed[5]=1;assert.equal(fresh(),false);sealed[5]=0;assert.equal(fresh(),false);
 const next=make(true);ordinals[0]=2;assert.equal(next(),false);ordinals[0]=1;assert.equal(next(),false);
});

test('current damaged host accepts the complete disjoint multi-ordinary source cohort in one original/clean combined proof, never just first owner',async()=>{
 const {readFile}=await import('node:fs/promises'),{reviewedFixedBytes,copyReviewedFixedBytes,equalReviewedFixedBytes}=await import('../src/native-reviewed-fixed-bytes.mjs'),text=await readFile(new URL('../src/native-reviewed-damaged-host.mjs',import.meta.url),'utf8'),a=text.indexOf('async function prepareHost(r,current,'),b=text.indexOf('async function prepareHostCollection',a),cs=text.indexOf('const retainedPreviewSourceLeases=new WeakMap();'),ce=text.indexOf('async function prepareRetainedHostPreview(',cs);
 const make=()=>{const source=Uint8Array.of(1,2),sourceSha='a'.repeat(64),doc={fileDigest:sourceSha},units=Array.from({length:8},(_,i)=>({orig:'source'+i,text:'source'+i,tr:i<2?null:'譯'+i,boxes:[{x:1,y:10*i,w:20,h:10,text:'source'+i}]})),body={lines:units.map(u=>u.orig),result:units.map(u=>u.tr??u.orig),unresolved:units.map((u,i)=>i<2)},calls=[],r={doc,section:{units},body,view:{},page:1,ordinals:[0,1],readOrdinary:async(u,live)=>{calls.push(['pair',units.indexOf(u)]);return live()?{receipt:{u},target:u.tr,terms:new Map()}:null;}},same=(x,y)=>JSON.stringify(x)===JSON.stringify(y),proof={},clean={bytes:Uint8Array.of(3,4),binding:{sha:'b'.repeat(64)},ordinals:[0,1]},preparedPreviews=new WeakMap();
 const deps={reviewedFixedBytes,copyReviewedFixedBytes,equalReviewedFixedBytes,own:(o,k)=>o[k],exactArray:Array.isArray,snapshotArray:x=>x.slice(),arrayCurrent:same,same,captureNativeReviewedDamagedPhysicalIntent:()=>{calls.push('intent');return {};},prepareNativeReviewedDamagedPhysicalSource:async()=>{calls.push('source');return proof;},deriveNativeReviewedDamagedPhysicalSubset:()=>null,prepareReviewedLogicalRolePageOmission:async()=>{calls.push('omission');return clean;},prepareBoundedReviewedDamagedNeighbourVisibility:async a=>{calls.push(['neighbour',a.source===source?'original':'clean',a.targets.map(x=>x.original)]);return {};},prepareReviewedDamagedOrdinaryCombinedOmission:async a=>{calls.push(['combined',a.ordinaryPairs.map(x=>units.indexOf(x.unit))]);return {...clean,ordinals:[0,1,...a.ordinaryPairs.map(x=>units.indexOf(x.unit))]};},prepareReviewedDamagedLogicalRolePreview:async a=>{calls.push(['carrier',a.omission.ordinals]);return a.omission;},prepareReviewedDamagedLogicalRoleCarrier:async()=>null,readReviewedDamagedLogicalRolePreviewHost:c=>({binding:{ordinals:c.ordinals},current:()=>true}),readReviewedDamagedLogicalRoleHost:()=>null,preparedPreviews,preparedHosts:new WeakMap()};
 const run=new Function(...Object.keys(deps),text.slice(cs,ce)+text.slice(a,b)+'return prepareHost;')(...Object.values(deps));return {run,r,calls,source,sourceSha};};
 const f=make(),opts={source:f.source,sourceSha:f.sourceSha,ordinaryOrdinals:[2,3,4,5,6],open(){},OPS:{},createCanvas(){}};
 const p=await f.run(f.r,()=>true,opts,null,true);assert.ok(p?.current());assert.deepEqual(p.host.binding.ordinals,[0,1,2,3,4,5,6]);assert.deepEqual(f.calls.filter(x=>Array.isArray(x)&&x[0]==='pair').map(x=>x[1]),[2,3,4,5,6]);assert.equal(f.calls.filter(x=>Array.isArray(x)&&x[0]==='combined').length,1);assert.equal(f.calls.filter(x=>Array.isArray(x)&&x[0]==='neighbour').length,2);
 for(const ordinals of [[2,2],[4,3],[1,2],[90]])assert.equal(await f.run(f.r,()=>true,{...opts,ordinaryOrdinals:ordinals},null,true),null);
 f.r.body.unresolved[4]=true;assert.equal(await f.run(f.r,()=>true,opts,null,true),null);
});

test('actual combined native omission admits every independently proved disjoint ordinary owner, stops before PDF stage for duplicate, stale and foreign receipts',async()=>{
 const {readFile}=await import('node:fs/promises'),{boundedSourceSHA256:sha}=await import('../src/bounded-source-sha.mjs'),src=await readFile(new URL('../src/native-logical-role-page-omission.mjs',import.meta.url),'utf8'),start=src.indexOf('export async function prepareReviewedDamagedOrdinaryCombinedOmission('),end=src.indexOf('export async function readReviewedDamagedCombinedVisibility',start);
 // Controlled private source proof seam only: admit exact receipt rows to
 // the single numeric transaction; intentionally stop before PDF opens.
 const code=src.slice(start,end).replace('export async function','async function').replace("const {readCurrentReviewedPairPhysicalCandidate}=await import('./reviewed-pair-bundled.mjs');",'');
 const make=()=>{let op=0,live=true;const original=Uint8Array.of(1,2),damagedOmission={bytes:Uint8Array.of(3,4),binding:{pageNumber:2,sourceSha:'x'}},neighbour={pageNumber:2,selectedRawSHAs:[['a'],['b']]},cleanNeighbour={pageNumber:2,selectedRawSHAs:[['a'],['b']]},doc={},scope=[2,3],units=scope.map(i=>({id:i})),items=units.map((unit,i)=>({unit,target:'譯'+i,terms:new Map(),receipt:{}})),owners=new Map(scope.map((o,i)=>[o,{ordinal:o,sourceSHA:sha('原'+i),rawIndices:[o]}])),p={contentSHA:'x',items:[],view:[],pages:2,transcript:[],groups:[[1]],selected:[1]},n={originalLayer:true,damagedOmission,original,owners,plan:{...p,groups:[[2],[3]]},live:()=>true},proof={reviewed:true,source:original,originalPlan:p,targets:[{ordinal:1,rawIndices:[1]}],valid:true,live:()=>true,sealedReviewedOutput:damagedOmission.bytes};
 const identities=items.map(x=>({...x}));const deps={proofs:new WeakMap([[damagedOmission,proof]]),boundedNeighbourProofs:new WeakMap([[neighbour,n],[cleanNeighbour,{...n,originalLayer:false}]]),readCurrentReviewedPairPhysicalCandidate:async(r,args)=>{const i=identities.findIndex(x=>x.receipt===r&&x.unit===args.unit&&x.target===args.target&&x.terms===args.terms);return i<0?null:{ordinal:scope[i],page:2,sourceSHA:sha('原'+i),targetSHA:sha(items[i].target),current:()=>live};},dense:Array.isArray,exactOwn:(o,ks)=>!!o&&Object.keys(o).length===ks.length&&ks.every(k=>Object.hasOwn(o,k)),same:(a,b)=>JSON.stringify(a)===JSON.stringify(b),nativeReviewedDamagedPageOmissionCurrent:async()=>true,sha,copyReviewedFixedBytes:x=>x.slice(),equalReviewedFixedBytes:(a,b)=>JSON.stringify(a)===JSON.stringify(b),PDFDocument:{load:async()=>{op++;throw Error('controlled stop before PDF parse');}}};
 const run=new Function(...Object.keys(deps),code+'return prepareReviewedDamagedOrdinaryCombinedOmission;')(...Object.values(deps));return {run,items,owners,stop:()=>live=false,opens:()=>op,args:{damagedOmission,original,neighbour,cleanNeighbour,doc,ordinaryPairs:items,open(){},OPS:{},current:()=>true}};};
 const x=make();assert.equal(await x.run(x.args),null);assert.equal(x.opens(),1,'exact complete source cohort reaches exactly one numeric original stage');
 for(const mutate of [x=>x.items[1]=x.items[0],x=>x.items[1]={...x.items[1],receipt:{}},x=>x.owners.get(3).rawIndices=[2],x=>x.owners.get(3).rawIndices=[1],x=>x.stop()]){const v=make();mutate(v);assert.equal(await v.run(v.args),null);assert.equal(v.opens(),0);}
 const foreign=make();foreign.args.cleanNeighbour={...foreign.args.cleanNeighbour};assert.equal(await foreign.run(foreign.args),null);assert.equal(foreign.opens(),0);
});
