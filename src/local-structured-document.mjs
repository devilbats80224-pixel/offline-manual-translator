import {bindNativeOriginalReadable} from './native-original-readable.mjs';
import {documents} from './office-source-registry.mjs';
import {bindLocalStructuredOfficeSource} from './office-source-registry.mjs';
import {readOfficeSourceUnit} from './office-source-registry.mjs';
// Immutable per-owner source and privately held target, shared by rich local
// text readers. The renderer only constructs inert DOM using text nodes.
export function createLocalStructuredDocument({format,sections,draw,write,notes='',outputExtension=format,coverageHeld=[],sourceHasUnknown=()=>false}){
 const items=[],blocks=[],assets=new Set(),flagSet=new Set(coverageHeld);
 const modelSections=sections.map((s,i)=>{
  const units=[];
  const add=(source,{identity='',native=true,set=null,current=()=>true}={})=>{
   const row={source:String(source),target:null,placed:false,unit:null};blocks.push(row);
   if(!row.source.trim()||!/[A-Za-z]/u.test(row.source))return row;
   const unit={};row.unit=unit;
   items.push({unit,source:row.source,identity:[i,identity,units.length],native,current,write(value){
    row.target=value;
    row.placed=value!==null&&native&&(!set||set(value)===true);
    if((value===null||!row.placed)&&set)set(null);
    return row.placed;
   }});units.push(unit);return row;
  };
  const model=s.build(add);
  return {label:s.label,units,model};
 });
 const actual=modelSections.map(({label,units})=>({label,units}));
 let mounted=null;
 const clear=()=>{mounted=null;for(const url of assets)URL.revokeObjectURL(url);assets.clear();};
 const receipt=()=>{if(!mounted||!mounted.current())return null;let sourceUnits=0,translatedUnits=0,targetMapped=0,translatedVisible=0;
   for(const row of blocks){if(!row.unit)continue;const r=readOfficeSourceUnit(row.unit);if(!r)return null;sourceUnits++;if(r.target!==null){translatedUnits++;if(r.placement==='native-draft-set'){targetMapped++;translatedVisible++;}}else targetMapped++;}
   return {schema:'local-structured-document-preview-v1',format,sourceUnits,targetMapped,translatedUnits,translatedVisible,coverageHeld:[...flagSet],sourceOnly:true,paintAuthority:false,saveAuthority:false};};
 function renderOfficeComparison({before,after,current=()=>true}={}){
  if(!before||!after||!current())return null;
  clear();before.replaceChildren();after.replaceChildren();
  const helpers=(host,side)=>({dom:host.ownerDocument,side,
   value:row=>side==='target'&&row.placed&&row.target!==null?row.target:row.source,
   reading(row,out){const d=out.ownerDocument,span=d.createElement('span');span.textContent=side==='target'&&row.placed&&row.target!==null?row.target:row.source;out.append(span);if(side==='target'&&row.target!==null&&!row.placed){const p=d.createElement('span');p.className='office-preview-unpositioned';p.textContent='［完整譯文，原有樣式位置待核對］'+row.target;out.append(p);flagSet.add('mixed-style-or-protected-reading');}},
   image(out,bytes,mime,style={}){if(!/^image\/(png|jpeg|gif|webp|bmp)$/u.test(mime)){flagSet.add('embedded-image-held');return;}const url=URL.createObjectURL(new Blob([bytes],{type:mime}));assets.add(url);const im=out.ownerDocument.createElement('img');im.src=url;im.alt='檔內圖片';Object.assign(im.style,style);out.append(im);},
   held:reason=>{flagSet.add(reason);}});
  for(const [host,side] of [[before,'source'],[after,'target']])for(const s of modelSections)draw(host,s.model,helpers(host,side));
  mounted={current};return receipt();
 }
 const doc={sections:actual,notes,outputExtension,previewKind:'local-structured',hasEnglish:items.length>0,renderOfficeComparison,officePreviewReceipt:receipt,closeOfficePreview:clear,async export(){
  if(items.some(x=>!x.current()))throw Error('本機文件來源已變更。');
  const held=blocks.filter(r=>r.target!==null&&!r.placed);
  const value=await write({models:modelSections.map(s=>s.model),held,blocks});
  return {...value,layout:[...(value.layout??[]),...held.map(()=>({state:'office-style-placement-held',location:'本機文件原有樣式'}))]};
 }};
 bindLocalStructuredOfficeSource(doc,items,format);
 return items.length===0?bindNativeOriginalReadable(doc,{hasReadable:!sourceHasUnknown()&&blocks.some(r=>r.source.trim()&&!/[A-Za-z]/u.test(r.source)),sourceCurrent:()=>!sourceHasUnknown()&&documents.get(doc)?.current()===true}):doc;
}
