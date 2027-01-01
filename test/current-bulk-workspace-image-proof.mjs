// The ordinary local snapshot preserves source-only observations unless an
// exact independently reviewed current graphic owner has superseded them.
// This is a test reading check, never new paint or approval authority.
import {createHash} from 'node:crypto';
import {readEarlyBundledDraft,readBundledCompletedVisualFrame,readVerifiedInstalledVisualArchive} from '../src/reviewed-results-pack.mjs';
import {publicImageReadingCatalog} from '../src/public-technical-image-reading-catalog.mjs';
import {readRetainedSearchablePage} from '../src/retained-searchable-archive.mjs';
const H=x=>createHash('sha256').update(x).digest('hex'),same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const need=(ok,code,details={})=>{if(!ok){const e=Error(code);e.archiveFailure={code,...details};throw e;}};
const currentFo33='59d42b5af1b75860e635233d988bef6182cba92b07302a07b9a68f3d7009244a';
export function verifyBulkWorkspaceImageReceipt({saved,edition,claims,unknownRows,currentPages=new Map()}){
 const exactPage=(page,entry)=>{
  const s=saved.imageSections[page-1],i=entry.image;
  need(entry.f.current()&&entry.proof.current()&&entry.proof.edition===edition&&entry.proof.page===page&&entry.f.edition===edition&&entry.f.page===page&&entry.f.paintAuthority===false&&entry.f.saveAuthority===false&&entry.f.automaticStore===false,'current graphic workspace proof stale',{page});
  need(s&&same(s.lines,i.lines)&&same(s.result,i.result)&&same(s.unresolved,i.unresolved)&&same(s.imageReview,i.imageReview)&&!s.labelBoxes?.length&&!s.publicImageSourceReadings?.length,'current graphic workspace exact receipt differs',{page,expectedSourceSHA:H(JSON.stringify(i.lines)),actualSourceSHA:H(JSON.stringify(s?.lines??[])),expectedTargetSHA:H(JSON.stringify(i.result)),actualTargetSHA:H(JSON.stringify(s?.result??[]))});
  return s;
 };
 let resolved=0,sourceOnly=0,unknownClosed=0,unknownHeld=0;
 for(const c of claims){const s=saved.imageSections[c.page-1],entry=currentPages.get(c.page);
  const r=entry?.record,insert=r?.localGraphicReview?.insertedGraphic,adj=r?.localAdjacentPhoto;
  const match=r?.graphics?.filter(g=>g.source===c.source&&g.target===c.target)??[];
  const exactOwner=edition===currentFo33&&publicImageReadingCatalog.includes(c)&&entry&&match.length===1&&((r.localGraphicReview?.schema==='actual-source-bound-adjacent-graphic-insert-v1'&&insert?.ownerKey?.endsWith(':'+c.rgbaSHA)&&match[0].ownerRGBA===c.rgbaSHA&&r.localGraphicReview.sourceOnly===true)||(adj?.schema==='exact-retained-local-adjacent-photo-caption-v1'&&adj.sourceOwnerSHA===c.rgbaSHA&&adj.sourceOwnerIndex===c.operatorIndex&&same(adj.sourceReadingBox,c.sourceReadingBox)&&adj.source===c.source&&adj.target===c.target&&adj.sourceOnly===true));
  if(exactOwner){exactPage(c.page,entry);need(entry.f.graphicRows.filter(g=>g.source===c.source&&g.translation===c.target&&same(g.boxes,match[0].boxes)).length===1,'current graphic workspace readable source mismatch',{page:c.page,sourceSHA:H(c.source),targetSHA:H(c.target)});resolved++;continue;}
  const marks=s?.publicImageSourceReadings?.filter(m=>m.owner===c.rgbaSHA&&same(m.box,c.sourceReadingBox)&&s.lines[m.i]===c.source&&s.result[m.i]===c.target)??[];
  need(marks.length===1&&!s.labelBoxes?.some(b=>b.i===marks[0].i),'source-only workspace marker missing or gained placement authority',{page:c.page,sourceSHA:H(c.source),targetSHA:H(c.target),expected:1,actual:marks.length});sourceOnly++;
 }
 for(const [source,page,count] of unknownRows){if(source!==edition)continue;const s=saved.imageSections[page-1],entry=currentPages.get(page),r=entry?.record;
  const verifiedClosure=edition===currentFo33&&entry&&((r?.localGraphicReview?.schema==='actual-source-bound-adjacent-graphic-insert-v1'&&r.graphics?.length===1&&entry.f.graphicRows?.length===1&&claims.some(c=>c.page===page&&c.source===r.graphics[0].source&&c.target===r.graphics[0].target&&c.rgbaSHA===r.graphics[0].ownerRGBA))||(r?.custodyKind==='independent-current-provisional-photo-closure'&&r.photoOnly===true&&r.graphics?.length===0&&r.priorPhotoSource?.objects?.length===s?.imageReview?.images&&r.priorPhotoSource.objects.every(o=>o.disposition==='equipment-photo-distant-unreadable-background-preserve'&&o.actualInteriorChangedPixels===0)));
  if(verifiedClosure){exactPage(page,entry);need(s.imageReview.graphicSourceUnknown===0,'current original-preserved graphic closure became unknown',{page,actual:s.imageReview.graphicSourceUnknown});unknownClosed++;continue;}
  need((s?.imageReview?.graphicSourceUnknown??0)>=count,'held graphic source unknown count lost',{page,expected:count,actual:s?.imageReview?.graphicSourceUnknown??0});unknownHeld++;
 }
 return {resolved,sourceOnly,unknownClosed,unknownHeld};
}
export async function readCurrentFo33WorkspaceGraphicProof(pack,actualOutputPages=new Map()){
 if(pack?.rawSHA!==currentFo33)return new Map();
 const prior=readEarlyBundledDraft({sha:pack.rawSHA,bytes:pack.rawBytes,recipe:pack.recipe});need(prior?.completedFramePages?.length===pack.pages,'current original workspace archive absent');
 const out=new Map();
 for(const page of [6,8,12]){const q=readRetainedSearchablePage(pack,page),body=prior.body[page-1],image=prior.images[page-1],actual=actualOutputPages.get(page),f=actual?.f??await readBundledCompletedVisualFrame(prior,page,{body,image,current:()=>true}),proof=actual?.proof??(f&&readVerifiedInstalledVisualArchive(f,{page,body,image}));need(q&&proof?.current()&&f.current()&&H(f.before)===q.record.beforeSHA&&H(f.after)===q.record.afterSHA,'exact existing current graphic workspace proof unavailable',{page});out.set(page,{f,proof,image,record:q.record});}
 return out;
}
