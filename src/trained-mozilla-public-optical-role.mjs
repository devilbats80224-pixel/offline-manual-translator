// Independent bilingual manufacturer evidence, not a guessed default for
// the polysemous word "optics". ASML's English lithography principles and
// Traditional-Chinese technology page identify the projection system's
// optics as its optical components in the silicon-wafer pattern context:
// https://www.asml.com/en/technology/lithography-principles
// https://www.asml.com/zh-tw/technology
// Pin only the short, factual source role and its corresponding term;
// no full external sentence copied into the installed glossary or model.
const encode=new TextEncoder(),decode=new TextDecoder('utf-8',{fatal:true});
export function bindVerifiedPublicOpticalRole(source,native,model,scope,approvedActions){
 if(scope?.profile!=='litho'||!['verified-semiconductor-profile','verified-source-origin'].includes(scope.kind)||!(/\b(?:pattern|projection|lithography)\b/iu.test(source)&&/\b(?:wafer|reticle|lithography)\b/iu.test(source)))return approvedActions;
 const matches=[...source.matchAll(/\b(?:the[ \t]+)?system['’]s[ \t]+optics\b/giu)];if(matches.length!==1)return approvedActions;const m=matches[0],raw=encode.encode(source),start=encode.encode(source.slice(0,m.index)).length,end=start+encode.encode(m[0]).length,indices=native.spans.flatMap((p,i)=>p.end>start&&p.start<end?[i]:[]);if(!indices.length)return approvedActions;
 const lo=Math.min(...indices.map(i=>native.spans[i].start)),hi=Math.max(...indices.map(i=>native.spans[i].end));if(decode.decode(raw.subarray(lo,hi)).trim()!==m[0]||approvedActions.some(a=>a.sourceStartByte<end&&start<a.sourceEndByte))return approvedActions;
 const target='微影系統中的光學器件',ids=model.encodeNativeTarget(target);if(!ids.length||model.decodeNativeTarget(ids)!==target)return approvedActions;
 const actions=[...approvedActions,{sourceStartByte:start,sourceEndByte:end,sourceTokenIndices:indices,semantic:true,targetTokenVariants:[ids],allowedMeaningCount:1,selectionBeforeGeneration:true,sourceRole:'verified-public-lithography-system-optical-components',authority:['asml-official-bilingual-lithography-context']}];
 // The same independently bilingual source makes the explicit light-pattern
 // encoding clause a separate source role; do not silently omit it when
 // the projector's optics and destination wafer are represented.
 const clause=/^With[ \t]+the[ \t]+pattern[ \t]+encoded[ \t]+in[ \t]+the[ \t]+light(?=[ \t]*,)/iu.exec(source);
 if(clause){const a=0,b=encode.encode(clause[0]).length,owners=native.spans.flatMap((p,i)=>p.end>a&&p.start<b?[i]:[]);if(owners.length){const lo=Math.min(...owners.map(i=>native.spans[i].start)),hi=Math.max(...owners.map(i=>native.spans[i].end)),surface='光線承載圖案資訊時',path=model.encodeNativeTarget(surface);if(decode.decode(raw.subarray(lo,hi)).trim()===clause[0]&&path.length&&model.decodeNativeTarget(path)===surface&&!actions.some(x=>x.sourceStartByte<b&&a<x.sourceEndByte))actions.push({sourceStartByte:a,sourceEndByte:b,sourceTokenIndices:owners,semantic:true,targetTokenVariants:[path],allowedMeaningCount:1,selectionBeforeGeneration:true,sourceRole:'verified-public-encoded-light-pattern-clause',authority:['asml-official-bilingual-lithography-context']});}}
 return actions.sort((a,b)=>a.sourceStartByte-b.sourceStartByte);
}
