// Parser-issued original-only source receipt; not inferred from hasEnglish
// or an arbitrary format flag. This path never represents OCR or translation.
const proofs=new WeakMap();
const own=(o,k,v)=>Object.getOwnPropertyDescriptor(o,k)?.value===v;
const validText=s=>typeof s==='string'&&!/[A-Za-z]/u.test(s);
export function bindNativeOriginalReadable(doc,{sourceCurrent,hasReadable=false}={}){
 if(!doc||proofs.has(doc)||!hasReadable||typeof sourceCurrent!=='function'||!Array.isArray(doc.sections))return doc;
 const sections=doc.sections,exporter=doc.export,preview=doc.renderOfficeComparison,rows=sections.map(section=>({section,label:section.label,units:section.units,refs:section.units.map(u=>({u,text:u.text,put:u.put}))}));
 if(typeof exporter!=='function'||typeof preview!=='function'||rows.some(r=>r.refs.some(({text})=>!validText(text))))return doc;
 let valid=true;
 proofs.set(doc,()=>{try{return valid=valid&&own(doc,'sections',sections)&&own(doc,'export',exporter)&&own(doc,'renderOfficeComparison',preview)&&sections.length===rows.length&&rows.every((r,i)=>sections[i]===r.section&&own(r.section,'label',r.label)&&own(r.section,'units',r.units)&&r.units.length===r.refs.length&&r.refs.every(({u,text,put},k)=>r.units[k]===u&&own(u,'text',text)&&own(u,'put',put)&&(!u.tr||u.tr===text)&&(u.officeTarget==null||u.officeTarget===text)))&&sourceCurrent()===true;}catch{return valid=false;}});
 return doc;
}
export function nativeOriginalReadable(doc){
 return !!doc&&doc.sameFormatExportAvailable!==false&&!doc.renderComparison&&!doc.scanIllustrations&&!doc.scannedPages?.length&&!doc.graphicOcrSource&&proofs.get(doc)?.()===true;
}
export function originalNativeReading(doc){
 if(!nativeOriginalReadable(doc))return null;
 return doc.sections.map(s=>({label:s.label,lines:s.units.map(u=>u.text),result:s.units.map(u=>u.text),review:false,caution:false}));
}
export function originalNativeReadingCurrent(doc,rows){
 if(!nativeOriginalReadable(doc)||!Array.isArray(rows)||rows.length!==doc.sections.length)return false;
 return rows.every((r,i)=>{const s=doc.sections[i];return r?.label===s.label&&Array.isArray(r.lines)&&Array.isArray(r.result)&&r.lines.length===s.units.length&&r.result.length===s.units.length&&!r.review&&!r.caution&&!r.unresolved?.some(Boolean)&&s.units.every((u,k)=>r.lines[k]===u.text&&r.result[k]===u.text);});
}
