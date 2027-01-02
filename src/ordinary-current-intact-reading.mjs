// An intact current ordinary reading may be different from an archived
// phrase. Prefer only an independently issued current local reading receipt
// tied to this exact source/body; never treat the historical target as the
// required pixel/text template. This is reading only, no native authority.
import {readCurrentLocalMultilineReadingReceipt} from './pdf-local-multiline-preview.mjs';
import {printedNumericInvariant} from './printed-literal-policy.mjs';
import {translationIssues} from './translation-quality.mjs';
import {admitsDomainSentence} from './domain-candidate-admission.mjs';
import {conditionScreen,exactBrandOrder} from './whole-source-operational-screen.mjs';
import {acceptsApprovedEtchText} from './etch-equipment-terms.mjs';
import {acceptsApprovedBrandText} from './approved-consumable-brands.mjs';
import {projectRequiredTerminology} from './required-chamber-terminology.mjs';
export function selectCurrentIntactOrdinaryReading({doc,section,ordinal,unit,body,direct,terms,current,blocked}={}){
 const absent={present:false,reading:null},held={present:true,reading:null};
 try{
  if(!doc||!section||doc.sections?.[section.p-1]!==section||section.units?.[ordinal]!==unit||typeof unit?.orig!=='string'||unit.text!==unit.orig||unit.orig.includes('\ufffd')||!Array.isArray(body?.lines)||body.lines[ordinal]!==unit.orig||!Array.isArray(body.result))return absent;
  const source=unit.orig,text=body.result[ordinal];if(body.unresolved?.[ordinal]===true||typeof text!=='string'||!text.trim()||text===source)return absent;
  if(!(terms instanceof Map)||typeof current!=='function'||typeof blocked!=='function'||!current()||blocked(unit,source)||!direct||readCurrentLocalMultilineReadingReceipt(direct)!==direct||direct.ordinal!==ordinal||direct.unit!==unit||direct.source!==source||direct.target!==text||!/\p{Script=Han}/u.test(text)||!printedNumericInvariant(source,text).exact||translationIssues(source,text,true).length||!admitsDomainSentence(source,text,{maintenanceContext:true})||!conditionScreen(source,text)||!exactBrandOrder(source,text)||!acceptsApprovedEtchText(source,text)||!acceptsApprovedBrandText(source,text,{maintenanceContext:true})||projectRequiredTerminology(source,text,terms)!==text)return held;
  const stamp=JSON.stringify([...Map.prototype.entries.call(terms)]);let live=true;
  const check=()=>{try{return live=live&&current()===true&&JSON.stringify([...Map.prototype.entries.call(terms)])===stamp&&doc.sections[section.p-1]===section&&section.units[ordinal]===unit&&unit.orig===source&&unit.text===source&&body.lines[ordinal]===source&&body.result[ordinal]===text&&body.unresolved?.[ordinal]!==true&&!blocked(unit,source)&&readCurrentLocalMultilineReadingReceipt(direct)===direct;}catch{return live=false;}};
  return check()?{present:true,reading:Object.freeze({source,text,current:check,sourceOnly:true,visualDraftOnly:true,paintAuthority:false,saveAuthority:false})}:held;
 }catch{return held;}
}
