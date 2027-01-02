import {currentReviewedPublicGraphicTarget} from './current-public-graphic-target.mjs';
import compactWordmarkRoles from './compact-wordmark-original-role.json' with {type:'json'};
import {readAcceptedPageAssociation,readPositiveApprovedSense} from './reviewed-accepted-page-associations.mjs';
import orthogonalSourceReview from './fo04-orthogonal-original-source-review.json' with {type:'json'};
import fo13PartialSource from './fo13-partial-original-photo-source.json' with {type:'json'};
import {boundedSourceSHA256} from './bounded-source-sha.mjs';
import catalogue from './public-embedded-image-draft-catalog.json' with {type:'json'};
import coverSourceReview from './current-reviewed-cover-graphic-source.json' with {type:'json'};
import {verifiedCanonicalPublicSourceOrigin} from './verified-public-query.mjs';
import {adjacentProductLabelReading} from './reviewed-adjacent-product-label.mjs';
import {adjacentWordmarkRows} from './reviewed-adjacent-wordmark.mjs';
import {publicImageReadingCatalog} from './public-technical-image-reading-catalog.mjs';
import {readReceipt} from './workspace.mjs';
import {prepareGraphicDraftPreviewWithReason,bindGraphicDraftPreview} from './graphic-draft-preview.mjs';
import {readBoundCurrentInlineControlBodyReading} from './inline-control-native-reading.mjs';
const isSHA=s=>typeof s==='string'&&/^[a-f0-9]{64}$/u.test(s);
const sameMatrix=(a,b)=>Array.isArray(a)&&Array.isArray(b)&&a.length===6&&b.length===6&&a.every((x,i)=>Number.isFinite(x)&&Number.isFinite(b[i])&&Math.abs(x-b[i])<=1e-7);
const sameBox=(a,b)=>Array.isArray(a)&&Array.isArray(b)&&a.length===4&&b.length===4&&a.every((x,i)=>Number.isFinite(x)&&Number.isFinite(b[i])&&Math.abs(x-b[i])<1e-5);
let pages;
const lookup=(edition,page)=>{
 if(!pages){pages=new Map();if(catalogue.schema==='public-exact-embedded-image-reading-v1'&&catalogue.semanticApproved===false&&catalogue.automaticStore===false&&catalogue.paintAuthority===false)for(const r of catalogue.pages){const k=r.edition+':'+r.page,a=pages.get(k)??[];a.push(r);pages.set(k,a);}}
 const a=pages.get(edition+':'+page)??[];return a.length===1?a[0]:null;
};
// The exact partial source review is not a complete-page source witness.
// Preserve warning photos and the page's unknown flag even though the
// other original owner occurrences were inspected at native resolution.
function partialOriginalPhotoReading(r,doc,page,bytes,raster,reading){
 const e=fo13PartialSource;
 if(r.edition!==e.edition||page!==e.page)return undefined;
 const pin='32564bb8cc6da0a82afedaf12a97f23d763a6222004667fd04864a4c31cb80a9';
 if(boundedSourceSHA256(JSON.stringify(e))!==pin||e.sourceBytes!==bytes||e.pageCount!==doc.sections.length||!Array.isArray(raster)||raster.length!==e.owners.length||r.sourceOwners.length!==e.owners.length||r.unmatched!==0||reading.review!==true||reading.imageReview?.graphicSourceUnknown!==1||reading.imageReview?.images!==e.owners.length||reading.imageReview?.labels!==0)return null;
 const sameMatrix=(a,b)=>Array.isArray(a)&&Array.isArray(b)&&a.length===6&&b.length===6&&a.every((x,i)=>Number.isFinite(x)&&x===b[i]);
 const matches=()=>doc.rasterAt?.(page)===raster&&raster.length===e.owners.length&&e.owners.every((o,i)=>{
  const q=r.sourceOwners[i];
  return q.operatorIndex===o.operatorIndex&&q.key===`rgba:${o.width}x${o.height}:${o.rgbaSHA}`&&sameBox(q.box,o.box)&&sameMatrix(q.matrix,o.matrix)&&raster.filter(b=>sameBox(b,o.box)).length===1;
 });
 if(!matches())return null;
 const owners=Object.freeze(e.owners.map(o=>Object.freeze({...o,box:Object.freeze(o.box.slice()),matrix:Object.freeze(o.matrix.slice())})));
 reading.result[0]='已核對 5 個原圖位置，無可辨識的待翻圖字；另有 2 張設備照片的警示文字因原圖解析度不足而無法辨讀，保留原圖，不推測內容。';
 const proof=Object.freeze({edition:e.edition,page,owners,sourceOnly:true,sourceComplete:false,semanticApproved:false,automaticStore:false,paintAuthority:false,saveAuthority:false});
 return {proof,matches};
}
// This source reading comes from previously observed exact original bitmap
// SHA and source owner matrices, not a recognition/pixel-placement receipt.
// Same raw document bytes and normalized current page identity are required.
// Any unmatched actual source is explicit; nothing here allows drawing,
// automatic learning, reviewed status, or a successful Save.
export function readBundledEmbeddedImageDraftPage({doc,page,bytes,current,allowUnmatched=false}={}){
 try{
  if(typeof __LITE__!=='undefined'&&__LITE__||!doc||typeof current!=='function'||current()!==true||!Number.isSafeInteger(page)||page<1||!Number.isSafeInteger(bytes)||bytes<1||!isSHA(doc.fileDigest))return null;
  const edition=doc.fileDigest,section=doc.sections?.[page-1],origin=verifiedCanonicalPublicSourceOrigin(edition,bytes,doc.sections?.length),r=lookup(edition,page);
  if(!origin||!r||origin.sha256!==edition||r.sourceOnly!==true||r.edition!==edition||r.page!==page||section?.p!==page||section.view?.rotation!==r.rotation||!Array.isArray(r.sourceOwners)||!allowUnmatched&&r.unmatched!==0)return null;
  const raster=doc.rasterAt?.(page);
  if(Array.isArray(raster)&&r.sourceOwners.some(o=>!raster.some(b=>sameBox(o.box,b))))return null;
  const reading=readReceipt([r.section])[0];if(reading.labelBoxes?.length||reading.imageAnchor||reading.publicImageSourceReadings?.length||current()!==true||doc.fileDigest!==edition||doc.sections[page-1]!==section)return null;
  const partial=partialOriginalPhotoReading(r,doc,page,bytes,raster,reading);if(partial===null)return null;
  let valid=true;const live=()=>{try{return valid=valid&&current()===true&&doc.fileDigest===edition&&doc.sections[page-1]===section&&(!partial||partial.matches());}catch{return valid=false;}};
  return live()?Object.freeze({section:reading,current:live,sourceOnly:true,observedCount:r.observedCount,unmatched:r.unmatched,negativeObserved:r.negativeObserved,...(partial?{partialOriginalSource:partial.proof}:{}),paintAuthority:false,automaticStore:false}):null;
 }catch{return null;}
}

