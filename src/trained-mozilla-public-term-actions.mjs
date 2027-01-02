import {verifiedPublicQuerySource} from './verified-public-query.mjs';
import {findMaintenanceEvidenceTerms,naerMaintenanceTerm,scanMaintenanceApplies} from './public-maintenance-evidence.mjs';
import {boundedSourceSHA256} from './bounded-source-sha.mjs';
const bytes=new TextEncoder(),decode=new TextDecoder('utf-8',{fatal:true});
const escaped=s=>s.replace(/[.*+?^${}()|[\]\\]/gu,'\\$&');
// The host uses the existing current document occurrence and lexical
// authority, never a citation or arbitrary target supplied by the caller.
// Only short independently corroborated NAER source terms travel to the
// local worker, as source/row identity (no source document or target pack).
export function captureVerifiedPublicNativeTerms(source,context,unit){
 const doc=context?.nativeDocumentRef,page=context?.sourcePage,section=context?.nativeSectionRef,active=context?.nativeActiveTerms;
 if(!(active instanceof Map)||!verifiedPublicQuerySource(context.documentDigest)||doc?.fileDigest!==context.documentDigest||!Array.isArray(doc.sections)||!Number.isSafeInteger(page)||page<1||doc.sections[page-1]!==section||section?.p!==page||section?.units!==context.nativePageUnits||!section.units.includes(unit)||unit?.orig!==source||unit.text!==source)return null;
 if(!Array.isArray(context.nativePageLines)||section.units.length!==context.nativePageLines.length||!section.units.every((u,i)=>u.orig===u.text&&u.text===context.nativePageLines[i]))return null;
 const matches=findMaintenanceEvidenceTerms(source,doc.sections,page),rows=[];
 const base={schema:'verified-public-native-term-scope-v1',edition:context.documentDigest,page,sourceSHA:boundedSourceSHA256(source)};
 for(const e of matches){
  if(active.userKeys?.has(e.en)||active.get(e.en)!==e.zh||!scanMaintenanceApplies(doc.sections,e.en))return {...base,rows:[],state:'held'};
  rows.push({en:e.en,row:e.row});
 }
 return rows.length?{...base,rows}:null;
}
const fail=reason=>Object.assign(Error('Current public source term unavailable'),{code:'MOZILLA_NATIVE_SOURCE_HELD',reason});
export function bindVerifiedPublicNativeTerms(source,native,model,scope,approvedActions,rejected=[]){
 const w=scope?.publicNativeTermWitness;
 if(!w)return {actions:approvedActions,rejected};
 if(w.schema!=='verified-public-native-term-scope-v1'||!verifiedPublicQuerySource(w.edition)||!Number.isSafeInteger(w.page)||w.page<1||w.sourceSHA!==boundedSourceSHA256(source)||!Array.isArray(w.rows)||!w.rows.length||new Set(w.rows.map(r=>r.en)).size!==w.rows.length||scope.profile!=='fab')throw fail('public-source-term-witness-invalid');
 const section={units:[{text:source}]},candidates=new Map(findMaintenanceEvidenceTerms(source,[section],1).map(x=>[x.en,x]));
 const raw=bytes.encode(source),dynamic=[];
 for(const r of w.rows){
  const e=naerMaintenanceTerm(r.en);
  if(!e||candidates.get(r.en)!==e||r.row!==e.row||!scanMaintenanceApplies([section],r.en))throw fail('public-source-term-role-invalid');
  const pattern=new RegExp('(?<![\\p{L}\\p{N}_-])'+escaped(r.en)+'(?![\\p{L}\\p{N}_-])','giu'),matches=[...source.matchAll(pattern)];
  if(!matches.length)throw fail('public-source-term-occurrence-missing');
  for(const m of matches){
   const start=bytes.encode(source.slice(0,m.index)).length,end=start+bytes.encode(m[0]).length,indices=native.spans.flatMap((p,i)=>p.end>start&&p.start<end?[i]:[]);
   if(!indices.length)throw fail('public-source-term-owner-missing');
   const lo=Math.min(...indices.map(i=>native.spans[i].start)),hi=Math.max(...indices.map(i=>native.spans[i].end));
   if(decode.decode(raw.subarray(lo,hi)).trim()!==m[0])throw fail('public-source-term-owner-not-exact');
   const ids=model.encodeNativeTarget(e.zh);
   if(!Array.isArray(ids)||!ids.length||model.decodeNativeTarget(ids)!==e.zh)throw fail('public-source-term-native-target-unrepresentable');
   dynamic.push({sourceStartByte:start,sourceEndByte:end,sourceTokenIndices:indices,semantic:true,approvedTarget:e.zh,targetTokenVariants:[ids],allowedMeaningCount:1,selectionBeforeGeneration:true,authority:['verified-public-naer-source-row:'+e.row],sourceRole:'verified-current-public-maintenance-term'});
  }
 }
 const overlap=(a,b)=>a.sourceStartByte<b.sourceEndByte&&b.sourceStartByte<a.sourceEndByte,contains=(a,b)=>a.sourceStartByte<=b.sourceStartByte&&b.sourceEndByte<=a.sourceEndByte;
 if(dynamic.some((a,i)=>dynamic.some((b,j)=>i!==j&&overlap(a,b))))throw fail('public-source-term-owner-overlap');
 const actions=approvedActions.filter(a=>{const hit=dynamic.filter(b=>overlap(a,b));if(!hit.length)return true;if(hit.length!==1||!contains(hit[0],a))throw fail('public-source-term-crossing-approved-owner');return false;});
 // A current exact longer scoped term supersedes a contained default only;
 // unrelated source-context ambiguity is never released by this witness.
 const remaining=rejected.filter(r=>!dynamic.some(a=>a.sourceStartByte<=r.start&&r.end<=a.sourceEndByte));
 return {actions:[...actions,...dynamic].sort((a,b)=>a.sourceStartByte-b.sourceStartByte),rejected:remaining};
}
