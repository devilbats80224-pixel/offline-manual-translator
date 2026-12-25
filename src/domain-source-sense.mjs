import {vendorCatalogs} from './vendor-catalog-terms.mjs';
// Exact observed unrelated senses must not enter the semiconductor candidate
// index or be inserted by a fallback when the printed source never expressed
// that role. A genuinely printed institution name is not a banned word.
const university=/(?<![A-Za-z])universit(?:y|ies)(?![A-Za-z])/iu;
const traction=/(?<![A-Za-z])(?:traction|towing|pulling)\s+tools?(?![A-Za-z])/iu;
// Manufacturer product naming, not ordinary chemical vocabulary:
// https://www.tel.com/product/lithius.html (CLEAN TRACK LITHIUS series).
// Preserve only the exact observed printed model row; mixed prose still
// needs translation, but must keep the model's original spelling/order.
// Classification is case-insensitive (including normalized glossary keys),
// but the emitted model span must retain the original printed characters.
// The prior exact official catalogue models are longer than the bare
// proprietary atom. Keep their reviewed description and full original name;
// never accept a user-supplied description as model authority.
const catalog=vendorCatalogs.find(x=>x.vendor==='TEL 東京威力科創')?.entries;
const lithiusCatalogKeys=['LITHIUS Pro™ Z','LITHIUS Pro Z'];
const lithiusCatalog=new Map(lithiusCatalogKeys.map(name=>[name.toLowerCase(),catalog?.[name]]));
export const approvedLithiusCatalogDescription=source=>typeof source==='string'?lithiusCatalog.get(source.trim().replace(/[ \t]+/gu,' ').toLowerCase()):undefined;
const lithiusModel=/(?<![A-Za-z0-9])(?:TEL[ \t]+LITHIUS[ \t]+CLEANTRACK|LITHIUS[ \t]+PRO™?[ \t]+Z|(?:LITHIUS|CLEANTRACK)(?![A-Za-z0-9]))/giu;
const fullLithius=/^TEL[ \t]+LITHIUS[ \t]+CLEANTRACK$/iu;
// Closed equipment-role nouns, with their explicit ordinary plurals.
// A partial proprietary name still requires this role or a concrete wrong
// sense; unrelated track and chemical words alone never create a model.
const modelContext=/\b(?:TEL|Tokyo Electron|wafers?|equipment|models?|machines?|tools?|coaters?|developers?|maintenance|inspections?|inspect|PM|chambers?|semiconductor|modules?|service|repair|operations?)\b/iu;
const lithiusWrongSense=/利硫磷/u,cleantrackWrongSense=/清[潔洁]軌道/u;
const literalModelIssue='printed-equipment-model-identity';
export const knownPrintedEquipmentModel=source=>typeof source==='string'&&!/[\u0000-\u001f\u007f]/u.test(source)&&source.trim()==='TEL LITHIUS CLEANTRACK';
// An exact official name must not consume just a prefix of a different
// joined model. Preserve a joined identifier or known adjacent series
// suffix as one opaque source token, without granting a catalogue gloss.
// A terminal comma/period/parenthesis is ordinary sentence punctuation.
const connectedPrefix=/(?:[A-Za-z0-9]+(?:[-._/][A-Za-z0-9]+)*(?:[-._/]|[™®℠]+)|[™®℠]+)$/u;
const connectedTail=/^(?:[A-Za-z0-9]+|[™®℠+]+|[-._/][A-Za-z0-9]+)*/u;
const seriesSuffix=/^[ \t]+(?:PRO|Z[0-9]+|V[0-9]+|Z|V(?:-i)?|AP|DICE|i\+)(?![A-Za-z0-9])/iu;
const matches=text=>{
 const urls=[...text.matchAll(/(?:https?:\/\/|www\.)\S+/giu)],out=[];
 for(const m of text.matchAll(lithiusModel)){
  const start=m.index-(text.slice(0,m.index).match(connectedPrefix)?.[0].length??0);
  let end=m.index+m[0].length;
  const connected=()=>{end+=text.slice(end).match(connectedTail)?.[0].length??0;};
  connected();
  for(;;){const next=text.slice(end).match(seriesSuffix);if(!next)break;end+=next[0].length;connected();}
  if(out.some(x=>x.index+x[0].length>start)||urls.some(u=>u.index<end&&u.index+u[0].length>start))continue;
  out.push({0:text.slice(start,end),index:start,opaque:start!==m.index||end!==m.index+m[0].length});
 }
 return out;
};
export function equipmentModelSpans(source,{wrongSense=''}={}){
 if(typeof source!=='string')return [];
 const context=modelContext.test(source);
 return matches(source).filter(m=>m.opaque||fullLithius.test(m[0])||approvedLithiusCatalogDescription(m[0])||context||
   (/^lithius$/iu.test(m[0])&&lithiusWrongSense.test(wrongSense))||
   (/^cleantrack$/iu.test(m[0])&&cleantrackWrongSense.test(wrongSense)))
   .map(m=>{const description=m.opaque?undefined:approvedLithiusCatalogDescription(m[0]);return {start:m.index,end:m.index+m[0].length,old:m[0],value:description?description+'（'+m[0]+'）':m[0]};});
}
export const unrelatedDomainSenseIssues=(source,candidate)=>{
 if(typeof source!=='string'||typeof candidate!=='string')return [];
 const en=source.normalize('NFKC').replace(/(?:https?:\/\/|www\.)\S+/giu,' '),zh=candidate.normalize('NFKC'),out=[];
 if(/大[學学]/u.test(zh)&&!university.test(en))out.push('unsupported-institution-sense');
 if(/牽引工具|牵引工具/u.test(zh)&&!traction.test(en))out.push('unsupported-traction-tool-sense');
 const names=equipmentModelSpans(source,{wrongSense:zh}),retained=matches(candidate);
 // A separately printed ordinary track is not the manufacturer's name.
 // It can be cleaned in the same sentence without treating CLEANTRACK as
 // a translatable track. A wrong gloss directly attached to the brand is
 // still rejected, as is a missing, changed or duplicate brand span.
 const ordinaryTrack=/\btrack(?:s)?\b/iu.test(source.replace(lithiusModel,' '));
 const attachedTrackGloss=/(?:清[潔洁]軌道\s*[（(]\s*(?:TEL LITHIUS )?CLEANTRACK|(?:TEL LITHIUS )?CLEANTRACK\s*[（(]\s*清[潔洁]軌道)/iu.test(candidate);
 // An unknown joined variant is opaque for protection only, not an
 // approved source meaning or active reusable correction, even if retained.
 if(matches(source).some(m=>m.opaque)||knownPrintedEquipmentModel(source)&&candidate!==source||
    names.length>0&&(names.length!==retained.length||names.some((m,i)=>m.old!==retained[i][0])||
     names.some(m=>/\blithius\b/iu.test(m.old))&&lithiusWrongSense.test(zh)||
     names.some(m=>/\bcleantrack\b/iu.test(m.old))&&cleantrackWrongSense.test(zh)&&(!ordinaryTrack||attachedTrackGloss)))out.push(literalModelIssue);

 return out;
};
export const isUnrelatedDomainSenseIssue=x=>x==='unsupported-institution-sense'||x==='unsupported-traction-tool-sense'||x===literalModelIssue;
