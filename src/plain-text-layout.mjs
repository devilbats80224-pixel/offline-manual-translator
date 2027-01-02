import {bindNativeOriginalReadable} from './native-original-readable.mjs';
// Plain text is a distinct, byte-local format. Keep the original BOM and
// each line's terminator separately from the translated line's content.
import {decodeLocalText} from './local-text-encoding.mjs';
const groupSize=40;
const plainTextSourceOwners=new WeakMap();
// Authentic parser-owned source custody. Blank lines are original content,
// not unbound native text. The parser alone knows their exact position and
// terminators; copied or mutated documents cannot borrow this authority.
export function plainTextSourceCurrent(doc){
 const check=plainTextSourceOwners.get(doc);
 return check?check():null;
}
export function plainTextLayout(input){
 const encoding=decodeLocalText(input),original=encoding.text;
 if(!original.trim())throw Error('TXT 沒有文字（空白檔案）。');
 if(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/u.test(original))throw Error('TXT 含不支援的控制字元，請確認是 UTF-8 純文字。');
 const split=original.split(/(\r\n|\n|\r)/u),lines=[];
 for(let i=0;i<split.length;i+=2){
  const text=split[i],ending=split[i+1]??'';
  const row={text,ending,result:text};
  const leading=text.match(/^[^\S\r\n]*/u)[0],trailing=text.match(/[^\S\r\n]*$/u)[0];
  row.unit={text,put(value){
   // Null and unchanged/protected text restore exact source. Do not let a
   // translated row create extra newline boundaries or alter non-English rows.
   if(typeof value!=='string'||value===text||!/[A-Za-z]/u.test(text)){row.result=text;row.unit.tr=null;return;}
   const translated=value.replace(/\r\n|\r|\n/gu,' ').trim();
   row.result=translated?leading+translated+trailing:text;row.unit.tr=translated?value:null;
  }};
  lines.push(row);
 }
 const sections=[];
 for(let i=0;i<lines.length;i+=groupSize)sections.push({label:'TXT · '+(i+1)+'–'+Math.min(i+groupSize,lines.length),units:lines.slice(i,i+groupSize).map(row=>row.unit)});
 let view=null;
 const renderOfficeComparison=({before,after,current=()=>true}={})=>{
  if(!before||!after||!current())return null;
  for(const [host,target] of [[before,false],[after,true]]){
   host.replaceChildren();const pre=host.ownerDocument.createElement('pre');pre.style.whiteSpace='pre-wrap';pre.style.overflowWrap='anywhere';pre.textContent=lines.map(row=>(target?row.result:row.text)+row.ending).join('');host.append(pre);
  }view={current};return officePreviewReceipt();
 };
 const officePreviewReceipt=()=>{if(!view?.current())return null;const n=lines.filter(row=>row.text.trim()).length,t=lines.filter(row=>row.result!==row.text).length;return {schema:'local-text-preview-v1',sourceUnits:n,targetMapped:n,translatedUnits:t,translatedVisible:t,coverageHeld:[]};};
 const closeOfficePreview=()=>{view=null;};
 const doc={sections,renderOfficeComparison,officePreviewReceipt,closeOfficePreview,notes:'純文字保留已確認的編碼、原始 BOM、換行方式、空白行及行首尾空白。下載為新檔，不會改寫原檔。',
  async export(){
   const content=lines.map(row=>row.result+row.ending).join('');
   return {blob:new Blob([encoding.encode(content)],{type:'text/plain;charset='+encoding.encoding}),overflow:[],layout:[]};
  }};
 const exporter=doc.export,records=sections.map(section=>({section,label:section.label,units:section.units,rows:section.units.map(unit=>({unit,text:unit.text,put:unit.put}))}));
 let live=true;
 plainTextSourceOwners.set(doc,()=>{
  if(!live)return false;
  try{
   const own=(object,key,value)=>{const d=Object.getOwnPropertyDescriptor(object,key);return !!d&&Object.hasOwn(d,'value')&&d.value===value;};
   return live=Object.getPrototypeOf(doc)===Object.prototype&&own(doc,'export',exporter)&&!['renderComparison','scanIllustrations'].some(k=>k in doc)&&own(doc,'renderOfficeComparison',renderOfficeComparison)&&own(doc,'officePreviewReceipt',officePreviewReceipt)&&own(doc,'closeOfficePreview',closeOfficePreview)&&own(doc,'sections',sections)&&sections.length===records.length&&records.every(({section,label,units,rows},i)=>
    own(sections,String(i),section)&&own(section,'label',label)&&own(section,'units',units)&&units.length===rows.length&&rows.every(({unit,text,put},k)=>
      own(units,String(k),unit)&&own(unit,'text',text)&&own(unit,'put',put)));
  }catch{return live=false;}
 });
 return bindNativeOriginalReadable(doc,{hasReadable:lines.some(r=>r.text.trim()),sourceCurrent:()=>plainTextSourceCurrent(doc)===true});
}
