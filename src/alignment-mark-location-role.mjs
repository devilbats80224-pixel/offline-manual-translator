// A description of where marks already are, not a setting or operation.
const nouns={reticle:['光罩','光罩載台'],wafer:['晶圓','晶圓載台']};
export function verifiedAlignmentMarkLocation(source,localNativeLines){
 if(!Array.isArray(localNativeLines))return null;
 const context=localNativeLines.join(' ');
 if(!/\b(?:lithograph\w*|alignment marks?|reticle alignment|pre[ -]alignment)\b/iu.test(context))return null;
 const shape=source.trim().match(/^(?:(reticle|wafer) pre[- ]alignment marks\s*[–—-]\s*)?two pre[- ]alignment marks are (?:located )?(\d+(?:\.\d+)?\s*mm) apart near the corners of the (reticle|wafer)\. (?:they|these marks) are used to pre[- ]align the (reticle|wafer) to the (reticle|wafer) (?:table|stage)\.$/iu);
 if(!shape)return null;
 const [,heading,distance,object,used,platform]=shape;
 const key=object.toLowerCase();
 if([heading,used,platform].some(x=>x&&x.toLowerCase()!==key))return null;
 const [piece,table]=nouns[key];
 return (heading?piece+'預對位標記：':'')+'兩個預對位標記相距 '+distance+'，位於'+piece+'的角落附近，用來將'+piece+'預對位至'+table+'。';
}
