import {approvedDomainIndexPairs,markDomainCandidateIndex,domainCandidateIndex} from './domain-candidate-admission.mjs';
import {renderText,splitLong} from './core.mjs';
import {translationIssues} from './translation-quality.mjs';
import {cleaningTool,readPrintedAbrasiveRole} from './supply-labels.mjs';
import {artworkLiteralsMatch} from './native-artwork-source.mjs';
// A disputed lookup is not a disputed source sentence. Remove that mapping
// from inference, retain the original code/number, and translate its printed
// role. Never publish or learn a SKU-to-product association from this route.
export function withoutDisputedTerms(terms,conflicts){
 const blocked=new Set([...conflicts].map(x=>String(x).toLowerCase()));
 const safe=new Map([...terms].filter(([k])=>!blocked.has(k.toLowerCase())));
 for(const k of ['userKeys','canonicalConsumableKeys'])if(terms[k] instanceof Set)
  Object.defineProperty(safe,k,{value:new Set([...terms[k]].filter(x=>!blocked.has(x.toLowerCase())))});
 const proof=approvedDomainIndexPairs(terms);
 return proof?markDomainCandidateIndex(domainCandidateIndex(safe,{approved:proof})):safe;
}
const codeOnly=/^[A-Z]{2,8}[-_]?\d[A-Z0-9-]{0,20}(?:\s+[A-Z]{2,8}[-_]?\d[A-Z0-9-]{0,20})*$/u;
function printedConsumable(source){
 const abrasive=readPrintedAbrasiveRole(source);if(abrasive)return abrasive;
 const m=source.match(/^((?:[•●]\s*)?(?:\(\d{1,4}\)\s*)?)([A-Z]{2,8}[-_]?\d[A-Z0-9-]{0,20}(?:\s+[A-Z]{2,8}\d[A-Z0-9-]{0,20})?)\s+(.+)$/u);
 if(!m)return null;
 const grade=m[3].match(/^\d{1,4}\s+[Gg]rit\s+/u)?.[0]??'';
 // cleaningTool is the approved positive product-role dictionary. Calling
 // it without the disputed SKU prevents any default SKU-type inference.
 const label=cleaningTool(m[3].slice(grade.length));
 return label?m[1]+m[2]+' '+grade+label:null;
}
export function admitSourceConflictCandidate(source,result,context={}){
 if(!result||result.untranslated||typeof result.text!=='string')return null;
 if(codeOnly.test(source.trim())&&result.text===source)return {...result,review:true,untranslated:false,sourceConflict:true,issue:'source-conflict-literal'};
 if(!/\p{Script=Han}/u.test(result.text)||!artworkLiteralsMatch(source,result.text)||
   translationIssues(source,result.text,context.maintenanceContext).length)return null;
 // Verified procedure remains independently source-bound; its displayed
 // Chinese is safe, but do not auto persist a disputed association.
 return {...result,review:true,untranslated:false,sourceConflict:true,issue:'source-role-disagreement'};
}
export async function resolveSourceConflictDraft(source,terms,conflicts,translate,context={}){
 if(codeOnly.test(source.trim()))return admitSourceConflictCandidate(source,{text:source,caution:false},context);
 const safe=withoutDisputedTerms(terms,conflicts);
 const printed=printedConsumable(source);
 const exact=printed&&admitSourceConflictCandidate(source,{text:printed,caution:false},context);
 if(exact)return exact;
 // Try the full source first so a verified adjacent continuation is never
 // lost merely because the conservative model token budget would split it.
 const direct=await renderText(source,safe,async()=>'',context);
 const accepted=admitSourceConflictCandidate(source,direct,context);
 if(accepted)return accepted;
 if(typeof translate!=='function')return {...direct,sourceConflict:true,review:true,untranslated:true,issue:direct.issue??'source-conflict-needs-local-reading'};
 const pieces=[];
 for(const part of splitLong(source))pieces.push(await renderText(part,safe,translate,context));
 const draft={text:pieces.map(x=>x.text).join(' '),caution:pieces.some(x=>x.caution),review:true,
  verifiedProcedure:pieces.length===1&&pieces[0].verifiedProcedure===true,untranslated:pieces.some(x=>x.untranslated)};
 return admitSourceConflictCandidate(source,draft,context)??{...draft,sourceConflict:true,review:true,untranslated:true,issue:pieces.find(x=>x.untranslated)?.issue??'source-conflict-reading-unverified'};
}
