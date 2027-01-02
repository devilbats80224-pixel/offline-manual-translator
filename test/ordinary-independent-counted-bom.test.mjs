import test from 'node:test';
import assert from 'node:assert/strict';
import * as bom from '../src/native-recovered-line-matching.mjs';

test('one real protected counted row does not strand safe independent siblings',async()=>{
 const collect=bom.collectIndependentCountedBomRows??(()=>[]);
 const fit=bom.fitIndependentCountedBomRows??(()=>null);
 const closed=bom.retainIndependentCountedBomOwners??(()=>[]);
 const group=Array.from({length:4},(_,i)=>({unit:{i},box:{x:10,y:100-i*20,w:100,h:12}}));
 const plan=({unit,box:b},i)=>i===3?false:{unit,b,texts:['long','short'],X:10,Y:i*20,W:90,H:12};
 const rows=await collect(group,plan);
 assert.deepEqual(rows.map(r=>r.unit.i),[0,1,2]);
 const fitted=fit(rows,(t,size,r)=>r.unit.i!==1&&t==='short');
 assert.equal(fitted.size,12);assert.deepEqual(fitted.selected.map(v=>v.row.unit.i),[0,2]);
 const toTile=x=>({r:x.row,box:[10,100-x.row.unit.i*20,100,112-x.row.unit.i*20]});
 const scopes=({box:b})=>[10,b.y,110,b.y+12];
 assert.deepEqual(closed(fitted.selected.map(toTile),group,scopes,x=>x.box).map(x=>x.r.unit.i),[0,2]);
 const conflict=fitted.selected.map(toTile);conflict[1].box=[10,47,100,65]; // intersects held row 3
 assert.deepEqual(closed(conflict,group,scopes,x=>x.box).map(x=>x.r.unit.i),[0]);
 assert.deepEqual(closed(fitted.selected.map(toTile),group,()=>null,x=>x.box),[]);
 assert.deepEqual(closed(conflict,group,scopes,x=>x.box,()=>false).map(x=>x.r.unit.i),[0]);
 assert.deepEqual(closed(conflict,group,scopes,x=>x.box,q=>q[3]-q[1]===5).map(x=>x.r.unit.i),[0,2]);
 assert.deepEqual(await collect(group,plan,()=>false),[]);
 assert.deepEqual((await collect(group,(r,i)=>({...plan(r,0),unit:r.unit,Y:i===1?0:i*20}))).map(r=>r.unit.i),[2,3]);
 const adjacent=group.slice(0,2),overlapping=(r,i)=>({...plan(r,0),unit:r.unit,Y:i*10});
 assert.deepEqual(await collect(adjacent,overlapping,()=>true,()=>{}),[]);
 assert.equal((await collect(adjacent,overlapping,()=>true,(a,b,excess)=>{a.H-=excess;})).length,2);
});

