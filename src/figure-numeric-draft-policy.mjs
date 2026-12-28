import {printedNumericInvariant} from './printed-literal-policy.mjs';
// A recognized figure draft is not accepted simply because it contains Han.
// Protect all original printed numeric/literal pairs and exact order before
// rendering, memoization or learning. A failed draft is explicitly held,
// never a completed English translation or a false reviewed relation.
export function figureNumericDraftCurrent(source,draft){
 if(typeof source!=='string'||typeof draft?.text!=='string')return draft;
 if(printedNumericInvariant(source,draft.text).exact)return draft;
 const {privateReviewedSlot,publicTechnicalToken,sourceOnlyCandidate,verifiedProcedure,...rest}=draft;
 return {...rest,text:source,review:true,untranslated:true,issue:'figure-protected-numeric-held',verifiedProcedure:false};
}
export function figureNumericRetryEligible(source,label,draft,policy){
 try{return draft?.issue==='figure-protected-numeric-held'&&draft.untranslated===true&&
  typeof source==='string'&&/[A-Za-z]{2,}/u.test(source)&&label?.kind==='label'&&label.text===source&&
  Number.isFinite(label.confidence)&&label.confidence>=82&&label.confidence<=100&&policy===true;
 }catch{return false;}
}
