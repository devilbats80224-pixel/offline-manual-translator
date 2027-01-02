import {currentReviewedPublicGraphicTarget} from '../src/current-public-graphic-target.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createCanvas} from '@napi-rs/canvas';
import {publicImageReadingCatalog as catalog,publicImageReadingGroups as groupSizes,publicGraphicSourceUnknown,publicGraphicHeldRegions,publicImageProtectedContexts} from '../src/public-technical-image-reading-catalog.mjs';
import {readPublicImageOcrObservations} from '../src/public-image-ocr-observations.mjs';
import {placeVerifiedAdjacentPhotoReadings} from '../src/local-photo-label-placement.mjs';

test('complete exact UI field group admits a linked bilingual caption, never an unverified or ambiguous field',async()=>{
 const token={},code=(await readFile(new URL('../src/public-technical-image-bulk.mjs',import.meta.url),'utf8')).replace(/^import .*;$/gm,'').replace(/export /g,'');
 const api=new Function('currentReviewedPublicGraphicTarget','catalog','groupSizes','publicGraphicSourceUnknown','publicGraphicHeldRegions','publicImageProtectedContexts','readVerifiedPublicImageOwner','readPublicImageOcrObservations',code+';return verifiedBulkAdjacentControlReadings;')(currentReviewedPublicGraphicTarget,catalog,groupSizes,publicGraphicSourceUnknown,publicGraphicHeldRegions,publicImageProtectedContexts,(t,c)=>t===token&&catalog.includes(c),readPublicImageOcrObservations);
 const claims=catalog.filter(c=>c.group==='uic-form-fields'),c=claims[0],section={lines:claims.map(c=>c.source),result:claims.map(currentReviewedPublicGraphicTarget),unresolved:claims.map(()=>false),publicImageSourceReadings:claims.map((c,i)=>({i,owner:c.rgbaSHA,box:c.sourceReadingBox.slice()}))};
 const args=[c.edition,c.page,c.rotation];
 const out=api(token,section,...args);assert.equal(out.length,1);assert.deepEqual(out[0].members.map(r=>[r.source,r.translation]),claims.map(c=>[c.source,currentReviewedPublicGraphicTarget(c)]));assert.deepEqual(out[0].anchor,c.anchor);
 assert.deepEqual(api({},section,...args),[]);
 const historic={...section,result:claims.map(c=>c.target)};assert.ok(historic.result.some((t,i)=>t!==section.result[i]));assert.deepEqual(api(token,historic,...args),[]);
 for(const mutate of [s=>s.result[0]='錯誤',s=>s.unresolved[1]=true,s=>s.publicImageSourceReadings.pop(),s=>s.publicImageSourceReadings[2].owner='0'.repeat(64),s=>s.lines.push(c.source)&&s.result.push(currentReviewedPublicGraphicTarget(c))&&s.unresolved.push(false)]){
  const wrong=structuredClone(section);mutate(wrong);assert.deepEqual(api(token,wrong,...args),[]);
 }
 const hazard=catalog.filter(c=>c.group==='yale-stylus-safety-diagram'),h=hazard[0];assert.deepEqual(api(token,{lines:hazard.map(c=>c.source),result:hazard.map(currentReviewedPublicGraphicTarget),unresolved:hazard.map(()=>false),publicImageSourceReadings:hazard.map((c,i)=>({i,owner:c.rgbaSHA,box:c.sourceReadingBox.slice()}))},h.edition,h.page,h.rotation),[]);
});

test('group caption has distinct measured per-field boxes and preserves both source and neighbor',()=>{
 const W=580,H=380,figure=[30,110,220,270],before=createCanvas(W,H),after=createCanvas(W,H),host=after.getContext('2d'),src=before.getContext('2d');
 for(const ctx of [host,src]){ctx.fillStyle='#fff';ctx.fillRect(0,0,W,H);ctx.fillStyle='#234';ctx.fillRect(30,110,190,160);ctx.fillRect(520,0,4,H);}
 const old=host.getImageData(0,0,W,H).data;
 const groups=[{id:'fields',figure,lines:['Applied Force (mg): 觸針施力（mg）：','Stylus Radius (µm): 觸針半徑（µm）：','Vertical Ranging: 垂直量程設定：','Range/Resolution: 量程／解析度：']}],current=()=>true;
 const [receipt]=placeVerifiedAdjacentPhotoReadings({before,host,groups,protectedRects:[figure,[520,0,524,H]],createCanvas,current});
 assert.ok(receipt);assert.equal(receipt.lineBoxes.length,4);assert.equal(receipt.saveAuthority,false);assert.equal(receipt.previewOnly,true);
 const pixels=host.getImageData(0,0,W,H).data,changed=Array(4).fill(0);
 for(let i=0;i<pixels.length;i+=4)if(pixels.subarray(i,i+4).some((v,j)=>v!==old[i+j])){const x=i/4%W,y=Math.floor(i/4/W),n=receipt.lineBoxes.findIndex(q=>x>=q[0]&&x<q[2]&&y>=q[1]&&y<q[3]);assert.ok(n>=0);changed[n]++;assert.ok(!(x>=figure[0]&&x<figure[2]&&y>=figure[1]&&y<figure[3]));}
 assert.ok(changed.every(n=>n>0));
});

test('actual Fo33 inverted Reset crop admits a single source-proved adjacent bilingual control without modifying the original',async()=>{
 const token={},code=(await readFile(new URL('../src/public-technical-image-bulk.mjs',import.meta.url),'utf8')).replace(/^import .*;$/gm,'').replace(/export /g,'');
 const api=new Function('currentReviewedPublicGraphicTarget','catalog','groupSizes','publicGraphicSourceUnknown','publicGraphicHeldRegions','publicImageProtectedContexts','readVerifiedPublicImageOwner','readPublicImageOcrObservations',code+';return verifiedBulkAdjacentControlReadings;')(currentReviewedPublicGraphicTarget,catalog,groupSizes,publicGraphicSourceUnknown,publicGraphicHeldRegions,publicImageProtectedContexts,(t,c)=>t===token&&catalog.includes(c),readPublicImageOcrObservations);
 const c=catalog.find(c=>c.document==='foamtec-33'&&c.page===6&&c.source==='Reset');
 assert.equal(c.sourceReadRotation,180);assert.equal(c.operatorIndex,474);assert.equal(c.nativeRegionClear,true);
 const notes={lines:[c.source],result:[c.target],unresolved:[false],publicImageSourceReadings:[{i:0,owner:c.rgbaSHA,box:c.sourceReadingBox.slice()}]};
 const args=[c.edition,c.page,c.rotation],found=api(token,notes,...args);
 assert.equal(found.length,1);assert.deepEqual(found[0].members.map(x=>[x.source,x.translation,x.sourceBox,x.anchor]),[[c.source,c.target,c.sourceReadingBox,c.anchor]]);
 assert.deepEqual(api({},notes,...args),[]);
 assert.deepEqual(api(token,{...notes,result:['錯誤']},...args),[]);
 assert.deepEqual(api(token,{...notes,publicImageSourceReadings:[{i:0,owner:'0'.repeat(64),box:c.sourceReadingBox}]},...args),[]);
 const other=catalog.find(c=>c.document==='foamtec-18'&&c.source==='100% IPA');
 assert.deepEqual(api(token,{lines:[other.source],result:[other.target],unresolved:[false],publicImageSourceReadings:[{i:0,owner:other.rgbaSHA,box:other.sourceReadingBox}]},other.edition,other.page,other.rotation),[]);
});
