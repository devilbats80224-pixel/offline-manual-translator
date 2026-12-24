// Semantic-only approvals never authorize pixels, native glyphs or generic
// painter input. The reading body may retain Chinese while original ink stays.
export async function enforceSemanticDraftAtomicity(drafts,fallback){
 const groups=new Map();for(const [i,d] of drafts.entries()){const b=d?.a?.semanticBinding;if(!b?.group)continue;const key=JSON.stringify([b.sourceReviewSha,b.group]),g=groups.get(key)??[];g.push([i,b]);groups.set(key,g);}
 const out=drafts.slice();for(const members of groups.values()){const needed=members[0][1].group,complete=members.length===needed.length&&members.every(([index,b],j)=>b.unitSha===needed[j][0]&&b.targetSha===needed[j][1]&&(j===0||index===members[j-1][0]+1));if(!complete)for(const [i] of members)out[i]=await fallback(drafts[i],i);}
 return out;
}
export function keepSemanticReadingOnly(unit){if(unit&&Object.hasOwn(unit,'tr'))unit.tr=null;return true;}
