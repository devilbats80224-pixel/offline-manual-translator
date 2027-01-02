import {readPublicPrimaryBodyReading} from './public-technical-phrases.mjs';
import {readCurrentLocalMultilineReadingReceipt} from './pdf-local-multiline-preview.mjs';
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
// A source-only primary reading deliberately leaves unit.tr unset. It may
// join the ordinary draft lane only through the exact current BODY receipt
// and the authentic private primary mark. Never write/upgrade that mark.
export function currentSelectedLabelTarget(unit,ordinal,reading){
 try{
  if(!unit||typeof unit.orig!=='string'||unit.text!==unit.orig)return null;
  if(reading&&(reading.ordinal!==ordinal||reading.unit!==unit||reading.source!==unit.orig||typeof reading.current!=='function'))return null;
  if(typeof unit.tr==='string'&&(!reading||reading.current()===true&&reading.target===unit.tr&&!reading.primaryReading&&!reading.reviewedGroupReading)&&!readPublicPrimaryBodyReading(unit))return unit.tr;
  if(unit.tr!==null||!reading?.primaryReading||readCurrentLocalMultilineReadingReceipt(reading)!==reading)return null;
  const marker=readPublicPrimaryBodyReading(unit);
  return marker===reading.primaryReading&&marker.primaryOnly===true&&marker.literal===false&&marker.nativeOnly!==true&&marker.sourceOnly===true&&marker.review===true&&marker.ownerApproved===false&&marker.paintAuthority===false&&marker.text===reading.target?marker.text:null;
 }catch{return null;}
}
export function readOrdinarySelectedLabelTargets({section,ordinals,readings}={}){
 try{
  if(!Array.isArray(section?.units)||!Array.isArray(ordinals)||ordinals.length<2||new Set(ordinals).size!==ordinals.length||!ordinals.every(n=>Number.isSafeInteger(n)&&n>=0&&n<section.units.length)||readings!==undefined&&(!Array.isArray(readings)||readings.length!==ordinals.length))return null;
  const ids=ordinals.slice(),units=ids.map(n=>section.units[n]),selected=readings?.slice(),targets=units.map((u,i)=>currentSelectedLabelTarget(u,ids[i],selected?.[i])),sources=units.map(u=>u.orig);if(targets.some(t=>typeof t!=='string'))return null;
  let active=true;const current=()=>{try{return active=Boolean(active&&same(ids,ordinals)&&(!selected||selected.length===readings.length&&selected.every((r,i)=>r===readings[i]))&&units.every((u,i)=>section.units[ids[i]]===u&&u.orig===sources[i]&&currentSelectedLabelTarget(u,ids[i],selected?.[i])===targets[i]));}catch{return active=false;}};
  return current()?Object.freeze({units:Object.freeze(units),sources:Object.freeze(sources),targets:Object.freeze(targets),current}):null;
 }catch{return null;}
}
