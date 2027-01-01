// Independently qualified current adjacent-wordmark source membership only.
// The old archived OCR fragment is intentionally not treated as this source.
// No visual frame replay, source owner reconstruction, paint, Save or Store.
import {createHash} from 'node:crypto';
import manuals from '../src/public-draft-result-pack.json' with {type:'json'};
import {adjacentWordmarkRows} from '../src/reviewed-adjacent-wordmark.mjs';
const H=x=>createHash('sha256').update(x).digest('hex'),J=x=>H(JSON.stringify(x)),same=(a,b)=>JSON.stringify(a)===JSON.stringify(b),hex=x=>typeof x==='string'&&/^[0-9a-f]{64}$/u.test(x);
// This independently accepted current scope is deliberately finite. Neither
// a caller-supplied qualification flag nor a self-generated hash can admit
// another edition/page/capture or a new graphic source reading.
const pinned=Object.freeze({
 edition:'fc1db5e63dbbd88707c247779d1a218aec441c8764069e7e9646553e3f3d0e1f',page:1,rawBytes:342075,documentPages:4,
 candidate:'e5d3f7631d9143ad6aab7d0391e3cf9ff2c31bf1',packageSHA:'c2f8577f90baba0fbb7d2a6c96bd1300d785a121c147f44f41e39b2f0cde1fb2',
 captureSHA:'5bc08eb1df904482ab22e02b46d9e04e8be5b25caa0cec98d3cb2094c04e8ed0',reviewSHA:'de5669f2d83ac126e7c9c54181ec0a343450367a04da0a37c4e95f547ad3aa3e',
 beforeSHA:'8f20a31c5c7100fc59e4be19a7dafac3a5af6070fc99565d4b1966dfc0fb1a58',afterSHA:'847658426659b1fe2bb8f3cd283b20685ca0a65add586170943ecd3427f96751',
 ordinal:0,pairIndex:94,kind:'image',width:928,height:1200
});
export function verifyCurrentQualifiedGraphicOrigin(row){
 try{
  const {evidenceSHA,...q}=row;
  if(q.schema!=='current-qualified-graphic-source-origin-v1'||q.sourceOnly!==true||q.paintAuthority!==false||q.saveAuthority!==false||q.automaticStore!==false||q.semanticApproved!==false||q.independentlyQualified!==true||q.currentPreview!==true||J(q)!==evidenceSHA||Object.entries(pinned).some(([k,v])=>q[k]!==v))return false;
  const m=manuals.find(x=>x.rawSHA===q.edition);if(m?.rawBytes!==q.rawBytes||m.pages!==q.documentPages||!same(q.geometry,{viewBox:[0,0,612,792],rotation:0,userUnit:1}))return false;
  const approved=adjacentWordmarkRows.map(r=>({sourceSHA:H(r.source),targetSHA:H(r.translation)}));
  if(!same(q.members,approved)||q.sourceSHA!==approved[q.ordinal].sourceSHA||q.targetSHA!==approved[q.ordinal].targetSHA||q.source!==adjacentWordmarkRows[q.ordinal].source||q.target!==adjacentWordmarkRows[q.ordinal].translation)return false;
  if(!same(q.actualImage,{sourceSHA:J(adjacentWordmarkRows.map(r=>r.source)),targetSHA:J(adjacentWordmarkRows.map(r=>r.translation)),unresolved:[false,false,false],imageReviewHeld:false,imageReadingHeld:[],imagePlacementMissing:[]})||!Array.isArray(q.preview)||q.preview.length!==approved.length)return false;
  const box=[212.52,736.5600000000001,371.58000000000004,780.7800000000001];
  if(q.preview.some((r,i)=>r.page!==q.page||r.kind!=='reviewed-adjacent-wordmark'||r.state!=='image-caption'||r.previewOnly!==true||r.saveVerified!==false||H(r.source)!==approved[i].sourceSHA||H(r.translation)!==approved[i].targetSHA||!same(r.box,box)))return false;
  const regions=[[93,80,287,242],[624,80,817,242],[320,90,565,204],[72,316,854,320],[72,398,854,402]];
  const expected=['2cef777144cb80ff4417799277b15d328b704a2dd87a8f6fc7f453dafc922cee','1d662d2f72f24cb83a4acf65bb973c354d5615f80716742c512eec9d763ad9c3','63f76f7ffb6ed9c3c5a5e6c6e08de4e6ca5d0dbfe4b5ca8bccbcb3e8f37e21ac','2b2c996ceb8f18ce057cf9c4e84459fb9c6065751d6ec66abf7677724fbb7058','2200ab63747547c1042617fcef2b6e56bc62e92e3a8ef198a91ea18057511340'];
  return Array.isArray(q.protectedRegions)&&q.protectedRegions.length===regions.length&&q.protectedRegions.every((r,i)=>same(r.rect,regions[i])&&hex(r.beforeSHA)&&r.beforeSHA===expected[i]&&r.afterSHA===r.beforeSHA&&r.changedPixels===0);
 }catch{return false;}
}
// No newly learned pair or target. Exact existing pair and the origin
// must already exist in the candidate installed pack, once only; the
// baseline eligibility compiler separately retains the audited pair.
export function verifyCurrentQualifiedGraphicOriginMembership(row,pack,baseline){
 if(!verifyCurrentQualifiedGraphicOrigin(row))return false;
 const {pairIndex,sourceSHA,targetSHA,target,edition,page,kind,evidenceSHA}=row,p=pack.pairs[pairIndex];
 const original=baseline.find(r=>r.sourceSHA===sourceSHA&&r.targetSHA===targetSHA);
 return !!original&&original.status==='verified-train-eligible'&&original.target===target&&
  p?.sourceSHA===sourceSHA&&p.targetSHA===targetSHA&&p.translation===target&&pack.pairs.filter(x=>x.sourceSHA===sourceSHA&&x.targetSHA===targetSHA).length===1&&
  p.origins.filter(o=>o.edition===edition&&o.page===page&&o.kind===kind).length===1&&p.origins.some(o=>o.edition===edition&&o.page===page&&o.kind===kind&&o.evidenceSHA===evidenceSHA)&&
  !original.origins.some(o=>o.edition===edition&&o.page===page&&o.kind===kind);
}
