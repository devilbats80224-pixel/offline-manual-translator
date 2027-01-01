import currentContextSuccessors from './reviewed-current-context-successors.json'with{type:'json'};
// A finite current lexical successor of an immutable historical source-review
// record. A current approved reading still requires the exact original page,
// occurrence, source/geometry/anchor hashes and the current deterministic
// app relation. Never authorizes inference, automatic memory or native paint.
import {boundedSourceSHA256 as H} from './bounded-source-sha.mjs';
import {bundledEquipmentNounSourcePins} from './reviewed-pair-equipment-noun-source-pins.mjs';
import {captureCurrentScopedNativeRaw} from './native-item-ownership.mjs';
import {projectRequiredTerminology} from './required-chamber-terminology.mjs';
const J=x=>H(JSON.stringify(x)),equipment=new Map(bundledEquipmentNounSourcePins.map(r=>[J(r),r.role==='vacuum-chamber-noun'?'06432d62595695c0fda3c501190df5349f816c66154b6f8cebfccd33fa53ab0d':'46bfeddd02d4ef249aa6fc166b63995ffcfe3d7f65d7c55b2bad09bb50e6dc55']));
const fo27='f994c7d40733543271b9891ebb746d5ffe49330b6f59925608280d6a550cdb56',fo27Current='46a2bbb75442bc0eb0b41cda62e91ca231b6a8329b4b014fee30b0d5f992655f';
// All existing verified native relations whose actual current deterministic
// reading differs from their historical source-bound target ONLY by the
// shared printed abrasive grade normalization. No new inference or page
// approvals: each retained record still uses its actual native source proof.
const printedGrades=new Map([
 ['43be46e035af133e7a8543ac671deb649d4d039b220e0ccbba2b0b8bddec9d8b','744f9ed806744fba3a4d10b601fd8871c2ec7678644b43bbceddf9effc876cb8'],
 ['516f11b6c0b513f50a132428335434bd75d728f605a22c340033aaf1ce1e024b','e23a25bca4df432e131480a669fa39befe2ec6e8b7e1b20f424397134fda6e17'],
 ['9a7f3680c15800a5061cd2e2724756ce17d365ac8d5c637e8c6e20c5b6e9b194','6353b1892c3d5c3e5febb09c5c468090a6a5a56843b8b0902900f16949ada141'],
 ['53dd59d8f6b0a08b632e0679df5fa597c62ac83879db2a37330ac6b2331790b1','6b816053428384dfc130f4f3874a2328e6541c16dc7815f5c3bfbdf8571d994c'],
 ['02ab9a3a449367e0ccc3521688a780a7d8ae80a9bfd3520f7387cf12220f9f93','29d5de494321db76fa4d1b4dfb8c65d0cfc51d481644d50095cda4f26fabd558']
]);
const contextualSuccessors=new Map(currentContextSuccessors.map(r=>[r.recordSHA,Object.freeze(r)]));
export function currentReviewedLexicalTargetSHA(record){try{const k=J(record);return equipment.get(k)??printedGrades.get(k)??contextualSuccessors.get(k)?.targetSHA??(k===fo27?fo27Current:null);}catch{return null;}}
const norm=x=>x.normalize('NFC').replace(/\s+/gu,' ').trim();
function rawNativeItems(raw,view){return raw.filter(i=>typeof i.str==='string'&&i.str.trim()).map(i=>{const x=i.transform[4],y=i.transform[5],w=i.width,h=i.height,points=[[x,y],[x+w,y],[x,y+h],[x+w,y+h]].map(([a,b])=>view.convertToViewportPoint(a,b));return {text:i.str,x,y,w,h,pixelBox:[Math.min(...points.map(q=>q[0])),Math.min(...points.map(q=>q[1])),Math.max(...points.map(q=>q[0])),Math.max(...points.map(q=>q[1]))],upright:Math.abs(i.transform[1])<.02&&Math.abs(i.transform[2])<.02&&i.transform[0]>0&&i.transform[3]>0};});}
function exactAnchor(items,source){
 const needle=norm(source),matches=[],valid=v=>v&&typeof v.text==='string'&&v.text.length<=20000&&[v.x,v.y,v.w,v.h].every(Number.isFinite)&&v.w>=0&&v.h>0&&v.upright===true;
 for(let i=0;i<items.length;i++){const start=items[i];if(!valid(start))continue;let joined='',lineStart=start,lines=1;
  for(let j=i;j<Math.min(items.length,i+32);j++){const v=items[j],last=items[j-1];if(!valid(v))break;
   if(j>i){if(Math.abs(v.y-last.y)<=1.25){if(v.x<last.x-.3||v.x>last.x+last.w+Math.max(8,last.h))break;}else{const down=last.y-v.y;if(++lines>6||down<last.h*.45||down>Math.max(last.h,v.h)*2.4||Math.abs(v.x-lineStart.x)>Math.max(12,start.h*2))break;lineStart=v;}}
   joined=norm(joined+' '+v.text);if(!needle.startsWith(joined))break;
   if(joined===needle){const span=items.slice(i,j+1);matches.push({start:i,end:j,itemsSha:J(span),boxes:span.map(({x,y,w,h})=>[x,y,w,h])});break;}
  }
 }return matches.length===1?J(matches[0]):null;
}
export async function proveCurrentReviewedLexicalTarget(record,doc,unit,reading,terms){
 try{
  const targetSHA=currentReviewedLexicalTargetSHA(record),section=doc?.sections?.[record.page-1],source=unit?.orig;
  if(!targetSHA||doc.fileDigest!==record.edition||section?.units?.[record.ordinal-1]!==unit||source!==unit.text||H(source)!==record.sourceSHA||typeof reading!=='string'||!(terms instanceof Map))return null;
  const relevant=k=>typeof k==='string'&&source.toLowerCase().includes(k.toLowerCase());
  const policy=()=>{const keys=terms.userKeys;if(keys!==undefined&&(!(keys instanceof Set)||[...keys].some(relevant)))return null;return J([...terms].filter(([k])=>relevant(k)));};
  const stamp=policy();if(!stamp)return null;
  const candidate=contextualSuccessors.get(J(record));
  if(candidate&&(![candidate.priorTargetSHA,candidate.targetSHA,candidate.readingSHA].includes(H(reading))||candidate.sourceSHA!==record.sourceSHA||candidate.priorTargetSHA!==record.targetSHA||H(candidate.target)!==candidate.targetSHA))return null;
  const target=candidate?.target??(J(record)===fo27?projectRequiredTerminology(source,reading,terms):reading);if(H(target)!==targetSHA)return null;
  const raw=captureCurrentScopedNativeRaw(doc,record.page,[record.ordinal-1]),view=section.view,scaled=view.clone({scale:2});if(!raw?.current()||J([view.viewBox,view.rotation])!==record.sourceGeometrySHA||scaled.scale!==2)return null;
  const items=rawNativeItems(raw.items,scaled),rawJSON=JSON.stringify(items);if(rawJSON.length>1_000_000)return null;const bytes=new TextEncoder().encode(rawJSON);if(bytes.length>4_000_000)return null;const nativeSHA=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),v=>v.toString(16).padStart(2,'0')).join('');if(nativeSHA!==record.sourceNativeSHA||exactAnchor(items,source)!==record.nativeAnchorSHA||!raw.current())return null;
  let valid=true;
  const current=()=>{try{return valid=valid&&raw.current()&&doc.fileDigest===record.edition&&doc.sections[record.page-1]===section&&section.units[record.ordinal-1]===unit&&unit.orig===source&&unit.text===source&&policy()===stamp;}catch{return valid=false;}};
  const reviewEvidenceSHA=J(['current-reviewed-lexical-projection-v1',record.reviewEvidenceSHA,record.targetSHA,targetSHA]);
  return current()?Object.freeze({text:target,targetSHA,reviewEvidenceSHA,priorTargetSHA:record.targetSHA,current,automaticStore:false,paintAuthority:false}):null;
 }catch{return null;}
}