// Exact independently observed inline control artwork, on one current
// original source scene. The original images stay visible. This witness
// only identifies a control and its adjacent native instruction role.
const inlineControlEdition='74d40a3588a7d5680a89357920155c187bb904dede174113593b8ba2abbe0a7c';
const inlineControlRoles=Object.freeze([
 Object.freeze({operatorIndex:773,width:33,height:18,rgbaSHA:'9ab2b2c4c6539292e0390875b7e8cd726e8605e9eefacda0a069b2c7bd0f22fd',source:'LEVEL',target:'水平校正',beforeOrdinal:12,bodyOrdinal:13,sourceBefore:'a. Press the',sourceAfter:'button.'}),
 Object.freeze({operatorIndex:784,width:33,height:18,rgbaSHA:'9ab2b2c4c6539292e0390875b7e8cd726e8605e9eefacda0a069b2c7bd0f22fd',source:'LEVEL',target:'水平校正',beforeOrdinal:15,bodyOrdinal:16,sourceBefore:'c. Press',sourceAfter:'again to save the tilt position.'}),
 Object.freeze({operatorIndex:796,width:33,height:18,rgbaSHA:'72a450e705141d1e5ebd7f56137aece766330467d8ecd0b49b3ee1a7f1a676ca',source:'STATS',target:'統計',beforeOrdinal:19,bodyOrdinal:20,sourceBefore:'3. Press',sourceAfter:'to view any parameters checked in the recipe dialogue.'}),
 Object.freeze({operatorIndex:808,width:33,height:18,rgbaSHA:'42a88e9d4d232d0d814d7920d8a4d89664a2d90f5c522e68e57b53f66a31c0af',source:'CALC',target:'計算',beforeOrdinal:21,bodyOrdinal:22,sourceBefore:'a. Press',sourceAfter:'to update STATS after the cursors have been moved.'}),
 Object.freeze({operatorIndex:844,width:30,height:20,rgbaSHA:'ca18f4bfea2b691d801fa9535b1748ccaf8331544cf7c7d7f8e59dd85922408b',source:'MAN LOAD',target:'手動裝載',beforeOrdinal:32,bodyOrdinal:32,sourceBefore:'3. Press "MAN LOAD (',sourceAfter:')" to bring up the stage to the sample loading position then'})
]);
const inlineControlProofs=new WeakSet();
export function isCurrentInlineControlSourceOwner(proof){try{return inlineControlProofs.has(proof)&&proof.current()===true;}catch{return false;}}
export function readCurrentInlineControlSourceOwner({doc,section,page,operatorIndex,bytes,current}={}){
 try{
  const role=inlineControlRoles.find(r=>r.operatorIndex===operatorIndex),prior=readBundledEmbeddedImageDraftPage({doc,page,bytes,current,allowUnmatched:true}),r=lookup(doc?.fileDigest,page),named=doc?.namedRasterOwnersAt?.(page),raster=doc?.rasterAt?.(page),inventory=doc?.graphicInventoryAt?.(page);
  if(!role||!prior?.current()||doc.fileDigest!==inlineControlEdition||page!==7||section!==doc.sections[page-1]||!Array.isArray(section.units)||!r||r.sourceOwners.length!==10||!Array.isArray(named)||named.length!==10||!Array.isArray(raster)||raster.length!==10||!inventory||inventory.vector!==true||inventory.annotation!==false||inventory.annotationUnknown!==false||inventory.annotationCount!==0||inventory.unboundRaster!==false||inventory.rasterCount!==10||inventory.tiny!==1)return null;
  const before=section.units[role.beforeOrdinal],after=section.units[role.beforeOrdinal+1];
  if(before?.orig!==role.sourceBefore||before.text!==role.sourceBefore||after?.orig!==role.sourceAfter||after.text!==role.sourceAfter)return null;
  const roster=()=>r.sourceOwners.every(o=>{const size=o.key.match(/^rgba:(\d+)x(\d+):([a-f0-9]{64})$/u);return !!size&&named.filter(n=>n.operatorIndex===o.operatorIndex&&n.width===+size[1]&&n.height===+size[2]&&sameBox(n.anchor,o.box)).length===1&&raster.filter(b=>sameBox(b,o.box)).length===1;});
  const owner=r.sourceOwners.find(o=>o.operatorIndex===operatorIndex&&o.key===`rgba:${role.width}x${role.height}:${role.rgbaSHA}`);
  if(!owner||!roster())return null;
  let valid=true;const live=()=>{try{return valid=valid&&prior.current()&&doc.sections[page-1]===section&&section.units[role.beforeOrdinal]===before&&section.units[role.beforeOrdinal+1]===after&&before.orig===role.sourceBefore&&before.text===role.sourceBefore&&after.orig===role.sourceAfter&&after.text===role.sourceAfter&&doc.namedRasterOwnersAt(page)===named&&doc.rasterAt(page)===raster&&doc.graphicInventoryAt(page)===inventory&&roster();}catch{return valid=false;}};
  const proof=Object.freeze({...role,edition:inlineControlEdition,page,anchor:Object.freeze(owner.box.slice()),sourceOnly:true,paintAuthority:false,saveAuthority:false,current:live});if(!live())return null;inlineControlProofs.add(proof);return proof;
 }catch{return null;}
}

