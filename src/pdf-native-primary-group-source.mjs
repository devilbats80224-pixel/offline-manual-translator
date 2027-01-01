// Original-byte, same-page canonical primary group proof. A complete reading
// can own several native units/lines; never assign a joined translation to a
// guessed constituent. This adapter returns source-only omission/style inputs,
// not an authenticated worker receipt, canvas paint or Save authority.
import {atomicSourceProtectedGeometry} from './pdf-native-atomic-removal-proof.mjs';
import {extractNativePdfPageText} from './native-page-text.mjs';
import {nativeItemOwnershipForPage} from './native-item-ownership.mjs';
import {preparePublicReconstructedBodyReading,readPublicReconstructedBodyReading,sealPublicReconstructedBodyDocument,readPublicReconstructedPrimaryGroups} from './public-reconstructed-body-reading.mjs';
import {prepareAtomicPrimarySourceOmission,prepareAtomicPrimaryVisibilityVariants} from './pdf-native-scoped-omission.mjs';
import {boundedSourceSHA256 as textSHA} from './bounded-source-sha.mjs';
import {translationIssues} from './translation-quality.mjs';
import {printedNumericInvariant} from './printed-literal-policy.mjs';
import {admitsDomainSentence} from './domain-candidate-admission.mjs';
const sha=async bytes=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),x=>x.toString(16).padStart(2,'0')).join('');
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b),hash=x=>typeof x==='string'&&/^[a-f0-9]{64}$/u.test(x);
const finite=x=>typeof x==='number'&&Number.isFinite(x)&&Math.abs(x)<16384;
const plain=(x,keys)=>x&&Object.getPrototypeOf(x)===Object.prototype&&Reflect.ownKeys(x).length===keys.length&&keys.every(k=>Object.hasOwn(x,k)&&Object.hasOwn(Object.getOwnPropertyDescriptor(x,k),'value'));
const dense=(x,min,max)=>Array.isArray(x)&&Object.getPrototypeOf(x)===Array.prototype&&x.length>=min&&x.length<=max&&Reflect.ownKeys(x).length===x.length+1&&Array.from({length:x.length},(_,i)=>Object.getOwnPropertyDescriptor(x,String(i))).every(d=>d&&Object.hasOwn(d,'value'));
function requestSnapshot(r){
 if(!plain(r,['pageNumber','view','rows'])||!Number.isSafeInteger(r.pageNumber)||r.pageNumber<1||!dense(r.view,4,4)||!r.view.every(finite)||!dense(r.rows,2,4))return null;
 const rows=[];
 for(const x of r.rows){
  if(!plain(x,['rowIndex','original','localized','boxes'])||!Number.isSafeInteger(x.rowIndex)||x.rowIndex<0||x.rowIndex>249||rows.length&&x.rowIndex!==rows.at(-1).rowIndex+1||
    typeof x.original!=='string'||x.original.length>240||typeof x.localized!=='string'||x.localized.length>96||!dense(x.boxes,1,3))return null;
  const boxes=[];for(const b of x.boxes){if(!plain(b,['x','y','w','h'])||![b.x,b.y,b.w,b.h,b.x+b.w,b.y+b.h].every(finite)||b.w<=0||b.h<8||b.h>18)return null;boxes.push({x:b.x,y:b.y,w:b.w,h:b.h});}
  rows.push({rowIndex:x.rowIndex,original:x.original,localized:x.localized,boxes});
 }
 return {pageNumber:r.pageNumber,view:r.view.slice(),rows};
}
const typedLength=Object.getOwnPropertyDescriptor(Object.getPrototypeOf(Uint8Array.prototype),'length').get;
const plainSourceBytes=v=>v instanceof Uint8Array&&Object.getPrototypeOf(v)===Uint8Array.prototype&&ArrayBuffer.isView(v)&&
 !['length','byteLength','byteOffset','buffer','slice','constructor'].some(k=>Object.hasOwn(v,k));
