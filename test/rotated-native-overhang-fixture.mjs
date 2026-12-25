// Actual fixed public original; one page, two measured source-glyph fringes.
// This proves geometry and exact pixels only, not a current translated Save.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFile,realpath,lstat} from 'node:fs/promises';
import path from 'node:path';
import {getDocument,OPS,VerbosityLevel} from 'pdfjs-dist/legacy/build/pdf.mjs';
import {createCanvas} from '@napi-rs/canvas';
import {verifyRotatedAdjacentGlyphSource} from './rotated-native-adjacent-glyph-fixture.mjs';
import {extractNativePdfPageText} from '../src/native-page-text.mjs';
import {rasterBounds} from '../src/pdf-image-bounds.mjs';
import {rotatedNativeFrame,displayProtectedRect,clipRotatedPaperToProtectedNative,recoverRotatedPaperInkOverhang} from '../src/rotated-native-frame.mjs';
const H=x=>createHash('sha256').update(x).digest('hex');
const edition='d321224692b53902043c190366a761ac219177a4acf0c178db9c4462c36efc9c';
const rows=[
 {index:0,sourceSHA:'c4b498ba476c0125a8f18732094b960884c97720c052a366c1cbf1a0fbb35288',only:70,overhang:true},
 {index:2,sourceSHA:'bf9b9b72aff8e75280c45ef1c3a3fe7e18ce83ffb05882a364867ba86d3bce22',overhang:false},
 {index:7,sourceSHA:'29beb54f5cba9e88f4ed073953810df83f2201ae1df032bde1e0cdf48a70ca65',only:150,overhang:true}
];
const root=await realpath(process.argv[2]??'');const manifest=await readFile(path.join(root,'manifest.json'));
assert.equal(H(manifest),'18712042fed9d8f5d6cf903f365b2892f6be934f14910747b55de0e0e0e498a5');
const original=JSON.parse(manifest).rows.find(r=>r.id==='foamtec-04');assert.equal(original.sha256,edition);
const file=path.join(root,'fixtures','foamtec-04.pdf'),st=await lstat(file);assert.ok(st.isFile()&&!st.isSymbolicLink());assert.equal(await realpath(file),file);
const bytes=new Uint8Array(await readFile(file));assert.equal(bytes.length,original.bytes);assert.equal(H(bytes),edition);
const task=getDocument({data:bytes,disableFontFace:true,useSystemFonts:false,isEvalSupported:false,verbosity:VerbosityLevel.ERRORS});
const results=[];let negative=0;
try{
 const d=await task.promise;console.log(JSON.stringify({rotatedAdjacentGlyphSource:await verifyRotatedAdjacentGlyphSource(d,OPS)}));
 const p=await d.getPage(4);assert.equal(d.numPages,original.pages);assert.equal(p.rotate,90);assert.deepEqual(p.view,[0,0,612,792]);
 const items=(await p.getTextContent()).items,viewport=p.getViewport({scale:2.7}),list=await p.getOperatorList(),{section}=await extractNativePdfPageText({pg:p,raw:{items},view:viewport,p:4,OPS});
 const annotations=await p.getAnnotations({intent:'any'}),blockers=[...rasterBounds(list,OPS),...annotations.map(a=>a.rect)].map(q=>displayProtectedRect(q,viewport));assert.ok(blockers.every(Boolean));
 const width=Math.ceil(viewport.width),height=Math.ceil(viewport.height),canvas=createCanvas(width,height);
 try{
  await p.render({canvas,canvasContext:canvas.getContext('2d'),viewport,background:'white'}).promise;
  const before=canvas.getContext('2d').getImageData(0,0,width,height).data;
  for(const row of rows){
   const u=section.units[row.index];assert.equal(H(u.orig),row.sourceSHA);assert.deepEqual(u.orig,u.text);assert.ok(u.boxes.length===1&&u.boxes[0].noOverlay);
   const frame=rotatedNativeFrame(u.orig,items,list,OPS,viewport,p.rotate);assert.ok(frame?.stateBound);if(row.only!==undefined)assert.equal(frame.only,row.only);
   const cleanCanvas=createCanvas(width,height);try{
    const expected=new Set(frame.group??[frame.only]),omitted=new Set();let rebound;
    await p.render({canvas:cleanCanvas,canvasContext:cleanCanvas.getContext('2d'),viewport,background:'white',operationsFilter:(i,renderList)=>{
     if(!expected.has(i))return true;rebound??=renderList&&rotatedNativeFrame(u.orig,items,renderList,OPS,viewport,p.rotate);
     if(!rebound?.stateBound||rebound.only!==frame.only||JSON.stringify(rebound.rect)!==JSON.stringify(frame.rect)||JSON.stringify(rebound.group??[rebound.only])!==JSON.stringify(frame.group??[frame.only]))return true;
     omitted.add(i);return false;
    }}).promise;
    assert.equal(omitted.size,expected.size);
    const clean=cleanCanvas.getContext('2d').getImageData(0,0,width,height).data,args={before,clean,width,frame,source:u.orig,items,list,ops:OPS,viewport,rotation:p.rotate,blockers};
    const old=clipRotatedPaperToProtectedNative(before,clean,width,frame.rect,[],{blackInk:true}),actual=recoverRotatedPaperInkOverhang(args);
    if(row.overhang){
     assert.equal(old,null,'previous exact-frame proof refuses own fringe');assert.ok(actual,'measured own glyph fringe with all neighbours/obstacles');
     assert.ok(actual[2]>frame.rect[2]);
     assert.ok(actual.every(Number.isSafeInteger));
     const bad=[{...args,frame:{...frame,stateBound:false}},{...args,items:[...items,...items.filter(v=>v.str?.trim()===u.orig)]},{...args,blockers:[...blockers,actual]}];
     for(const test of bad){assert.equal(recoverRotatedPaperInkOverhang(test),null);negative++;}
     const distant=before.slice();distant[0]=0;assert.equal(recoverRotatedPaperInkOverhang({...args,before:distant}),null);negative++;
    }else{assert.ok(old,'unmodified previous valid exact frame');assert.equal(actual,null,'no halo when no outside ink');}
    results.push({ordinal:row.index+1,sourceSHA:row.sourceSHA,old:!!old,measuredFringe:actual??null});
   }finally{cleanCanvas.width=cleanCanvas.height=1;}
  }
 }finally{canvas.width=canvas.height=1;}
}finally{await task.destroy();}
assert.equal(negative,8);console.log(JSON.stringify({sourceSHA:edition,page:4,results,negative,placementAuthority:false}));
