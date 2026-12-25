// Exact item-to-native-row provenance from the existing extraction path.
// An item is not a visual owner and a bound row is not a translated row.
import {denseOwnDataArray} from './source-graphic-inventory.mjs';
import {boundedSourceSHA256} from './bounded-source-sha.mjs';
import {pdfRaisedUnitExponentText} from './pdf-grouping.mjs';
const own=(v,k)=>{const d=v&&Object.getOwnPropertyDescriptor(v,k);return d&&Object.hasOwn(d,'value')?d.value:undefined;};
const same=(a,b)=>denseOwnDataArray(a)&&denseOwnDataArray(b)&&a.length===b.length&&a.every((x,i)=>x===b[i]);
export function nativeLineSourceProjection(line){
 const start=line[0];let str=start.str;
 for(let i=1;i<line.length;i++){
  const a=line[i],prev=line[i-1],gap=a.transform[4]-prev.transform[4]-prev.width;
  const exponent=pdfRaisedUnitExponentText(prev,a);
  if(exponent){str+=exponent;continue;}
  if(str&&!/^[®™℠]/u.test(a.str.trim())&&!/\s$/u.test(str)&&!/^\s/u.test(a.str)&&gap>Math.min(.72,Math.max(.20,prev.height*.075)))str+=' ';
  str+=a.str;
 }
 const text=str.trim(),h=Math.max(...line.map(k=>Math.hypot(k.transform[2],k.transform[3])+Math.max(0,k.transform[5]-start.transform[5])),1);
 const endpos=Math.max(...line.map(k=>k.transform[4]+k.width)),x=Math.min(...line.map(k=>k.transform[4]));
 return {text,orig:text,x,y:start.transform[5],w:Math.max(endpos-x,1),h};
}
const lineBytes=b=>JSON.stringify(['text','orig','x','y','w','h','noOverlay'].map(k=>own(b,k)));
const runFields=r=>{
 const t=own(r,'str'),m=own(r,'transform'),w=own(r,'width'),h=own(r,'height'),dir=own(r,'dir'),font=own(r,'fontName'),eol=own(r,'hasEOL');
 if(typeof t!=='string'||!t.trim()||!denseOwnDataArray(m)||m.length!==6||!m.every(Number.isFinite)||!Number.isFinite(w)||!Number.isFinite(h)||w<0||h<=0||
  typeof dir!=='string'||dir==='rtl'||typeof font!=='string'||typeof eol!=='boolean'||Math.abs(m[1])>.2||m[0]<=0)return null;
 return [t,dir,m,w,h,eol,font];
};
const evidence=new WeakMap();
const viewBytes=v=>JSON.stringify(['width','height','rotation','viewBox','transform'].map(k=>own(v,k)));
// Only exact original native line boxes are eligible. The specialized joined
// bath box, recovered/rotated/unknown rows and blank raw items remain unmapped.
export function recordNativeItemOwnership(raw,section,lineBindings){
 try{
  const items=own(raw,'items'),units=own(section,'units'),view=own(section,'view');
  if(!denseOwnDataArray(items)||items.length>20000||!denseOwnDataArray(units)||own(view,'rotation')!==0||!(lineBindings instanceof Map))return;
  // Even a malformed/foreign line claim cannot share a raw item with any
  // other line. Gaps across a nonblank run are not source ownership.
  const allClaimed=new Set();
  for(const indices of lineBindings.values()){
   if(!denseOwnDataArray(indices))return;
   for(const n of indices){if(n===null||n===undefined)continue;if(allClaimed.has(n))return;allClaimed.add(n);}
  }
  const seen=new Set(),rows=[],refs=units.slice();
  for(let ordinal=0;ordinal<units.length;ordinal++){
   const u=units[ordinal],text=own(u,'text'),boxes=own(u,'boxes');
   if(typeof text!=='string'||!text.trim()||own(u,'orig')!==text||!denseOwnDataArray(boxes)||!boxes.length||boxes.some(b=>own(b,'noOverlay')!==false)||boxes.map(b=>own(b,'text')).join(' ')!==text){rows.push(null);continue;}
   const indices=[],boxReceipts=[];let eligible=true;
   for(const box of boxes){
    const matched=lineBindings.get(box);
    if(!denseOwnDataArray(matched)||!matched.length||matched.some((n,i)=>!Number.isSafeInteger(n)||n<0||n>=items.length||i>0&&n<=matched[i-1])){eligible=false;break;}
    if(matched.some((n,i)=>i>0&&items.slice(matched[i-1]+1,n).some(k=>typeof own(k,'str')==='string'&&own(k,'str').trim()))){eligible=false;break;}
    const runs=matched.map(i=>items[i]),fields=runs.map(runFields);
    if(fields.some(x=>!x)||matched.some(i=>seen.has(i)||indices.includes(i))||(indices.length&&matched[0]<=indices.at(-1))||
       lineBytes({...nativeLineSourceProjection(runs),noOverlay:false})!==lineBytes(box)){eligible=false;break;}
    const runSHA=boundedSourceSHA256(JSON.stringify(fields));
    if(!runSHA){eligible=false;break;}
    indices.push(...matched);boxReceipts.push({box,bytes:lineBytes(box),indices:matched.slice(),runSHA});
   }
   if(!eligible){rows.push(null);continue;}
   const sourceSHA=boundedSourceSHA256(text),geometrySHA=boundedSourceSHA256(JSON.stringify(boxReceipts.map(b=>b.bytes)));
   if(!sourceSHA||!geometrySHA){rows.push(null);continue;}
   for(const i of indices)seen.add(i);
   rows.push({u,text,boxes,refs:boxes.slice(),boxReceipts,indices,sourceSHA,geometrySHA});
  }
  evidence.set(section,{p:own(section,'p'),view,viewGraph:viewBytes(view),units,refs,rows,itemCount:items.length});
 }catch{/* no proof is better than inferred proof */}
}
export function nativeItemOwnershipForPage(section){
 try{
  const r=evidence.get(section),units=own(section,'units');
  if(!r||r.p!==own(section,'p')||r.view!==own(section,'view')||r.viewGraph!==viewBytes(r.view)||own(r.view,'rotation')!==0||r.units!==units||!same(r.refs,units))return null;
  const result=r.rows.map((row,ordinal)=>{
   if(!row)return null;
   const u=units[ordinal],boxes=own(u,'boxes');
   if(u!==row.u||own(u,'text')!==row.text||own(u,'orig')!==row.text||boxes!==row.boxes||!same(row.refs,boxes)||
    row.boxReceipts.some(b=>lineBytes(b.box)!==b.bytes))return null;
   return Object.freeze({ordinal,sourceSHA:row.sourceSHA,geometrySHA:row.geometrySHA,
     indices:Object.freeze(row.indices.slice()),lineItemSHAs:Object.freeze(row.boxReceipts.map(b=>b.runSHA)),role:'native-extraction-source-items-only'});
  });
  const boundItemCount=result.reduce((n,row)=>n+(row?.indices.length??0),0);
  return Object.freeze({itemCount:r.itemCount,boundItemCount,unboundItemCount:r.itemCount-boundItemCount,rows:Object.freeze(result),
   sourceAcceptance:'unknown',visualOwnership:'unknown'});
 }catch{return null;}
}

const documentBindings=new WeakMap();
export function bindNativeItemOwnershipDocument(sections,edition){
 if(!denseOwnDataArray(sections)||typeof edition!=='string'||!/^[a-f0-9]{64}$/u.test(edition))return ()=>null;
 const refs=sections.slice();
 function nativeSourceItemAt(page){return nativeItemOwnershipForDocument(this,page);}
 documentBindings.set(nativeSourceItemAt,{sections,edition,refs});
 return nativeSourceItemAt;
}
export function nativeItemOwnershipForDocument(doc,page){
 const b=documentBindings.get(own(doc,'nativeSourceItemAt'));
 if(!b||own(doc,'fileDigest')!==b.edition||own(doc,'sections')!==b.sections||!same(b.refs,b.sections)||
    !Number.isSafeInteger(page)||page<1||page>b.sections.length)return null;
 const section=b.sections[page-1];return own(section,'p')===page?nativeItemOwnershipForPage(section):null;
}
