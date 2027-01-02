import {boundedSourceSHA256} from './bounded-source-sha.mjs';
// Preserve actual native passive link annotations as read-only protected
// geometry in the ordinary draft Preview lane. No annotation is removed,
// followed, translated, or granted source/paint/Save authority.
const own=(x,k)=>Object.getOwnPropertyDescriptor(x??{},k)?.value;
const rectangle=x=>Array.isArray(x)&&x.length===4&&x.every(Number.isFinite)&&x[0]<x[2]&&x[1]<x[3];
const overlaps=(a,b)=>a[0]<b[2]&&a[2]>b[0]&&a[1]<b[3]&&a[3]>b[1];
function captureAppearanceFreeLinkScopes(annotations,page,allowedFlags){
 try{
  if(!Array.isArray(annotations)||annotations.length>32||!rectangle(page))return null;
  const originalPage=page.slice(),scopes=[];
  // Exact plain PDF.js annotation graph, including its bounded RGB byte
  // arrays. Typed color arrays are not admitted to generic source metadata.
  const records=[],active=new Set();let count=0;
  const visit=(x,depth=0)=>{
   if(x==null||typeof x==='string'||typeof x==='boolean'||typeof x==='number'&&Number.isFinite(x))return true;
   if(typeof x!=='object'||depth>10||++count>4096||active.has(x))return false;
   if(Object.getPrototypeOf(x)===Uint8ClampedArray.prototype){if(x.length!==3)return false;const bytes=Array.from(x);records.push(()=>Object.getPrototypeOf(x)===Uint8ClampedArray.prototype&&x.length===3&&bytes.every((n,i)=>x[i]===n));return true;}
   const array=Array.isArray(x),proto=Object.getPrototypeOf(x);if(proto!==(array?Array.prototype:Object.prototype)&&proto!==null)return false;
   const keys=Reflect.ownKeys(x);if(keys.some(k=>typeof k!=='string')||array&&(keys.length!==own(x,'length')+1||keys.some((k,i)=>k!==(i===own(x,'length')?'length':String(i)))))return false;
   active.add(x);const entries=keys.map(k=>{const d=Object.getOwnPropertyDescriptor(x,k);if(!d||!Object.hasOwn(d,'value')||!visit(d.value,depth+1))throw Error('annotation source');return [k,d.value];});active.delete(x);
   records.push(()=>Object.getPrototypeOf(x)===proto&&Reflect.ownKeys(x).length===entries.length&&entries.every(([k,v])=>{const d=Object.getOwnPropertyDescriptor(x,k);return !!d&&Object.hasOwn(d,'value')&&Object.is(d.value,v);}));return true;
  };
  const seen=new Set();for(const a of annotations){const rect=own(a,'rect'),border=own(a,'borderStyle'),id=own(a,'id');
   if(own(a,'annotationType')!==2||own(a,'subtype')!=='Link'||!allowedFlags.has(own(a,'annotationFlags'))||own(a,'hasAppearance')!==false||own(a,'hasOwnCanvas')!==false||own(a,'rotation')!==0||own(a,'isEditable')!==false||own(a,'oc')!==undefined||own(border,'width')!==0||typeof id!=='string'||!id||seen.has(id)||!rectangle(rect)||rect[0]<page[0]||rect[1]<page[1]||rect[2]>page[2]||rect[3]>page[3])return null;
   seen.add(id);scopes.push(Object.freeze(rect.slice()));
  }
  if(!visit(annotations))return null;Object.freeze(scopes);
  let valid=true;const current=()=>{try{return valid=valid&&page.length===4&&originalPage.every((x,i)=>page[i]===x)&&records.every(f=>f());}catch{return valid=false;}};
  const disjoint=ownerScopes=>current()&&Array.isArray(ownerScopes)&&ownerScopes.every(x=>rectangle(x)&&!scopes.some(a=>overlaps(a,x)))&&current();
  return current()?Object.freeze({scopes,current,disjoint}):null;
 }catch{return null;}
}

export function capturePassivePreviewLinkScopes(annotations,page){return captureAppearanceFreeLinkScopes(annotations,page,new Set([0]));}

// An existing source-proven printed navigation owner is a protected native
// rectangle, not a global ordinary page failure. Reuse its authentic source
// witness and exact full annotation graph, and never authorize painting over
// the rect or change the strict passive route used by other callers.
export function captureOrdinarySourceLinkScopes(annotations,page,rawItems){
 try{
  if(!Array.isArray(annotations))return null;
  const printed=annotations.filter(a=>own(a,'annotationFlags')===4);
  if(!printed.length)return capturePassivePreviewLinkScopes(annotations,page);
  const source=captureOrdinaryUnpaintedLinkSource(printed,page,rawItems);
  const geometry=source?.current()&&captureAppearanceFreeLinkScopes(annotations,page,new Set([0,4]));
  if(!geometry?.current()||!source.current())return null;
  const current=()=>geometry.current()&&source.current();
  const disjoint=scopes=>current()&&geometry.disjoint(scopes)&&current();
  return Object.freeze({scopes:geometry.scopes,current,disjoint,sourceOnly:true,paintAuthority:false,saveAuthority:false});
 }catch{return null;}
}

