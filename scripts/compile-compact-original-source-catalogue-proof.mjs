// Compile exact independent original source-catalogue custody, not OCR rows
// or previous target geometry. The active current source rows stay in their
// existing reviewed source metadata and approved association index.
import fs from 'node:fs';import catalogue from '../src/public-embedded-image-draft-catalog.json' with{type:'json'};import a1 from '../src/current-photo-source-reading-a1.json' with{type:'json'};import a2 from '../src/current-photo-source-reading-a1-second.json' with{type:'json'};import a3 from '../src/current-photo-source-reading-a1-third.json' with{type:'json'};import {boundedSourceSHA256 as sha}from '../src/bounded-source-sha.mjs';import{readAcceptedPageAssociation,readPositiveApprovedSense}from '../src/reviewed-accepted-page-associations.mjs';import{publicBulkImageClaims}from '../src/public-technical-image-claim.mjs';
const h=x=>sha(JSON.stringify(x)),near=(a,b)=>Array.isArray(a)&&Array.isArray(b)&&a.length===4&&b.length===4&&a.every((x,i)=>Number.isFinite(x)&&Math.abs(x-b[i])<=.0001),entries=[];
for(const e of [...a1.entries,...a2.entries,...a3.entries]){
 const v=e.sourceReviewEvidence,rows=v?.sourceGraphicRows;if(e.sourceMatches!==undefined||!v?.sourceCatalogPageSHA||!rows?.length)continue;
 const candidates=catalogue.pages.filter(c=>c.edition===e.edition&&c.page===e.page);
 if(candidates.length!==1)continue;const c=candidates[0];
 if(c.sourceOnly!==true||h(c)!==v.sourceCatalogPageSHA||c.sourceOwners?.length!==e.objects.length||!e.objects.every(o=>c.sourceOwners.filter(x=>x.operatorIndex===o.operatorIndex&&x.key===`rgba:${o.width}x${o.height}:${o.rgbaSHA}`&&near(x.box,o.box)).length===1))continue;
 if(rows.some(r=>{const a=readAcceptedPageAssociation({edition:e.edition,page:e.page,kind:'image',source:r.source}),p=readPositiveApprovedSense(r.source,{edition:e.edition,page:e.page,kind:'image'});return a?.translation!==r.target||p?.scope!=='exact-source-origin'||p.targetSHA!==a.targetSHA;}))continue;
 const claims=publicBulkImageClaims(e.edition,e.page,e.rotation),claimSHAs=[];
 for(const x of claims){
  const o=e.objects.filter(o=>o.operatorIndex===x.operatorIndex&&o.rgbaSHA===x.rgbaSHA&&o.width===x.width&&o.height===x.height&&near(o.box,x.anchor));
  if(x.photoAdjacentReading!==true||x.group!=null||x.proofKind||x.nativeRegionClear!==true||o.length!==1||!/^\w{64}$/u.test(x.regionRGBAsha)||x.sourceGeometrySHA!==h([e.view,e.rotation])||x.sourceSHA!==sha(x.source)||x.targetSHA!==sha(x.target)||rows.filter(r=>r.ownerXref===o[0].xref&&r.ownerRGBA===x.rgbaSHA&&r.source===x.source&&r.target===x.target).length!==1)continue;
  const [l,t,r,b]=x.regionPixels,[x0,y0,x1,y1]=x.anchor;
  if(![l,t,r,b].every(Number.isSafeInteger)||l<0||t<0||r<=l||b<=t||r>x.width||b>x.height||!near(x.sourceReadingBox,[x0+l/x.width*(x1-x0),y1-b/x.height*(y1-y0),x0+r/x.width*(x1-x0),y1-t/x.height*(y1-y0)]))continue;
  claimSHAs.push(h(x));
 }
 entries.push({edition:e.edition,page:e.page,sourceMetadataSHA:h(e),sourceCatalogPageSHA:v.sourceCatalogPageSHA,originalOwnerRosterSHA:h(e.objects),approvedRowsSHA:h(rows),bulkClaimSHAs:claims.length===claimSHAs.length?claimSHAs:[]});
}
fs.writeFileSync(new URL('../src/compact-original-source-catalogue-proof.json',import.meta.url),JSON.stringify({schema:'compact-exact-original-source-catalogue-proof-v1',sourceOnly:true,paintAuthority:false,saveAuthority:false,automaticStore:false,entries})+'\n');console.log(entries.map(x=>[x.edition.slice(0,8),x.page,x.bulkClaimSHAs.length]));
