// Preserve actual native passive link annotations as read-only protected
// geometry in the ordinary draft Preview lane. No annotation is removed,
// followed, translated, or granted source/paint/Save authority.
const own=(x,k)=>Object.getOwnPropertyDescriptor(x??{},k)?.value;
const rectangle=x=>Array.isArray(x)&&x.length===4&&x.every(Number.isFinite)&&x[0]<x[2]&&x[1]<x[3];
const overlaps=(a,b)=>a[0]<b[2]&&a[2]>b[0]&&a[1]<b[3]&&a[3]>b[1];
export function capturePassivePreviewLinkScopes(annotations,page){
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
   if(own(a,'annotationType')!==2||own(a,'subtype')!=='Link'||own(a,'annotationFlags')!==0||own(a,'hasAppearance')!==false||own(a,'hasOwnCanvas')!==false||own(a,'rotation')!==0||own(a,'isEditable')!==false||own(a,'oc')!==undefined||own(border,'width')!==0||typeof id!=='string'||!id||seen.has(id)||!rectangle(rect)||rect[0]<page[0]||rect[1]<page[1]||rect[2]>page[2]||rect[3]>page[3])return null;
   seen.add(id);scopes.push(Object.freeze(rect.slice()));
  }
  if(!visit(annotations))return null;Object.freeze(scopes);
  let valid=true;const current=()=>{try{return valid=valid&&page.length===4&&originalPage.every((x,i)=>page[i]===x)&&records.every(f=>f());}catch{return valid=false;}};
  const disjoint=ownerScopes=>current()&&Array.isArray(ownerScopes)&&ownerScopes.every(x=>rectangle(x)&&!scopes.some(a=>overlaps(a,x)))&&current();
  return current()?Object.freeze({scopes,current,disjoint}):null;
 }catch{return null;}
}
