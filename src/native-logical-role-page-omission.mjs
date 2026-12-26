// Separate source-only bounded page-stream transaction. The full-file 8 MiB
// ordinary omission/worker limit is unchanged. Independently verify the
// larger immutable original for resource preservation, decode only this
// selected page under the existing content/slot budgets, then prove exact
// native omission. No foreground paint, export or automatic memory grant.
import {PDFDocument,PDFName,PDFArray,PDFRef,PDFRawStream} from 'pdf-lib';
import {reviewedLogicalRolePins,reviewedLogicalRoleTargets} from './logical-role-source-pins.mjs';
import {extractNativePdfPageText} from './native-page-text.mjs';
import {sourceInkFont} from './native-artwork-source.mjs';
import {readRetainedNativeUltraSolvBom} from './supply-labels.mjs';
import {nativeItemOwnershipForPage} from './native-item-ownership.mjs';
import {recoverNativeDamagedLigatureSource} from './native-damaged-ligature-source.mjs';
import {reviewedLogicalRoleGeometryCensus} from './native-logical-role-clip-geometry.mjs';
import {readBoundedNativeContentStream} from './pdf-native-resource-witness.mjs';
import {captureBoundedNativeLogicalOmissionTranscript,captureBoundedNativeLogicalStyleTranscript} from './pdf-native-scoped-omission.mjs';
import {proveBoundedNativePageGraphPreservation} from './native-original-resource-preservation.mjs';
import {tokenize,quotedShowOps} from './pdf-native-row-span-pilot.mjs';
import {boundedSourceSHA256 as sha} from './bounded-source-sha.mjs';
const N=PDFName.of,utf=new TextEncoder(),same=(a,b)=>JSON.stringify(a)===JSON.stringify(b),raw=b=>Array.from(b,c=>String.fromCharCode(c)).join(''),bytes=s=>Uint8Array.from(s,c=>c.charCodeAt(0));
const hash=async b=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',b)),x=>x.toString(16).padStart(2,'0')).join('');
const normal=s=>s.normalize('NFC').replace(/\s/gu,''),inside=(a,b,e=0)=>a[0]>=b[0]-e&&a[1]>=b[1]-e&&a[2]<=b[2]+e&&a[3]<=b[3]+e;
const plainBytes=v=>v instanceof Uint8Array&&Object.getPrototypeOf(v)===Uint8Array.prototype&&!['length','buffer','byteLength','byteOffset','slice','constructor'].some(k=>Object.hasOwn(v,k))&&v.buffer instanceof ArrayBuffer&&v.buffer.resizable!==true;
const equalBytes=(a,b)=>plainBytes(a)&&a.length===b.length&&Uint8Array.prototype.every.call(b,(v,i)=>a[i]===v);
const dense=a=>Array.isArray(a)&&Object.getPrototypeOf(a)===Array.prototype&&Reflect.ownKeys(a).length===a.length+1&&Array.from({length:a.length},(_,i)=>Object.hasOwn(Object.getOwnPropertyDescriptor(a,String(i))??{},'value')).every(Boolean);
const MAX_CONTENT=65536,MAX_SLOTS=192,MAX_SOURCE=16*1024*1024;
async function content(doc,pageNumber){
 const leaf=doc.getPage(pageNumber-1).node,value=leaf.get(N('Contents')),resolved=value instanceof PDFRef?doc.context.lookup(value):value,refs=resolved instanceof PDFArray?resolved.asArray():[value];
 if(!refs.length||refs.length>8||refs.some(r=>!(r instanceof PDFRef)||!(doc.context.lookup(r) instanceof PDFRawStream))||new Set(refs.map(String)).size!==refs.length)return null;
 let length=0;const parts=[];
 for(const ref of refs){const b=await readBoundedNativeContentStream(doc.context.lookup(ref));if(!b||length+b.length>MAX_CONTENT)return null;parts.push({ref,offset:length,length:b.length,text:raw(b)});length+=b.length;}
 return {leaf,value,resolved,refs,parts,text:parts.map(p=>p.text).join('')};
}
async function stage({sealed,pageNumber,expectedText,edits,sourceSha,live}){
 if(!live())return null;
 const doc=await PDFDocument.load(sealed,{updateMetadata:false,throwOnInvalidObject:true}),c=await content(doc,pageNumber);
 if(!c||c.text!==expectedText||!live())return null;
 const sorted=edits.slice().sort((a,b)=>a.from-b.from),byPart=new Map();
 for(const [i,e] of sorted.entries()){
  if(!Number.isSafeInteger(e.from)||!Number.isSafeInteger(e.to)||e.from<0||e.to<=e.from||e.to>c.text.length||i&&sorted[i-1].to>e.from||typeof e.value!=='string'||!e.value.length)return null;
  const parts=c.parts.flatMap((p,k)=>{const start=Math.max(e.from,p.offset),end=Math.min(e.to,p.offset+p.length);return start<end?[{k,from:start-p.offset,to:end-p.offset}]:[];});
  if(!parts.length||parts.length>2||parts.reduce((n,p)=>n+p.to-p.from,0)!==e.to-e.from)return null;
  for(const [j,p] of parts.entries()){const list=byPart.get(p.k)??[];list.push({...p,value:j===0?e.value:''});byPart.set(p.k,list);}
 }
 let expected=c.text;for(const e of sorted.toReversed())expected=expected.slice(0,e.from)+e.value+expected.slice(e.to);
 if(expected.length>MAX_CONTENT)return null;
 const refs=c.refs.slice();
 for(const [k,partEdits] of byPart){let t=c.parts[k].text;for(const e of partEdits.sort((a,b)=>b.from-a.from))t=t.slice(0,e.from)+e.value+t.slice(e.to);if(!t.length||t.length>MAX_CONTENT)return null;refs[k]=doc.context.register(doc.context.flateStream(bytes(t)));}
 c.leaf.set(N('Contents'),c.resolved instanceof PDFArray?(c.value instanceof PDFRef?doc.context.register(doc.context.obj(refs)):doc.context.obj(refs)):refs[0]);
 const result=await doc.save({useObjectStreams:false});if(!live())return null;
 const reopened=await PDFDocument.load(result,{updateMetadata:false,throwOnInvalidObject:true}),check=await content(reopened,pageNumber);
 if(!check||check.text!==expected||!live())return null;
 const preservation=await proveBoundedNativePageGraphPreservation({source:sealed,sourceSha,candidate:result,selectedPage:pageNumber,current:live});
 return preservation?.selectedContentReferencesChanged===byPart.size&&live()?{bytes:result,preservation}:null;
}
async function inspect(open,OPS,source,pageNumber,withSource=false){
 let task;
 try{
  task=open(source.slice());const pdf=await task.promise,page=await pdf.getPage(pageNumber),list=await page.getOperatorList(),raw=await page.getTextContent(),transcript=captureBoundedNativeLogicalOmissionTranscript(page,list,OPS);
  if(!transcript||list.fnArray.length>6000||pdf.numPages>24||raw.items.length>1500)return null;
  const items=raw.items.filter(x=>typeof x.str==='string').map(x=>[x.str,x.transform,x.width,x.height]);
  if(!withSource)return {transcript,items,view:page.view,rotation:page.rotate,pages:pdf.numPages};
  const {section}=await extractNativePdfPageText({pg:page,raw,view:page.getViewport({scale:1}),p:pageNumber,OPS}),annotations=await page.getAnnotations({intent:'any'});
  const owners=nativeItemOwnershipForPage(section)?.rows;
  if(!owners||annotationCountInvalid(annotations))return null;
  const pins=reviewedLogicalRolePins.filter(p=>p.page===pageNumber&&p.members.length===1&&p.edition===withSource.sourceSha&&withSource.ordinals.includes(p.ordinal)),targets=[];
  if(pins.length!==withSource.ordinals.length)return null;
  for(const pin of pins){
   const unit=section.units[pin.ordinal],owner=owners[pin.ordinal],m=pin.members[0];
   if(!unit||owner?.role!=='native-extraction-source-items-only'||unit.orig!==unit.text||sha(unit.orig)!==m.originalSourceSHA||owner.geometrySHA!==m.geometrySHA||!same(owner.indices,m.rawIndices)||
      !same(unit.boxes.map(b=>[b.x,b.y,b.w,b.h,b.noOverlay===true]),m.boxes))return null;
   const proof=recoverNativeDamagedLigatureSource({section,unit,raw,list,OPS,resolveFont:id=>page.commonObjs.get(id),resolvePath:(f,c)=>page.commonObjs.get(f.loadedName+'_path_'+c)?.path});
   if(!proof||sha(proof.source)!==m.logicalSourceSHA||!same([...new Set(proof.occurrences.map(x=>x.rawIndex))],pin.proofRawIndices)||!same([...new Set(proof.occurrences.map(x=>x.operator))],pin.operators))return null;
   const geometry=reviewedLogicalRoleGeometryCensus({section,raw,list,OPS,memberOrdinals:[pin.ordinal],annotationCount:annotations.length});
   if(!geometry||geometry.conflicts.length||geometry.scopes.length!==unit.boxes.length)return null;
   const target=reviewedLogicalRoleTargets[pin.targetSHA];if(typeof target!=='string'||sha(target)!==pin.targetSHA)return null;
   targets.push({ordinal:pin.ordinal,operatorIndices:pin.operators,rawIndices:owner.indices,target,targetSHA:pin.targetSHA,protectedSource:geometry.protectedSource,lines:unit.boxes.map((b,i)=>({original:b.text,scope:geometry.scopes[i],placement:{x:b.x,y:b.y,size:b.h}}))});
  }
  const pageSha=sha(JSON.stringify(section.units.map(u=>[u.text,u.boxes.map(b=>[b.x,b.y,b.w,b.h].map(n=>Math.round(n*1000))),u.boxes.map(b=>b.noOverlay===true)])));
  if(pins.some(p=>p.pageSHA!==pageSha))return null;
  return {transcript,items,view:page.view,rotation:page.rotate,pages:pdf.numPages,targets};
 }catch{return null;}finally{await task?.destroy().catch(()=>{});}
}
const annotationCountInvalid=a=>!Array.isArray(a)||a.length!==0;
const withoutIndex=({i,...r})=>r,proofs=new WeakMap();
export async function nativeLogicalRolePageOmissionCurrent(result,source){
 const r=proofs.get(result);if(!r||!r.valid||source!==r.source)return false;
 try{return r.valid=r.live()&&await hash(result.bytes)===result.binding.sha&&r.live();}catch{return r.valid=false;}
}
export async function prepareReviewedLogicalRolePageOmission({source,sourceSha,pageNumber,ordinals,open,OPS,current=()=>false}={}){
 try{
  if(!plainBytes(source)||source.length<1||source.length>MAX_SOURCE||!/^[a-f0-9]{64}$/u.test(sourceSha??'')||!Number.isSafeInteger(pageNumber)||pageNumber<1||pageNumber>24||!dense(ordinals)||!ordinals.length||ordinals.length>4||ordinals.some((n,i)=>!Number.isSafeInteger(n)||n<0||i&&n<=ordinals[i-1])||typeof open!=='function'||!OPS||typeof current!=='function')return null;
  const sealed=source.slice(),selectedOrdinals=ordinals.slice();let valid=true;
  const live=()=>{try{return valid=valid&&current()===true&&equalBytes(source,sealed)&&dense(ordinals)&&same(ordinals,selectedOrdinals);}catch{return valid=false;}};
  if(!live()||await hash(sealed)!==sourceSha||!live())return null;
  const pdf=await PDFDocument.load(sealed,{updateMetadata:false,throwOnInvalidObject:true}),c=await content(pdf,pageNumber);if(!c||!live())return null;
  const tokens=tokenize(c.text),slots=tokens&&quotedShowOps(tokens);if(!slots?.length||slots.length>MAX_SLOTS||tokens.some(t=>["'",'"','Tr'].includes(t.word)))return null;
  const before=await inspect(open,OPS,sealed,pageNumber,{sourceSha,ordinals:selectedOrdinals});if(!before||!live()||before.rotation!==0||before.transcript.modes.length||before.transcript.out.length!==slots.length)return null;
  const out=before.transcript.out,string=normal(before.items.map(x=>x[0]).join('')),runText=normal(out.map(r=>r.text).join('')),selected=[],ranges=[],selectedRaw=new Set(),selectedGroups=[];
  for(const target of before.targets){
   const groupOperators=[],lineOperators=[];
   for(const line of target.lines){
    const needle=normal(line.original),matches=[];if(needle.length<2||line.original.length>300||!inside(line.scope,before.view))return null;
    for(let start=0;start<out.length;start++){
     if(!normal(out[start].text)||!out[start].eligible||!inside(out[start].bounds,line.scope,.25))continue;
     let reading='';const group=[];
     for(let j=start;j<Math.min(out.length,start+24);j++){
      const r=out[j],part=normal(r.text);if(!part)continue;
      if(!r.eligible||!inside(r.bounds,line.scope,.25))break;reading+=part;group.push(j);
      if(reading===needle){matches.push(group);break;}if(!needle.startsWith(reading))break;
     }
    }
    if(matches.length!==1)return null;const g=matches[0];
    if(g.some(i=>selected.includes(i))||out.some((r,i)=>!g.includes(i)&&normal(r.text)&&inside(r.bounds,line.scope,.25)))return null;
    const scoped=normal(out.slice(0,g[0]).map(r=>r.text).join('')).length,offset=runText===string&&string.slice(scoped,scoped+needle.length)===needle?scoped:string.split(needle).length===2?string.indexOf(needle):-1;
    if(offset<0)return null;ranges.push([offset,offset+needle.length]);selected.push(...g);groupOperators.push(...g.map(i=>out[i].i));lineOperators.push(g.map(i=>out[i].i));
   }
   if(!target.operatorIndices.every(i=>groupOperators.includes(i))||target.rawIndices.some(i=>selectedRaw.has(i)))return null;
   for(const i of target.rawIndices)selectedRaw.add(i);selectedGroups.push(groupOperators);target.lineOperators=lineOperators;
  }
  selected.sort((a,b)=>a-b);ranges.sort((a,b)=>a[0]-b[0]);if(ranges.some((r,i)=>i&&r[0]<ranges[i-1][1]))return null;
  let expectedText=string;for(const [a,b] of ranges.toReversed())expectedText=expectedText.slice(0,a)+expectedText.slice(b);
  const probe=await stage({sealed,pageNumber,expectedText:c.text,sourceSha,live,edits:selected.map(i=>({from:slots[i].from,to:slots[i].from+1,value:' 3 Tr 0 Tr '+c.text[slots[i].from]}))});
  if(!probe||!live())return null;const attested=await inspect(open,OPS,probe.bytes,pageNumber);
  if(!attested||!live()||!same(before.items,attested.items)||!same(before.view,attested.view)||before.pages!==attested.pages||before.rotation!==attested.rotation||
    !same(attested.transcript.out.map(withoutIndex),out.map(withoutIndex))||!same(attested.transcript.modes,selected.flatMap(i=>[[attested.transcript.out[i].i-2,3],[attested.transcript.out[i].i-1,0]])))return null;
  const omission=await stage({sealed,pageNumber,expectedText:c.text,sourceSha,live,edits:selected.map(i=>({from:slots[i].from,to:slots[i].to,value:'['+(-out[i].units).toFixed(9)+'] TJ'}))});
  if(!omission||!live())return null;const after=await inspect(open,OPS,omission.bytes,pageNumber);
  if(!after||!live()||after.pages!==before.pages||!same(after.view,before.view)||after.rotation!==before.rotation||after.transcript.modes.length||
    normal(after.items.map(x=>x[0]).join(''))!==expectedText||!same(after.transcript.out.filter(r=>r.text).map(withoutIndex),out.filter((r,i)=>r.text&&!selected.includes(i)).map(withoutIndex)))return null;
  const result=Object.freeze({bytes:omission.bytes,binding:Object.freeze({sourceSha,pageNumber,sha:omission.preservation.candidateSHA,ordinals:Object.freeze(selectedOrdinals),operators:selected.length,operatorGroups:Object.freeze(selectedGroups.map(Object.freeze)),slotCount:slots.length,decodedBytes:c.text.length,probeSHA:probe.preservation.candidateSHA,originalGraphSHA:omission.preservation.originalGraphSHA,originalRefs:omission.preservation.originalRefs,originalStreamBytes:omission.preservation.originalStreamBytes,nonselectedPages:omission.preservation.nonselectedPages,sourceOnly:true,paintAuthority:false,physicalAcceptance:'held',selectedContentAcceptance:'native-source-omission-only'})});
  proofs.set(result,{source,live,valid:true,targets:before.targets});return result;
 }catch{return null;}
}