const exactSourceBytes=(v,copy)=>plainSourceBytes(v)&&typedLength.call(v)===typedLength.call(copy)&&Uint8Array.prototype.every.call(copy,(n,i)=>v[i]===n);
const scope=b=>[b.x,b.y-b.h*.22,b.x+b.w,b.y+b.h*.88];
const overlaps=(a,b)=>Math.min(a[2],b[2])>Math.max(a[0],b[0])&&Math.min(a[3],b[3])>Math.max(a[1],b[1]);
const inside=(a,b)=>a[0]>=b[0]&&a[1]>=b[1]&&a[2]<=b[2]&&a[3]<=b[3];
const boldAtom=/^[A-Za-z0-9][A-Za-z0-9 \u2013-]{1,63}$/u;
const literalOffsets=(text,atom)=>{
 const out=[];for(let i=text.indexOf(atom);i>=0;i=text.indexOf(atom,i+1))if(!/[A-Za-z0-9_-]/u.test(text[i-1]??'')&&!/[A-Za-z0-9_-]/u.test(text[i+atom.length]??''))out.push(i);
 return out;
};
// Source style maps only the exact preserved printed bold atoms. Unknown
// emphasized prose, duplicate/reordered tokens or another face stays held.
function projectedStyle(member,styles,raw){
 const all=styles.flat(),families=new Set(all.map(x=>x.style.font.replace(/^[A-Z]{6}\+/u,'').replace(/-(?:Roman|Regular|Bold)$/u,'')));
 if(!all.length||families.size!==1||all.some(x=>x.style.ink!=='#000000'||x.style.italic||typeof x.style.bold!=='boolean')||!all.some(x=>x.style.bold)||!all.some(x=>!x.style.bold)||new Set(all.filter(x=>x.style.bold).map(x=>x.style.font)).size!==1||new Set(all.filter(x=>!x.style.bold).map(x=>x.style.font)).size!==1)return null;
 const spans=[];
 for(const x of all.filter(x=>x.style.bold)){
  const matched=raw.filter(t=>textSHA(t.trim())===x.sourceSHA);if(matched.length!==1)return null;
  const atom=matched[0].trim();if(!boldAtom.test(atom)||literalOffsets(member.original,atom).length!==1)return null;
  const offsets=literalOffsets(member.localized,atom);if(offsets.length!==1)return null;
  const start=offsets[0],end=start+atom.length;if(spans.length&&start<spans.at(-1).end)return null;
  spans.push({start,end,bold:true,italic:false,sourceSHA:x.sourceSHA});
 }
 return {base:{bold:false,italic:false,ink:'#000000'},spans};
}
const sourcePlans=new WeakMap();
const freezeData=x=>{if(x&&typeof x==='object'&&!ArrayBuffer.isView(x)){for(const v of Object.values(x))freezeData(v);Object.freeze(x);}return x;};
export function atomicPrimaryNativeSourceCurrent(plan){
 const r=sourcePlans.get(plan);if(!r||!r.valid)return false;
 try{r.valid=Boolean(r.current()&&exactSourceBytes(plan.omitted.bytes,r.bytes));return r.valid;}
 catch{r.valid=false;return false;}
}
export async function prepareAtomicPrimaryNativeSource({source,sourceSha,request,open,OPS,signal}={}){
 let task;
 try{
  if(signal?.aborted||!hash(sourceSha)||!plainSourceBytes(source)||typedLength.call(source)<1||typedLength.call(source)>8*1024*1024||typeof open!=='function'||!OPS)return null;
  const selected=requestSnapshot(request);if(!selected)return null;
  const refs=()=>[request.view,request.rows,...request.rows.flatMap(r=>[r,r.boxes,...r.boxes])];
  const originalRefs=refs(),sealed=new Uint8Array(source),current=()=>!signal?.aborted&&same(requestSnapshot(request),selected)&&refs().every((v,i)=>v===originalRefs[i])&&exactSourceBytes(source,sealed);
  if(await sha(sealed)!==sourceSha||!current())return null;
  task=open(sealed.slice(),{fontExtraProperties:true});const pdf=await task.promise;if(!current()||!Number.isSafeInteger(pdf.numPages)||selected.pageNumber>pdf.numPages)return null;
  const p=await pdf.getPage(selected.pageNumber);if(!current()||p.rotate!==0||!same(p.view,selected.view)||!same(await p.getAnnotations({intent:'any'}),[]))return null;
  const raw=await p.getTextContent();if(!current())return null;
  const {section}=await extractNativePdfPageText({pg:p,raw,view:p.getViewport({scale:1}),p:selected.pageNumber,OPS});if(!current())return null;
  const sections=Array.from({length:pdf.numPages},(_,i)=>({p:i+1}));sections[selected.pageNumber-1]=section;
  const token=await preparePublicReconstructedBodyReading({source:sealed,edition:sourceSha,pageCount:pdf.numPages,raw,section,sections});
  if(!current()||!sealPublicReconstructedBodyDocument(token,sections))return null;
  const proof=readPublicReconstructedBodyReading(token),groups=readPublicReconstructedPrimaryGroups(proof,{edition:sourceSha,section,sections});
  const indices=selected.rows.map(r=>r.rowIndex),matched=groups?.filter(g=>same(g.rows.map(r=>r.index),indices));
  if(matched?.length!==1||matched[0].rows.some(r=>r.literal!==false))return null;
  const group=matched[0],owner=nativeItemOwnershipForPage(section),targets=[],members=[];
  for(const [i,r] of selected.rows.entries()){
   const canonical=group.rows[i],u=section.units[r.rowIndex],items=owner?.rows[r.rowIndex];
   if(!items||items.sourceSHA!==canonical.sourceSHA||textSHA(r.original)!==canonical.sourceSHA||textSHA(r.localized)!==canonical.targetSHA||r.localized!==canonical.target||r.original!==u?.text||u.orig!==r.original||
     translationIssues(r.original,r.localized,true).length||!printedNumericInvariant(r.original,r.localized).exact||!admitsDomainSentence(r.original,r.localized)||
     u.boxes.length!==r.boxes.length||items.lineItemSHAs.length!==r.boxes.length||u.boxes.some((b,j)=>b.noOverlay||!same([b.x,b.y,b.w,b.h],Object.values(r.boxes[j]))))return null;
   const scopes=u.boxes.map(scope);if(scopes.some(q=>!inside(q,p.view)))return null;
   const start=targets.length;for(const [j,b] of u.boxes.entries())targets.push({scope:scopes[j],original:b.text});
   members.push({row:r,canonical,items,scopes,start,end:targets.length});
  }
  const all=targets.map(t=>t.scope),ownerItems=members.flatMap(m=>m.items.indices);
  if(ownerItems.some((n,i)=>i>0&&n<=ownerItems[i-1])||all.some((a,i)=>all.some((b,j)=>i!==j&&overlaps(a,b)))||
     section.units.some((u,i)=>!indices.includes(i)&&u.boxes.some(b=>![b.x,b.y,b.w,b.h].every(finite)||b.w<=0||b.h<=0||all.some(q=>overlaps(scope(b),q)))))return null;
  if(!current())return null;
  const omitted=await prepareAtomicPrimarySourceOmission({source:sealed,sourceSha,open,OPS,pageNumber:selected.pageNumber,displayRotation:0,targets});
  if(!current()||!omitted||omitted.binding.sourceSha!==sourceSha||!same(omitted.binding.scopes,all)||omitted.binding.sourceOnly!==true||omitted.binding.paintAuthority!==false||!omitted.binding.soleOverprintModeResourceClosure||
     omitted.binding.sourceStyles?.length!==targets.length||await sha(omitted.bytes)!==omitted.binding.sha||!current())return null;
  const mapped=[];
  for(const m of members){
   const style=projectedStyle(m.row,omitted.binding.sourceStyles.slice(m.start,m.end),m.items.indices.map(n=>raw.items[n].str));if(!style)return null;
   mapped.push({rowIndex:m.row.rowIndex,sourceSHA:m.canonical.sourceSHA,targetSHA:m.canonical.targetSHA,target:m.row.localized,scopes:m.scopes,placements:m.row.boxes.map(b=>({x:b.x,y:b.y,size:b.h})),...style});
  }
  const protectedSource=atomicSourceProtectedGeometry(raw,new Set(ownerItems),await p.getOperatorList(),p.view,OPS);
  if(!current())return null;
  await task.destroy();task=null;if(!current())return null;
  const plan=freezeData({omitted,members:mapped,protectedSource,sourceOnly:true,paintAuthority:false,visualAccepted:false});sourcePlans.set(plan,{current,bytes:omitted.bytes.slice(),valid:true});return plan;
 }catch{return null;}finally{await task?.destroy().catch(()=>{});}
}