test('actual Fo03 and Fo09 source last counted row has foreign below-list blocker; unrelated safe rows survive exact raw owner guard',{skip:!process.env.FO16_RESOURCE_FIXTURE},async()=>{
 const {readFile}=await import('node:fs/promises'),{dirname,join}=await import('node:path'),{createHash}=await import('node:crypto'),{getDocument,OPS,VerbosityLevel}=await import('pdfjs-dist/legacy/build/pdf.mjs');
 const {extractNativePdfPageText}=await import('../src/native-page-text.mjs'),{nativeItemOwnershipForPage}=await import('../src/native-item-ownership.mjs'),{captureBoundedNativeLogicalOmissionTranscript}=await import('../src/pdf-native-scoped-omission.mjs'),{contiguousUniformBomGroups}=await import('../src/layout-report.mjs'),{pdfVectorMarks}=await import('../src/pdf-style.mjs'),{rasterBounds}=await import('../src/pdf-image-bounds.mjs');
 const pack=JSON.parse(await readFile(new URL('../src/public-draft-result-pack.json',import.meta.url)));
 for(const [id,first,last,foreign] of [['foamtec-03',25,32,33],['foamtec-09',17,22,23]]){
  const bytes=new Uint8Array(await readFile(join(dirname(process.env.FO16_RESOURCE_FIXTURE),id+'.pdf'))),edition=createHash('sha256').update(bytes).digest('hex'),body=pack.find(x=>x.rawSHA===edition).body[0],task=getDocument({data:bytes,disableFontFace:true,useSystemFonts:false,isEvalSupported:false,verbosity:VerbosityLevel.ERRORS});
  try{const pg=await (await task.promise).getPage(1),raw=await pg.getTextContent(),list=await pg.getOperatorList(),{section:s}=await extractNativePdfPageText({pg,raw,view:pg.getViewport({scale:1}),p:1,OPS}),owner=nativeItemOwnershipForPage(s),trace=captureBoundedNativeLogicalOmissionTranscript(pg,list,OPS,{glyphGeometry:true});
   for(const [i,u] of s.units.entries())if(body.lines[i]===u.orig)u.put(body.result[i]);
   const group=contiguousUniformBomGroups(s.units).find(g=>s.units.indexOf(g[0].unit)===first);assert.equal(s.units.indexOf(group.at(-1).unit),last);
   const selected=new Set(group.map(r=>r.unit)),outside=s.units.filter(u=>!selected.has(u)).flatMap(u=>u.boxes.map(b=>({unit:u,box:[b.x,b.y-b.h*.22,b.x+b.w,b.y+b.h]})));
   const hard=[...rasterBounds(list,OPS),...(await pg.getAnnotations()).map(a=>a.rect),...pdfVectorMarks(list,OPS).map(m=>m.box),...outside.map(q=>q.box)],blocked=[];
   const plans=await bom.collectIndependentCountedBomRows(group,({unit,box:b},i)=>{
    const ord=s.units.indexOf(unit),part=bom.readOwnedCountedSkuGlyphAnchor(trace.out,[b.x,b.y-b.h*.22,b.x+b.w,b.y+b.h*.88],b,raw.items,owner.rows[ord].indices,unit.orig,unit.tr);assert.ok(part,id+' '+ord);
    const prev=group[i-1]?.box,next=group[i+1]?.box,originalTop=prev?(prev.y+b.y)/2+b.h*.45:b.y+b.h-.8,bottom=next?(next.y+b.y)/2+b.h*.45:b.y-b.h*.24;
    const top=bom.planCountedBomProtectedTop({left:part.skuRight,right:b.x+b.w,top:originalTop,bottom,baseline:b.y},hard)??originalTop;
    if(hard.some(([l,lo,r,hi])=>l<part.expected&&r>part.expected&&lo<top&&hi>bottom)){
     blocked.push(ord);assert.ok(outside.some(({unit,box:[l,lo,r,hi]})=>s.units.indexOf(unit)===foreign&&l<part.expected&&r>part.expected&&lo<top&&hi>bottom));return false;
    }
    // Test source geometry alone: no canvas, no claimed physical target fit.
    return {unit,b,X:Math.ceil(part.expected*10),Y:Math.ceil((792-top)*10),W:Math.floor((b.x+b.w-part.expected)*10),H:Math.floor((top-bottom)*10),scope:[part.expected,bottom,b.x+b.w,top]};
   });assert.deepEqual(blocked,[last]);
   const approved=bom.retainIndependentCountedBomOwners(plans.map(r=>({r})),group,({unit})=>bom.countedBomRawOwnerScope(raw.items,owner.rows[s.units.indexOf(unit)].indices,unit.orig),({r})=>r.scope);
   assert.ok(approved.some(x=>s.units.indexOf(x.r.unit)===first));assert.ok(approved.length>=(id==='foamtec-09'?4:1));assert.ok(!approved.some(x=>s.units.indexOf(x.r.unit)===last));
   assert.equal(pg.recordedBBoxes,null,'source only; no original page render');
  }finally{await task.destroy();}
 }
});

