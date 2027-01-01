// Source custody is independent of PDF geometry and of Save. A complete
// logical text owner is one translation input; style mapping is independent.
import {alignOfficeGlossaryRuns,prepareOfficeStyleMarkerPlan,restoreOfficeStyleMarkers} from './office-style-alignment.mjs';
import {printedLiteralPolicy} from './printed-literal-policy.mjs';
import {boundedSourceSHA256,exactSourceSHA256} from './bounded-source-sha.mjs';
const records=new WeakMap(),documents=new WeakMap();
// Nested Word text boxes are separate paragraph owners. Snapshot their
// enclosing structure without claiming their independently owned content.
const serialize=n=>{
 const copy=n.cloneNode(true);
 if(copy.localName==='p')for(const inner of Array.from(copy.getElementsByTagNameNS(copy.namespaceURI,'p')))inner.replaceChildren();
 return new XMLSerializer().serializeToString(copy);
};
// Complete owner reading includes authored line/tab separators without
// converting their native objects into writable text.
export function officeOwnerText(owner,nodes){
 const owned=new Set(nodes),out=[];
 function visit(n){
  if(owned.has(n)){out.push(n.textContent);return;}
  if(n!==owner&&(['p','del','rPh','pPr','rPr','endParaRPr','drawing','pict','extLst'].includes(n.localName)))return;
  if(n.localName==='tab'){out.push('\t');return;}
  if(n.localName==='br'||n.localName==='cr'){out.push('\n');return;}
  for(const c of n.children)visit(c);
 }
 visit(owner);return out.join('');
}
// A visually distinct authored literal can survive a complete translation
// only as an exact, unique, ordered source+target anchor. All other prose
// must share one style. No inference from target length or position.
export function alignOfficeLiteralRuns(runs,target){
 if(typeof target!=='string'||!target.trim()||!Array.isArray(runs)||!runs.length)return null;
 const groups=[];
 for(const r of runs){
  if(typeof r?.text!=='string'||typeof r.style!=='string')return null;
  if(groups.at(-1)?.style===r.style){groups.at(-1).text+=r.text;groups.at(-1).count++;}
  else groups.push({text:r.text,style:r.style,count:1});
 }
 if(groups.length===1)return runs.map((_r,i)=>i===0?target:'');
 const source=groups.map(g=>g.text).join('');
 const anchors=groups.map(g=>printedLiteralPolicy(g.text).approved&&g.text.trim()===g.text&&!!g.text);
 const prose=groups.filter((_g,i)=>!anchors[i]);
 if(!anchors.some(Boolean)||!prose.length||prose.some(g=>g.style!==prose[0].style)||groups.some((g,i)=>anchors[i]&&g.style===prose[0].style))return null;
 const unique=(hay,needle)=>{const first=hay.indexOf(needle);return first>=0&&hay.lastIndexOf(needle)===first?first:-1;};
 let cursor=0;const values=[];
 for(let i=0;i<groups.length;i++){
  const g=groups[i];
  if(anchors[i]){
   const pos=unique(target,g.text);if(unique(source,g.text)<0||pos!==cursor)return null;
   values.push(g.text);cursor+=g.text.length;
  }else{
   const next=groups[i+1],end=next?unique(target,next.text):target.length;
   if(end<cursor||next&&!anchors[i+1])return null;
   const text=target.slice(cursor,end);
   if(g.text.trim()&&!text.trim()||!g.text.trim()&&text.trim())return null;
   values.push(text);cursor=end;
  }
 }
 if(cursor!==target.length||values.join('')!==target)return null;
 return groups.flatMap((g,i)=>Array.from({length:g.count},(_,n)=>n===0?values[i]:''));
}
const nodePath=n=>{const path=[];while(n.parentElement){path.unshift(Array.from(n.parentElement.children).indexOf(n));n=n.parentElement;}return path;};
const own=(o,k,v)=>Object.getOwnPropertyDescriptor(o,k)?.value===v;
const equal=(a,b)=>a.length===b.length&&a.every((x,i)=>x===b[i]);
const space='http://www.w3.org/XML/1998/namespace';
const restore=(n,text,preserve)=>{n.textContent=text;if(preserve===null)n.removeAttributeNS(space,'space');else n.setAttributeNS(space,'xml:space',preserve);};
export function readOfficeSourceUnit(unit){
 const r=records.get(unit);if(!r?.current())return null;
 return Object.freeze({...r.source,placement:r.placement,target:r.target});
}
export function createOfficeSourceAdapter(format){
 if(!['docx','pptx','xlsx'].includes(format))throw Error('未知 Office 文件格式');
 const units=new Set(),owners=new Set(),privateRows=[];let preview=null,previewFailed=false;
 function register(part,owner,nodes,{styleKey,replaceable=false,sourceText=null}={}){
  if(typeof part!=='string'||!owner||!Array.isArray(nodes)||!nodes.length||owners.has(owner)||
   new Set(nodes).size!==nodes.length||nodes.some(n=>!owner.contains(n)||typeof n.textContent!=='string'))throw Error('Office 原始文字擁有者無法識別');
  const ownerRoot=owner.ownerDocument?.documentElement;if(!ownerRoot?.contains(owner))throw Error('Office 原始文件已脫離');
  const ownerPath=nodePath(owner),original=nodes.map(n=>n.textContent),spaces=nodes.map(n=>n.getAttributeNS(space,'space'));
  const runs=nodes.map((n,i)=>Object.freeze({path:Object.freeze(nodePath(n)),text:original[i],style:String(styleKey?.(n)??'')}));
  const source=sourceText??officeOwnerText(owner,nodes);if(typeof source!=='string'||!/[A-Za-z]/u.test(source))return null;
  const routable=replaceable&&source===original.join(''),styleSafe=routable&&runs.every(x=>x.style===runs[0].style);
  const locator=JSON.stringify([format,part,ownerPath,runs,source]),id=boundedSourceSHA256(locator);
  if(!id)throw Error('Office 原始文字超過可驗證範圍');
  owners.add(owner);
  const descriptor=Object.freeze({format,part,ownerPath:Object.freeze(ownerPath),runs:Object.freeze(runs),source,sourceId:id,styleSafe});
  let snapshot=serialize(owner),valid=true;
  const unit={put(value){
    if(!r.current()||value!==null&&typeof value!=='string')throw Error('Office 原始文字已變更');
    let mapped=value!==null&&routable&&!r.protected?alignOfficeLiteralRuns(runs,value):null;
    const proof=r.styleProof;
    r.styleProof=null; // Never replay a locally inferred style witness.
    if(!mapped&&value!==null&&routable&&!r.protected&&proof?.target===value&&proof.current())mapped=proof.parts;
    // The last proof callback may have mutated the native XML. Do not even
    // publish the target or restore original nodes if custody has drifted.
    if(!r.current())throw Error('Office 原始文字已變更');
    r.target=value;
    if(value===null||value===source){
     for(let i=0;i<nodes.length;i++)restore(nodes[i],original[i],spaces[i]);
     r.placement='original';unit.tr=null;
    }else if(!mapped){
     for(let i=0;i<nodes.length;i++)restore(nodes[i],original[i],spaces[i]);
     r.placement='held-style-or-protected';unit.tr=null;
    }else{
     for(let i=0;i<nodes.length;i++)restore(nodes[i],mapped[i],/^\s|\s$/u.test(mapped[i])?'preserve':spaces[i]);
     r.placement='native-draft-set';unit.tr=value;
    }
    snapshot=serialize(owner);
    if(preview&&!previewFailed)try{if(preview.notify(unit,value!==null&&value!==source?value:null)!==true)throw Error('Office 預覽通知拒絕');}catch{previewFailed=true;try{preview.close();}catch{}}
    if(!r.current())throw Error('Office 原始文字已變更');
    return r.placement==='native-draft-set';
   }};
  Object.defineProperties(unit,{text:{value:source,enumerable:true},orig:{value:source,enumerable:true},officeSourceId:{value:id,enumerable:true},officePlacement:{get:()=>r.placement,enumerable:true},officeTarget:{get:()=>r.target,enumerable:true}});
  const r={source:descriptor,routable,placement:'original',target:null,protected:false,styleProof:null,styleAttempted:false,current(){
   if(!valid)return false;
   try{return valid=own(unit,'text',source)&&own(unit,'orig',source)&&own(unit,'officeSourceId',id)&&owner.ownerDocument?.documentElement===ownerRoot&&ownerRoot.contains(owner)&&equal(nodePath(owner),ownerPath)&&
    nodes.every((n,i)=>owner.contains(n)&&equal(nodePath(n),runs[i].path))&&serialize(owner)===snapshot;}catch{return valid=false;}
  }};
  records.set(unit,r);units.add(unit);privateRows.push({unit,part,nodes: nodes.slice(),source});return unit;
 }
 function protect(unit){const r=records.get(unit);if(!units.has(unit)||!r?.current())throw Error('Office 原始保護文字已變更');r.protected=true;}
 function bind(doc){
  if(documents.has(doc))throw Error('Office 來源已綁定');
  const sections=doc.sections,pages=sections.map(section=>({section,label:section.label,unitArray:section.units,units:section.units.slice(),puts:section.units.map(u=>u.put)}));
  const all=pages.flatMap(p=>p.units);
  if(all.length!==units.size||new Set(all).size!==units.size||all.some(u=>!units.has(u)))throw Error('Office 來源不完整');
  let valid=true;
  documents.set(doc,{current(){try{return valid=valid&&doc.sections===sections&&doc.sections.length===pages.length&&pages.every((p,i)=>p.section===doc.sections[i]&&own(p.section,'label',p.label)&&own(p.section,'units',p.unitArray)&&equal(p.section.units,p.units)&&p.units.every((u,i)=>own(u,'put',p.puts[i])));}catch{return valid=false;}},pages});
  return doc;
 }
 function attachPreview(candidate){
  if(preview||!candidate||typeof candidate.track!=='function'||typeof candidate.notify!=='function')throw Error('Office 預覽來源無法綁定');
  try{for(const r of privateRows){if(!records.get(r.unit)?.current()||!candidate.track(r.unit,{part:r.part,nodes:r.nodes.slice()})||!records.get(r.unit)?.current())throw Error('Office 預覽來源不完整');}
   if(!privateRows.every(r=>records.get(r.unit)?.current()))throw Error('Office 預覽來源已變更');
  }catch(error){try{candidate.close();}catch{}throw error;}
  preview=candidate;
 }
 return Object.freeze({register,protect,bind,attachPreview,renderOfficeComparison:args=>!previewFailed?preview?.renderOfficeComparison(args)??null:null,officePreviewReceipt:()=>!previewFailed?preview?.receipt()??null:null,closeOfficePreview:()=>preview?.close()});
}
export function officeSourceContext(doc){
 const r=documents.get(doc);if(!r?.current())return null;
 const edition=doc.fileDigest;let valid=true;
 if(typeof edition!=='string'||!/^([a-f0-9]{64})$/u.test(edition))return null;
 return Object.freeze({current(unit,section){
  return valid=valid&&r.current()&&own(doc,'fileDigest',edition)&&r.pages.some(p=>p.section===section&&p.units.includes(unit)&&p.units.every(u=>!!readOfficeSourceUnit(u)));
 }});
}
export function isOfficeSourceDocument(doc){return documents.has(doc);}

