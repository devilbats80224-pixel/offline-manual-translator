// Fixed reviewed source-role readings: recognize an exact original occurrence,
// not a title-shaped guess. Existing logical v2 context resolver applies the
// live source/term/override boundary; this module grants no paint or memory.
import {reviewedLogicalRolePins,reviewedLogicalRoleTargets} from './logical-role-source-pins.mjs';
import {readSplitClipNativeInput} from './native-split-clip-runtime.mjs';
import {nativeItemOwnershipForPage} from './native-item-ownership.mjs';
import {nativeAssociationGraphOwn} from './upload-coverage.mjs';
import {boundedSourceSHA256 as sha} from './bounded-source-sha.mjs';
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const box=b=>[b.x,b.y,b.w,b.h,b.noOverlay===true];
const quant=b=>b.slice(0,4).map(x=>Math.round(x*1000));
const hex=x=>typeof x==='string'&&/^[a-f0-9]{64}$/u.test(x);
const key=(edition,page,ordinal)=>edition+':'+page+':'+ordinal;
const pins=new Map(reviewedLogicalRolePins.map(p=>[key(p.edition,p.page,p.ordinal),p]));
export function reviewedLogicalRolePin(doc,page,unit){
 const section=doc?.sections?.[page-1],ordinal=section?.units?.indexOf(unit);
 return pins.get(key(doc?.fileDigest,page,ordinal))??null;
}
export function reviewedLogicalRoleProjection({doc,page,unit,tokens}){
 try{
  const pin=reviewedLogicalRolePin(doc,page,unit),section=doc?.sections?.[page-1];
  if(!pin||!nativeAssociationGraphOwn(doc)||section.p!==page||section.view.rotation!==0)return null;
  const selected=tokens.filter(c=>c.page===page&&c.unit===unit);
  if(tokens.length!==1||selected.length!==1)return null;
  const proof=readSplitClipNativeInput(selected[0].token,doc,page,unit);
  if(proof?.kind!=='damaged-ligature'||proof.sourceOnly!==true||proof.paintAuthority!==false||proof.automaticStore!==false||proof.oldMemoryEligible!==false||
    proof.ordinal!==pin.ordinal||proof.originalSourceSHA!==pin.members[0].originalSourceSHA||proof.sourceSHA!==pin.members[0].logicalSourceSHA||sha(proof.source)!==proof.sourceSHA||
    !same(proof.rawIndices,pin.proofRawIndices)||!same(proof.operators,pin.operators))return null;
  const units=section.units,owners=nativeItemOwnershipForPage(section)?.rows;
  if(!owners)return null;
  const parts=units.map(u=>[u.text,u.boxes.map(b=>quant(box(b))),u.boxes.map(b=>b.noOverlay===true)]);
  if(sha(JSON.stringify(parts))!==pin.pageSHA)return null;
  const source=[],boxes=[],indices=[];
  for(const [k,m] of pin.members.entries()){
   const u=units[m.ordinal],owner=owners[m.ordinal];
   if(m.ordinal!==pin.ordinal+k||!u||u.orig!==u.text||sha(u.orig)!==m.originalSourceSHA||owner?.role!=='native-extraction-source-items-only'||owner.sourceSHA!==m.originalSourceSHA||
     owner.geometrySHA!==m.geometrySHA||!same(owner.indices,m.rawIndices)||!same(u.boxes.map(box),m.boxes)||u.boxes.some(b=>b.noOverlay!==false))return null;
   if(owner.indices.some(n=>indices.length&&n<=indices.at(-1)))return null;
   indices.push(...owner.indices);const text=k===0?proof.source:u.orig;
   if(typeof text!=='string'||text.includes('\ufffd')||sha(text)!==m.logicalSourceSHA)return null;
   source.push(text);boxes.push(...u.boxes.map(b=>box(b).slice(0,4)));
  }
  const before=units[pin.ordinal-1],after=units[pin.ordinal+pin.members.length],neighbors=[before?sha(before.orig):null,after?sha(after.orig):null];
  if(!same(neighbors,pin.neighbors)||source.length===2&&pin.role!=='atomic-running-title'||!boxes.length||boxes.length>8)return null;
  const whole=source.join(' '),target=reviewedLogicalRoleTargets[pin.targetSHA];
  if(sha(whole)!==pin.sourceSHA||!hex(pin.targetSHA)||sha(target)!==pin.targetSHA||!readSplitClipNativeInput(selected[0].token,doc,page,unit))return null;
  const lines=units.map(u=>u.orig);lines.splice(pin.ordinal,pin.members.length,whole);
  const adjacent=Object.fromEntries([['prev',page-1],['next',page+1]].map(([name,p])=>[name,doc.sections[p-1]?{page:p,lines:doc.sections[p-1].units.map(u=>u.orig)}:null]));
  const firstLines=doc.sections.slice(0,2).flatMap(s=>s.units.map(u=>u.orig));
  return {payload:JSON.stringify(['paperflow-proved-logical-role-v1',pin]),source:whole,sourceSHA:pin.sourceSHA,boxes,neighbors,lines,ordinal:pin.ordinal,adjacent,firstLines,role:pin.role,targetSHA:pin.targetSHA,target,members:pin.members.map(m=>Object.freeze({page,ordinal:m.ordinal,originalSourceSHA:m.originalSourceSHA,logicalSourceSHA:m.logicalSourceSHA}))};
 }catch{return null;}
}
