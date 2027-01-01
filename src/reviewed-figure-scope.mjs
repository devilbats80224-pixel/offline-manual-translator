import {geometryFitSizes} from './geometry-fit-sizes.mjs';
import wordmarkCatalog from './raster-wordmark-allowlist.json' with {type:'json'};
import canonicalManifest from './public-manual-source-manifest.json' with {type:'json'};
// Geometric review facts only: no photo bytes, recognized words, or manuals.
// If a single page drawing differs, do not apply a source-specific OCR plan.
const digest=/^[0-9a-f]{64}$/u;
// Only a previously independently matched raw edition can reuse its
// already verified decoded-page graph without parsing/drawing again.
// The normal app supplies the private openLayout origin reader's result.
// The actual private upload origin has SHA/size/pages/URL, not the
// catalogue id. Bind it to the independent manifest by exact fields; a
// caller-provided id is neither needed nor trusted as the source proof.
export function matchesCanonicalPublicRawOrigin(record,origin,pages){
 if(!record||!origin||origin.id!==undefined&&origin.id!==record.id||record.rawSHA!==origin.sha256||record.rawBytes!==origin.bytes||pages!==origin.pages)return false;
 const rows=canonicalManifest.rows.filter(r=>r.id===record.id&&r.sha256===origin.sha256&&r.bytes===origin.bytes&&r.pages===origin.pages&&r.sourceUrl===origin.url);
 return rows.length===1;
}
export function exactReviewedRawPhotoProof({source,origin,records=publishedPhotoScopes}={}){
 if(!source||!origin)return null;
 const matches=records.filter(r=>r.id===source.id&&r.edition===source.key&&matchesCanonicalPublicRawOrigin(r,origin,r.proof?.length)&&r.proof.every(x=>digest.test(x)));
 return matches.length===1?Object.freeze(matches[0].proof.slice()):null;
}
export async function reviewedFigureScope(options){
 return (await reviewedFigurePlan(options)).photos;
}

export async function reviewedFigurePlan({source,records=publishedPhotoScopes,prove,rasterAt}){
 const noScope={photos:new Map(),wordmarks:new Map()};
 if(!source||typeof prove!=='function')return noScope;
 try{
  const matches=records.filter(r=>r.id===source.id&&r.edition===source.key);
  if(matches.length!==1)return noScope;
  const r=matches[0],size=r.proof?.length;
  if(!size||size>120||r.proof.some(x=>!digest.test(x))||!Array.isArray(r.reviewedPhotoOnly))return noScope;
  const skips=new Map();
  for(const [p,n] of r.reviewedPhotoOnly){
   if(!Number.isInteger(p)||p<1||p>size||skips.has(p)||!Number.isInteger(n)||n<1||n>100)return noScope;
   skips.set(p,n);
  }
  const actual=await prove();
  if(!Array.isArray(actual)||actual.length!==size||actual.some((x,i)=>x!==r.proof[i]))return noScope;
  const wordmarks=new Map();
  for(const {page,anchor} of r.reviewedWordmarks??[]){
   if(!Number.isInteger(page)||page<1||page>size||skips.has(page)||wordmarks.has(page)||!Array.isArray(anchor)||anchor.length!==4||!anchor.every(Number.isFinite))return noScope;
   const images=rasterAt?.(page);
   if(!Array.isArray(images))continue;
   const matching=images.filter(box=>Array.isArray(box)&&box.length===4&&box.every((n,i)=>Math.abs(n-anchor[i])<.05));
   if(matching.length===1)wordmarks.set(page,{anchor:matching[0],imageCount:images.length});
  }
  return {photos:skips,wordmarks};
 }catch{return noScope;}
}

// These rectangles cover the lettering only. The symbol lives to their left.
export function reviewedWordmarkPlacement(anchor,verified){
 const exact=[220.0800018,636.1199951,389.7340088,718.6199951];
 if(verified!==true||!Array.isArray(anchor)||anchor.length!==4||
    !anchor.every((n,i)=>Number.isFinite(n)&&Math.abs(n-exact[i])<.05))return null;
 return [
  {box:[270.4,667.7,anchor[2],anchor[3]],labels:[{i:0,size:16,y:690,ink:'#005e94'}]},
  {box:[anchor[0],anchor[1],anchor[2],667.35],labels:[
   {i:1,size:10,y:661,ink:'#141414'},{i:2,size:11,y:644,ink:'#005e94'}
  ]}
 ];
}