// Exact private omission capability, never raw source or caller-supplied
// target. Reopen original style for all selected show operators.
async function readPaintInputGroups(result,source,open,OPS){
 if(!await nativeLogicalRolePageOmissionCurrent(result,source))return null;
 const r=proofs.get(result);let task;
 try{
  task=open(source.slice(),{fontExtraProperties:true});const pdf=await task.promise,page=await pdf.getPage(result.binding.pageNumber),list=await page.getOperatorList(),transcript=captureBoundedNativeLogicalStyleTranscript(page,list,OPS);
  if(!transcript||transcript.modes.length)return null;
  const groups=r.targets.map(g=>({ordinal:g.ordinal,target:g.target,targetSHA:g.targetSHA,protectedSource:g.protectedSource.map(q=>q.slice()),lines:g.lines.map((l,i)=>{
   const records=g.lineOperators[i].map(index=>transcript.out.find(r=>r.i===index)),style=records[0]?.style;
   if(!style||typeof style.ink!=='string'||!/^#[0-9a-f]{6}$/u.test(style.ink)||records.some(r=>!r?.eligible||!r.style||!same(r.style,style))||
      typeof style.bold!=='boolean'||typeof style.italic!=='boolean')return null;
   return {scope:l.scope.slice(),placement:{...l.placement},ink:style.ink,traits:{bold:style.bold,italic:style.italic}};
  })}));
  return await nativeLogicalRolePageOmissionCurrent(result,source)?groups:null;
 }catch{return null;}finally{await task?.destroy().catch(()=>{});}
}

