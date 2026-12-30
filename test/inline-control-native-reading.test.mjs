import test from 'node:test';import assert from 'node:assert/strict';
import packs from '../src/public-draft-result-pack.json' with {type:'json'};
import {inlineControlNativeRole,readCurrentInlineControlBodyReadings,bindCurrentInlineControlBodyReadings,readBoundCurrentInlineControlBodyReading} from '../src/inline-control-native-reading.mjs';
import {projectKnownAdjacentProductReading,hasCurrentBundledInlineControlReading} from '../src/public-embedded-image-draft-reading.mjs';
import {ordinaryVisualBodyCoverage} from '../src/ordinary-visual-completion.mjs';
const p=packs.find(x=>x.id==='yale-kla-p7'),b=p.body[6];
const c=[
 [773,12,13,'LEVEL','水平校正','水平校正按鈕。'],
 [784,15,16,'LEVEL','水平校正','水平校正鍵，以儲存傾斜位置。'],
 [796,19,20,'STATS','統計','統計功能，查看配方對話框所勾選的任何參數。'],
 [808,21,22,'CALC','計算','計算鍵，以在游標移動後更新統計（STATS）。'],
 [844,32,33,'MAN LOAD','手動裝載','3. 按下手動裝載（MAN LOAD）（']
];
test('actual source context maps only the known inline control meaning to the right-hand native text; MAN LOAD already named',()=>{
 for(const [operatorIndex,left,right,source,target,expected] of c){
  const r=inlineControlNativeRole({source,target,sourceBefore:b.lines[left],sourceAfter:b.lines[right]});assert.ok(r,operatorIndex);assert.equal(r.target,expected);
  assert.equal(r.side,source==='MAN LOAD'?'before':'after');
  assert.equal(inlineControlNativeRole({source:'FOREIGN',target,sourceBefore:b.lines[left],sourceAfter:b.lines[right]}),null);
  assert.equal(inlineControlNativeRole({source,target,sourceBefore:b.lines[left],sourceAfter:b.lines[right]+' unrelated'}),null);
  assert.equal(inlineControlNativeRole({source,target:'不正確的功能',sourceBefore:b.lines[left],sourceAfter:b.lines[right]}),null);
 }
});
test('semantic candidate cannot authorize native/image source without an issued actual private owner',()=>{
 const section={p:7,units:b.lines.map(orig=>({orig,text:orig}))},sections=Array.from({length:p.pages},(_,i)=>i===6?section:{p:i+1}),doc={fileDigest:p.rawSHA,sections},body={...b,result:b.result.slice(),unresolved:b.unresolved.slice()};
 assert.deepEqual(readCurrentInlineControlBodyReadings({doc,section,body,terms:new Map(),bytes:p.rawBytes,current:()=>true}),[]);
 assert.deepEqual(readCurrentInlineControlBodyReadings({doc,section,body,terms:new Map(),bytes:p.rawBytes,current:()=>false,readControlOwner:()=>({current:()=>true})}),[]);
});
import {readFile} from 'node:fs/promises';import {createHash} from 'node:crypto';
import {getDocument,OPS} from 'pdfjs-dist/legacy/build/pdf.mjs';
import {extractNativePdfPageText} from '../src/native-page-text.mjs';
import {bindNativeItemOwnershipDocument} from '../src/native-item-ownership.mjs';
import {rasterBounds} from '../src/pdf-image-bounds.mjs';
import {sourceGraphicInventory} from '../src/source-graphic-inventory.mjs';
import {readApprovedDomainRelation} from '../src/approved-domain-relations.mjs';
import {parseGlossary,glossarySeed} from '../src/core.mjs';
import {readCurrentInlineControlSourceOwner} from '../src/public-embedded-image-draft-reading.mjs';
const fixture=process.env.ORDINARY_CURRENT_FOOTER_FIXTURES;
test('actual Yale original native members and distinct real image operators authenticate all five control readings; stale/foreign denied',{skip:!fixture},async()=>{
 const bytes=new Uint8Array(await readFile(fixture+'/yale-kla-p7.pdf')),edition=createHash('sha256').update(bytes).digest('hex');assert.equal(edition,p.rawSHA);
 const task=getDocument({data:new Uint8Array(bytes),disableFontFace:false,useSystemFonts:true,fontExtraProperties:true});try{
  const pdf=await task.promise,pg=await pdf.getPage(7),raw=await pg.getTextContent(),list=await pg.getOperatorList(),view=pg.getViewport({scale:1}),annotations=await pg.getAnnotations({intent:'any'}),named=[],paints=[];
  const raster=rasterBounds(list,OPS,{onUprightNamed:q=>named.push(q),onRasterPaint:q=>paints.push(q)}),inventory=sourceGraphicInventory(list,OPS,raster,paints,annotations.length,{items:raw.items,viewBox:view.viewBox,rotation:view.rotation,annotations});
  const {section}=await extractNativePdfPageText({pg,raw,view,p:7,OPS}),sections=Array.from({length:pdf.numPages},(_,i)=>i===6?section:{p:i+1}),doc={fileDigest:edition,sections,nativeSourceItemAt:bindNativeItemOwnershipDocument(sections,edition),namedRasterOwnersAt:()=>named,rasterAt:()=>raster,graphicInventoryAt:()=>inventory};
  const body={...b,result:b.result.slice(),unresolved:b.unresolved.slice(),lines:b.lines.slice()},terms=parseGlossary(glossarySeed);let live=true;
  for(const [,l,r] of c)for(const i of [l,r]){body.result[i]=readApprovedDomainRelation(body.lines[i],body.lines);body.unresolved[i]=false;section.units[i].put(body.result[i]);}
  const args={doc,section,body,terms,bytes:bytes.length,current:()=>live},found=readCurrentInlineControlBodyReadings(args);
  assert.deepEqual(found.map(q=>q.operatorIndex),c.map(q=>q[0]));assert.deepEqual(found.map(q=>q.bodyOrdinal),[13,16,20,22,32]);
  assert.equal(new Set(found.map(q=>JSON.stringify(q.anchor))).size,5);assert.ok(found.every(q=>q.current()&&!q.paintAuthority&&!q.saveAuthority));
  for(const r of found){for(const x of r.changes){body.result[x.ordinal]=x.target;section.units[x.ordinal].put(x.target);}assert.ok(r.readingCurrent());}
  assert.ok(bindCurrentInlineControlBodyReadings(body,found));assert.equal(readBoundCurrentInlineControlBodyReading({...body},773),null);
  const image=projectKnownAdjacentProductReading({doc,page:7,bytes:bytes.length,section:structuredClone(p.images[6]),current:()=>live});assert.equal(image.imageReview.graphicSourceUnknown,0);
  const frame={page:7,sourceSHA:edition,current:()=>true,layout:[],rows:found.map(r=>({rowId:r.bodyOrdinal,source:body.lines[r.bodyOrdinal],translation:body.result[r.bodyOrdinal],memberOrdinals:[r.bodyOrdinal],boxes:[[1,1,2,2]]}))};
  const imageRead=i=>hasCurrentBundledInlineControlReading(image,{edition,page:7,index:i,source:image.lines[i],target:image.result[i],body,coverage:ordinaryVisualBodyCoverage(frame.rows,body),frame});
  assert.ok([1,2,4,5,6].every(imageRead));frame.rows.splice(1,1);assert.equal(imageRead(2),false);assert.equal(imageRead(1),true);

  assert.equal(readCurrentInlineControlBodyReadings({...args,readControlOwner:x=>({...readCurrentInlineControlSourceOwner(x)})}).length,0,'copied owner cannot transfer authority');
  assert.equal(readCurrentInlineControlBodyReadings({...args,blocked:s=>s==='LEVEL'}).some(q=>q.controlSource==='LEVEL'),false);
  body.result[13]=found[0].baseTarget;assert.equal(found[0].current(),false);body.result[13]=found[0].target;assert.equal(found[0].current(),false);
  live=false;assert.equal(found[1].current(),false);
 }finally{await task.destroy();}
});
