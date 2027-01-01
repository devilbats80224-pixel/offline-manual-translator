// This independently reviewed source roster is a source-only bridge for a
// future native UI physical renderer. It never authorizes painting, Save,
// semantic publication, or blanket replacement of previous OCR.
import roster from './az-pecvd-p3-original-ui-source-roster.json' with {type:'json'};
import sourceEvidence from './current-photo-source-reading-a1-third.json' with {type:'json'};
import {publicBulkImageClaims} from './public-technical-image-claim.mjs';
import {boundedSourceSHA256 as hash} from './bounded-source-sha.mjs';
const rosterSHA='390d8ea2a355f7f90d2b07d3f520eeaf9d981627760c92fe4e645936dff4c483';
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const sha=x=>typeof x==='string'&&/^[a-f0-9]{64}$/u.test(x);
const roles=new Set(['label','status','program-identifier','button','unresolved-oem-control','preserve-source-program-value','printed-counter','preserve-brand']);
export function validateAZP3OriginalUISourceRoster(r=roster){
 try{
  if(!r||hash(JSON.stringify(r))!==rosterSHA||r.schema!=='exact-original-ui-source-roster-v1'||r.sourceOnly!==true||r.semanticApproved!==false||r.automaticStore!==false||r.paintAuthority!==false||r.saveAuthority!==false||r.sourceImageUnchanged!==true||r.unresolved!==1)return false;
  const p=sourceEvidence.entries.find(e=>e.edition===r.edition&&e.page===r.page&&e.id===r.id);
  if(!p||p.sourceMatches!==true||p.sourceBytes!==r.sourceBytes||p.pageCount!==r.pageCount||p.rotation!==r.rotation||p.objects.length!==1||p.inventory.rasterCount!==1||p.sourceReviewEvidence.currentOwnedGraphicReviewSHA!==r.priorSourceReviewSHA||Object.entries(r.owner).some(([k,v])=>!same(v,p.objects[0][k])))return false;
  const old=publicBulkImageClaims(r.edition,r.page,r.rotation),current=p.sourceReviewEvidence.sourceGraphicRows,oldSeen=new Set(),newSeen=new Set();
  if(!r.rows.every(x=>{
   const [l,t,w,b]=x.sourceRegion;
   if(!roles.has(x.role)||!sha(x.sourceCropSHA)||![l,t,w,b].every(Number.isSafeInteger)||l<0||t<0||w<=l||b<=t||w>r.owner.width||b>r.owner.height)return false;
   if(!Array.isArray(x.priorBulkOrdinals)||!Array.isArray(x.currentReviewedOrdinals))return false;
   if(!x.priorBulkOrdinals.every(i=>Number.isSafeInteger(i)&&!oldSeen.has(i)&&old[i]?.operatorIndex===r.owner.operatorIndex&&old[i].rgbaSHA===r.owner.rgbaSHA&&x.source?.includes(old[i].source)&&(oldSeen.add(i),true)))return false;
   if(!x.currentReviewedOrdinals.every(i=>Number.isSafeInteger(i)&&!newSeen.has(i)&&current[i]?.ownerRGBA===r.owner.rgbaSHA&&String(current[i].ownerXref)===String(r.owner.xref)&&x.source?.includes(current[i].source)&&(newSeen.add(i),true)))return false;
   if(x.role==='unresolved-oem-control')return x.source==='Cleans-Service'&&x.target===null;
   if(x.role==='printed-counter')return x.source==='0'&&x.target==='0';
   if(['preserve-source-program-value','preserve-brand'].includes(x.role))return x.source===null&&x.target===null;
   if(x.source==='250 MAINT CLEAN')return x.target===x.source;
   return typeof x.source==='string'&&typeof x.target==='string'&&/\p{Script=Han}/u.test(x.target);
  }))return false;
  return oldSeen.size===old.length&&newSeen.size===current.length&&r.rows.filter(x=>x.role==='unresolved-oem-control').length===1&&r.rows.filter(x=>x.role==='printed-counter').length===4;
 }catch{return false;}
}
export function readAZP3OriginalUISourceRoster(){
 return validateAZP3OriginalUISourceRoster()?JSON.parse(JSON.stringify(roster)):null;
}