// The exact retained, visually inspected raster owners below contain the
// same three-band wordmark. Old OCR split the first band into two English
// rows. Project one coherent reading only after exact current document,
// owner roster and unchanged prior row proof. The physical renderer
// independently checks the immutable compressed source asset and safe space.
const knownLogoOwners=new Set([
 'rgba:447x220:b3d1154043a9ba5006d1c7b43cae81c66e9b5c85b5ef7635d14dd8a4e78b3752',
 'rgba:355x172:624274a2596c11da50889c0b270b825e3ae057380b3e226bcfbc38299caa96f3',
 'rgba:495x243:c5a1885385973113aef8a9f4cb9a8b02dad914713572a906632bc6db5112a5b7',
 'rgba:517x253:8f5f3278a0430256c7f0c55cacc57695f3303a4fc69755d44de6f97c3e95a99b',
 'rgba:354x172:41289b9c91b9ac506a2114e0dab55ee1030ab6edf8e8e69c60a0bc94b3e2bbe8',
 'rgba:293x144:5398fa328077d4eac41e2c272b9afb0f29b5130bb68b62ae2dde2392c998c720',
 'rgba:703x347:1bf4e22dc28a2aab8bafe81f462bd18a3dcec68496740fd9c7ad197b11c6152d',
 'rgba:407x200:fe3183768007348c9a9c5f79b000834aff67e8c186f9f781a11ab2eeb7b4f6de',
 'rgba:472x229:1c37c44b3b00f1e8ab9dac4a349fb04693f5eb0951a9f7d9fb4a5de7cf1307c0',
 'rgba:353x174:1719b2619332966fbf9010d279cc85bbbdece12687ad9302231deb27308a92ab',
 'rgba:469x230:d9788f17c820c56c86d0486adebaaedfb11f9ab70dc5d5b3bfc9dc92c3cb575a',
 'rgba:497x242:9ab17dcf257a01dfd529925e93f33ab0a969bb1e3249e932d67a1ad0de6ebe62',
 'rgba:518x252:0aa73bab3b139f7ae340921fbc27da227a3c69734d5729c5ef9b556536c78362',
 'rgba:353x173:7c03c7d1b762fd8a1cd2f3daeb0f23f213eae86155261502a5538a3767361e25',
 'rgba:614x154:e644369a5969ecf0efb962c5137ecbe48e5f97264040ce54de9cfe05a2d73b04'
]);
// Clear source uncertainty only when an exact whole-page original-role
// review contains the actual canonical wordmark and every remaining photo
// or decorative vector. This is not a paint or Save receipt.
function completeWordmarkSourceReview(doc,page,bytes,r,section,named,raster,current,namedCurrent=()=>doc.namedRasterOwnersAt?.(page)===named){
 try{
  const e=r.wordmarkFullSourceReview??orthogonalSourceReview.pages.find(p=>p.edition===doc.fileDigest&&p.page===page),inv=doc.graphicInventoryAt?.(page),review=section.imageReview;
  const rotated=e?.rotation!==undefined;
  if(rotated&&(e.rotation!==r.rotation||doc.sections[page-1]?.view?.rotation!==e.rotation||!isSHA(e.originalFrameSHA)))return false;
  const clocks=e?.originalClockRows??[],clockText=clocks.map(o=>o.text),count=clockText.length+adjacentWordmarkRows.length;
  if(!Array.isArray(clocks)||clocks.some(o=>!Number.isSafeInteger(o.operatorIndex)||!/^(?:[01]?\d|2[0-3]):[0-5]\d$/u.test(o.text))||new Set(clocks.map(o=>o.operatorIndex)).size!==clocks.length)return false;
  if(!e||e.schema!=='exact-original-wordmark-and-photo-source-review-v1'||e.edition!==doc.fileDigest||e.page!==page||e.sourceBytes!==bytes||e.pageCount!==doc.sections.length||e.sourceOnly!==true||e.semanticApproved!==false||e.paintAuthority!==false||e.saveAuthority!==false||e.automaticStore!==false||r.unmatched!==0||
   !inv||doc.graphicInventoryAt(page)!==inv||Object.entries(e.inventory).some(([k,v])=>inv[k]!==v)||inv.annotation!==false||inv.annotationUnknown!==false||inv.unboundRaster!==false||inv.rasterCount!==e.owners.length||
   !review||review.images!==e.owners.length||review.labels!==count||review.uncertain!==0||review.untranslated!==0||review.graphicSourceUnknown!==1||section.lines.length!==count||section.result.length!==count||section.unresolved.some(Boolean)||!clockText.every((v,i)=>section.lines[i]===v&&section.result[i]===v)||!adjacentWordmarkRows.every((v,i)=>section.lines[clocks.length+i]===v.source&&section.result[clocks.length+i]===v.translation)||
   section.imageAnchor||section.labelBoxes?.length||section.publicImageSourceReadings?.length||section.publicImageOcrObservations?.length||raster.length!==e.owners.length||named.length!==e.owners.length||r.sourceOwners.length!==e.owners.length)return false;
  const vec=e.vectorReview,valid=new Set(['large-rectilinear-border-or-callout','long-straight-divider','prior-reviewed-nontext-vector-shape','new-reviewed-nontext-vector-shape']);
  if(!isSHA(vec?.sourcePathSHA)||!Number.isSafeInteger(vec.count)||vec.count<1||vec.paths?.length!==vec.count||!vec.paths.every((p,i)=>p.pathIndex===i&&valid.has(p.role)&&(!p.role.endsWith('vector-shape')||isSHA(p.shapeSHA))))return false;
  const exact=new Set(),boxes=new Set(),catalogueOwners=new Set();let mark=0,clockCount=0;
  for(const o of e.owners){
   const key='rgba:'+o.width+'x'+o.height+':'+o.rgbaSHA;
   if(!isSHA(o.rgbaSHA)||!isSHA(o.originalRGBSHA)||o.opaque!==true||o.nonOpaquePixels!==0||
    !Number.isSafeInteger(o.width)||o.width<1||!Number.isSafeInteger(o.height)||o.height<1||!Number.isSafeInteger(o.operatorIndex))return false;
   if(o.role==='exact-existing-wordmark-reading'){if(!knownLogoOwners.has(key)||!isSHA(o.rawSHA))return false;mark++;}
   else if(o.role==='exact-original-numeric-camera-clock'){if(!isSHA(o.rawSHA)||clocks.filter(x=>x.operatorIndex===o.operatorIndex&&x.text===o.clock).length!==1)return false;clockCount++;}
   else if(o.role!=='verified-no-independent-readable-text')return false;
   const n=named.findIndex((x,i)=>!exact.has(i)&&x.operatorIndex===o.operatorIndex&&x.width===o.width&&x.height===o.height&&sameBox(x.anchor,o.box)&&(!rotated||x.orthogonal===true&&Array.isArray(o.matrix)&&o.matrix.length===6&&sameMatrix(x.matrix,o.matrix)));
   const b=raster.findIndex((x,i)=>!boxes.has(i)&&sameBox(x,o.box));
   const c=r.sourceOwners.findIndex((x,i)=>!catalogueOwners.has(i)&&x.operatorIndex===o.operatorIndex&&x.key===key&&sameBox(x.box,o.box)&&(!rotated||sameMatrix(x.matrix,o.matrix)));
   if(n<0||b<0||c<0)return false;exact.add(n);boxes.add(b);catalogueOwners.add(c);
  }
  return mark===1&&clockCount===clocks.length&&current()===true&&doc.graphicInventoryAt(page)===inv&&namedCurrent()&&doc.rasterAt?.(page)===raster;
 }catch{return false;}
}
// Public derived runtime retains only positively reviewed original owner
// identities and approved source/target digests. No former OCR rows, page
// pixels or handbook drafts are required to rebind this exact source role.
const compactWordmarkEntry= (edition,page)=>{
 if(compactWordmarkRoles.schema!=='compact-approved-wordmark-original-role-v1'||compactWordmarkRoles.sourceOnly!==true||compactWordmarkRoles.paintAuthority!==false||compactWordmarkRoles.saveAuthority!==false||compactWordmarkRoles.automaticStore!==false)return null;
 const entries=compactWordmarkRoles.entries.filter(e=>e.edition===edition&&e.page===page);
 if(entries.length===1)return entries[0];
 // Exact independent orthogonal source review already exists. Its
 // original owner identities and current approved image associations are
 // sufficient without loading old OCR rows or an old translated frame.
 if(entries.length||orthogonalSourceReview.sourceOnly!==true||orthogonalSourceReview.edition!==edition||!orthogonalSourceReview.sourceCompletePages?.includes(page))return null;
 const matches=orthogonalSourceReview.pages.filter(e=>e.edition===edition&&e.page===page&&[90,180,270].includes(e.rotation)&&isSHA(e.originalFrameSHA));
 return matches.length===1?matches[0]:null;
};
export const hasCompactReviewedWordmarkSourcePage=(edition,page)=>!!compactWordmarkEntry(edition,page);
export function readCompactReviewedWordmarkOriginalSource({doc,page,bytes,current,overridden}={}){
 try{
  const e=compactWordmarkEntry(doc?.fileDigest,page),native=doc?.sections?.[page-1],upright=doc?.namedRasterOwnersAt?.(page),raster=doc?.rasterAt?.(page),inv=doc?.graphicInventoryAt?.(page);
  const rotated=!!e&&[90,180,270].includes(e.rotation),orthogonal=rotated?doc?.orthogonalRasterOwnersAt?.(page):null;
  if(!e||!native||native.view?.rotation!==(e.rotation??0)||typeof current!=='function'||typeof overridden!=='function'||current()!==true||
    !verifiedCanonicalPublicSourceOrigin(doc.fileDigest,bytes,doc.sections.length)||!Array.isArray(upright)||!Array.isArray(raster)||!inv||
    (rotated?!Array.isArray(orthogonal)||!isSHA(e.originalFrameSHA):![e.sourceMetadataSHA,e.actualCaptureSHA,e.actualReceiptSHA].every(isSHA)||e.approved?.length!==adjacentWordmarkRows.length))return null;
  const named=rotated?[...upright,...orthogonal.flatMap(o=>{const m=o?.matrix;if(!Array.isArray(m)||m.length!==6||!m.every(Number.isFinite)||Math.abs(m[0])>=1e-7||Math.abs(m[3])>=1e-7)return [];const [a,b,c,d,e,f]=m,x=[e,e+a,e+c,e+a+c],y=[f,f+b,f+d,f+b+d];return [{...o,anchor:[Math.min(...x),Math.min(...y),Math.max(...x),Math.max(...y)],orthogonal:true}];})]:upright;
  // This is the already independently reviewed source census, not a
  // reconstructed OCR observation or new translation authority.
  const sourceOwners=rotated?e.owners.map(o=>({key:'rgba:'+o.width+'x'+o.height+':'+o.rgbaSHA,operatorIndex:o.operatorIndex,box:o.box,matrix:o.matrix})):e.sourceOwners;
  const namedCurrent=()=>doc.namedRasterOwnersAt?.(page)===upright&&(!rotated||doc.orthogonalRasterOwnersAt?.(page)===orthogonal);
  const clocks=e.originalClockRows??[];
  const approved=()=>Array.isArray(clocks)&&clocks.every(c=>!overridden(c.text))&&adjacentWordmarkRows.every((row,i)=>{
   if(overridden(row.source))return false;
   const a=readAcceptedPageAssociation({edition:e.edition,page,kind:'image',source:row.source}),p=readPositiveApprovedSense(row.source,{edition:e.edition,page,kind:'image'}),pin=e.approved?.[i];
   if(rotated)return !!a&&a.sourceSHA===boundedSourceSHA256(row.source)&&a.targetSHA===boundedSourceSHA256(row.translation)&&isSHA(a.evidenceSHA)&&a.translation===row.translation&&p?.scope==='exact-source-origin'&&p.targetSHA===a.targetSHA;
   return a?.sourceSHA===pin.sourceSHA&&a.targetSHA===pin.targetSHA&&a.evidenceSHA===pin.evidenceSHA&&a.translation===row.translation&&p?.scope==='exact-source-origin'&&p.targetSHA===pin.targetSHA;
  });
  if(!approved())return null;
  const rows=[...clocks.map(c=>Object.freeze({source:c.text,target:c.text,literal:true})),...adjacentWordmarkRows.map(r=>Object.freeze({source:r.source,target:r.translation,literal:false}))],label='PDF 第 '+page+' 頁 · 圖片辨識';
  const reading={label,lines:rows.map(r=>r.source),result:rows.map(r=>r.target),unresolved:rows.map(()=>false),review:false,caution:false,imageReview:{images:e.owners.length,labels:rows.length,uncertain:0,untranslated:0,unplaced:rows.filter(r=>!r.literal).length,graphicSourceUnknown:1}};
  const ownerStamp=JSON.stringify([upright,orthogonal,raster,inv]),check=()=>current()===true&&doc.sections[page-1]===native&&native.view?.rotation===(e.rotation??0)&&doc.fileDigest===e.edition&&namedCurrent()&&doc.rasterAt?.(page)===raster&&doc.graphicInventoryAt?.(page)===inv&&JSON.stringify([upright,orthogonal,raster,inv])===ownerStamp&&approved();
  if(!completeWordmarkSourceReview(doc,page,bytes,{wordmarkFullSourceReview:e,sourceOwners,unmatched:0,rotation:e.rotation??0},reading,named,raster,check,namedCurrent))return null;
  const section={...reading,imageReview:{...reading.imageReview,graphicSourceUnknown:0}},sectionStamp=JSON.stringify(section);let valid=true;
  const live=()=>{try{return valid=valid&&check()&&JSON.stringify(section)===sectionStamp;}catch{return valid=false;}};
  return live()?Object.freeze({section,rows:Object.freeze(rows),reviewedCount:e.owners.length,current:live,sourceOnly:true,paintAuthority:false,saveAuthority:false,automaticStore:false}):null;
 }catch{return null;}
}
const adjacentProjectionOrdinals=new WeakMap();
// A separately visually reviewed, exact original wordmark variant may
// repair a prior misspelled, split, missing or otherwise incomplete reading.
// It never clears unknown source owners or grants physical placement.
function projectAdditionalReviewedWordmark({doc,page,bytes,section,current,r,prior,named,raster}){
 try{
  const e=r.additionalWordmarkSource,b=r.section,v=section.imageReview,old=b.imageReview;
  if(!e||e.schema!=='exact-current-original-wordmark-source-v1'||e.edition!==doc.fileDigest||e.page!==page||e.sourceBytes!==bytes||e.pageCount!==doc.sections.length||e.sourceOnly!==true||e.paintAuthority!==false||e.saveAuthority!==false||e.automaticStore!==false||!isSHA(e.rawSHA)||!isSHA(e.originalRGBSHA)||!Number.isSafeInteger(e.operatorIndex)||!Number.isSafeInteger(e.width)||!Number.isSafeInteger(e.height)||!e.key?.startsWith('rgba:'+e.width+'x'+e.height+':')||!isSHA(e.key.split(':').at(-1)))return null;
  if(raster.filter(q=>sameBox(q,e.box)).length!==1||named.filter(q=>q.operatorIndex===e.operatorIndex&&q.width===e.width&&q.height===e.height&&sameBox(q.anchor,e.box)).length!==1)return null;
  if(!prior.current()||doc.namedRasterOwnersAt?.(page)!==named||doc.rasterAt?.(page)!==raster||!v||!old||!['images','labels','uncertain','untranslated','unplaced','graphicSourceUnknown'].every(k=>v[k]===old[k])||old.graphicSourceUnknown!==1||old.uncertain!==0||old.untranslated!==0||old.unplaced!==0)return null;
  if(![section.lines,section.result,section.unresolved].every(x=>Array.isArray(x))||!['lines','result','unresolved'].every(k=>section[k].length===b[k].length&&section[k].every((x,i)=>x===b[k][i]))||section.unresolved.some(Boolean))return null;
  const at=e.priorStart,count=e.priorCount;
  if(!Number.isSafeInteger(at)||at<0||!Number.isSafeInteger(count)||count<1||at+count>b.lines.length||e.emptyPrior!==(old.labels===0)||e.emptyPrior&&(at!==0||count!==1||b.lines.length!==1))return null;
  const replace=(a,n)=>[...a.slice(0,at),...n,...a.slice(at+count)],lines=replace(section.lines,adjacentWordmarkRows.map(x=>x.source)),result=replace(section.result,adjacentWordmarkRows.map(x=>x.translation)),unresolved=replace(section.unresolved,[false,false,false]);
  if(!prior.current()||!current())return null;
  const projected={...section,lines,result,unresolved,imageReview:{...v,labels:lines.length,unplaced:3}};
  adjacentProjectionOrdinals.set(projected,{doc,page,source:doc.sections[page-1],at,lines:lines.slice(),current:prior.current});
  return projected;
 }catch{return null;}
}