export async function classifyNativeLogicalRolePaintInputs(result,source,open,OPS){
 const groups=await readPaintInputGroups(result,source,open,OPS);
 if(!groups)return null;
 return {eligible:groups.filter(g=>g.lines.every(l=>l&&!l.traits.italic)).map(g=>g.ordinal),
  held:groups.filter(g=>g.lines.some(l=>!l||l.traits.italic)).map(g=>g.ordinal)};
}
export async function readNativeLogicalRolePaintInputs(result,source,open,OPS){
 const groups=await readPaintInputGroups(result,source,open,OPS);
 return groups?.every(g=>g.lines.every(Boolean))?groups:null;
}

// PDF.js may coalesce adjacent native shows into one raw text item. Prove
// an ordered exhaustive partition by exact text and actual item geometry,
// including only immediately adjacent native whitespace advances.
export function exactRetainedRawShowPartition(runs,owner,items){
 try{
  if(!Array.isArray(runs)||!runs.length||runs.length>24||!Array.isArray(owner?.indices)||!owner.indices.length||owner.indices.length>24||!Array.isArray(items))return false;
  let at=0,prev=-1,priorRight=-Infinity;for(const i of owner.indices){
   if(!Number.isSafeInteger(i)||i<=prev||i>=items.length)return false;prev=i;
   const item=items[i],t=item?.transform,needle=typeof item?.str==='string'?normal(item.str):'';
   if(!needle||!Array.isArray(t)||t.length!==6||!t.every(Number.isFinite)||t[1]!==0||t[2]!==0||t[0]<=0||t[3]<=0||!Number.isFinite(item.width)||item.width<=0||!Number.isFinite(item.height)||item.height<=0)return false;
   const q=[t[4],t[5]-item.height*.22,t[4]+item.width,t[5]+item.height*.88],left=q[0],right=q[2];
   for(const j of [i-1,i+1]){const n=items[j],v=n?.transform;if(typeof n?.str==='string'&&n.str.length>0&&!n.str.trim()&&Array.isArray(v)&&v.length===6&&v.every(Number.isFinite)&&v[1]===0&&v[2]===0&&Math.abs(v[5]-t[5])<=.25&&Number.isFinite(n.width)&&n.width>=0){if(v[0]<=0||v[3]<=0||n.width>Math.min(t[0],v[0])*[...n.str].length)continue;
    const l=j===i-1&&Math.abs(v[4]+n.width-left)<=.25&&v[4]<=left?v[4]:j===i+1&&Math.abs(v[4]-right)<=.25&&v[4]+n.width>=right?right:null;
    const r=j===i-1?left:v[4]+n.width;if(l===null||r<=l)continue;
    if(items.some((other,k)=>{if(k===i||k===j||!other?.str?.trim())return false;const z=other.transform;if(!Array.isArray(z)||z.length!==6||!z.every(Number.isFinite)||!Number.isFinite(other.width)||!Number.isFinite(other.height))return true;return Math.min(r,z[4]+other.width)>Math.max(l,z[4])&&Math.min(q[3],z[5]+other.height*.88)>Math.max(q[1],z[5]-other.height*.22);}))continue;
    q[0]=Math.min(q[0],l);q[2]=Math.max(q[2],r);}}
   let text='',count=0;
   while(at<runs.length&&text!==needle){const r=runs[at++],part=normal(r.text);if(!part||!r.eligible||!inside(r.bounds,q,.25)||r.bounds[0]<priorRight-.25)return false;priorRight=r.bounds[2];text+=part;count++;if(!needle.startsWith(text))return false;}
   if(!count||text!==needle)return false;
  }
  return at===runs.length;
 }catch{return false;}
}
// Use the same closed anchor grammar for initial host raster admission
// and the later source-omission plan. This is not physical ownership.
export const retainedLiteralAnchor=x=>typeof x==='string'&&/^(?:[•●]|\(\d+(?:[-–]\d+)?\)|[A-Z]{2,8}[-_]?\d[A-Z0-9-]{0,20})$/u.test(x);
function retainedShowMatch(out,expectedSource,owner,raw){
 const needle=normal(expectedSource),matches=[];
 for(let i=0;i<out.length;i++){if(!normal(out[i].text))continue;let text='',g=[];for(let j=i;j<Math.min(i+24,out.length);j++){const part=normal(out[j].text);if(!part)continue;if(!out[j].eligible)break;text+=part;g.push(j);if(text===needle){matches.push(g);break;}if(!needle.startsWith(text))break;}}
 if(matches.length!==1)return null;const indexes=matches[0],runs=indexes.map(i=>out[i]);
 return indexes.length===owner.indices.length||exactRetainedRawShowPartition(runs,owner,raw.items)?{indexes,runs}:null;
}
function exactRetainedBlackOperators(list,runs,OPS){
 const editable=runs.filter(r=>!retainedLiteralAnchor(r.text.trim()));
 return editable.length>0&&editable.length<runs.length&&editable.every(r=>sourceInkFont(list,[r.i],OPS)?.ink==='#000000');
}
// Pre-first-render only: verify the live original page's exact owned row
// and editable authored black shows, never convert a raster or authorize
// paint. The subsequent full source omission and physical proof still run.
export async function retainedBlackSourceInitialRaster({page,ordinal,expectedSource,target,ownerGeometrySHA,OPS,current=()=>false}={}){
 try{
  if(!current()||page?.rotate!==0||!Number.isSafeInteger(ordinal)||ordinal<0||!target||readRetainedNativeUltraSolvBom(expectedSource)!==target||!/^[a-f0-9]{64}$/u.test(ownerGeometrySHA??''))return false;
  const raw=await page.getTextContent(),list=await page.getOperatorList(),{section}=await extractNativePdfPageText({pg:page,raw,view:page.getViewport({scale:1}),p:page.pageNumber,OPS}),unit=section.units[ordinal],owner=nativeItemOwnershipForPage(section)?.rows[ordinal],transcript=captureBoundedNativeLogicalOmissionTranscript(page,list,OPS);
  const annotations=await page.getAnnotations({intent:'any'});
  if(!current()||!unit||unit.orig!==expectedSource||unit.text!==expectedSource||unit.boxes.length!==1||owner?.sourceSHA!==sha(expectedSource)||owner.geometrySHA!==ownerGeometrySHA||owner.role!=='native-extraction-source-items-only'||!transcript||transcript.modes.length||!Array.isArray(annotations)||annotations.length)return false;
  const match=retainedShowMatch(transcript.out,expectedSource,owner,raw);
  return !!match&&exactRetainedBlackOperators(list,match.runs,OPS)&&current();
 }catch{return false;}
}
// Exact original retained-literal source transaction; no paint grant.
export async function prepareRetainedNativeLiteralOmission({source,sourceSha,pageNumber,ordinal,expectedSource,target,open,OPS,current,measure,ownerGeometrySHA,onStage}={}){
 const stageNote=x=>{try{onStage?.(x);}catch{}};let task;try{
  const {planRetainedNativeLiteralGroups}=await import('./native-logical-role-physical-candidate.mjs'),{pdfVectorMarks}=await import('./pdf-style.mjs');
  if(!plainBytes(source)||source.length<1||source.length>MAX_SOURCE||!Number.isSafeInteger(pageNumber)||pageNumber<1||pageNumber>24||!Number.isSafeInteger(ordinal)||ordinal<0||typeof current!=='function'||typeof measure!=='function'||readRetainedNativeUltraSolvBom(expectedSource)!==target)return null;
  stageNote("source-bytes");const sealed=source.slice(),live=()=>current()===true&&equalBytes(source,sealed);if(!live()||await hash(sealed)!==sourceSha)return null;
  stageNote("source-content");const pdf=await PDFDocument.load(sealed,{updateMetadata:false,throwOnInvalidObject:true}),c=await content(pdf,pageNumber),slots=c&&quotedShowOps(tokenize(c.text));if(!slots?.length||slots.length>MAX_SLOTS)return null;
  stageNote("source-owner");task=open(sealed.slice());const p=await(await task.promise).getPage(pageNumber),raw=await p.getTextContent(),list=await p.getOperatorList(),{section}=await extractNativePdfPageText({pg:p,raw,view:p.getViewport({scale:1}),p:pageNumber,OPS}),unit=section.units[ordinal],owner=nativeItemOwnershipForPage(section)?.rows[ordinal],transcript=captureBoundedNativeLogicalOmissionTranscript(p,list,OPS);
  if(p.rotate!==0||!unit||unit.orig!==expectedSource||unit.text!==expectedSource||unit.boxes.length!==1||owner?.sourceSHA!==sha(expectedSource)||owner.geometrySHA!==ownerGeometrySHA||owner.role!=='native-extraction-source-items-only'||!transcript||transcript.modes.length||transcript.out.length!==slots.length||(await p.getAnnotations({intent:'any'})).length)return null;
  stageNote("source-show-match");const out=transcript.out,match=retainedShowMatch(out,expectedSource,owner,raw);if(!match)return null;const {indexes,runs}=match;
  if(!exactRetainedBlackOperators(list,runs,OPS))return null;const marks=pdfVectorMarks(list,OPS),box=unit.boxes[0],right=Math.max(...runs.map(r=>r.bounds[2])),vertical=[Math.min(...runs.map(r=>r.bounds[1])),Math.max(...runs.map(r=>r.bounds[3]))],next=out.filter((r,i)=>!indexes.includes(i)&&r.text.trim()&&r.bounds[0]>right&&r.bounds[1]<vertical[1]&&r.bounds[3]>vertical[0]),rightLimit=Math.min(p.view[2],...next.map(r=>r.bounds[0]))-.75;
  stageNote("source-plan");const plan=planRetainedNativeLiteralGroups({source:expectedSource,target,runs,placement:{y:box.y,size:box.h},rightLimit,measure,neighborScopes:[...out.filter((r,i)=>r.text.trim()&&!indexes.includes(i)).map(r=>r.bounds),...marks.map(m=>m.box)]});if(!plan||!live())return null;
  const chosen=new Set(plan.groups.flatMap(g=>g.sourceOperators)),selected=indexes.filter(i=>chosen.has(out[i].i));if(!selected.length||selected.length===indexes.length)return null;
  stageNote("source-transcript");const before=await inspect(open,OPS,sealed,pageNumber);if(!before||!same(before.transcript.out,out)||!live())return null;
  stageNote("source-probe");const probe=await stage({sealed,pageNumber,expectedText:c.text,sourceSha,live,edits:selected.map(i=>({from:slots[i].from,to:slots[i].from+1,value:' 3 Tr 0 Tr '+c.text[slots[i].from]}))});const attested=probe&&await inspect(open,OPS,probe.bytes,pageNumber);if(!attested||!same(before.items,attested.items)||!same(attested.transcript.out.map(withoutIndex),out.map(withoutIndex))||!same(attested.transcript.modes,selected.flatMap(i=>[[attested.transcript.out[i].i-2,3],[attested.transcript.out[i].i-1,0]])))return null;
  stageNote("source-clean");const clean=await stage({sealed,pageNumber,expectedText:c.text,sourceSha,live,edits:selected.map(i=>({from:slots[i].from,to:slots[i].to,value:'['+(-out[i].units).toFixed(9)+'] TJ'}))});const after=clean&&await inspect(open,OPS,clean.bytes,pageNumber);if(!after||after.pages!==before.pages||after.rotation!==before.rotation||!same(after.view,before.view)||after.transcript.modes.length||!same(after.transcript.out.filter(r=>r.text).map(withoutIndex),out.filter((r,i)=>r.text&&!selected.includes(i)).map(withoutIndex))||!live())return null;
  stageNote("source-proved");return {bytes:clean.bytes,binding:clean.preservation,plan,protectedSource:[...out.filter((r,i)=>r.text.trim()&&!selected.includes(i)).map(r=>r.bounds),...marks.map(m=>m.box)],current:live,sourceOnly:true,paintAuthority:false};
 }catch{return null;}finally{await task?.destroy().catch(()=>{});}
}
