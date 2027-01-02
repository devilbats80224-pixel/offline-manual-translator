import test from 'node:test';
import assert from 'node:assert/strict';
import records from '../src/fo13-exact-original-graphic-archive.json' with {type:'json'};
import {currentPhotoSourceDisposition,hasCurrentPhotoSourceDispositionPage} from '../src/retrospective-photo-reading.mjs';
const r=records.find(x=>x.page===3);
function fixture(){
 const inventory={vector:true,annotation:false,annotationCount:0,annotationUnknown:false,unboundRaster:false,rasterCount:5,tiny:0};
 const raster=r.originalOwners.map(o=>o.sourceOwner.box.slice()),named=r.originalOwners.map(({sourceOwner:o})=>{const [,w,h]=o.key.match(/^rgba:(\d+)x(\d+):/);return {operatorIndex:o.operatorIndex,width:+w,height:+h,anchor:o.box.slice()};});
 const sections=Array.from({length:6},(_,i)=>({p:i+1}));sections[2]={p:3,view:structuredClone(r.geometry),units:r.rows.map(x=>({orig:x.source,text:x.source}))};
 const doc={fileDigest:r.edition,sections,graphicInventoryAt:()=>inventory,rasterAt:()=>raster,namedRasterOwnersAt:()=>named};
 return {doc,inventory,named,raster};
}
test('exact Fo13p3 original five photos classified without old frame or guessed CH fragment',()=>{
 const {doc,inventory,named}=fixture();assert.equal(hasCurrentPhotoSourceDispositionPage(r.edition,3),true);const p=currentPhotoSourceDisposition(doc,3,862581,inventory);
 assert.ok(p?.current());assert.equal(p.reviewedCount,5);assert.equal(p.ambiguousOriginal,0);for(const key of ['paintAuthority','saveAuthority','semanticApproved','automaticStore'])assert.equal(p[key],false);assert.equal(p.printedLiteralRows,undefined);
 named[0].anchor[0]++;assert.equal(p.current(),false);named[0].anchor[0]--;assert.equal(p.current(),false);
});
test('foreign or changed current original owners, native text, links and inventory cannot receive source classification',()=>{
 const invalid=[({doc})=>doc.fileDigest='a'.repeat(64),({named})=>named[0].operatorIndex++,({inventory})=>inventory.annotation=true,({inventory})=>inventory.unboundRaster=true,({raster})=>raster.pop(),({doc})=>doc.sections[2].units[0].text+=' revised',({doc})=>doc.sections[2].view.userUnit=2];
 for(const change of invalid){const f=fixture();change(f);assert.equal(currentPhotoSourceDisposition(f.doc,3,862581,f.inventory),null);}
 const f=fixture();assert.equal(currentPhotoSourceDisposition(f.doc,3,862582,f.inventory),null);assert.equal(currentPhotoSourceDisposition(f.doc,2,862581,f.inventory),null);
});