// A full independently reviewed source scene can establish that old whole-page
// OCR duplicated the native body or wordmark. Exact legacy rows, original
// native source context and the complete current owner roster are required.
function reconcileLegacyWordmarkScene({doc,page,bytes,section,current}){
 try{
  const entries=catalogue.legacyWordmarkFullSourceReviews?.filter(e=>e.edition===doc?.fileDigest&&e.page===page)??[];
  if(entries.length!==1||!current?.()||!verifiedCanonicalPublicSourceOrigin(doc.fileDigest,bytes,doc.sections?.length))return null;
  const e=entries[0],source=doc.sections[page-1],old=readReceipt([e.oldSection])[0],named=doc.namedRasterOwnersAt?.(page),raster=doc.rasterAt?.(page);
  if(!source||source.p!==page||source.view?.rotation!==0||!Array.isArray(named)||!Array.isArray(raster)||!Array.isArray(source.units)||source.units.length!==e.nativeSource.length||source.units.some((u,i)=>u.orig!==e.nativeSource[i])||!isSHA(e.sourceInventorySHA)||!isSHA(e.sourceAuditSHA)||
   !Array.isArray(e.oldRowDisposition)||e.oldRowDisposition.length!==old.lines.length||!e.oldRowDisposition.every(x=>['wordmark','wordmark-noise','ocr-noise','native-duplicate','status-only','printed-camera-literal'].includes(x)))return null;
  // No modified user reading/claim survives as a purported old OCR row.
  const fields=['label','lines','result','unresolved','labelBoxes','publicImageOcrObservations','imageReview','imageAnchor','publicImageSourceReadings','nativeLabelReadings','nativeStepReadings','caution'];
  const equal=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
  if(!fields.every(k=>equal(section[k],old[k])))return null;
  const clocks=e.originalClockRows??[],clockText=clocks.map(x=>x.text),clockOrdinals=e.oldRowDisposition.flatMap((x,i)=>x==='printed-camera-literal'?[i]:[]);
  if(clockOrdinals.length!==clocks.length||!clockOrdinals.every((i,j)=>old.lines[i]===clockText[j]&&old.result[i]===clockText[j]&&old.unresolved[i]===false))return null;
  const count=clockText.length+adjacentWordmarkRows.length,projected={label:'PDF 第 '+page+' 頁 · 圖片辨識待校（'+count+' 段）',lines:[...clockText,...adjacentWordmarkRows.map(x=>x.source)],result:[...clockText,...adjacentWordmarkRows.map(x=>x.translation)],unresolved:Array(count).fill(false),review:true,caution:false,imageReview:{images:e.owners.length,labels:count,uncertain:0,untranslated:0,unplaced:3,graphicSourceUnknown:1}};
  const live=()=>current()===true&&doc.sections[page-1]===source&&source.units.length===e.nativeSource.length&&source.units.every((u,i)=>u.orig===e.nativeSource[i]);
  if(!completeWordmarkSourceReview(doc,page,bytes,{wordmarkFullSourceReview:e,sourceOwners:e.sourceOwners,unmatched:0},projected,named,raster,live))return null;
  return {...projected,imageReview:{...projected.imageReview,graphicSourceUnknown:0}};
 }catch{return null;}
}
export function projectKnownAdjacentWordmarkReading({doc,page,bytes,section,current}={}){
 try{
  const legacy=reconcileLegacyWordmarkScene({doc,page,bytes,section,current});if(legacy)return legacy;
  if(!current?.()||!Array.isArray(section?.lines)||!Array.isArray(section.result)||!Array.isArray(section.unresolved)||section.labelBoxes?.length||section.imageAnchor||section.publicImageOcrObservations?.length)return section;
  const prior=readBundledEmbeddedImageDraftPage({doc,page,bytes,current,allowUnmatched:true}),r=lookup(doc?.fileDigest,page),upright=doc?.namedRasterOwnersAt?.(page),raster=doc?.rasterAt?.(page);
  // Production stores source-rotated image XObjects separately from the
  // upright roster, with the actual authored affine matrix (not anchor).
  // Derive the raw PDF rectangle, checking the exact catalogue matrix and
  // source owner identity below; a fabricated upright surrogate cannot
  // substitute for an actual orthogonal source operator.
  const rotated=r?.rotation!==0,orthogonal=rotated?doc?.orthogonalRasterOwnersAt?.(page):null;
  const named=rotated&&Array.isArray(orthogonal)&&Array.isArray(upright)?[...upright,...orthogonal.flatMap(o=>{const m=o?.matrix;if(!Array.isArray(m)||m.length!==6||!m.every(Number.isFinite)||Math.abs(m[0])>=1e-7||Math.abs(m[3])>=1e-7)return [];const [a,b,c,d,e,f]=m,x=[e,e+a,e+c,e+a+c],y=[f,f+b,f+d,f+b+d];return [{...o,anchor:[Math.min(...x),Math.min(...y),Math.max(...x),Math.max(...y)],orthogonal:true}];})]:upright;
  const namedCurrent=()=>doc.namedRasterOwnersAt?.(page)===upright&&(!rotated||doc.orthogonalRasterOwnersAt?.(page)===orthogonal);
  // The known source owner and its exact raw PDF rectangle are invariant
  // under orthogonal display rotation. readBundledEmbeddedImageDraftPage
  // already binds the current page rotation to the catalogue; do not
  // split a verified three-band wordmark merely because the page turns.
  // The physical painter and residual source review still decide placement.
  if(!prior?.current()||!r||!Array.isArray(named)||!Array.isArray(raster)||![0,90,180,270].includes(r.rotation)||rotated&&!Array.isArray(orthogonal))return section;
  if(r.additionalWordmarkSource)return rotated||section.publicImageSourceReadings?.length?section:projectAdditionalReviewedWordmark({doc,page,bytes,section,current,r,prior,named,raster})??section;
  const logos=r.sourceOwners.filter(o=>knownLogoOwners.has(o.key));
  if(logos.length!==1)return section;
  const owner=logos[0],size=owner.key.match(/^rgba:(\d+)x(\d+):/u);
  if(!size||raster.filter(b=>sameBox(b,owner.box)).length!==1||named.filter(q=>q.operatorIndex===owner.operatorIndex&&q.width===Number(size[1])&&q.height===Number(size[2])&&sameBox(q.anchor,owner.box)&&(!rotated||q.orthogonal===true&&Array.isArray(owner.matrix)&&owner.matrix.length===6&&q.matrix.every((v,i)=>Math.abs(v-owner.matrix[i])<=1e-7))).length!==1)return section;
  const quartet=['Foamtec','International','Wilshire Contamination Control Division','cleaning critical surfaces'];
  const at=section.lines.findIndex((s,i)=>quartet.every((x,k)=>section.lines[i+k]===x));
  if(at<0||quartet.some(s=>section.lines.filter(x=>x===s).length!==1)||r.section.lines.length!==section.lines.length||r.section.lines.some((s,i)=>s!==section.lines[i])||section.result.length!==section.lines.length||section.unresolved.length!==section.lines.length||quartet.some((_,k)=>section.unresolved[at+k]!==false||r.section.unresolved[at+k]!==false||section.result[at+k]!==r.section.result[at+k]))return section;
  // A verified sibling image source reading before the quartet keeps its
  // original ordinal when the split logo rows become one complete phrase.
  // Recheck the exact independent source claim, current roster and target;
  // do not move an existing claim, infer a new source, or borrow the logo.
  const siblingClaims=section.publicImageSourceReadings??[];
  if(!Array.isArray(siblingClaims))return section;
  const seen=new Set();
  for(const row of siblingClaims){
   const i=row?.i;
   if(!Number.isSafeInteger(i)||i<0||i>=at||seen.has(i)||section.unresolved[i]!==false||r.section.unresolved[i]!==false||section.result[i]!==r.section.result[i])return section;
   const claims=publicImageReadingCatalog.filter(c=>c.edition===doc.fileDigest&&c.page===page&&c.rotation===r.rotation&&c.rgbaSHA===row.owner&&c.source===section.lines[i]&&currentReviewedPublicGraphicTarget(c)===section.result[i]&&sameBox(c.sourceReadingBox,row.box));
   if(claims.length!==1)return section;
   const c=claims[0],key='rgba:'+c.width+'x'+c.height+':'+c.rgbaSHA;
   const siblings=r.sourceOwners.filter(o=>o!==owner&&o.operatorIndex===c.operatorIndex&&o.key===key&&sameBox(o.box,c.anchor));
   if(siblings.length!==1||named.filter(q=>q.operatorIndex===c.operatorIndex&&q.width===c.width&&q.height===c.height&&sameBox(q.anchor,c.anchor)).length!==1||raster.filter(b=>sameBox(b,c.anchor)).length!==1)return section;
   const a=c.anchor,b=owner.box;if(Math.min(a[2],b[2])>Math.max(a[0],b[0])&&Math.min(a[3],b[3])>Math.max(a[1],b[1]))return section;
   seen.add(i);
  }
  if(!prior.current()||!namedCurrent()||doc.rasterAt?.(page)!==raster)return section;
  const replace=(a,b)=>[...a.slice(0,at),...b,...a.slice(at+4)],lines=replace(section.lines,adjacentWordmarkRows.map(x=>x.source)),result=replace(section.result,adjacentWordmarkRows.map(x=>x.translation)),unresolved=replace(section.unresolved,[false,false,false]);
  const imageReview=section.imageReview?{...section.imageReview,labels:lines.length,unplaced:Math.min(lines.length,(section.imageReview.unplaced??0)+1)}:section.imageReview;
  const projected={...section,lines,result,unresolved,imageReview};
  if(completeWordmarkSourceReview(doc,page,bytes,r,projected,named,raster,current,namedCurrent))projected.imageReview={...imageReview,graphicSourceUnknown:0};
  adjacentProjectionOrdinals.set(projected,{doc,page,source:doc.sections[page-1],at,lines:lines.slice(),current:prior.current});
  return projected;
 }catch{return section;}
}