// Ordinary graphic SOURCE census only: flags=4 links with no independent
// appearance can be accounted for as protected navigation over real native
// text. This never grants placement or changes the strict passive-link
// proof above. The catalogue must independently match the exact page and
// link graph; unrelated links/unknown actions are held.
export function captureOrdinaryUnpaintedLinkSource(annotations,page,rawItems){
 try{
  if(!Array.isArray(annotations)||!annotations.length||annotations.length>32||!rectangle(page)||!Array.isArray(rawItems))return null;
  const allowed=new Set(['annotationType','annotationFlags','borderStyle','color','backgroundColor','borderColor','rotation','contentsObj','hasAppearance','id','modificationDate','rect','subtype','hasOwnCanvas','noRotate','noHTML','isEditable','structParent','url','unsafeUrl','overlaidText','dest','oc']);
  const normalized=s=>s.normalize('NFC').replace(/\s+/gu,'');
  const project=()=>{
   const seen=new Set(),rows=[];
   for(const a of annotations){const rect=own(a,'rect'),border=own(a,'borderStyle'),id=own(a,'id'),uri=own(a,'url'),dest=own(a,'dest'),text=own(a,'overlaidText');
    if(!a||Reflect.ownKeys(a).some(k=>typeof k!=='string'||!allowed.has(k)||!Object.hasOwn(Object.getOwnPropertyDescriptor(a,k),'value'))||own(a,'annotationType')!==2||own(a,'subtype')!=='Link'||own(a,'annotationFlags')!==4||own(a,'hasAppearance')!==false||own(a,'hasOwnCanvas')!==false||own(a,'rotation')!==0||own(a,'isEditable')!==false||own(a,'oc')!==undefined||own(a,'noHTML')!==false||own(a,'noRotate')!==false||own(a,'contentsObj')?.str!==''||own(border,'width')!==0||typeof id!=='string'||!id||seen.has(id)||!rectangle(rect)||rect[0]<page[0]||rect[1]<page[1]||rect[2]>page[2]||rect[3]>page[3]||typeof text!=='string'||!normalized(text)||text.length>2000)return null;
    let target;if(typeof uri==='string'&&dest===undefined&&own(a,'unsafeUrl')===uri){const u=new URL(uri);if(!['http:','https:'].includes(u.protocol)||u.username||u.password||!u.hostname||u.search||u.hash)return null;target=['uri',uri];}
    else if(uri===undefined&&own(a,'unsafeUrl')===undefined&&Array.isArray(dest)&&dest.length===5&&Number.isSafeInteger(dest[0]?.num)&&dest[0].num>0&&Number.isSafeInteger(dest[0]?.gen)&&dest[0].gen>=0&&dest[1]?.name==='XYZ'&&Reflect.ownKeys(dest[0]).length===2&&Reflect.ownKeys(dest[1]).length===1&&dest.slice(2).every(n=>n===null||Number.isFinite(n)))target=['internal-xyz',dest[0].num,dest[0].gen,...dest.slice(2)];
    else return null;
    const [l,b,r,t]=rect,indices=rawItems.flatMap((x,i)=>typeof x?.str==='string'&&x.str.trim()&&Array.isArray(x.transform)&&x.transform.length===6&&x.transform.every(Number.isFinite)&&Number.isFinite(x.width)&&Number.isFinite(x.height)&&x.transform[4]+x.width/2>=l&&x.transform[4]+x.width/2<=r&&x.transform[5]+x.height/2>=b&&x.transform[5]+x.height/2<=t?[i]:[]);
    if(!indices.length||normalized(indices.map(i=>rawItems[i].str).join(''))!==normalized(text))return null;
    seen.add(id);rows.push([id,rect.slice(),target,own(a,'structParent'),boundedSourceSHA256(text),indices,indices.map(i=>{const x=rawItems[i];return [boundedSourceSHA256(x.str),x.transform.slice(),x.width,x.height];})]);
   }
   return rows;
  };
  const pageStamp=JSON.stringify(page),rows=project(),stamp=rows&&JSON.stringify(rows),linkSHA=stamp&&boundedSourceSHA256(stamp);if(!linkSHA)return null;
  let valid=true;const current=()=>{try{return valid=valid&&JSON.stringify(page)===pageStamp&&JSON.stringify(project())===stamp;}catch{return valid=false;}};
  return current()?Object.freeze({linkSHA,linkCount:rows.length,current,sourceOnly:true,paintAuthority:false,saveAuthority:false}):null;
 }catch{return null;}
}
