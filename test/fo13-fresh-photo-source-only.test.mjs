import test from 'node:test';
import assert from 'node:assert/strict';
import records from '../src/fo13-exact-original-graphic-archive.json' with {type:'json'};
import {sourceGraphicInventory} from '../src/source-graphic-inventory.mjs';
import {readFreshReviewedGraphicSource} from '../src/fresh-reviewed-graphic-source.mjs';
import {currentPhotoSourceDisposition,hasCurrentPhotoSourceDispositionPage} from '../src/retrospective-photo-reading.mjs';
const r=records.find(x=>x.page===3);
function fixture(){
 const raster=r.originalOwners.map(o=>o.sourceOwner.box.slice()),named=r.originalOwners.map(({sourceOwner:o})=>{const [,w,h]=o.key.match(/^rgba:(\d+)x(\d+):/);return {operatorIndex:o.operatorIndex,width:+w,height:+h,anchor:o.box.slice()};});
 const ops={paintImageXObject:10,stroke:11,beginAnnotation:12},fnArray=Array.from({length:944},()=>0),argsArray=fnArray.map(()=>[]);fnArray[0]=ops.stroke;for(const n of named)fnArray[n.operatorIndex]=ops.paintImageXObject;
 // Independently observed original Fo13 p3 link (metadata-only proof):
 // exact native object/rect/destination; no annotation appearance.
 const annotations=[{id:'78R',rect:[38.25,760.201,169.371,774],annotationFlags:0,annotationType:2,subtype:'Link',hasAppearance:false,hasOwnCanvas:false,isEditable:false,rotation:0,borderStyle:{width:0},url:'http://www.foamtecintlwcc.com/',unsafeUrl:'http://www.foamtecintlwcc.com/'}];
 const inventory=sourceGraphicInventory({fnArray,argsArray},ops,raster,named.map(n=>({operatorIndex:n.operatorIndex,expected:1,bound:1,malformed:false})),1,{items:[],viewBox:[0,0,612,792],rotation:0,annotations,edition:r.edition,page:3});
 const sections=Array.from({length:6},(_,i)=>({p:i+1}));sections[2]={p:3,view:structuredClone(r.geometry),units:r.rows.map(x=>({orig:x.source,text:x.source}))};
 const doc={fileDigest:r.edition,sections,graphicInventoryAt:()=>inventory,rasterAt:()=>raster,namedRasterOwnersAt:()=>named};
 return {doc,inventory,named,raster,annotations};
}
test('exact Fo13p3 original five photos classified without old frame or guessed CH fragment',()=>{
 const {doc,inventory,named}=fixture();assert.equal(hasCurrentPhotoSourceDispositionPage(r.edition,3),true);const p=currentPhotoSourceDisposition(doc,3,862581,inventory);
 assert.ok(p?.current());assert.equal(p.reviewedCount,5);assert.equal(p.ambiguousOriginal,0);for(const key of ['paintAuthority','saveAuthority','semanticApproved','automaticStore'])assert.equal(p[key],false);assert.equal(p.printedLiteralRows,undefined);assert.equal(p.sourcePhotoPassiveLinkCount,1);
 const fresh=readFreshReviewedGraphicSource({doc,page:3,bytes:862581,current:()=>true,overridden:()=>false});assert.ok(fresh?.current());assert.equal(fresh.section.imageReview.images,5);assert.equal(fresh.section.imageReview.labels,0);assert.equal(fresh.section.imageReview.graphicSourceUnknown,0);
 named[0].anchor[0]++;assert.equal(p.current(),false);named[0].anchor[0]--;assert.equal(p.current(),false);
});
test('foreign or changed current original owners, native text, links and inventory cannot receive source classification',()=>{
 const invalid=[({doc})=>doc.fileDigest='a'.repeat(64),({named})=>named[0].operatorIndex++,({doc,inventory})=>doc.graphicInventoryAt=()=>({...inventory,annotation:false}),({doc,inventory})=>doc.graphicInventoryAt=()=>({...inventory,unboundRaster:true}),({annotations})=>annotations[0].url+='wrong',({annotations})=>annotations[0].rect[0]++,({annotations})=>annotations[0].hasAppearance=true,({raster})=>raster.pop(),({doc})=>doc.sections[2].units[0].text+=' revised',({doc})=>doc.sections[2].view.userUnit=2];
 for(const change of invalid){const f=fixture();change(f);assert.equal(currentPhotoSourceDisposition(f.doc,3,862581,f.inventory),null);}
 const f=fixture();assert.equal(currentPhotoSourceDisposition(f.doc,3,862582,f.inventory),null);assert.equal(currentPhotoSourceDisposition(f.doc,2,862581,f.inventory),null);
});

test('exact original passive link must stay live; foreign or missing link cannot clear photo OCR',()=>{
 const f=fixture(),p=currentPhotoSourceDisposition(f.doc,3,862581,f.inventory);assert.ok(p?.current());
 f.annotations[0].unsafeUrl+='wrong';assert.equal(p.current(),false);f.annotations[0].unsafeUrl='http://www.foamtecintlwcc.com/';assert.equal(p.current(),false);
 const missing=fixture();missing.annotations.pop();assert.equal(currentPhotoSourceDisposition(missing.doc,3,862581,missing.inventory),null);
});


test('public derived source retains only exact compact photo identities and current native source digest, not omitted archive readings',async()=>{
 const {readCompactFo13P3OriginalPhotoSource}=await import('../src/current-fo13-photo-source-custody.mjs'),{boundedSourceSHA256}=await import('../src/bounded-source-sha.mjs');
 const compact=readCompactFo13P3OriginalPhotoSource(r.edition,3);assert.ok(compact);assert.equal(compact.sourceRowsSHA,boundedSourceSHA256(JSON.stringify(r.rows.map(x=>x.source))));assert.equal(compact.sourceRowsSHA,'118c36bbcfd8337e92b4d29c19a88df48361270b6e12da5d1ba42d5a94558b41');
 assert.equal(compact.sourceRowsCount,r.rows.length);assert.equal(compact.owners.length,5);assert.equal(compact.sourceRows,undefined);assert.equal(compact.body,undefined);assert.equal(compact.paintAuthority,false);
 for(let i=0;i<compact.owners.length;i++){const {sourceOwner:o}=r.originalOwners[i];assert.deepEqual(compact.owners[i],{key:o.key,operatorIndex:o.operatorIndex,box:o.box,matrix:o.matrix});}
 const f=fixture(),proof=currentPhotoSourceDisposition(f.doc,3,862581,f.inventory);assert.ok(proof?.current());f.doc.sections[2].units[0].orig+=' changed';f.doc.sections[2].units[0].text=f.doc.sections[2].units[0].orig;assert.equal(proof.current(),false);assert.equal(currentPhotoSourceDisposition(f.doc,3,862581,f.inventory),null);
});