// All ten actual Yale source raster occurrences were independently read:
// two exact application/organization literals, five readable controls,
// and three nontext icons. All 81 original vector paths were also reviewed
// as borders/callouts or rectangles (source path SHA below); no unbound
// raster or annotation. Preserve original artwork, associate the control
// reading with the native instruction on the same source line instead of
// forcing a separate translation into a tiny UI icon.
const inlineControlScenes=new WeakMap();
const inlineControlVectorReview=Object.freeze({sourcePathSHA:'86514b5b92342482d84d98920fced9c9b859bf01da1d15d8a12ef7d7f723da6b',count:81,rectilinear:33,previouslyReviewed:29,closedRectangles:19});
function projectKnownInlineControlScene({doc,page,bytes,section,current}){
 try{
  if(doc?.fileDigest!==inlineControlEdition||page!==7||!current?.()||section?.labelBoxes?.length||section?.imageAnchor||section?.publicImageSourceReadings?.length||section?.publicImageOcrObservations?.length)return null;
  const old=lookup(doc.fileDigest,page)?.section,review=section?.imageReview,native=doc.sections?.[page-1];
  const same=(a,b)=>Array.isArray(a)&&Array.isArray(b)&&a.length===b.length&&a.every((x,i)=>x===b[i]);
  if(!old||!review||!same(section.lines,old.lines)||!same(section.result,old.result)||!same(section.unresolved,old.unresolved)||Object.keys(old.imageReview).some(k=>review[k]!==old.imageReview[k])||review.graphicSourceUnknown!==1||inlineControlVectorReview.rectilinear+inlineControlVectorReview.previouslyReviewed+inlineControlVectorReview.closedRectangles!==inlineControlVectorReview.count)return null;
  const owners=inlineControlRoles.map(role=>readCurrentInlineControlSourceOwner({doc,section:native,page,operatorIndex:role.operatorIndex,bytes,current}));
  if(!owners.every(isCurrentInlineControlSourceOwner))return null;
  const rows=new Map([[1,owners[0]],[2,owners[1]],[4,owners[2]],[5,owners[3]],[6,owners[4]]]);
  const projected={...section,lines:[...section.lines,...owners.slice(2).map(q=>q.source)],result:[...section.result,...owners.slice(2).map(q=>q.target)],unresolved:[...section.unresolved,false,false,false],imageReview:{...review,labels:7,unplaced:5,graphicSourceUnknown:0},label:section.label.replace('4 段','7 段')};
  const live=()=>owners.every(isCurrentInlineControlSourceOwner)&&[...rows].every(([i,p])=>projected.lines[i]===p.source&&projected.result[i]===p.target&&!projected.unresolved[i]);
  if(!live())return null;inlineControlScenes.set(projected,{rows,live,native});return projected;
 }catch{return null;}
}
// Completion needs actual current native target search/placement coverage;
// the source scene alone cannot establish that the Chinese was displayed.
export function hasCurrentBundledInlineControlReading(section,{edition,page,index,source,target,body,coverage,frame}={}){
 try{
  const scene=inlineControlScenes.get(section),p=scene?.rows.get(index);
  if(!p||!scene.live()||p.edition!==edition||p.page!==page||p.source!==source||p.target!==target||frame?.sourceSHA!==edition||frame.page!==page||frame.current()!==true)return false;
  const i=p.bodyOrdinal,expectedSource=p.operatorIndex===844?p.sourceBefore:p.sourceAfter,output=body?.result?.[i],placed=coverage?.matched?.get(i);
  const native=readBoundCurrentInlineControlBodyReading(body,p.operatorIndex);if(!native||native.edition!==edition||native.page!==page||native.bodyOrdinal!==i||native.controlSource!==source||native.controlTarget!==target||native.target!==output)return false;
  if(body?.lines?.[i]!==expectedSource||body.unresolved?.[i]===true||typeof output!=='string'||!output.includes(p.target)||!placed||typeof placed.translation!=='string'||!placed.translation.includes(p.target)||!coverage.search?.has(i))return false;
  // Source inline controls remain original artwork. No image-paint result
  // can be substituted for this exact native target reading.
  return !(frame.layout??[]).some(q=>q.source===source&&q.translation===target&&q.state==='ocr-image-text-replaced'&&(q.sourceRowOrdinal===index));
 }catch{return false;}
}

