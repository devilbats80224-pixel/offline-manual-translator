import {currentReviewedPublicGraphicTarget} from '../src/current-public-graphic-target.mjs';
import test from 'node:test';import assert from 'node:assert/strict';import {readFile} from 'node:fs/promises';
import {publicImageReadingCatalog as catalog,publicImageReadingGroups as groupSizes,publicGraphicSourceUnknown,publicGraphicHeldRegions,publicImageProtectedContexts} from '../src/public-technical-image-reading-catalog.mjs';
import {readPublicImageOcrObservations} from '../src/public-image-ocr-observations.mjs';
import {verifiedBulkAdjacentPhotoReadings} from '../src/public-technical-image-bulk.mjs';
test('only verified actual photo label roles are eligible, foreign/edited/duplicate/unknown control remains held',async()=>{
 const token={},code=(await readFile(new URL('../src/public-technical-image-bulk.mjs',import.meta.url),'utf8')).replace(/^import .*;$/gm,'').replace(/export /g,'');
 const readVerifiedPublicImageOwner=(t,c)=>t===token&&catalog.includes(c);
 const api=new Function('currentReviewedPublicGraphicTarget','catalog','groupSizes','publicGraphicSourceUnknown','publicGraphicHeldRegions','publicImageProtectedContexts','readVerifiedPublicImageOwner','readPublicImageOcrObservations',code+';return verifiedBulkAdjacentPhotoReadings;')(currentReviewedPublicGraphicTarget,catalog,groupSizes,publicGraphicSourceUnknown,publicGraphicHeldRegions,publicImageProtectedContexts,readVerifiedPublicImageOwner,readPublicImageOcrObservations);
 const claims=catalog.filter(c=>c.photoAdjacentReading===true);assert.deepEqual(claims.map(c=>c.source).sort(),['100% IPA','4\", Flexible Medium Tip','99% IPA','CushionPAD','TOP']);
 for(const c of claims){
  const section={lines:[c.source],result:[c.target],unresolved:[false],publicImageSourceReadings:[{i:0,owner:c.rgbaSHA,box:c.sourceReadingBox.slice()}]};
  const args=[section,c.edition,c.page,c.rotation];
  const out=api(token,...args);assert.equal(out.length,1);assert.equal(out[0].source,c.source);assert.equal(out[0].translation,c.target);assert.deepEqual(out[0].anchor,c.anchor);assert.equal(out[0].ordinal,0);
  assert.deepEqual(verifiedBulkAdjacentPhotoReadings({},...args),[]);assert.deepEqual(api({},...args),[]);
  for(const change of [s=>s.result[0]='改譯',s=>s.unresolved[0]=true,s=>s.publicImageSourceReadings[0].owner='0'.repeat(64),s=>s.lines.push(c.source)&&s.result.push(c.target)&&s.unresolved.push(false),s=>s.labelBoxes=[{i:0,box:c.sourceReadingBox,figure:c.anchor}]]){
   const wrong=structuredClone(section);change(wrong);assert.deepEqual(api(token,wrong,c.edition,c.page,c.rotation),[]);
  }
 }
 const control=catalog.find(c=>c.group==='uic-form-fields');assert.deepEqual(api(token,{lines:[control.source],result:[control.target],unresolved:[false],publicImageSourceReadings:[{i:0,owner:control.rgbaSHA,box:control.sourceReadingBox.slice()}]},control.edition,control.page,control.rotation),[]);
});
import {createCanvas} from '@napi-rs/canvas';
import {placeVerifiedAdjacentPhotoReadings} from '../src/local-photo-label-placement.mjs';
test('local nearby rendering commits only blank paper and never modifies the photo or foreign current ink',()=>{
 const W=260,H=180,figure=[20,50,110,130];
 const before=createCanvas(W,H),source=before.getContext('2d'),after=createCanvas(W,H),host=after.getContext('2d');
 const fill=ctx=>{ctx.fillStyle='#fff';ctx.fillRect(0,0,W,H);ctx.fillStyle='#434343';ctx.fillRect(20,50,90,80);ctx.fillRect(125,0,5,H);};
 fill(source);fill(host);
 const original=host.getImageData(0,0,W,H).data;
 const group={id:'exact',figure,lines:['TOP（上方）']};
 let live=true;
 const args={before,host,groups:[group],protectedRects:[figure,[125,0,130,H]],createCanvas,current:()=>live};
 const r=placeVerifiedAdjacentPhotoReadings(args);assert.equal(r.length,1);assert.equal(r[0].saveAuthority,false);
 const final=host.getImageData(0,0,W,H).data,[l,t,rr,b]=r[0].box;let changed=0;
 for(let i=0;i<final.length;i+=4)if(final.subarray(i,i+4).some((v,j)=>v!==original[i+j])){
  const x=i/4%W,y=Math.floor(i/4/W);assert.ok(x>=l&&x<rr&&y>=t&&y<b);assert.ok(!(x>=20&&x<110&&y>=50&&y<130));changed++;
 }
 assert.ok(changed>0);
 live=false;assert.deepEqual(placeVerifiedAdjacentPhotoReadings(args),[]);
 live=true;host.fillStyle='#000';host.fillRect(0,0,W,H);
 assert.deepEqual(placeVerifiedAdjacentPhotoReadings(args),[]);
});
test('ordinary final image route calls verified nearby fallback after checked fragment placement; strict Save never enters',async()=>{
 const s=await readFile(new URL('../src/layout.mjs',import.meta.url),'utf8');
 assert.ok(s.indexOf('if(adjacentPhotoWitness?.current())')>s.indexOf("adaptiveNote('graphic-fragment-attempt')"));
 assert.match(s,/if\(artworkControl.nativeOrdinaryVisualDraftOverlay===true&&direct&&!explicitSave&&!exactOwnerLedger&&live\(\)&&sourcePlaneInputCurrent\(\)&&bulkImageClaimsAt/);
 assert.match(s,/overflow\.filter\(r=>pending\(r,c\)\)\.length===1/);
 assert.match(s,/for\(const rows of \[overflow,layout\]\)for\(let n=rows\.length-1;n>=0;n--\)if\(pending\(rows\[n\],c\)\)rows\.splice\(n,1\)/);
});
