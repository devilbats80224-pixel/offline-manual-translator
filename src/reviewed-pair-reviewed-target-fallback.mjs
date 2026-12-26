// A separately reviewer-confirmed exact reading is NOT a deterministic
// procedure, memory-store grant, or paint authority. Only the current
// original occurrence, including the V3 page/neighbor/geometry proof, can use it.
import {reviewedTargetFallbackPins} from './reviewed-pair-reviewed-target-fallback-pins.mjs';
import {contextualSemanticPageDigest,contextualUnitNeighbors} from './semantic-contextual-review-contract.mjs';
import {nativeItemOwnershipForPage} from './native-item-ownership.mjs';
const fields=['edition','page','ordinal','sourceSHA','targetSHA','target','sourceNativeSHA','sourceGeometrySHA','nativeAnchorSHA','contextSHA','profile','scope','role','state','reviewEvidenceSHA'];
const digest=async x=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(x))),v=>v.toString(16).padStart(2,'0')).join('');
const map=new Map(reviewedTargetFallbackPins.map(x=>[x.key,x]));
const keyFor=r=>digest(JSON.stringify(fields.map(k=>r[k])));
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const boxesSHA=u=>digest(JSON.stringify(u.boxes.map(({x,y,w,h})=>[x,y,w,h].map(v=>Math.round(v*1000)))));
export async function verifiedPriorTargetOccurrence(r,doc,unit){
 try{
  if(r.role!=='complete-native-prose'||!['verified-relation','context-verified-relation','page-local-context-verified'].includes(r.state)||r.target!==null||doc.fileDigest!==r.edition)return null;
  const sections=doc.sections,section=sections[r.page-1],units=section.units,index=r.ordinal-1;
  if(units[index]!==unit||unit.orig!==unit.text||units.filter(u=>u.text===unit.text).length!==1)return null;
  const orig=unit.orig,text=unit.text,target=unit.tr,owner=nativeItemOwnershipForPage(section)?.rows[index],ownerStamp=JSON.stringify(owner);
  if(owner?.sourceSHA!==r.sourceSHA||owner.role!=='native-extraction-source-items-only')return null;
  const shape=()=>JSON.stringify([section.view.rotation,units.map(u=>[u.text,u.orig,u.boxes.map(({x,y,w,h,noOverlay})=>[x,y,w,h,noOverlay===true])])]);
  const pageShape=shape(),refs=units.slice(),neighbors=[units[index-1]??sections[r.page-2]?.units?.at(-1)??null,units[index+1]??sections[r.page]?.units?.[0]??null];
  const neighborText=neighbors.map(u=>u?.text??null);
  let sourceValid=true,valid=true;const sourceCurrent=()=>{if(!sourceValid)return false;try{const nowNeighbors=[units[index-1]??sections[r.page-2]?.units?.at(-1)??null,units[index+1]??sections[r.page]?.units?.[0]??null];sourceValid=doc.fileDigest===r.edition&&doc.sections===sections&&sections[r.page-1]===section&&section.units===units&&units[index]===unit&&unit.orig===orig&&unit.text===text&&units.length===refs.length&&refs.every((u,i)=>units[i]===u)&&shape()===pageShape&&nowNeighbors.every((u,i)=>u===neighbors[i]&&(u?.text??null)===neighborText[i])&&JSON.stringify(nativeItemOwnershipForPage(section)?.rows[index])===ownerStamp;}catch{sourceValid=false;}return sourceValid;};
  const current=()=>{if(!valid)return false;try{return valid=Boolean(unit.tr===target&&sourceCurrent());}catch{return valid=false;}};
  const pin=map.get(await keyFor(r));if(!pin||!current()||await digest(text)!==r.sourceSHA||!current()||await digest(pin.target)!==r.targetSHA||!current())return null;
  if(await contextualSemanticPageDigest(section)!==pin.pageSHA||!current()||!same(await contextualUnitNeighbors(doc,section,index),pin.neighbors)||!current()||await boxesSHA(unit)!==pin.boxesSHA||!current())return null;
  return Object.freeze({text:pin.target,current,sourceCurrent});
 }catch{return null;}
}