// Independently reviewed readable photo headings. No unknown small print
// is removed, and no confidence is upgraded for the old incomplete OCR.
// The physical painter separately checks the actual current raw source JPEG
// and only writes the translated headings in adjacent unchanged white space.
export function projectKnownAdjacentProductReading({doc,page,bytes,section,current}={}){
 try{
  const inline=projectKnownInlineControlScene({doc,page,bytes,section,current});if(inline)return inline;
  if(!current?.()||!Array.isArray(section?.lines)||!Array.isArray(section.result)||!Array.isArray(section.unresolved)||section.labelBoxes?.length||section.imageAnchor||section.publicImageSourceReadings?.length||section.publicImageOcrObservations?.length)return section;
  const prior=readBundledEmbeddedImageDraftPage({doc,page,bytes,current,allowUnmatched:true}),r=lookup(doc?.fileDigest,page),named=doc?.namedRasterOwnersAt?.(page),raster=doc?.rasterAt?.(page),projected=adjacentProjectionOrdinals.get(section);
  if(!prior?.current()||!r||r.rotation!==0||!Array.isArray(named)||!Array.isArray(raster)||projected&&(projected.doc!==doc||projected.page!==page||projected.source!==doc.sections[page-1]||!projected.current()))return section;
  const baseline=projected?.lines??r.section.lines;
  if(baseline.length!==section.lines.length||baseline.some((s,i)=>section.lines[i]!==s)||section.result.length!==section.lines.length||section.unresolved.length!==section.lines.length)return section;
  const owners=r.sourceOwners.filter(o=>adjacentProductLabelReading(o.key));
  if(owners.length!==1)return section;
  const owner=owners[0],record=adjacentProductLabelReading(owner.key);
  if(raster.filter(b=>sameBox(b,owner.box)).length!==1||named.filter(q=>q.operatorIndex===owner.operatorIndex&&q.width===record.width&&q.height===record.height&&sameBox(q.anchor,owner.box)).length!==1)return section;
  // This photographed owner already has its exact independent headings
  // in noncontiguous retained rows. The painter rechecks those current
  // targets; leave all original rows/uncertainty and counts untouched.
  if(record.retainExistingOnly===true)return section;
  if(record.existingTargets){
   // Correct only independently read existing heading targets; exact
   // preceding original values and unrelated uncertainty must survive.
   const old=r.section,review=section.imageReview,indices=[];
   if(!review||review.graphicSourceUnknown!==old.imageReview?.graphicSourceUnknown||review.graphicSourceUnknown<1||record.existingTargets.length!==record.rows.length)return section;
   for(const [j,v] of record.rows.entries()){
    const i=section.lines.indexOf(v.source),k=old.lines.indexOf(v.source);
    if(i<0||k<0||section.lines.filter(x=>x===v.source).length!==1||old.lines.filter(x=>x===v.source).length!==1||old.result[k]!==record.existingTargets[j]||section.result[i]!==record.existingTargets[j]||old.unresolved[k]!==false||section.unresolved[i]!==false)return section;
    indices.push(i);
   }
   if(!prior.current()||doc.namedRasterOwnersAt?.(page)!==named||doc.rasterAt?.(page)!==raster)return section;
   const result=section.result.slice();for(const [j,i] of indices.entries())result[i]=record.rows[j].translation;
   const output={...section,result};if(projected)adjacentProjectionOrdinals.set(output,{...projected,lines:section.lines.slice()});return output;
  }
  if(record.appendObserved===true){
   // The independently read original owner had no old OCR rows. Recheck
   // the entire exact prior projection, including any neighboring literal
   // timestamp. A known empty placeholder is not an original source row.
   const old=r.section,review=section.imageReview,empty=record.emptyPrior===true;
   const fields=['lines','result','unresolved'],equal=(x,y)=>Array.isArray(x)&&Array.isArray(y)&&x.length===y.length&&x.every((v,i)=>v===y[i]);
   if(!review||review.graphicSourceUnknown!==old.imageReview?.graphicSourceUnknown||review.graphicSourceUnknown<1||!prior.current()||doc.namedRasterOwnersAt?.(page)!==named||doc.rasterAt?.(page)!==raster)return section;
   if(empty){
    if(projected||old.imageReview.labels!==0||review.labels!==0||old.lines.length!==1||!fields.every(k=>equal(section[k],old[k])))return section;
   }else{
    if(!projected||review.labels!==section.lines.length)return section;
    const at=projected.at,quartet=['Foamtec','International','Wilshire Contamination Control Division','cleaning critical surfaces'];
    if(!Number.isSafeInteger(at)||at<0||at+4>old.lines.length||!quartet.every((v,i)=>old.lines[at+i]===v))return section;
    const replace=(a,n)=>[...a.slice(0,at),...n,...a.slice(at+4)];
    if(!equal(section.lines,replace(old.lines,adjacentWordmarkRows.map(v=>v.source)))||!equal(section.result,replace(old.result,adjacentWordmarkRows.map(v=>v.translation)))||!equal(section.unresolved,replace(old.unresolved,[false,false,false])))return section;
   }
   const lines=[...(empty?[]:section.lines),...record.rows.map(x=>x.source)],result=[...(empty?[]:section.result),...record.rows.map(x=>x.translation)],unresolved=[...(empty?[]:section.unresolved),...record.rows.map(()=>false)];
   const output={...section,lines,result,unresolved,imageReview:{...review,labels:lines.length,unplaced:(review.unplaced??0)+record.rows.length}};
   if(projected)adjacentProjectionOrdinals.set(output,{...projected,lines:lines.slice()});
   return output;
  }
  const at=r.section.lines.findIndex((s,i)=>record.old.every((x,k)=>r.section.lines[i+k]===x));
  if(at<0||record.old.some(s=>r.section.lines.filter(x=>x===s).length!==1)||projected&&at<projected.at+4&&at+record.old.length>projected.at)return section;
  const offset=projected&&at>=projected.at+4?-1:0,j=at+offset;
  if(record.old.some((s,k)=>section.lines[j+k]!==s||section.result[j+k]!==r.section.result[at+k]||section.unresolved[j+k]!==false||r.section.unresolved[at+k]!==false)||!prior.current()||doc.namedRasterOwnersAt?.(page)!==named||doc.rasterAt?.(page)!==raster)return section;
  const lines=section.lines.slice(),result=section.result.slice();
  for(const [k,row] of record.rows.entries()){lines[j+k]=row.source;result[j+k]=row.translation;}
  const output={...section,lines,result};
  if(projected)adjacentProjectionOrdinals.set(output,{...projected,lines:lines.slice()});
  return output;
 }catch{return section;}
}

