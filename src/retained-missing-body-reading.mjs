// Reading-only recovery. Never author source, native group, placement, Save,
// or automatic learned approval. A prior held ordinary row can attempt the
// existing document-local translation provider once for this exact revision.
import {boundedSourceSHA256 as sha} from './bounded-source-sha.mjs';
import {printedLiteralPolicy,printedNumericInvariant} from './printed-literal-policy.mjs';
import {guardDomainSenseDraft,admitsDomainSentence} from './domain-candidate-admission.mjs';
import {translationIssues} from './translation-quality.mjs';
import {conditionScreen,exactBrandOrder} from './whole-source-operational-screen.mjs';
import {acceptsApprovedEtchText} from './etch-equipment-terms.mjs';
import {acceptsApprovedBrandText} from './approved-consumable-brands.mjs';
import reconstructed from './public-reconstructed-body-catalog.json' with {type:'json'};
import reviewed from './reviewed-complete-native-source-groups.json' with {type:'json'};
const attempts=new WeakMap(), exclusions=new Map();
// Conservative denial only: exact original edition/page/row hash from
// installed special catalog(s). No historical target or group authority.
function exclude(edition,page,row){
 if(!Number.isSafeInteger(row?.index)||typeof row.sourceSHA!=='string')return;
 const key=edition+':'+page+':'+row.index;
 let set=exclusions.get(key);if(!set)exclusions.set(key,set=new Set());set.add(row.sourceSHA);
}
function walk(edition,page,value){
 if(!value||typeof value!=='object')return;
 exclude(edition,page,value);for(const v of Object.values(value))walk(edition,page,v);
}
for(const p of [...reconstructed,...reviewed.pages,...(reviewed.sourceShapeVariants??[])])walk(p.edition,p.page,p);
for(const g of reviewed.crossPageGroups??[])for(const r of [g.left,g.right])if(r)walk(g.edition,r.page,r);
export function retainedSpecialRowExcluded(edition,page,ordinal,source){
 return exclusions.get(edition+':'+page+':'+ordinal)?.has(sha(source))===true;
}
export async function resolveRetainedMissingBodyDraft({job,doc,section,ordinal,unit,owner,context,revisionKey,unresolved,excluded,recorded,installedSourceCurrent,current,resolve}={}){
 try{
  if(!job||typeof job!=='object'||job.doc!==doc||!unit||!owner||typeof revisionKey!=='string'||typeof current!=='function'||typeof installedSourceCurrent!=='function'||typeof resolve!=='function'||unresolved!==true||excluded!==false)return null;
  const source=unit.orig,edition=doc.fileDigest,page=section.p,units=section.units,sourceSHA=sha(source);
  if(typeof source!=='string'||source!==unit.text||!/[A-Za-z]{2}/u.test(source)||/[\ufffd\u0000-\u0008]/u.test(source)||!sourceSHA||unit.tr!=null||section.view?.rotation!==0||!unit.boxes?.length||unit.boxes.some(b=>b.noOverlay===true)||printedLiteralPolicy(source,context).preserve||retainedSpecialRowExcluded(edition,page,ordinal,source))return null;
  // A current retained reading containing substantive translated prose
  // is not a blank. Leave its existing group/quality review intact rather
  // than blindly replacing a historical Chinese draft via inference.
  if(typeof recorded!=='string'||recorded!==source&&recorded.trim()!==''&&/\p{Script=Han}/u.test(recorded))return null;
  let revoked=false;const live=()=>{if(revoked)return false;try{const okay=current()===true&&job.doc===doc&&doc.fileDigest===edition&&doc.sections[page-1]===section&&section.units===units&&units[ordinal]===unit&&unit.orig===source&&unit.text===source&&unit.tr==null&&section.view?.rotation===0&&owner.owner?.role==='native-extraction-source-items-only'&&owner.owner.sourceSHA===sourceSHA&&owner.current()===true&&installedSourceCurrent()===true;if(!okay)revoked=true;return okay;}catch{revoked=true;return false;}};
  if(!live())return null;
  let memo=attempts.get(job);if(!memo)attempts.set(job,memo=new WeakMap());
  const key=JSON.stringify([edition,page,ordinal,sourceSHA,owner.owner.geometrySHA]);
  let prior=memo.get(unit);
  if(!prior||prior.key!==key||prior.revisionKey!==revisionKey){
   const promise=(async()=>{
    if(!live())return null;
    let draft;try{draft=await resolve();}catch{return null;}
    if(!live()||!draft)return null;
    const checked=guardDomainSenseDraft(source,draft),text=checked?.text;
    if(typeof text!=='string'||text===source||!/\p{Script=Han}/u.test(text)||checked.issue||checked.untranslated||!printedNumericInvariant(source,text).exact||translationIssues(source,text,context.maintenanceContext).length||!admitsDomainSentence(source,text,context)||!conditionScreen(source,text)||!exactBrandOrder(source,text)||!acceptsApprovedEtchText(source,text)||!acceptsApprovedBrandText(source,text))return null;
    return Object.freeze({text,caution:Boolean(checked.caution),review:true,sourceSHA,targetSHA:sha(text),sourceOnly:true,semanticApproved:false,automaticStore:false,paintAuthority:false,saveAuthority:false});
   })();
   prior={key,revisionKey,promise};memo.set(unit,prior);
  }
  const result=await prior.promise;
  return memo.get(unit)===prior&&live()?result:null;
 }catch{return null;}
}
