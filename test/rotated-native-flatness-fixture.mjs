// Exact fixed public original: seven repeated source occurrences. No raw
// source/target text, model calls, output PDF, or placement acceptance claim.
import assert from 'node:assert/strict';
import {readFile,realpath,lstat} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import path from 'node:path';
import {getDocument,OPS,VerbosityLevel} from 'pdfjs-dist/legacy/build/pdf.mjs';
import {createCanvas} from '@napi-rs/canvas';
import {extractNativePdfPageText} from '../src/native-page-text.mjs';
import {verifyOrientedNativeSourceDocument} from './oriented-native-source-fixture.mjs';
import {rasterBounds,hitsRaster} from '../src/pdf-image-bounds.mjs';
import {rotatedNativeFrame,rotatedTerminalNativeFrame,sameRotatedTerminalCursor,displayProtectedRect,clipRotatedPaperToProtectedNative} from '../src/rotated-native-frame.mjs';
const H=x=>createHash('sha256').update(x).digest('hex'),edition='d321224692b53902043c190366a761ac219177a4acf0c178db9c4462c36efc9c',sourceSHA='994a1fdd1b4bf4e160975cb8e4fdb24b97c8a8cdcbb080e464b7ea0f507e242c';
const specs=[[4,10,247],[5,14,307],[6,8,229],[7,4,202],[8,8,236],[10,11,241],[11,15,297]];
// Exact native source and its independently protected adjacent row. No
// translated pixels or target authority is asserted by this geometry proof.
const leadingMoveRowSHA='6ef0d073e39f52ca6c81b8d95bbb7599f2913dad834e3b3c7ee1b10c431b012f';
async function verifyRotatedLeadingMoveDocument(d){
 const page=await d.getPage(9);assert.equal(page.rotate,90);assert.deepEqual(page.view,[0,0,612,792]);
 const raw=await page.getTextContent(),items=raw.items,viewport=page.getViewport({scale:2.7}),list=await page.getOperatorList(),{section}=await extractNativePdfPageText({pg:page,raw,view:viewport,p:9,OPS});
 const adjacent=section.units[19],unit=section.units[20];
 assert.equal(H(adjacent.orig),sourceSHA);assert.equal(H(unit.orig),leadingMoveRowSHA);assert.equal(unit.text,unit.orig);
 assert.ok(unit.boxes.length===1&&unit.boxes[0].noOverlay);
 assert.equal(list.fnArray[289],OPS.setTextMatrix);assert.equal(list.fnArray[290],OPS.showText);
 assert.equal(list.fnArray[291],OPS.setFont);assert.equal(list.argsArray[291][1],18);
 assert.equal(list.fnArray[292],OPS.setLeadingMoveText);assert.deepEqual(list.argsArray[292],[0,-21.6]);
 assert.equal(list.fnArray[293],OPS.showText);assert.equal(list.fnArray[294],OPS.endText);
 assert.equal(rotatedNativeFrame(unit.orig,items,list,{...OPS,setLeadingMoveText:undefined},viewport,page.rotate),null,'prior exact dialect refuses');
 const frame=rotatedNativeFrame(unit.orig,items,list,OPS,viewport,page.rotate);
 assert.ok(frame?.stateBound);assert.equal(frame.only,293);assert.deepEqual(frame.group??[frame.only],[293]);
 assert.deepEqual(frame.rect,[439,1557,1229,1617]);
 assert.equal(rotatedNativeFrame(adjacent.orig,items,list,OPS,viewport,page.rotate),null);
 const replaceArg=(i,value)=>{const argsArray=list.argsArray.slice();argsArray[i]=value;return {...list,argsArray};};
 const fnArray=list.fnArray.slice();fnArray[288]=OPS.setTextRenderingMode;
 const owner=items.find(x=>x.str?.trim()===unit.orig);
 const matrix=Array.from(list.argsArray[289][0]);matrix[4]+=.8;
 const variants=[
  [replaceArg(292,[0,-22.6]),items],[replaceArg(292,[0,NaN]),items],
  [replaceArg(291,[list.argsArray[291][0],17]),items],
  [{...list,fnArray},items],[list,[...items,owner]],
  [replaceArg(289,[matrix]),items],
 ];
 for(const [candidate,sourceItems] of variants)assert.equal(rotatedNativeFrame(unit.orig,sourceItems,candidate,OPS,viewport,page.rotate),null);
 return {edition,page:9,sourceSHA:leadingMoveRowSHA,operator:293,positive:1,negative:variants.length,adjacentHeld:true,placementAuthority:false};
}
// Source-only repeated terminal cursor proof, not any target paint claim.
const terminalSourceSHA='d3dd49454777cd920c12d1b271ca54f108604835b1bdf843d809af8a7f62cc84';
const terminalSpecs=[[1,4,52],[2,14,262],[3,17,329],[4,15,280],[5,19,340],[6,13,262],[7,9,239],[8,13,273],[9,26,332],[10,16,278],[11,20,334]];
async function verifyRotatedTerminalCursorDocument(d){
 // Keep the arithmetic pinned to the actual bundled renderer, not an
 // inferred font metric or a synthetic substitute for this original.
 const renderer=await readFile(new URL(import.meta.resolve('pdfjs-dist/legacy/build/pdf.mjs')),'utf8');
 assert.match(renderer,/const widthAdvanceScale = fontSize \* current\.fontMatrix\[0\];/u);
 assert.match(renderer,/const spacing = \(glyph\.isSpace \? wordSpacing : 0\) \+ charSpacing;/u);
 assert.match(renderer,/width \* widthAdvanceScale \+ spacing \* fontDirection;/u);
 assert.match(renderer,/current\.x \+= x \* textHScale;/u);
 const worker=await readFile(new URL(import.meta.resolve('pdfjs-dist/legacy/build/pdf.worker.mjs')),'utf8');
 assert.match(worker,/const scale = textState\.fontMatrix\[0\] \* textState\.fontSize;/u);
 assert.match(worker,/textChunk\.width \+= scaledDim;/u);
 assert.match(worker,/if \(charSpacing\) \{\s*if \(!font\.vertical\) \{\s*textState\.translateTextMatrix\(charSpacing \* textState\.textHScale, 0\);/u);
 let positive=0,negative=0;
 for(const [pageNo,ordinal,operator] of terminalSpecs){
  const page=await d.getPage(pageNo);assert.equal(page.rotate,90);assert.deepEqual(page.view,[0,0,612,792]);
  const raw=await page.getTextContent(),viewport=page.getViewport({scale:2.7}),list=await page.getOperatorList(),{section}=await extractNativePdfPageText({pg:page,raw,view:viewport,p:pageNo,OPS});
  const unit=section.units[ordinal-1];assert.equal(H(unit.orig),terminalSourceSHA);assert.equal(unit.text,unit.orig);assert.ok(unit.boxes.length===1&&unit.boxes[0].noOverlay);
  const font=id=>page.commonObjs.has(id)?page.commonObjs.get(id):null;
  assert.equal(list.fnArray[operator-1],OPS.setCharSpacing);assert.equal(list.fnArray[operator],OPS.showText);assert.equal(list.fnArray[operator+1],OPS.endText);
  assert.equal(rotatedNativeFrame(unit.orig,raw.items,list,OPS,viewport,page.rotate),null);
  const read=(candidate=list,items=raw.items,resolve=font)=>rotatedTerminalNativeFrame(unit.orig,items,candidate,OPS,viewport,page.rotate,resolve);
  const frame=read();assert.ok(frame?.stateBound&&frame.terminalCursor);assert.equal(frame.only,operator);assert.equal(frame.group,undefined);assert.deepEqual(frame.rect,[1403,183,1807,329]);assert.equal(sameRotatedTerminalCursor(frame,list,list),true);
  const owner=raw.items.find(x=>x.str?.trim()===unit.orig),shifted={...owner,transform:owner.transform.map((v,i)=>i===5?v+.2:v)};
  const arg=(i,value)=>{const argsArray=list.argsArray.slice();argsArray[i]=value;return {...list,argsArray};};
  const fnArray=list.fnArray.slice();fnArray[operator+1]=OPS.showText;
  const previous=list.fnArray.lastIndexOf(OPS.showText,operator-1),glyphs=list.argsArray[previous][0],changed=glyphs.map((g,i)=>i===0?{...g,width:g.width+20}:g);
  const selected=list.argsArray[operator][0];
  assert.equal(selected.length,6);
  const variations=[
   [arg(operator,[[...selected,{...selected[0],unicode:'',fontChar:'Z'}]]),raw.items,font],
   [arg(operator,[[...selected,20]]),raw.items,font],
   [arg(operator,[[{...selected[0],isRotated:true},...selected.slice(1)]]),raw.items,font],
   [arg(operator,[selected,[]]),raw.items,font],
   [arg(operator,[[{...selected[0],width:selected[0].width+1},...selected.slice(1)]]),raw.items,font],
   [arg(operator,[[{...selected[0],fontChar:'Z'},...selected.slice(1)]]),raw.items,font],
   [list,raw.items.map(x=>x===owner?{...owner,width:owner.width+.001}:x),font],
   [{...list,fnArray},raw.items,font],[arg(operator-1,[NaN]),raw.items,font],
   [arg(previous,[changed]),raw.items,font],[list,[...raw.items,owner],font],
   [list,raw.items.map(x=>x===owner?shifted:x),font],[list,raw.items,()=>null],
   [list,raw.items,id=>{const f=font(id);return {fontMatrix:f.fontMatrix,vertical:true,isType3Font:false};}]
  ];
  for(const [candidate,items,resolver] of variations){assert.equal(read(candidate,items,resolver),null);negative++;}
  assert.equal(sameRotatedTerminalCursor(frame,list,arg(previous,[changed])),false);negative++;
  positive++;
 }
 assert.equal(positive,11);
 return {sourceSHA:terminalSourceSHA,pages:11,positive,negative,placementAuthority:false};
}
export async function verifyRotatedTerminalCursorFixture(fixtureRoot){
 const root=await realpath(fixtureRoot),manifest=await readFile(path.join(root,'manifest.json'));assert.equal(H(manifest),'18712042fed9d8f5d6cf903f365b2892f6be934f14910747b55de0e0e0e498a5');
 const original=JSON.parse(manifest).rows.find(r=>r.id==='foamtec-04');assert.equal(original.sha256,edition);
 const file=path.join(root,'fixtures','foamtec-04.pdf'),st=await lstat(file);assert.ok(st.isFile()&&!st.isSymbolicLink());assert.equal(await realpath(file),file);
 const bytes=new Uint8Array(await readFile(file));assert.equal(bytes.length,original.bytes);assert.equal(H(bytes),edition);
 const task=getDocument({data:bytes,disableFontFace:true,useSystemFonts:false,isEvalSupported:false,verbosity:VerbosityLevel.ERRORS});
 try{const d=await task.promise;assert.equal(d.numPages,original.pages);
  orientedSource=await verifyOrientedNativeSourceDocument(d);return await verifyRotatedTerminalCursorDocument(d);}
 finally{await task.destroy();}
}
export async function verifyRotatedLeadingMoveFixture(fixtureRoot){
 const root=await realpath(fixtureRoot),manifest=await readFile(path.join(root,'manifest.json'));
 assert.equal(H(manifest),'18712042fed9d8f5d6cf903f365b2892f6be934f14910747b55de0e0e0e498a5');
 const original=JSON.parse(manifest).rows.find(r=>r.id==='foamtec-04');assert.equal(original.sha256,edition);
 const file=path.join(root,'fixtures','foamtec-04.pdf'),st=await lstat(file);assert.ok(st.isFile()&&!st.isSymbolicLink());assert.equal(await realpath(file),file);
 const bytes=new Uint8Array(await readFile(file));assert.equal(bytes.length,original.bytes);assert.equal(H(bytes),edition);
 const renderer=await readFile(new URL(import.meta.resolve('pdfjs-dist/legacy/build/pdf.mjs')),'utf8');
 assert.match(renderer,/\bsetLeadingMoveText\(opIdx, x, y\)\s*\{\s*this\.setLeading\(opIdx, -y\);\s*this\.moveText\(opIdx, x, y\);\s*\}/u);
 const task=getDocument({data:bytes,disableFontFace:true,useSystemFonts:false,isEvalSupported:false,verbosity:VerbosityLevel.ERRORS});
 try{const d=await task.promise;assert.equal(d.numPages,original.pages);
  orientedSource=await verifyOrientedNativeSourceDocument(d);return await verifyRotatedLeadingMoveDocument(d);}
 finally{await task.destroy();}
}
export async function verifyRotatedFlatnessFixture(fixtureRoot){
 const root=await realpath(fixtureRoot),manifest=await readFile(path.join(root,'manifest.json'));
 assert.equal(H(manifest),'18712042fed9d8f5d6cf903f365b2892f6be934f14910747b55de0e0e0e498a5');
 const original=JSON.parse(manifest).rows.find(r=>r.id==='foamtec-04');assert.equal(original.sha256,edition);
 const file=path.join(root,'fixtures','foamtec-04.pdf'),st=await lstat(file);assert.ok(st.isFile()&&!st.isSymbolicLink());assert.equal(await realpath(file),file);
 const bytes=new Uint8Array(await readFile(file));assert.equal(bytes.length,original.bytes);assert.equal(H(bytes),edition);
 // Require the actual pinned renderer's positioning-neutral implementation.
 // A future dependency change must prove this dialect again.
 const renderer=await readFile(new URL(import.meta.resolve('pdfjs-dist/legacy/build/pdf.mjs')),'utf8');
 assert.match(renderer,/\bsetFlatness\(opIdx, flatness\)\s*\{\s*\}/u);
 assert.match(renderer,/\bsetLeadingMoveText\(opIdx, x, y\)\s*\{\s*this\.setLeading\(opIdx, -y\);\s*this\.moveText\(opIdx, x, y\);\s*\}/u);
 const task=getDocument({data:bytes,disableFontFace:true,useSystemFonts:false,isEvalSupported:false,verbosity:VerbosityLevel.ERRORS});let positive=0,negative=0,leadingMove,terminalCursor,orientedSource;
 try{
  const d=await task.promise;assert.equal(d.numPages,original.pages);
  orientedSource=await verifyOrientedNativeSourceDocument(d);
  for(const [pageNo,ordinal,operator] of specs){
   const page=await d.getPage(pageNo);assert.equal(page.rotate,90);assert.deepEqual(page.view,[0,0,612,792]);
   const raw=await page.getTextContent(),items=raw.items,viewport=page.getViewport({scale:2.7}),list=await page.getOperatorList(),{section}=await extractNativePdfPageText({pg:page,raw,view:viewport,p:pageNo,OPS});
   const unit=section.units[ordinal-1];assert.equal(H(unit.orig),sourceSHA);assert.equal(unit.text,unit.orig);assert.ok(unit.boxes.length===1&&unit.boxes[0].noOverlay);
   assert.equal(rotatedNativeFrame(unit.orig,items,list,{...OPS,setFlatness:undefined},viewport,page.rotate),null,'prior dialect refuses exact source');
   const frame=rotatedNativeFrame(unit.orig,items,list,OPS,viewport,page.rotate);assert.ok(frame?.stateBound);assert.equal(frame.only,operator);assert.deepEqual(frame.group??[frame.only],[operator]);
   let begin=operator-1;while(begin>=0&&list.fnArray[begin]!==OPS.beginText&&operator-begin<=256)begin--;
   const relevant=list.fnArray.flatMap((op,i)=>op===OPS.setFlatness&&((i>begin&&i<operator)||i===operator+1)?[i]:[]);assert.ok(relevant.length);
   for(const i of relevant){
    assert.ok(Array.isArray(list.argsArray[i])&&list.argsArray[i].length===1&&[0,1].includes(list.argsArray[i][0]));
    const argsArray=list.argsArray.slice();argsArray[i]=[NaN];assert.equal(rotatedNativeFrame(unit.orig,items,{...list,argsArray},OPS,viewport,page.rotate),null);negative++;
   }
   const ras=rasterBounds(list,OPS);assert.ok(!hitsRaster(unit.boxes,ras,2.5));const ann=await page.getAnnotations({intent:'any'}),blockers=[...ras,...ann.map(a=>a.rect)].map(q=>displayProtectedRect(q,viewport));assert.ok(blockers.every(Boolean));
   const width=Math.ceil(viewport.width),height=Math.ceil(viewport.height),base=createCanvas(width,height),clean=createCanvas(width,height);
   try{
    await page.render({canvas:base,canvasContext:base.getContext('2d'),viewport,background:'white'}).promise;
    let rebound,omitted=0;
    await page.render({canvas:clean,canvasContext:clean.getContext('2d'),viewport,background:'white',operationsFilter:(i,renderList)=>{
     if(i!==operator)return true;rebound??=renderList&&rotatedNativeFrame(unit.orig,items,renderList,OPS,viewport,page.rotate);
     if(!rebound?.stateBound||rebound.only!==operator||JSON.stringify(rebound.rect)!==JSON.stringify(frame.rect)||JSON.stringify(rebound.group??[rebound.only])!==JSON.stringify([operator]))return true;
     omitted++;return false;
    }}).promise;
    assert.equal(omitted,1);const before=base.getContext('2d').getImageData(0,0,width,height).data,after=clean.getContext('2d').getImageData(0,0,width,height).data;
    const kept=clipRotatedPaperToProtectedNative(before,after,width,frame.rect,blockers,{blackInk:true});assert.ok(kept,'exact own glyph omission and zero outer difference');
    assert.equal(clipRotatedPaperToProtectedNative(before,after,width,frame.rect,[...blockers,kept],{blackInk:true}),null);negative++;
    positive++;
   }finally{base.width=base.height=clean.width=clean.height=1;}
  }
  leadingMove=await verifyRotatedLeadingMoveDocument(d);
  terminalCursor=await verifyRotatedTerminalCursorDocument(d);
 }finally{await task.destroy();}
 assert.equal(positive,7);return {sourceSHA:edition,pages:7,positive,negative,leadingMove,terminalCursor,orientedSource,placementAuthority:false};
}