// Only an already-minted, currently valid exact source plan can request
// the original-glyph visibility derivatives. This is source-only and one
// use; no host/worker or ordinary paint authorization is returned.
const sourceVisibilityProofs=new WeakMap();
export function atomicPrimaryNativeSourceVisibilityCurrent(plan,result){
 const r=sourceVisibilityProofs.get(result);if(!r||!r.valid||r.plan!==plan)return false;
 try{
  r.valid=Boolean(atomicPrimaryNativeSourceCurrent(plan)&&r.live()&&result.variants.length===r.bytes.length&&result.variants.every((v,i)=>exactSourceBytes(v.bytes,r.bytes[i])));return r.valid;
 }catch{r.valid=false;return false;}
}
export async function prepareAtomicPrimaryNativeSourceVisibility(plan,{open,OPS,signal,current}={}){
 const live=()=>!signal?.aborted&&typeof current==='function'&&current()===true&&atomicPrimaryNativeSourceCurrent(plan);
 try{
  if(!live())return null;
  const result=await prepareAtomicPrimaryVisibilityVariants(plan.omitted,{open,OPS,signal,current:live});
  if(!live()||result?.sourceOnly!==true||result.paintAuthority!==false)return null;
  freezeData(result);sourceVisibilityProofs.set(result,{plan,live,bytes:result.variants.map(v=>v.bytes.slice()),valid:true});
  return atomicPrimaryNativeSourceVisibilityCurrent(plan,result)?result:null;
 }catch{return null;}
}