// One independent reading of each original cover's full source roster.
// Equipment images stay original; exact independently read logo/product
// owners account for every readable label. This resolves source coverage
// only, never placement, target correctness, Save, or archive acceptance.
// Exact complete independently reviewed source rosters already matched every
// original native owner (including the one separately authenticated Fo30
// wordmark). A clean-derived artifact intentionally omits the historical
// archive; retaining these source-only pins is not authority for target paint.
const compactReviewedCoverSourcePins=new Set([
 'f579e7d703638bcadd97bd7d1d82f45161528163b0db332d74c582772e52787c',
 'fb4af34e31dc19544b59cfe93b8204ff71794fec1180ded00474ec726e57b320',
 '72dab1884e18806bcc7d2b71080c07256a667350f449525c391bda026555a3b7',
 'd1ccf132064b6d3c6d29bbb1ed0e14685e111dbb644c22146049c40d38ef137b'
]);
export function projectReviewedCoverGraphicSource({doc,page,bytes,section,current}={}){
 try{
  if(coverSourceReview.schema!=='exact-known-logo-and-product-cover-original-source-v1'||!current?.()||!section||section.imageAnchor||section.labelBoxes?.length||section.publicImageSourceReadings?.length||section.publicImageOcrObservations?.length)return section;
  const review=section.imageReview,prior=readBundledEmbeddedImageDraftPage({doc,page,bytes,current,allowUnmatched:true}),r=lookup(doc?.fileDigest,page),e=coverSourceReview.entries.find(q=>q.edition===doc?.fileDigest&&q.page===page);
  const named=doc?.namedRasterOwnersAt?.(page),raster=doc?.rasterAt?.(page),inv=doc?.graphicInventoryAt?.(page),native=doc?.sections?.[page-1];
  const compact=!r&&catalogue.pages.length===0&&e&&compactReviewedCoverSourcePins.has(boundedSourceSHA256(JSON.stringify(e)))&&verifiedCanonicalPublicSourceOrigin(doc.fileDigest,bytes,doc.sections?.length)?.sha256===e.edition&&native?.p===page;
  if(!e||!compact&&(!r||!prior?.current())||e.sourceOnly!==true||e.paintAuthority!==false||e.saveAuthority!==false||e.semanticApproved!==false||e.automaticStore!==false||e.sourceBytes!==bytes||e.pageCount!==doc.sections.length||e.rotation!==native?.view?.rotation||!inv||Object.entries(e.inventory).some(([k,v])=>inv[k]!==v)||inv.annotation!==false||inv.annotationUnknown!==false||inv.unboundRaster!==false||inv.rasterCount!==e.owners.length||!Array.isArray(named)||named.length!==e.owners.length||!Array.isArray(raster)||raster.length!==e.owners.length||!review||review.images!==e.owners.length||review.graphicSourceUnknown!==1||review.uncertain!==0||review.untranslated!==0)return section;
  const ve=e.vectorReview,roles=new Set(['rectangle-outline-fill-or-clip','divider-or-underline','rounded-photo-border']);
  if(!isSHA(ve?.sourcePathSHA)||!Number.isSafeInteger(ve?.count)||ve.count<1||!ve.roles||Object.entries(ve.roles).some(([k,v])=>!roles.has(k)||!Number.isSafeInteger(v)||v<1)||Object.values(ve.roles).reduce((a,b)=>a+b,0)!==ve.count||!e.sourceEvidence||Object.keys(e.sourceEvidence).sort().join(',')!=='existingTranslatedFrameSHA,originalFrameSHA,priorReceiptSHA'||!Object.values(e.sourceEvidence).every(isSHA))return section;
  const used=new Set(),boxes=new Set(),keys=new Set(),logo=[],product=[];
  for(const o of e.owners){
   if(!isSHA(o.rgbaSHA)||!isSHA(o.rawAssetSHA)||!isSHA(o.originalRGBSHA)||o.opaque!==true||o.nonOpaquePixels!==0||![o.width,o.height,o.operatorIndex].every(Number.isSafeInteger)||o.width<1||o.height<1)return section;
   const key='rgba:'+o.width+'x'+o.height+':'+o.rgbaSHA;
   const owner=compact||r.sourceOwners.find(x=>x.operatorIndex===o.operatorIndex&&x.key===key&&sameBox(x.box,o.box));
   const extra=r?.additionalWordmarkSource,additional=compact&&e.id==='foamtec-30'&&o.role==='wordmark'&&key==='rgba:353x173:2b19003ff9dfe50b12d2968c5751405816c29a8f94e807f15944e15768c2fcf6'||extra?.operatorIndex===o.operatorIndex&&extra.key===key&&sameBox(extra.box,o.box)&&extra.sourceBytes===bytes;
   if(!owner&&!additional||keys.has(o.operatorIndex))return section;keys.add(o.operatorIndex);
   const n=named.findIndex((x,i)=>!used.has(i)&&x.operatorIndex===o.operatorIndex&&x.width===o.width&&x.height===o.height&&sameBox(x.anchor,o.box)),b=raster.findIndex((x,i)=>!boxes.has(i)&&sameBox(x,o.box));if(n<0||b<0)return section;used.add(n);boxes.add(b);
   if(o.role==='wordmark'){if(!knownLogoOwners.has(key)&&!additional)return section;logo.push(...adjacentWordmarkRows);}
   else if(o.role==='product'){const reading=adjacentProductLabelReading(key);if(!reading?.rows?.length)return section;product.push(...reading.rows);}
   else if(o.role!=='equipment-photo-preserve-no-independent-readable-text'||!owner||knownLogoOwners.has(key)||adjacentProductLabelReading(key))return section;
  }
  if(!compact&&(r.unmatched!==(r.additionalWordmarkSource?1:0)||r.sourceOwners.length+(r.additionalWordmarkSource?1:0)!==e.owners.length)||logo.length!==adjacentWordmarkRows.length)return section;
  const rows=[...logo,...product],same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
  if(!same(rows.map(x=>[x.source,x.translation]),e.expectedLabels)||review.labels!==rows.length||!same(section.lines,rows.map(x=>x.source))||!Array.isArray(section.result)||section.result.length!==rows.length||!Array.isArray(section.unresolved)||section.unresolved.length!==rows.length||section.unresolved.some(x=>x!==false)||!compact&&!prior.current()||!current()||doc.sections[page-1]!==native||doc.graphicInventoryAt(page)!==inv||doc.namedRasterOwnersAt(page)!==named||doc.rasterAt(page)!==raster)return section;
  const output={...section,imageReview:{...review,graphicSourceUnknown:0}};
  const projection=adjacentProjectionOrdinals.get(section);if(projection)adjacentProjectionOrdinals.set(output,projection);
  return output;
 }catch{return section;}
}