export function officePlacementState(unit,target){
 const r=readOfficeSourceUnit(unit);
 if(!r||typeof target!=='string'||target===r.source)return 'not-assessed';
 return r.placement==='native-draft-set'&&r.target===target?'office-native-draft-set':'office-placement-held';
}

// Called only at the existing local draft boundary; current terms/source
// and exact selected target are pinned before and after the one optional
// complete-source variant. No public alternate, no persisted mapping.
export async function prepareOfficeStyledTarget(unit,{target,terms,maintenance=false,current,translate}={}){
 const r=records.get(unit);
 if(!r?.routable||r.protected||!r.current()||typeof current!=='function'||typeof target!=='string'||target===r.source.source||
  alignOfficeLiteralRuns(r.source.runs,target))return false;
 // Capture exact own map and user-key identity BEFORE the first callback.
 // Use a private map for token resolution; caller mutation cannot change
 // the plan while any external current/translation callback is executing.
 const inspect=()=>{try{
  if(Object.getPrototypeOf(terms)!==Map.prototype)return null;
  const entries=Array.from(Map.prototype.entries.call(terms));
  if(entries.some(([k,v])=>typeof k!=='string'||typeof v!=='string'))return null;
  const d=Object.getOwnPropertyDescriptor(terms,'userKeys');
  if(d&&!Object.hasOwn(d,'value')||!d&&'userKeys' in terms)return null;
  const keys=d?.value;
  if(keys!==undefined&&Object.getPrototypeOf(keys)!==Set.prototype)return null;
  const users=keys===undefined?[]:Array.from(Set.prototype.values.call(keys));if(users.some(k=>typeof k!=='string'))return null;
  return {entries,keys,users,stamp:JSON.stringify([entries,users])};
 }catch{return null;}};
 const captured=inspect();if(!captured)return false;
 const privateTerms=new Map(captured.entries);if(captured.keys!==undefined)privateTerms.userKeys=new Set(captured.users);
 let valid=true;
 const termsCurrent=()=>{const now=inspect();return !!now&&now.keys===captured.keys&&now.stamp===captured.stamp;};
 const live=()=>{try{return valid=valid&&r.current()&&termsCurrent()&&current()===true&&termsCurrent()&&r.current();}catch{return valid=false;}};
 if(!live())return false;
 let parts=alignOfficeGlossaryRuns(r.source.runs,target,privateTerms,maintenance);
 if(!parts&&typeof translate==='function'&&!r.styleAttempted){
  const plan=prepareOfficeStyleMarkerPlan(r.source.runs,target,privateTerms,maintenance);if(!plan||!live())return false;
  r.styleAttempted=true;let raw;
  try{raw=await translate(plan.wire);}catch{live();return false;} // Optional style inference cannot discard an accepted whole target.
  if(!live())return false;
  parts=restoreOfficeStyleMarkers(plan,raw);
 }
 if(!parts||parts.join('')!==target||parts.length!==r.source.runs.length||!live())return false;
 r.styleProof=Object.freeze({target,parts:Object.freeze(parts.slice()),current:live});return true;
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
