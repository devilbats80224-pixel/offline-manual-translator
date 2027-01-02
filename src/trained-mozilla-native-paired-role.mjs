// Exact English paired referent source role. A bare “the other” following
// an independently approved explicit “one wafer/reticle” and introducing
// its own finite predicate denotes the other member of the same pair.
// No source role is inferred from an unrelated noun, free pronoun or context.
const bytes=new TextEncoder(),decode=new TextDecoder('utf-8',{fatal:true});
function owner(source,native,start,end){const raw=bytes.encode(source),lo=bytes.encode(source.slice(0,start)).length,hi=lo+bytes.encode(source.slice(start,end)).length,indices=native.spans.flatMap((p,i)=>p.end>lo&&p.start<hi?[i]:[]);if(!indices.length)return null;const a=Math.min(...indices.map(i=>native.spans[i].start)),b=Math.max(...indices.map(i=>native.spans[i].end));return decode.decode(raw.subarray(a,b)).trim()===source.slice(start,end)?{sourceStartByte:lo,sourceEndByte:hi,sourceTokenIndices:indices}:null;}
export function bindExactPairedNativeReferents(source,native,model,approvedActions){
 const pairs=[...source.matchAll(/\bone[ \t]+(wafer|reticle)\b(?=[ \t]+(?:is|was|will|can|must|has|does)\b)(?:(?![.!?\n]|\bthe[ \t]+other\b)[\s\S])*?\b(the[ \t]+other)\b(?=[ \t]+(?:is|was|will|can|must|has|does)\b)/giu)];if(pairs.length!==1)return approvedActions;
 const q=pairs[0],firstStart=q.index,firstEnd=firstStart+q[0].match(/^one[ \t]+(?:wafer|reticle)/iu)[0].length,otherStart=q.index+q[0].lastIndexOf(q[2]),otherEnd=otherStart+q[2].length,nounStart=firstEnd-q[1].length;
 const first=owner(source,native,firstStart,firstEnd),other=owner(source,native,otherStart,otherEnd),noun=owner(source,native,nounStart,firstEnd);if(!first||!other||!noun)return approvedActions;
 const choices=approvedActions.filter(a=>a.semantic&&a.sourceStartByte===noun.sourceStartByte&&a.sourceEndByte===noun.sourceEndByte);if(choices.length!==1)return approvedActions;const approved=choices[0],surfaces=new Set(approved.targetTokenVariants.map(ids=>model.decodeNativeTarget(ids)));if(surfaces.size!==1)return approvedActions;const term=[...surfaces][0],required=q[1].toLowerCase()==='wafer'?'晶圓':'光罩';if(term!==required)return approvedActions;
 const replacement=approvedActions.filter(a=>a!==approved),overlap=(x,y)=>x.sourceStartByte<y.sourceEndByte&&y.sourceStartByte<x.sourceEndByte;if(replacement.some(a=>overlap(a,first)||overlap(a,other)))return approvedActions;
 for(const [o,t]of [[first,'其中一片'+term],[other,'另一片'+term]]){const target=model.encodeNativeTarget(t);if(!target.length||model.decodeNativeTarget(target)!==t)return approvedActions;replacement.push({...o,semantic:true,targetTokenVariants:[target],sourceRole:'explicit-one-other-paired-referent',authority:approved.authority,allowedMeaningCount:1,selectionBeforeGeneration:true});}
 return replacement.sort((a,b)=>a.sourceStartByte-b.sourceStartByte);
}