// Exact prior observed text is only a candidate for the existing ordinary
// preview renderer. Match real current named raster operator, size, geometry
// and one current reading ordinal. Never synthesize approval or Save boxes.
const sourceRect=(b,a)=>{if(!Array.isArray(b)||b.length!==4||!b.every(Number.isFinite)||b[2]<=0||b[3]<=0||!Number.isSafeInteger(a.width)||!Number.isSafeInteger(a.height)||a.width<1||a.height<1||b[0]<-1/a.width||b[1]<-1/a.height||b[0]+b[2]>1+1/a.width||b[1]+b[3]>1+1/a.height)return null;const x=Math.max(0,b[0]),y=Math.max(0,b[1]),w=Math.min(1,b[0]+b[2])-x,h=Math.min(1,b[1]+b[3])-y;return w>0&&h>0?[x,y,w,h]:null;};
let assets;
const assetAt=key=>{assets??=new Map(catalogue.assets.map(a=>[a.key,a]));return assets.get(key);};
// These three exact original raster readings were independently observed:
// Fo01 product package UltraSOLV, and the Yale institution/application
// wordmarks. They are preserved original literals, not OCR painting or
// any generic rule for English products, identifiers, or instructions.
const verifiedGraphicLiteralRows=new Map([
 ['rgba:451x424:ea9b932d7a11bc71208905422cc74308120965fe3968a79678f7bb484c7aef59',Object.freeze({source:'UltraSOLV',sha:'f0cf96e889807a211c66c9e6180e9ae2d43f83e0d5fd611b39a8fb676acfc543'})],
 ['rgba:60x60:66150b66afd456b71d5e8feb9ce28cfc5a23658e4b016433965c31ebd4155e9b',Object.freeze({source:'Yale',sha:'c31bc980f6615e28c8c49509d2ecb434852af9e85882e70d21ae3eba26429eb2'})],
 ['rgba:106x125:11671d4f4b27b14456290ea5ad3d3b82de2005671e43439283c4d2dd5cc8ee01',Object.freeze({source:'Profiler 9.0',sha:'7517f3b1b3e869cd724261b170ed156fb52234f77c0f1d8784226d55086da51c'})]
]);
const currentPrintedGraphicLiterals=new WeakMap();
export function hasCurrentBundledPrintedImageLiteral(section,{edition,page,index,source,target}={}){
 try{
  const proof=currentPrintedGraphicLiterals.get(section),row=proof?.rows.get(index);
  return !!row&&proof.edition===edition&&proof.page===page&&row.source===source&&source===target&&section.lines[index]===source&&section.result[index]===target&&section.unresolved[index]===false&&proof.current()&&row.current();
 }catch{return false;}
}
export function bindBundledEmbeddedImagePreview({doc,page,bytes,section,current,maintenance}={}){
 try{
  if(section&&typeof section==='object')currentPrintedGraphicLiterals.delete(section);
  const prior=readBundledEmbeddedImageDraftPage({doc,page,bytes,current,allowUnmatched:true}),r=lookup(doc?.fileDigest,page),source=doc?.sections?.[page-1];
  if(!prior?.current()||!r||r.rotation!==0||!section||section.imageAnchor||section.labelBoxes?.length||section.publicImageSourceReadings?.length||!Array.isArray(section.unresolved)||!Array.isArray(section.lines)||!Array.isArray(section.result))return false;
  const named=doc.namedRasterOwnersAt?.(page),raster=doc.rasterAt?.(page);
  if(!Array.isArray(named)||!Array.isArray(raster)||!named.length)return false;
  const live=()=>prior.current()&&doc.sections[page-1]===source&&doc.namedRasterOwnersAt?.(page)===named&&doc.rasterAt?.(page)===raster&&current()===true;
  const items=[],literalRows=new Map();
  for(const o of r.sourceOwners){
   const a=assetAt(o.key),m=o.matrix;
   if(!a||o.sub!==null||!Array.isArray(m)||m.length!==6||!m.every(Number.isFinite)||m[0]<=0||m[3]<=0||Math.abs(m[1])+Math.abs(m[2])>=1e-7||!sameBox(o.box,[m[4],m[5],m[4]+m[0],m[5]+m[3]])||!Array.isArray(a.rows)||!a.rows.length||a.rows.some(q=>!sourceRect(q.box,a)))continue;
   const actual=named.filter(q=>q.operatorIndex===o.operatorIndex&&q.width===a.width&&q.height===a.height&&sameBox(q.anchor,o.box));
   if(actual.length!==1||raster.filter(b=>sameBox(b,o.box)).length!==1)continue;
   const literal=verifiedGraphicLiteralRows.get(o.key);
   if(literal&&r.sourceOwners.filter(x=>x.key===o.key).length===1){
    const q=a.rows.filter(x=>x.status==='literal'&&x.source===literal.source&&x.target===literal.source&&x.sourceSHA===literal.sha&&x.targetSHA===literal.sha&&(!x.visualSource||x.visualSource===x.source)&&x.confidence===1);
    const indices=r.section.lines.flatMap((v,i)=>v===literal.source&&r.section.result[i]===v&&r.section.unresolved[i]===false?[i]:[]);
    const i=indices[0];let ownerValid=true;const currentOwner=()=>ownerValid=ownerValid&&live()&&named.filter(x=>x.operatorIndex===o.operatorIndex&&x.width===a.width&&x.height===a.height&&sameBox(x.anchor,o.box)).length===1&&raster.filter(b=>sameBox(b,o.box)).length===1;
    if(q.length===1&&indices.length===1&&section.lines.filter(x=>x===literal.source).length===1&&section.lines[i]===literal.source&&section.result[i]===literal.source&&section.unresolved[i]===false&&currentOwner())literalRows.set(i,{source:literal.source,current:currentOwner});
   }

   // The original 33×18 LEVEL pictogram was independently read from each
   // of its two exact source placements. Preserve the old OCR receipt but
   // use the actually observed glyph rectangle and reading for the preview.
   // A separate occurrence, changed source, or incorrect owner cannot use it.
   const observedLevel=q=>r.edition==='74d40a3588a7d5680a89357920155c187bb904dede174113593b8ba2abbe0a7c'&&r.page===7&&[773,784].includes(o.operatorIndex)&&o.key==='rgba:33x18:9ab2b2c4c6539292e0390875b7e8cd726e8605e9eefacda0a069b2c7bd0f22fd'&&q.source==='I FUFI'&&q.visualSource==='LEVEL'&&q.target==='水平校正'&&q.sourceSHA==='20ecff815d93378136f83fb3ff511556544ddd67dbbb8662a7256940398029df'&&q.cropSHA==='e81b33b83529461e8f359de963d3b248e62185b3be7d33e653b292f200ed3472';
   const labels=a.rows.map(q=>{const exact=observedLevel(q),[x,y,w,h]=sourceRect(exact?[3/33,9/18,29/33,8/18]:q.box,a),b=[m[4]+x*m[0],m[5]+(1-y-h)*m[3],m[4]+(x+w)*m[0],m[5]+(1-y)*m[3]];const words=Array.isArray(q.wordBoxes)?q.wordBoxes.map(z=>sourceRect(z,a)).map(z=>z&&[z[0],z[1],z[0]+z[2],z[1]+z[3]]):null;const sourceWordRects=words?.length&&words.every(z=>z&&z[0]>=x&&z[1]>=y&&z[2]<=x+w&&z[3]<=y+h)?Object.freeze(words.map(z=>Object.freeze(z))):undefined;return Object.freeze({kind:'label',text:q.visualSource??q.source,confidence:exact?100:q.confidence*100,box:Object.freeze(b),figure:Object.freeze(o.box.slice()),rect:Object.freeze({x,y,w,h}),...(sourceWordRects?{sourceWordRects}:{})});});
   for(const [index,q] of a.rows.entries()){
    const sourceText=q.visualSource??q.source;
    // A fully source-bound inline control is translated by the adjacent
    // native instruction; retain its actual original UI pictogram.
    if(observedLevel(q)&&inlineControlScenes.get(section)?.live())continue;
    if(q.status!=='draft'||q.confidence<.82&&!observedLevel(q)||q.visualSource&&q.visualSource!==q.source&&!isSHA(q.cropSHA)||/logo|wordmark/u.test(q.reason??'')||/partial|packag|product|brand/u.test(q.reason??'')&&!isSHA(q.cropSHA))continue;
    // An identical visible label may occur in multiple real images. The
    // catalogue rows and exact retained page reading share source-order
    // occurrences. Rebind each occurrence to its own actual named image,
    // never reuse a global first-match label or a changed reading.
    const samePair=x=>(x.visualSource??x.source)===sourceText&&x.target===q.target&&x.status==='draft';
    const ordered=r.sourceOwners.flatMap(owner=>(assetAt(owner.key)?.rows??[]).filter(samePair).map(row=>({owner,row}))),position=ordered.findIndex(x=>x.owner===o&&x.row===q);
    const expected=r.section.lines.flatMap((s,i)=>s===sourceText&&r.section.result[i]===q.target&&r.section.unresolved[i]===false?[i]:[]);
    if(position<0||expected.length!==ordered.length)continue;
    let ordinal=expected[position];
    const projection=adjacentProjectionOrdinals.get(section);
    if(projection){
     if(projection.doc!==doc||projection.page!==page||projection.source!==source||!projection.current()||projection.lines.length!==section.lines.length||projection.lines.some((x,i)=>section.lines[i]!==x)||ordinal>=projection.at&&ordinal<projection.at+4)continue;
     if(ordinal>=projection.at+4)ordinal--;
    }
    if(section.lines[ordinal]!==sourceText||section.result[ordinal]!==q.target||section.unresolved[ordinal]!==false)continue;
    const res=prepareGraphicDraftPreviewWithReason({entry:labels[index],draft:Object.freeze({text:q.target}),labels,ordinal,maintenance,current:live,paperWordFit:true});
    if(res.token)items.push(res.token);
   }
  }
  if(literalRows.size&&live())currentPrintedGraphicLiterals.set(section,{edition:doc.fileDigest,page,rows:literalRows,current:live});
  return items.length>0&&live()&&bindGraphicDraftPreview(section,items);
 }catch{return false;}
}

// The exact same source projection is shared before fresh manual storage
// and lazy canonical restoration. Unknown artwork and local overrides
// remain fenced by the individual exact source-owner projectors.
export function projectCanonicalBundledImageSource({doc,page,bytes,section,current}={}){
 if(current?.()!==true)return section;
 const projected=projectKnownAdjacentWordmarkReading({doc,page,bytes,section,current});
 const product=projectKnownAdjacentProductReading({doc,page,bytes,section:projected,current});
 return current()?projectReviewedCoverGraphicSource({doc,page,bytes,section:product,current}):section;
}
