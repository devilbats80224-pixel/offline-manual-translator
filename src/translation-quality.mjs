// These narrow checks catch known errors, not general translation correctness.
const figures=x=>[...x.normalize('NFKC').replace(/(\d),(?=\d{3}(?:\D|$))/gu,'$1')
 .matchAll(/(?<![A-Za-z0-9])[-+−]?(?:\d+(?:\.\d+)?|\.\d+)(?:[Ee][-+−]?\d+)?(?![A-Za-z0-9])/gu)]
 .map(v=>v[0].toLowerCase().replace('−','-')).sort().join('|');
export function translationIssues(source,candidate){
 if(typeof candidate!=='string'||!candidate.trim()||candidate.trim()===source.trim())return [];
 const out=[];
 if(/\b(?:tool|equipment) recovery\b/iu.test(source)&&/(?:工具|設備)\s*回收/u.test(candidate))out.push('tool-recovery-meaning');
 if(/\bPVD\b/iu.test(source)&&!/\bPVC\b|polyvinyl\s+chloride/iu.test(source)&&/\bPVC\b|聚氯乙[烯稀]/iu.test(candidate))out.push('pvd-pvc-confusion');
 if(/\bonly\s+after\b/iu.test(source)&&/(?:前|之前)\s*(?:即可|就可|就能|便可|即可先)/u.test(candidate))out.push('order-reversal');
 if(/\b(?:do\s+not|never|must\s+not|shall\s+not)\b/iu.test(source)&&!/不|勿|禁止|嚴禁|切忌|(?<![A-Za-z])never\b|\bdo\s+not\b/iu.test(candidate))out.push('missing-prohibition');
 if(figures(source)!==figures(candidate))out.push('number-mismatch');
 return out;
}