// The identity is of the decoded opaque image, not a PDF, file name,
// OCR observation or absolute page position. Do not ship the actual image.
const wordmarkRoles=['brand','division','tagline'];
const goodBox=box=>Array.isArray(box)&&box.length===4&&box.every(Number.isFinite)&&box[2]>box[0]&&box[3]>box[1];
const overlaps=(a,c)=>Math.min(a[2],c[2])-Math.max(a[0],c[0])>1e-7&&Math.min(a[3],c[3])-Math.max(a[1],c[1])>1e-7;
function validWordmarkRecord(r){
 if(!r||!Number.isSafeInteger(r.width)||!Number.isSafeInteger(r.height)||
    r.width<=0||r.height<=0||!Number.isSafeInteger(r.width*r.height)||!digest.test(r.digest)||
    typeof r.source!=='string'||!r.source.trim()||!Array.isArray(r.protected)||!r.protected.length||
    !Array.isArray(r.strips)||r.strips.length!==wordmarkRoles.length)return false;
 const isLocal=b=>goodBox(b)&&b.every(Number.isInteger)&&b[0]>=0&&b[1]>=0&&b[2]<=r.width&&b[3]<=r.height;
 return r.protected.every(isLocal)&&r.strips.every((v,i)=>v?.role===wordmarkRoles[i]&&isLocal(v.region)&&
   typeof v.text==='string'&&v.text.length>0&&!/[\r\n]/u.test(v.text)&&/\p{Script=Han}/u.test(v.text)&&
   /^#[a-f0-9]{6}$/u.test(v.ink)&&Number.isFinite(v.fraction)&&v.fraction>0&&
   !r.protected.some(b=>overlaps(b,v.region))&&!r.strips.slice(0,i).some(b=>overlaps(b.region,v.region)));
}
export function isRasterWordmarkSize(w,h,catalog=wordmarkCatalog){
 return catalog.some(r=>r?.width===w&&r?.height===h&&validWordmarkRecord(r));
}
export function reviewedRasterWordmarkAsset(asset,catalog=wordmarkCatalog){
 if(!asset)return null;
 const hits=catalog.filter(r=>r?.width===asset.width&&r?.height===asset.height&&r?.digest===asset.digest);
 return hits.length===1&&validWordmarkRecord(hits[0])?hits[0]:null;
}
export function verifiedRasterWordmark({asset,anchor,occupied=[],catalog=wordmarkCatalog}={}){
 const record=reviewedRasterWordmarkAsset(asset,catalog);
 if(!record||!goodBox(anchor)||!Array.isArray(occupied)||occupied.some(b=>!goodBox(b)))return null;
 const [l,b,r,t]=anchor,w=r-l,h=t-b,sx=w/record.width,sy=h/record.height;
 if(!Number.isFinite(sx)||!Number.isFinite(sy)||sx<=0||sy<=0||Math.abs(sx/sy-1)>.03)return null;
 const out=record.strips.map(({region:[x0,y0,x1,y1],text,ink,fraction})=>{
   const box=[l+x0*sx,t-y1*sy,l+x1*sx,t-y0*sy];
   return {box,labels:[{text,ink,y:(box[1]+box[3])/2,size:(box[3]-box[1])*fraction,minSize:6}]};
 });
 return out.some(({box})=>occupied.some(q=>overlaps(q,box)))?null:out;
}

// A verified wordmark is one graphic owner, not a whole-page OCR receipt.
// The current source inventory, never the logo count alone, decides whether
// an exact reviewed wordmark-only page has no additional graphic work.
export function reviewedWordmarkPageMaySkipScan(mark,inventory){
 return mark?.imageCount===1&&goodBox(mark.anchor)&&inventory?.rasterCount===1&&
  inventory.vector===false&&inventory.annotation===false&&inventory.annotationCount===0&&
  inventory.annotationUnknown===false&&inventory.unboundRaster===false&&inventory.tiny===0;
}
// Suppression is only for exact printed members of the already approved
// native asset, fully contained in its own verified lettering strip. An
// inferred OCR wordmark, partial overlap, nearby source or phrase containing
// a brand word must remain available to the ordinary OCR reading pipeline.
export function wordmarkOcrMemberCovered(label,logo,viewportRect){
 try{
  const approved=logo?.approved;
  if(!approved||reviewedRasterWordmarkAsset(approved)!==approved||
     approved.source!=='Foamtec International · Wilshire Contamination Control Division · cleaning critical surfaces'||
     !Array.isArray(logo.tiles)||logo.tiles.length!==3||typeof viewportRect!=='function')return false;
  const expected=verifiedRasterWordmark({asset:approved,anchor:logo.anchor});
  if(!expected||!logo.tiles.every((t,i)=>goodBox(t?.box)&&t.box.every((v,j)=>v===expected[i].box[j])&&
     t.labels?.length===1&&t.labels[0].text===expected[i].labels[0].text))return false;
  const text=typeof label?.text==='string'?label.text.trim().replace(/\s+/gu,' ').toLowerCase():null;
  const roles=[new Set(['foamtec international','foamtec','international']),new Set(['wilshire contamination control division']),new Set(['cleaning critical surfaces'])];
  const i=roles.findIndex(xs=>xs.has(text));if(i<0)return false;
  const src=label.rect,strip=viewportRect(expected[i].box),valid=x=>x&&[x.x,x.y,x.w,x.h].every(Number.isFinite)&&x.w>0&&x.h>0;
  return valid(src)&&valid(strip)&&src.x>=strip.x&&src.y>=strip.y&&src.x+src.w<=strip.x+strip.w&&src.y+src.h<=strip.y+strip.h;
 }catch{return false;}
}

