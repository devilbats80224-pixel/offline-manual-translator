import test from 'node:test';
import assert from 'node:assert/strict';
import {buildNearPhotoLabelPlan, exactPhotoNoteEvidence, paintNearPhotoLabelPlan} from '../src/local-photo-label-placement.mjs';
import claims from '../src/public-local-photo-labels.json' with {type:'json'};
const row=claims.pages[0],claim=row.groups[0],scope={edition:row.edition,page:row.page,ownerKey:claim.ownerKey,operatorIndex:claim.operatorIndex,ownerBox:claim.ownerBox,assetSHA:claim.assetSHA};
test('independent source evidence cannot cross edition/page/owner or source asset',()=>{
 assert.ok(exactPhotoNoteEvidence(claim,scope));
 for(const changed of [{edition:'0'.repeat(64)},{page:2},{ownerKey:'other'},{operatorIndex:12},{assetSHA:'1'.repeat(64)},{ownerBox:[0,0,1,1]}])assert.equal(exactPhotoNoteEvidence(claim,{...scope,...changed}),false);
});
test('grouped tilted-photo notes occupy only nearby actual blank pixels and avoid the protected figures in one occupancy pass',()=>{
 const width=240,height=160,pixels=new Uint8ClampedArray(width*height*4).fill(255),figure=[15,40,100,115];
 const mark=(l,t,r,b)=>{for(let y=t;y<b;y++)for(let x=l;x<r;x++){const i=(y*width+x)*4;pixels[i]=pixels[i+1]=pixels[i+2]=20;}};
 mark(15,40,100,115);mark(110,40,230,85);mark(0,122,240,130);
 const out=buildNearPhotoLabelPlan({pixels,width,height,protectedRects:[figure],groups:[{id:'test',figure,lines:['包裝標示','高纖無塵布'],maxWidth:90}],measureText:(s,f)=>s.length*f,fontSize:10,minFontSize:10});
 assert.equal(out.length,1);const {box}=out[0];assert.ok(box[0]>=104);assert.ok(box[1]>=85||box[3]<=40);assert.ok(box[3]<=122);
 for(let y=box[1];y<box[3];y++)for(let x=box[0];x<box[2];x++)assert.equal(pixels[(y*width+x)*4],255);
 const black=new Uint8ClampedArray(width*height*4).fill(0);
 assert.deepEqual(buildNearPhotoLabelPlan({pixels:black,width,height,protectedRects:[figure],groups:[{id:'none',figure,lines:['文字'],maxWidth:80}],measureText:(s,f)=>s.length*f}),[]);
});
test('no partial or stale drawing transaction is accepted',()=>{
 const ctx={save(){},restore(){},font:'',fillStyle:'',fillText(){assert.fail('stale draw');}};
 assert.equal(paintNearPhotoLabelPlan(ctx,[{id:'test',box:[10,10,80,50],lines:['文字'],fontSize:10,lineHeight:13,padding:4}],()=>false),false);
});

test('the repeated product photo reading is independently bound to its real page and operator',()=>{
 const p=claims.pages.find(x=>x.page===2),g=p.groups[0];assert.deepEqual(g.readingOrdinals,[1,2,3]);assert.ok(exactPhotoNoteEvidence(g,g));assert.equal(exactPhotoNoteEvidence(g,{...g,page:7,ownerKey:claim.ownerKey,assetSHA:claim.assetSHA}),false);
});
import directClaims from '../src/public-local-direct-image-labels.json' with {type:'json'};
import {mapOwnedDirectLabel} from '../src/local-photo-label-placement.mjs';
test('real repeated TEL chart labels map to separate source owners and never a mismatched chart',()=>{
 const [top,bottom]=directClaims.owners.filter(x=>x.page===9),vp={convertToViewportPoint:(x,y)=>[x*928/612,(792-y)*1200/792]};
 const a=mapOwnedDirectLabel(top,top,vp,top.labels[0]);const b=mapOwnedDirectLabel(bottom,bottom,vp,bottom.labels[0]);assert.deepEqual(a.pixels,[134,284,199,300]);assert.deepEqual(b.pixels,[135,702,202,719]);assert.equal(a.target,'加總計數');assert.equal(b.target,'加總計數');assert.equal(mapOwnedDirectLabel(top,bottom,vp,top.labels[0]),null);assert.equal(mapOwnedDirectLabel(top,top,vp,bottom.labels[0]),null);
});