test('actual Fo35 final two counted owners independently prove the raw SKU glyph boundary; preceding prose remains foreign',{skip:!process.env.FO16_RESOURCE_FIXTURE},async()=>{
 const {readFile}=await import('node:fs/promises'),{dirname,join}=await import('node:path'),{createHash}=await import('node:crypto'),{getDocument,OPS,VerbosityLevel}=await import('pdfjs-dist/legacy/build/pdf.mjs');
 const {extractNativePdfPageText}=await import('../src/native-page-text.mjs'),{nativeItemOwnershipForPage}=await import('../src/native-item-ownership.mjs'),{captureBoundedNativeLogicalOmissionTranscript}=await import('../src/pdf-native-scoped-omission.mjs'),{contiguousUniformBomGroups}=await import('../src/layout-report.mjs'),{default:packs}=await import('../src/public-draft-result-pack.json',{with:{type:'json'}}),bom=await import('../src/native-recovered-line-matching.mjs');
 const p=packs.find(x=>x.id==='foamtec-35'),bytes=new Uint8Array(await readFile(join(dirname(process.env.FO16_RESOURCE_FIXTURE),'foamtec-35.pdf')));assert.equal(createHash('sha256').update(bytes).digest('hex'),p.rawSHA);
 const task=getDocument({data:bytes,disableFontFace:true,useSystemFonts:false,isEvalSupported:false,verbosity:VerbosityLevel.ERRORS});
 try{
  const pg=await (await task.promise).getPage(1),raw=await pg.getTextContent(),list=await pg.getOperatorList(),{section:s}=await extractNativePdfPageText({pg,raw,view:pg.getViewport({scale:1}),p:1,OPS}),owner=nativeItemOwnershipForPage(s),trace=captureBoundedNativeLogicalOmissionTranscript(pg,list,OPS,{glyphGeometry:true});
  for(const [i,u] of s.units.entries()){assert.equal(u.orig,p.body[0].lines[i]);u.put(p.body[0].result[i]);}
  const group=contiguousUniformBomGroups(s.units).find(g=>g[0].unit===s.units[26]);assert.deepEqual(group?.map(r=>s.units.indexOf(r.unit)),[26,27]);
  for(const {unit,box:b} of group){
   const i=s.units.indexOf(unit),indices=owner.rows[i].indices,scope=[b.x,b.y-b.h*.22,b.x+b.w,b.y+b.h*.88];
   assert.ok(bom.countedBomRawOwnerScope(raw.items,indices,unit.orig));
   const anchor=bom.readOwnedCountedSkuGlyphAnchor(trace.out,scope,b,raw.items,indices,unit.orig,unit.tr);assert.ok(anchor,'actual selected quantity/SKU glyph gap '+i);
   assert.equal(anchor.code,i===26?'HT1000':'HT5790S-25');
   assert.equal(bom.readOwnedCountedSkuGlyphAnchor(trace.out,scope,b,raw.items,owner.rows[25].indices,unit.orig,unit.tr),null);
   assert.equal(bom.readOwnedCountedSkuGlyphAnchor(trace.out,scope,b,raw.items,indices,unit.orig,unit.tr.replace(anchor.code,'HT9999')),null);
  }
  assert.equal(pg.recordedBBoxes,null,'source only; no original render or claimed target placement');
 }finally{await task.destroy();}
});

test('retained Fo17 p1 last counted owner can retreat only the proven foreign bottom fringe without moving its baseline',async()=>{
 const {default:packs}=await import('../src/public-draft-result-pack.json',{with:{type:'json'}}),p=packs.find(x=>x.id==='foamtec-17'),u=p.nativeSkeleton[0].units;
 const b=u[28].boxes[0],foreign=u[29].boxes[0],right=b.x+b.w;
 assert.match(u[28].orig,/HT1714/u);assert.match(u[29].orig,/container/u);
 const baseline=b.y,top=(u[27].boxes[0].y+b.y)/2+b.h*.45,bottom=b.y-b.h*.24;
 const blocker=[foreign.x,foreign.y-foreign.h*.22,foreign.x+foreign.w,foreign.y+foreign.h];
 const left=b.styleRuns.find(r=>r.text==='UltraSOLV').x;
 assert.ok(blocker[0]<left&&blocker[2]>left&&blocker[1]<top&&blocker[3]>bottom);
 assert.equal(bom.planCountedBomProtectedBottom({left,right,top,bottom,baseline},[blocker]),blocker[3]);
 assert.equal(bom.planCountedBomProtectedBottom({left,right,top,bottom,baseline},[[blocker[0],blocker[1],blocker[2],baseline]]),null,'no source baseline removal');
 assert.equal(bom.planCountedBomProtectedBottom({left,right,top,bottom,baseline},[[blocker[0],bottom+.1,blocker[2],bottom+.2]]),null,'no middle-plane clipping');
 assert.equal(bom.countedBomTrimmedBandUnchanged(new Uint8Array([255,255,255,255]),new Uint8Array([0,255,255,255])),false,'selected text in removed fringe keeps row held');
});

