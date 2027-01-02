import test from 'node:test';
import assert from 'node:assert/strict';
import {registerHooks} from 'node:module';
import oldRecords from '../src/fo13-exact-original-graphic-archive.json' with {type:'json'};
import partial from '../src/fo13-partial-original-photo-source.json' with {type:'json'};

// Match the actual derived-release catalogue omissions, not a mock of the
// fresh source-reader's selection. The original archived rows are fixture
// inputs only; neither omitted module can return a prior page reading.
const replaced=new Set(),hook=registerHooks({load(url,ctx,next){
 if(url.endsWith('/src/public-embedded-image-draft-catalog.json')){replaced.add('image');return {format:'json',source:JSON.stringify({schema:'public-exact-embedded-image-reading-v1',semanticApproved:false,automaticStore:false,paintAuthority:false,pages:[],assets:[],legacyWordmarkFullSourceReviews:[]}),shortCircuit:true};}
 if(url.endsWith('/src/public-draft-result-pack.json')){replaced.add('body');return {format:'json',source:'[]',shortCircuit:true};}
 if(url.endsWith('/src/recovered-reviewed-preview-data.mjs'))return {format:'module',source:'export default Object.freeze([]);',shortCircuit:true};
 return next(url,ctx);
}});
const {readFreshReviewedGraphicSource,readFreshReviewedGraphicSourceCoverage}=await import('../src/fresh-reviewed-graphic-source.mjs');
const {sourceGraphicInventory}=await import('../src/source-graphic-inventory.mjs');
const {rasterBounds}=await import('../src/pdf-image-bounds.mjs');
hook.deregister();
function p3(){
 const r=oldRecords.find(x=>x.page===3),raster=r.originalOwners.map(o=>o.sourceOwner.box.slice()),named=r.originalOwners.map(({sourceOwner:o})=>{const [,w,h]=o.key.match(/^rgba:(\d+)x(\d+):/);return {operatorIndex:o.operatorIndex,width:+w,height:+h,anchor:o.box.slice()};});
 const ops={paintImageXObject:10,stroke:11,beginAnnotation:12},fnArray=Array.from({length:944},()=>0),argsArray=fnArray.map(()=>[]);fnArray[0]=ops.stroke;for(const n of named)fnArray[n.operatorIndex]=ops.paintImageXObject;
 const annotations=[{id:'78R',rect:[38.25,760.201,169.371,774],annotationFlags:0,annotationType:2,subtype:'Link',hasAppearance:false,hasOwnCanvas:false,isEditable:false,rotation:0,borderStyle:{width:0},url:'http://www.foamtecintlwcc.com/',unsafeUrl:'http://www.foamtecintlwcc.com/'}];
 const inventory=sourceGraphicInventory({fnArray,argsArray},ops,raster,named.map(n=>({operatorIndex:n.operatorIndex,expected:1,bound:1,malformed:false})),1,{items:[],viewBox:[0,0,612,792],rotation:0,annotations,edition:r.edition,page:3});
 const sections=Array.from({length:6},(_,i)=>({p:i+1}));sections[2]={p:3,view:structuredClone(r.geometry),units:r.rows.map(x=>({orig:x.source,text:x.source}))};
 return {fileDigest:r.edition,sections,graphicInventoryAt:()=>inventory,rasterAt:()=>raster,namedRasterOwnersAt:()=>named};
}
function p5(){
 const ops={save:1,transform:2,paintImageXObject:3,restore:4},fnArray=Array.from({length:1082},()=>0),argsArray=fnArray.map(()=>[]),named=[],upright=[];
 for(const o of partial.owners){const i=o.operatorIndex;fnArray[i-2]=ops.save;fnArray[i-1]=ops.transform;argsArray[i-1]=o.matrix.slice();fnArray[i]=ops.paintImageXObject;argsArray[i]=['owner-'+i,o.width,o.height];fnArray[i+1]=ops.restore;}
 const raster=rasterBounds({fnArray,argsArray},ops,{onNamedOriginal:n=>named.push(n),onUprightNamed:n=>upright.push(n)});assert.equal(upright.length,4);
 const inventory={rasterCount:7,unboundRaster:false,annotation:true},sections=Array.from({length:6},(_,i)=>({p:i+1,view:{rotation:0}}));
 return {fileDigest:partial.edition,sections,graphicInventoryAt:()=>inventory,rasterAt:()=>raster,namedRasterOwnersAt:()=>upright,originalNamedRasterOwnersAt:()=>named};
}
test('derived-only exact Fo13p3 source photos remain complete without archived image or body catalogues',()=>{
 assert.deepEqual([...replaced].sort(),['body','image']);const doc=p3();
 const proof=readFreshReviewedGraphicSource({doc,page:3,bytes:862581,revision:[1],current:()=>true,overridden:()=>false});assert.ok(proof?.current());
 assert.equal(proof.section.imageReview.images,5);assert.equal(proof.section.imageReview.labels,0);assert.equal(proof.section.imageReview.graphicSourceUnknown,0);assert.equal(proof.paintAuthority,false);
 const coverage=readFreshReviewedGraphicSourceCoverage(proof.section,{doc,page:3,revision:[1]});assert.ok(coverage?.current());assert.equal(coverage.reviewedCount,5);assert.equal(coverage.complete,true);
});
test('derived-only exact Fo13p5 source affine roster preserves real unreadable warning photos, not spurious generic OCR rows',()=>{
 const doc=p5(),proof=readFreshReviewedGraphicSource({doc,page:5,bytes:862581,revision:[1],current:()=>true,overridden:()=>false});assert.ok(proof?.current());
 assert.equal(proof.section.imageReview.images,7);assert.equal(proof.section.imageReview.labels,0);assert.equal(proof.section.imageReview.graphicSourceUnknown,0);assert.equal(proof.section.imageReview.sourceUnreadable,2);assert.equal(proof.partialOriginalSource.sourceComplete,false);assert.equal(proof.saveAuthority,false);assert.match(proof.section.result[0],/2 張.*無法辨讀/);
 const coverage=readFreshReviewedGraphicSourceCoverage(proof.section,{doc,page:5,revision:[1]});assert.ok(coverage?.current());assert.equal(coverage.reviewedCount,5);assert.equal(coverage.complete,false);assert.equal(coverage.readableComplete,true);assert.equal(coverage.sourceUnreadable,2);
});
