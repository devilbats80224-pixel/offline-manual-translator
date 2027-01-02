// Source custody shared by OOXML and plain local document grammars; no translation, PDF or model imports.
import {exactSourceSHA256} from './bounded-source-sha.mjs';
export const records=new WeakMap(),documents=new WeakMap();
const own=(o,k,v)=>Object.getOwnPropertyDescriptor(o,k)?.value===v;
const equal=(a,b)=>a.length===b.length&&a.every((x,i)=>x===b[i]);
export function readOfficeSourceUnit(unit){
 const r=records.get(unit);if(!r?.current())return null;
 return Object.freeze({...r.source,placement:r.placement,target:r.target});
}
// Non-OOXML local readers provide private, exact source-owned units. They
// use the same reading/placement distinction and lifecycle, but never
// invoke OOXML style-marker inference on a different document grammar.
export function bindLocalStructuredOfficeSource(doc,items,format){
 if(documents.has(doc)||!Array.isArray(items))throw Error('本機文件來源不完整');
 const list=doc.sections.flatMap(s=>s.units),byUnit=new Map(items.map(x=>[x.unit,x])),sections=doc.sections;
 if(list.length!==items.length||byUnit.size!==items.length||list.some(u=>!byUnit.has(u)))throw Error('本機文件文字來源不完整');
 for(const [i,u] of list.entries()){
  const x=byUnit.get(u),source=x.source,id=exactSourceSHA256(JSON.stringify([format,i,source,x.identity]));
  if(!id||typeof source!=='string'||!source.trim()||typeof x.current!=='function'||typeof x.write!=='function')throw Error('本機文字來源無法識別');
  let valid=true;const r={source:Object.freeze({format,source,sourceId:id,part:String(x.identity??i),runs:[],styleSafe:!!x.native}),routable:false,placement:'original',target:null,current(){try{return valid=valid&&own(u,'text',source)&&own(u,'orig',source)&&own(u,'officeSourceId',id)&&typeof u.put==='function'&&x.current()===true;}catch{return valid=false;}}};
  Object.defineProperties(u,{text:{value:source,enumerable:true},orig:{value:source,enumerable:true},officeSourceId:{value:id,enumerable:true},officePlacement:{get:()=>r.placement,enumerable:true},officeTarget:{get:()=>r.target,enumerable:true}});
  u.put=value=>{
   if(!r.current()||value!==null&&typeof value!=='string')throw Error('本機原始文字已變更');
   r.target=value===source?null:value;
   const placed=x.write(r.target);
   if(!r.current())throw Error('本機原始文字已變更');
   r.placement=r.target===null?'original':placed===true?'native-draft-set':'held-style-or-protected';
   u.tr=r.placement==='native-draft-set'?r.target:null;
   return r.placement==='native-draft-set';
  };
  records.set(u,r);
 }
 const pages=sections.map(section=>({section,label:section.label,unitArray:section.units,units:section.units.slice(),puts:section.units.map(u=>u.put)}));let valid=true;
 documents.set(doc,{current(){try{return valid=valid&&doc.sections===sections&&sections.length===pages.length&&pages.every((p,i)=>p.section===sections[i]&&own(p.section,'label',p.label)&&own(p.section,'units',p.unitArray)&&equal(p.section.units,p.units)&&p.units.every((u,i)=>own(u,'put',p.puts[i])&&!!readOfficeSourceUnit(u)));}catch{return valid=false;}},pages});
 return doc;
}