// Test the page rendered with exactly this image's paint op removed.
export function isWordmarkPaperBackdrop(pixels){
 return Boolean(pixels?.length&&pixels.length%4===0&&pixels.every(value=>value===255));
}
export function verifyRasterWordmarkBacking(tiles,read){
 return Array.isArray(tiles)&&tiles.length===wordmarkRoles.length&&tiles.every(({box},i)=>goodBox(box)&&isWordmarkPaperBackdrop(read(box,i)));
}
// Measure actual ink, including both horizontal bearings and vertical extents,
// before the first mark is committed. No fit in any tile means no paint.
export function fitRasterWordmark(tiles,measure){
 if(!Array.isArray(tiles)||tiles.length!==wordmarkRoles.length)return null;
 const plan=tiles.map(({box,labels})=>{
   if(!goodBox(box)||labels?.length!==1)return null;
   const [l,b,r,t]=box,[{text,y,ink,size,minSize}]=labels;
   const half=(r-l)/2-Math.min(.7,(r-l)*.02),verticalInset=Math.min(.55,(t-b)*.02);
   if(![size,y].every(Number.isFinite)||size<=0||half<=0)return null;
   for(const pointSize of geometryFitSizes(size,{preferred:minSize,step:Math.max(.25,size/64),coordinateExtent:Math.max(r-l,t-b)})){
     const m=measure(text,pointSize);
     if(!m||![m.width,m.left,m.right,m.ascent,m.descent].every(Number.isFinite)||
       Math.max(m.left,m.right,m.ascent,m.descent)<=0||m.width<=0||m.ascent+m.descent<=0)continue;
     const baseline=y+(m.descent-m.ascent)/2;
     if(m.width<=2*half&&m.left<=half&&m.right<=half&&
        m.ascent<=t-baseline-verticalInset&&m.descent<=baseline-b-verticalInset)
       return {box,text,ink,y:baseline,size:pointSize};
   }
   return null;
 });
 return plan.every(Boolean)?plan:null;
}

// The publishing sink receives all three vetted strips in one call. Partial
// fit is never publication; the caller surfaces one unresolved review item.
export async function publishRasterWordmark(tiles,measure,publish){
 const fitted=fitRasterWordmark(tiles,measure);
 return fitted&&await publish(fitted)?fitted:null;
}

