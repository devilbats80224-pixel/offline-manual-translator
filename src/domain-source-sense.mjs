// Exact observed unrelated senses must not enter the semiconductor candidate
// index or be inserted by a fallback when the printed source never expressed
// that role. A genuinely printed institution name is not a banned word.
const university=/(?<![A-Za-z])universit(?:y|ies)(?![A-Za-z])/iu;
const traction=/(?<![A-Za-z])(?:traction|towing|pulling)\s+tools?(?![A-Za-z])/iu;
export const unrelatedDomainSenseIssues=(source,candidate)=>{
 if(typeof source!=='string'||typeof candidate!=='string')return [];
 const en=source.normalize('NFKC').replace(/(?:https?:\/\/|www\.)\S+/giu,' '),zh=candidate.normalize('NFKC'),out=[];
 if(/大[學学]/u.test(zh)&&!university.test(en))out.push('unsupported-institution-sense');
 if(/牽引工具|牵引工具/u.test(zh)&&!traction.test(en))out.push('unsupported-traction-tool-sense');
 return out;
};
export const isUnrelatedDomainSenseIssue=x=>x==='unsupported-institution-sense'||x==='unsupported-traction-tool-sense';
