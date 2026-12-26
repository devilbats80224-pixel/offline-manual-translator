// Durable bundled complete reading relations, not writable automatic memory.
// Call only after the existing live native-ownership/override guards. The
// reviewed text must also match the current independent grammar exactly,
// preserving literals and domain meaning. No fragment or paint authorization.
import {singleReadingPins,adjacentReadingPins,reviewedReadingTargets} from './reviewed-reconstructed-reading-pins.mjs';
import {boundedSourceSHA256 as sha} from './bounded-source-sha.mjs';
import {recoveredMaintenanceReading} from './recovered-maintenance-reading.mjs';
const key=(edition,page,ordinal)=>JSON.stringify([edition,page,ordinal]);
const single=new Map(singleReadingPins.map(r=>[key(...r.slice(0,3)),r]));
const adjacent=new Map(adjacentReadingPins.map(r=>[key(...r.slice(0,3)),r]));
function relation(pin,source,original,group){
 if(!pin||typeof source!=='string')return null;
 const sourceSHA=sha(source),targetSHA=group?pin[4]:pin[5];
 if(group){
  if(pin[3]!==sourceSHA||JSON.stringify(group.members.map(m=>[m.ordinal,m.sourceSHA,m.logicalSourceSHA,m.geometrySHA]))!==JSON.stringify(pin[5]))return null;
 }else if(pin[3]!==original||pin[4]!==sourceSHA)return null;
 const text=reviewedReadingTargets[targetSHA],reproved=recoveredMaintenanceReading(source);
 if(!text||sha(text)!==targetSHA||reproved?.text!==text)return null;
 return Object.freeze({kind:'bundled-reviewed-complete-reading',edition:pin[0],page:pin[1],ordinal:pin[2],text,
  sourceSHA,targetSHA,sourceOnly:true,paintAuthority:false,automaticStore:false});
}
export function reviewedReconstructedSingle({edition,page,ordinal,originalSourceSHA,source}){
 return relation(single.get(key(edition,page,ordinal)),source,originalSourceSHA,null);
}
export function reviewedReconstructedGroup({edition,page,first,group}){
 return relation(adjacent.get(key(edition,page,first)),group?.source,null,group);
}
