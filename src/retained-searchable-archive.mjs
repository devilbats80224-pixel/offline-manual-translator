import {matchesRetainedArchiveRecipe} from './retained-archive-recipe.mjs';
// Exact proven historical frame transport. Current retained semantic groups
// are re-read from their source catalog, never reconstructed from OCR words.
// Raw PDF source fragments and canonical reading are distinct; the search
// carrier uses the real retained target boxes, not invented native geometry.
import proofs from './public-retained-searchable-frame-proof.json' with {type:'json'};
import {boundedSourceSHA256 as sha} from './bounded-source-sha.mjs';
import {projectRetainedDraftAlignment,readCurrentRetainedOrdinaryGroups} from './retained-reading-alignment.mjs';
import {projectExactRetainedArchiveBody} from './ordinary-archive-body.mjs';
const pins=new Map([['d321224692b53902043c190366a761ac219177a4acf0c178db9c4462c36efc9c','9712764fc3cb749ffcabcadb5e51ddfb736565b95b9136ebe7a66a7215372399']]);
const h=v=>sha(JSON.stringify(v)),same=(a,b)=>JSON.stringify(a)===JSON.stringify(b),hex=x=>typeof x==='string'&&/^[a-f0-9]{64}$/u.test(x);
const box=b=>Array.isArray(b)&&b.length===4&&b.every(Number.isFinite)&&b[0]>=0&&b[1]>=0&&b[2]>b[0]&&b[3]>b[1];
const receipt=proofs.filter(p=>p.schema==='exact-retained-searchable-visual-archive-v1'&&pins.get(p.edition)===h(p)&&p.sourceOnly===true&&p.automaticStore===false&&p.paintAuthority===false&&p.saveAuthority===false);
export function readRetainedSearchablePage(pack,page){
 try{
  const p=receipt.find(p=>p.edition===pack?.rawSHA),q=p?.pages.find(q=>q.page===page);
  if(!q||pack.rawBytes!==p.rawBytes||!matchesRetainedArchiveRecipe(pack,p)||pack.captureSHA!==p.sourceCaptureSHA||pack.nativeSkeletonSHA!==p.nativeSkeletonSHA||pack.pages!==p.pages.length||pack.paintAuthority!==false||pack.automaticStore!==false)return null;
  const raw=pack.body[page-1],oldImage=pack.images[page-1],native=pack.nativeSkeleton[page-1];
  if(h(raw)!==q.oldBodySHA||h(oldImage)!==q.oldImageSHA||!native||native.units.length!==raw.lines.length||native.units.some((u,i)=>u.orig!==raw.lines[i]||u.text!==raw.lines[i])||q.protectedDelta!==0||q.exteriorDelta!==0||!hex(q.beforeSHA)||!hex(q.afterSHA)||!q.receiptChainSHA.every(hex)||q.photos.length!==oldImage.imageReview.images||q.photos.some(r=>!hex(r.assetSHA)||!box(r.rect)||r.changedPixels!==0)||q.photos.filter(r=>r.role==='exact-wordmark').length!==1||q.photos.some(r=>!['exact-wordmark','preserved-photo-tile'].includes(r.role)))return null;
  const projected=projectRetainedDraftAlignment({edition:p.edition,body:pack.body}),doc={fileDigest:p.edition,sections:pack.nativeSkeleton.map((s,i)=>({...s,p:i+1}))};
  const groups=readCurrentRetainedOrdinaryGroups({doc,page,body:projected,current:()=>true}),seen=new Set(),projection=[],rows=[];
  for(const g of q.groups){
   const ids=g.ordinals;if(!Array.isArray(ids)||!ids.length||ids.length>64||ids.some((i,k)=>!Number.isSafeInteger(i)||i<0||i>=raw.lines.length||seen.has(i)||k>0&&i!==ids[k-1]+1)||typeof g.target!=='string'||!g.target.trim()||!g.boxes.length||g.boxes.some(b=>!box(b))||g.ink.length!==g.boxes.length||g.ink.some(a=>!Array.isArray(a)||a.length!==2||a.some(n=>!Number.isSafeInteger(n)||n<=0)))return null;
   const source=ids.map(i=>raw.lines[i]).join(' '),matches=groups.filter(x=>same(x.indices,ids)&&x.source===g.source&&x.target===g.target&&x.current());
   if(ids.length>1){
    if(matches.length!==1||matches[0].disposition!=='reading-complete'||matches[0].literal||matches[0].needsReview)return null;
    projection.push({kind:'exact-supplemental-whole-v1',ordinals:ids,sourceSHA:sha(source),targetSHA:sha(g.target),target:g.target,members:ids.map(i=>({ordinal:i,sourceSHA:sha(raw.lines[i]),sourceLength:raw.lines[i].length,resultSHA:sha(raw.result[i]),unresolved:raw.unresolved[i]}))});
   }else if(raw.unresolved[ids[0]]||raw.lines[ids[0]]!==g.source||raw.result[ids[0]]!==g.target)return null;
   ids.forEach(i=>seen.add(i));rows.push({rowId:ids[0],memberOrdinals:ids,source,translation:g.target,boxes:g.boxes});
  }
  if(seen.size!==raw.lines.length||projection.length!==groups.length)return null;
  const body=projectExactRetainedArchiveBody(raw,projection);if(!body)return null;
  const logo=q.logo,wordmark=q.photos.find(r=>r.role==='exact-wordmark');
  if(!box(logo.box)||!box(logo.sourceAnchor)||!logo.rows.length||logo.rows.length!==logo.inkCounts.length||logo.inkCounts.some(n=>!Number.isSafeInteger(n)||n<=0)||logo.rows.some(r=>typeof r.source!=='string'||!r.source.trim()||typeof r.translation!=='string'||!r.translation.trim())||![wordmark.assetSHA].every(hex))return null;
  const images={...oldImage,label:'PDF 第 '+page+' 頁 · 保留原圖與已放置圖字（'+logo.rows.length+' 段）',lines:logo.rows.map(r=>r.source),result:logo.rows.map(r=>r.translation),unresolved:logo.rows.map(()=>false),imageReview:{...oldImage.imageReview,labels:logo.rows.length,untranslated:0,unplaced:0,uncertain:0,graphicSourceUnknown:0}};
  return {body,images,rows,proofSHA:h(q),record:q,basePackageSHA:p.basePackageSHA};
 }catch{return null;}
}
export function retainedSearchableFrameMatches(frame,pack){
 try{
  const q=readRetainedSearchablePage(pack,frame?.page);
  return !!q&&frame.retainedSearchableProofSHA===q.proofSHA&&frame.captureRecipe===q.proofSHA&&frame.packageSHA===q.basePackageSHA&&frame.beforeSHA===q.record.beforeSHA&&frame.beforeCaptureSHA===q.record.beforeSHA&&frame.afterSHA===q.record.afterSHA&&frame.afterCaptureSHA===q.record.afterSHA&&same(frame.rows,q.rows)&&frame.localCapture!==true&&frame.retainedCombinedProofSHA===undefined;
 }catch{return false;}
}