test('actual BOM refusal and partial group fit survive later unrelated retained-layout progress',async()=>{
 const {ordinaryVisualStageEvidence,appendOrdinaryVisualStageEvidence}=await import('../src/ordinary-visual-completion.mjs'),stages=[];
 for(const [i,stage] of ['ui-layout-ordinary-bom-group-eligible','ui-layout-ordinary-bom-held-blocker','ui-layout-ordinary-bom-held-native-owner','ui-layout-ordinary-bom-fit-current'].entries())appendOrdinaryVisualStageEvidence(stages,ordinaryVisualStageEvidence({stage,private:'do not emit'},i));
 for(let i=0;i<100;i++)appendOrdinaryVisualStageEvidence(stages,ordinaryVisualStageEvidence({stage:'ordinary-owner-2-attempted'},i+5));
 assert.equal(stages.filter(x=>x.stage.startsWith('ui-layout-ordinary-bom-')).length,4);
 assert.ok(stages.every(x=>Object.keys(x).sort().join(',')==='elapsedMs,stage'));
});
test('actual Fo17 raised-trademark rows recover the same exact independent raw SKU separator when whole SHOW matching is unavailable',async()=>{
 const {default:packs}=await import('../src/public-draft-result-pack.json',{with:{type:'json'}}),p=packs.find(x=>x.id==='foamtec-17'),read=bom.readOwnedCountedSkuRawBoundary??(()=>null);
 for(const i of [25,26,27,28]){
  const u=p.nativeSkeleton[0].units[i],b=u.boxes[0],runs=b.styleRuns,brand=runs[2],swabs=runs[3],bullet={text:'•',x:b.x,y:b.y,w:5.52};
  // Exact retained native raw occurrence geometry: trademark is separately
  // raised, and does not merge the preceding independent SKU item.
  const mark={text:'® ',x:brand.x+brand.w,y:b.y+5.52,w:swabs.x-brand.x-brand.w};
  const items=[bullet,runs[0],runs[1],brand,mark,swabs].map(r=>({str:r.text,transform:[12,0,0,12,r.x,r.y??b.y],width:r.w,height:r===mark?7.98:12})),indices=items.map((_,i)=>i);
  const q=read(b,items,indices,u.orig,p.body[0].result[i]);assert.equal(q?.code,runs[1].text);assert.equal(q.skuRight,runs[1].x+runs[1].w);assert.equal(q.tailLeft,brand.x);assert.ok(q.skuRight<q.tailLeft);
  assert.equal(read(b,items,indices.slice(1),u.orig,p.body[0].result[i]),null);
  assert.equal(read(b,items,indices,u.orig,p.body[0].result[i].replace(q.code,'HT9999')),null);
  const stale=structuredClone(items);stale[3].transform[4]=stale[2].transform[4]+stale[2].width-1;assert.equal(read(b,stale,indices,u.orig,p.body[0].result[i]),null);
 }
});
test('actual preceding-row foreign ink in a trimmed BOM band is not selected ink; only exact independently omitted selected row may prove this',()=>{
 const read=bom.countedBomSelectedTrimBandCurrent??(()=>false),W=14,H=9,original=new Uint8ClampedArray(W*H*4).fill(255),allClean=original.slice(),selectedClean=original.slice();
 const ink=(p,x,y)=>p.set([0,0,0,255],(y*W+x)*4);
 // The retained actual Fo17 rows25/26 have preceding ink in the
 // proposed leading band and a real blank separator before own text.
 ink(original,5,1);ink(selectedClean,5,1);ink(original,6,5);
 const crop={rect:[0,0,W,H],current:()=>true,clean:{getContext:()=>({getImageData:()=>({data:selectedClean})})}};
 assert.equal(bom.countedBomTrimmedBandUnchanged(original.subarray(0,W*3*4),allClean.subarray(0,W*3*4)),false);
 const get=(x,y,w,h)=>{const out=new Uint8ClampedArray(w*h*4);for(let row=0;row<h;row++)out.set(original.subarray(((y+row)*W+x)*4,((y+row)*W+x+w)*4),row*w*4);return out;};
 const readSelected=(x,y,w,h)=>{const out=new Uint8ClampedArray(w*h*4);for(let row=0;row<h;row++)out.set(selectedClean.subarray(((y+row)*W+x)*4,((y+row)*W+x+w)*4),row*w*4);return out;};
 assert.equal(read({band:[0,0,W,3],selectedRect:crop.rect,current:crop.current,readOriginal:get,readSelected}),true);
 assert.equal(read({band:[0,0,W,6],selectedRect:crop.rect,current:crop.current,readOriginal:get,readSelected}),false,'actual selected source ink cannot be trimmed');
 assert.equal(read({band:[0,0,W,3],selectedRect:crop.rect,current:()=>false,readOriginal:get,readSelected}),false);
});
test('owner-local counted diagnostics retain only a closed actual source or fit reason',async()=>{
 const {ordinaryVisualStageEvidence,appendOrdinaryVisualStageEvidence}=await import('../src/ordinary-visual-completion.mjs'),stages=[];
 const values=['ordinary-owner-25-bom-blocker-held','ordinary-owner-26-bom-fit-held','ordinary-owner-27-bom-committed'];
 for(const [i,stage] of values.entries())appendOrdinaryVisualStageEvidence(stages,ordinaryVisualStageEvidence({stage,raw:'not emitted'},i));
 for(let i=0;i<60;i++)appendOrdinaryVisualStageEvidence(stages,ordinaryVisualStageEvidence({stage:'ordinary-owner-2-attempted'},i+8));
 for(const stage of values)assert.ok(stages.some(x=>x.stage===stage));
 assert.notEqual(ordinaryVisualStageEvidence({stage:'ordinary-owner-25-bom-private-text-held'},1)?.stage,'ordinary-owner-25-bom-private-text-held');
});
test('actual Fo17 partial native swab cohort cannot send remaining same-role members through unrelated compact row fallback',async()=>{
 const {default:packs}=await import('../src/public-draft-result-pack.json',{with:{type:'json'}}),{contiguousUniformBomGroups}=await import('../src/layout-report.mjs'),p=packs.find(x=>x.id==='foamtec-17'),units=structuredClone(p.nativeSkeleton[0].units);units.forEach((u,i)=>u.tr=p.body[0].result[i]);
 const group=contiguousUniformBomGroups(units).find(g=>g.some(r=>r.unit===units[25])),committed=new Set([units[27],units[28]]),route=bom.currentCountedBomSiblingNaturalRoute??(()=>false);
 const args=i=>({group,unit:units[i],committed,reading:{unit:units[i],source:units[i].orig,target:units[i].tr,current:()=>true},rawOwnerCurrent:()=>true});
 assert.equal(route(args(25)),true);assert.equal(route(args(26)),true);
 assert.equal(route(args(24)),false,'different source product role is not a failed swab sibling');
 assert.equal(route(args(27)),false,'already committed current source is never redrawn');
 assert.equal(route({...args(25),reading:{...args(25).reading,target:'錯誤'}}),false);
 assert.equal(route({...args(26),rawOwnerCurrent:()=>false}),false);
 assert.equal(route({...args(26),committed:new Set()}),false);
});
