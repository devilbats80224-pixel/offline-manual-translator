import test from 'node:test';import assert from 'node:assert/strict';
import * as matching from '../src/native-recovered-line-matching.mjs';
const raw=[{str:'H',transform:[12,0,0,12,20,40],height:12,width:8},{str:'2',transform:[8,0,0,8,28,38.5],height:8,width:4},{str:'O',transform:[12,0,0,12,32,40],height:12,width:8},{str:'™',transform:[8,0,0,8,40,45.5],height:8,width:6},{str:'*',transform:[8,0,0,8,46,45.5],height:8,width:4}];
const b={text:'H2O™',x:20,y:40,w:26,h:13.5},scope=[20,37.03,46,51.88],rows=raw.map((r,i)=>({i,text:r.str,eligible:true,bounds:[r.transform[4],r.transform[5]-r.height*.22,r.transform[4]+r.width,r.transform[5]+r.height*.88]}));
test('owned shifted glyph scope comes only from independent raw items, not generic envelope expansion',()=>{
 assert.equal(matching.matchBoundedNativeLineShows(rows,scope,b.text,{microIdentity:true}).length,0);
 const resolve=matching.matchOwnedShiftedNativeLineShows??(()=>null),found=resolve(rows,scope,b,raw,[0,1,2,3]);assert.ok(found);assert.deepEqual(found.matches,[[0,1,2,3]]);assert.deepEqual(found.scope,[20,36.74,46,52.54]);
 assert.equal(resolve(rows,scope,b,raw,[0,1,2,3,4]),null);
 assert.equal(resolve(rows,scope,b,raw,[0,1,2,4]),null);
 const spoof=rows.map((r,i)=>i===3?{...r,bounds:[40,43,46,57]}:r);assert.equal(resolve(spoof,scope,b,raw,[0,1,2,3]),null);
 const foreign=raw.map((r,i)=>i===4?{...r,str:'™',transform:[8,0,0,8,40,45.5]}:r);assert.equal(resolve(rows,scope,b,foreign,[0,1,2,3]),null);
 assert.equal(resolve([...rows,...rows],scope,b,raw,[0,1,2,3]),null);
});
test('counted source SKU carrier uses actual glyph bounds even when same styled run contains quantity and SKU suffix',()=>{
 const text='• (1) HT5790S-25 MIRAWIPES®',target='• (1) HT5790S-25 高纖無塵布（MIRAWIPES®）',b={text,x:10,y:40,w:100,h:12},scope=[10,37.36,110,50.56];
 const a=[{str:text,transform:[12,0,0,12,10,40],height:12,width:100}],glyphs=[...text].map((text,i)=>({text,left:10+i*3,right:10+i*3+2}));
 const shows=[{i:1,text,eligible:true,bounds:[10,37.36,110,50.56],glyphs}];const proof=matching.readOwnedCountedSkuGlyphAnchor??(()=>null);
 const found=proof(shows,scope,b,a,[0],text,target);assert.ok(found);assert.equal(found.prefix,'• (1) HT5790S-25');assert.equal(found.skuRight,glyphs[15].right);assert.equal(found.tailLeft,glyphs[17].left);
 assert.equal(proof(shows,scope,b,a,[0],text,target.replace('HT5790S-25','HT5790S-24')),null);
 assert.equal(proof(shows,scope,b,a,[0],text.replace('HT5790S-25','HT5790S-24'),target),null);
 assert.equal(proof(shows,scope,b,[{...a[0],str:'foreign'}],[0],text,target),null);
 assert.equal(proof([...shows,...shows],scope,b,a,[0],text,target),null);
});
const retained=process.env.FO16_RESOURCE_FIXTURE;
test('actual retained Fo16 physical SHOW owners and all five exact counted SKU boundaries: source only',{skip:!retained},async()=>{
 const {readFile}=await import('node:fs/promises'),{createHash}=await import('node:crypto'),{getDocument,OPS}=await import('pdfjs-dist/legacy/build/pdf.mjs');
 const {extractNativePdfPageText}=await import('../src/native-page-text.mjs'),{nativeItemOwnershipForPage}=await import('../src/native-item-ownership.mjs'),{captureBoundedNativeLogicalOmissionTranscript}=await import('../src/pdf-native-scoped-omission.mjs'),{pdfSupplyAnchor}=await import('../src/pdf-style.mjs');
 const bytes=new Uint8Array(await readFile(retained)),edition=createHash('sha256').update(bytes).digest('hex');
 assert.equal(edition,'9cc7212b1dedfa326e8af25b61a2944b3e675587e27ac4bf5da8cdf9694a41ac');
 const task=getDocument({data:bytes,disableFontFace:true,fontExtraProperties:true});
 try{
 const pg=await (await task.promise).getPage(1),raw=await pg.getTextContent(),list=await pg.getOperatorList(),section=(await extractNativePdfPageText({pg,raw,view:pg.getViewport({scale:1}),p:1,OPS})).section,owners=nativeItemOwnershipForPage(section).rows;
 const trace=captureBoundedNativeLogicalOmissionTranscript(pg,list,OPS,{glyphGeometry:true}),pack=JSON.parse(await readFile(new URL('../src/public-draft-result-pack.json',import.meta.url))).find(x=>x.rawSHA===edition).body[0],scope=b=>[b.x,b.y-b.h*.22,b.x+b.w,b.y+b.h*.88];
 for(const [i,ids] of [[13,[363,368,373,378,381,384,389,394,400]],[24,[898,902,906,914,918]]]){
  const b=section.units[i].boxes[0],q=scope(b),idx=owners[i].indices;
  assert.deepEqual(matching.matchBoundedNativeLineShows(trace.out,q,b.text,{microIdentity:true}),[]);
  const found=matching.matchOwnedShiftedNativeLineShows(trace.out,q,b,raw.items,idx);assert.ok(found);assert.deepEqual(found.matches[0].map(j=>trace.out[j].i),ids);
  const next=raw.items.findIndex((r,j)=>j>idx.at(-1)&&r.str?.trim());assert.ok(next>idx.at(-1));assert.equal(matching.matchOwnedShiftedNativeLineShows(trace.out,q,b,raw.items,[...idx,next]),null);
 }
 for(let i=20;i<=24;i++){const unit=section.units[i],b=unit.boxes[0],target=pack.result[i],idx=owners[i].indices;
  assert.equal(pdfSupplyAnchor(b.styleRuns,unit.orig,target),null);
  const found=matching.readOwnedCountedSkuGlyphAnchor(trace.out,scope(b),b,raw.items,idx,unit.orig,target);assert.ok(found);assert.ok(found.skuRight<found.expected&&found.expected<found.tailLeft);
  assert.equal(matching.readOwnedCountedSkuGlyphAnchor(trace.out,scope(b),b,raw.items,idx,unit.orig,target.replace(found.code,found.code+'X')),null);
 }
 }finally{await task.destroy();}
});
