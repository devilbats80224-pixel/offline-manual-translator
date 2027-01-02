// Current approved source evidence distinguishes the same physical pump
// retained ON (裝載鎖腔室) and OFF (腔室 A), with 幫浦 as the equipment
// noun, not the pumping action. These exact reviewed source/target hashes
// are checked against the installed canonical association in regression.
export const pumpStateAuthority=Object.freeze({
 on:Object.freeze({sourceSHA:'e869aa67f697373450240732fce12440c88a3f128243c54f094c8be2ccf98b75',targetSHA:'54a6d82e25aa570bc6763511048c4bf68b7b96e44badd7e437f807ea209c1108',edition:'5b3e3c74885d505247a36a98916158e555458e61ebc71aae0d40313e8023fbe7',page:5}),
 off:Object.freeze({sourceSHA:'6cb037f072c8f7e5a5677fe344d85f037844c242110158cac2dd4ebed2e4b4bf',targetSHA:'c07d277b3d6fe398e52fff1348bb5c59133ac132a50b33d92f560fabfdf9cd07',edition:'5b3e3c74885d505247a36a98916158e555458e61ebc71aae0d40313e8023fbe7',page:6})
});
const encode=new TextEncoder(),decode=new TextDecoder('utf-8',{fatal:true});
const fail=reason=>Object.assign(Error('來源設備狀態尚無完整原生譯文。'),{code:'MOZILLA_NATIVE_SOURCE_HELD',reason});
const overlap=(a,b)=>a.sourceStartByte<b.sourceEndByte&&b.sourceStartByte<a.sourceEndByte;
const contains=(a,b)=>a.sourceStartByte<=b.sourceStartByte&&b.sourceEndByte<=a.sourceEndByte;
// A complete positive imperative clause supplies the physical object and
// retained binary state itself. It is not a bare pump/off dictionary rule.
// Negated, conditional, quoted, compound-noun or other equipment clauses
// are not authorized here. Other source owners remain independently native.
export function bindNativeRetainedEquipmentState(source,native,model,actions=[],rejected=[]){
 const raw=encode.encode(source),matches=[...source.matchAll(/(?:^|(?<=[.!?\n]))[ \t\r\n]*((?:Keep|Leave)[ \t]+the[ \t]+pump[ \t]+(off|on)([.!]?)(?=\s*$|\s+(?:[A-Z]|\n)))/giu)];const bound=[];
 for(const m of matches){const clause=m[1],state=m[2].toLowerCase(),punct=m[3];if(!punct&&m.index+m[0].length<source.trimEnd().length)continue;const at=m.index+m[0].lastIndexOf(clause),start=encode.encode(source.slice(0,at)).length,end=start+encode.encode(clause).length,indices=native.spans.flatMap((p,i)=>p.end>start&&p.start<end?[i]:[]);if(!indices.length)throw fail('equipment-state-source-owner-missing');const lo=Math.min(...indices.map(i=>native.spans[i].start)),hi=Math.max(...indices.map(i=>native.spans[i].end));if(decode.decode(raw.subarray(lo,hi)).trim()!==clause)throw fail('equipment-state-source-owner-not-exact');const approvedTarget='保持幫浦'+(state==='off'?'關閉':'開啟')+(punct==='!'?'!':punct==='.'?'。':'');const ids=model.encodeNativeTarget(approvedTarget);if(!Array.isArray(ids)||!ids.length||model.decodeNativeTarget(ids)!==approvedTarget)throw fail('equipment-state-target-unrepresentable');const evidence=pumpStateAuthority[state];bound.push({sourceStartByte:start,sourceEndByte:end,sourceTokenIndices:indices,semantic:true,approvedTarget,targetTokenVariants:[ids],allowedMeaningCount:1,selectionBeforeGeneration:true,sourceRole:'positive-imperative-retained-physical-pump-'+state,authority:[evidence.sourceSHA,evidence.targetSHA]});}
 if(!bound.length)return {actions,rejected,changed:false};
 const rest=actions.filter(a=>{const hits=bound.filter(b=>overlap(a,b));if(!hits.length)return true;if(hits.length!==1||!contains(hits[0],a)||!a.targetTokenVariants?.length||!a.targetTokenVariants.every(v=>hits[0].approvedTarget.includes(model.decodeNativeTarget(v))))throw fail('equipment-state-existing-source-owner-conflict');return false;});
 const remaining=rejected.filter(r=>!bound.some(a=>a.sourceStartByte<=r.start&&r.end<=a.sourceEndByte));return {actions:[...rest,...bound].sort((a,b)=>a.sourceStartByte-b.sourceStartByte),rejected:remaining,changed:true};
}