export const publishedPhotoScopes=Object.freeze([
 {
  "id": "foamtec-08",
  "edition": "8bec85486858548231f8c53f690e787e0a4058e203027647cbf9befda771ed0d",
  "rawSHA": "bff1e8332c9d8b8d0adb7d3edeb743a56c362498d70a094d9d7c8c846f9b6b67",
  "rawBytes": 3945880,
  "proof": [
   "af295fedad5f137ff4205613719a3f4ed0d108109a3a14402fc408464812b7ee",
   "771262c488a71041bb7a1ee23aae4355f4a74ebe5479dd5bafd3aa9d15c5951d",
   "65711ae17d72593a6233ffc9702cf06839386c8188d14189de77c486735ad0f4",
   "015adc8828e754dcfb39e746a00698b9b763f774a74861d71ec52295566c2e64",
   "d45576f34405cfbcfa343e1449db2957432d74038635e520975ef80a9b71651a",
   "55ac946f5ff348234788bbed3e055d7b0458d070d89d187c0c4f2cb12a2b8f70",
   "079e17e298fb39cfb53d239ca9547dde379dd2fa17142b24c841a4e51a128ebb",
   "5c66e56b61a14ae1b761439c4794003cfed1390f8132d81016e13ff2d256be05",
   "071625b7f0060738621d3c633155567a05f2b005c63ccd8a38e0e119a3536770",
   "614ef9fe7b2da5d0dcdfe83259da50c36d81c8997ec2111c9fdf9ac18b803939",
   "8b1e04ec3a24088311f5595d565cf134c3924aab329eaa10723054f4ded3ed8e",
   "2b9ab12fe990f35cc17ca5480e2652a26c1e93c4f7d3fbf798a7e9f215366253",
   "a599bd15a5cf8e251b412fe56d68f69a68b770d79cea6e0ff606e74c4a93622e",
   "1256ef15c782a921eee4aec76ec7685e66860e37705b035b4296ff45be0f07c5",
   "d3a6bc8d110b77372692ddc71666f08eb2cd1822796ab0c7620341c176c72fdc",
   "c0710ac659b8a3d04e1af6f7396bc7007eb21a2adafd7ce8f840cc01730b8903",
   "d6af2b8100d2e105dff933b1451135084c08f84fe5ee5a325d17c762e3e31226",
   "891ecbe863daf20f0b90f6abe6496af66cde6023ee87c7c094c36765c1144877"
  ],
  "reviewedWordmarks": [{"page":1,"anchor":[220.0800018,636.1199951,389.7340088,718.6199951]}],
  "reviewedPhotoOnly": [
   [
    2,
    3
   ],
   [
    3,
    3
   ],
   [
    4,
    4
   ],
   [
    5,
    6
   ],
   [
    6,
    3
   ],
   [
    7,
    4
   ],
   [8,5], // Camera timestamps only; leave original pixels unchanged.
   [
    9,
    6
   ],
   [
    10,
    5
   ],
   [
    12,
    5
   ],
   [
    13,
    5
   ],
   [14,5], // Cropped garment marks, not an operating label.
   [15,5],
   [
    16,
    5
   ],
   [
    17,
    4
   ],
   [
    18,
    4
   ]
  ]
 },
 // Original edition photos on pages 2–5 have only camera timestamps; captions are in the text layer.
 {"id": "foamtec-24", "edition": "b38104b1a2930570d56096be32abcd3a75f5aabd7cad8144c9d647a7d450a0a9", "proof": ["e5d49bb79ac682bbdd115093c55657829ebe45f31766f05674f8baff30edbbf7", "92d2557f4afc93ee3c651dd3925ed3e601d7d0df3419189ab59a27abf69b7c46", "2a9aa91db0a973969307f325e0c5ae5d3fb3bbe016ed222655c9464548633f0b", "fafa22987ee5998fe4b2da62db69756dca1eea87ba29faeebf4716aa78fd3805", "11f05a8ea93ec3c029b0a047c3de0417242bf2a5812bfe0469a879d7af0b82a7"], "reviewedPhotoOnly": [[2, 3], [3, 3], [4, 2], [5, 3]], "reviewedWordmarks": [{"page": 1, "anchor": [222, 630.8999939, 391.654007, 713.3999939]}]}
]);

// Whole reviewed wordmark caption owns its own already rendered members.
// A separate matching graphic elsewhere must not be suppressed. Retain
// uncertain/ordinary reading cards verbatim; only remove proved duplicate
// placement on this exact reviewed source rectangle.
export function dedupeReviewedWordmarkPaint(section,reviewed,caption){
 const finite=x=>Array.isArray(x)&&x.length===4&&x.every(Number.isFinite)&&x[0]<x[2]&&x[1]<x[3];
 const same=(a,b)=>finite(a)&&finite(b)&&a.every((v,i)=>Math.abs(v-b[i])<.05);
 const anchor=reviewed?.anchor;
 if(!same(anchor,section?.imageAnchor)||!Array.isArray(section.lines)||!Array.isArray(section.result)||!Array.isArray(section.labelBoxes)||typeof caption?.source!=='string'||typeof caption?.translation!=='string')return section;
 const main=section.lines.flatMap((s,i)=>s===caption.source?[i]:[]);
 if(main.length!==1)return section;
 const member=new Set(['International','Wilshire Contamination Control Division','cleaning critical surfaces']);
 const removed=section.labelBoxes.filter(q=>q.i!==main[0]&&member.has(section.lines[q.i])&&same(q.figure,anchor)&&finite(q.box)&&q.box[0]>=anchor[0]-.05&&q.box[1]>=anchor[1]-.05&&q.box[2]<=anchor[2]+.05&&q.box[3]<=anchor[3]+.05);
 const result=[...section.result];result[main[0]]=caption.translation;
 const boxes=section.labelBoxes.filter(q=>!removed.includes(q)),out={...section,result};if(boxes.length)out.labelBoxes=boxes;else delete out.labelBoxes;
 return out;
}
