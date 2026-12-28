// Exact reviewed public filename/footer occurrences; source hashes only.
// A syntactically similar filename or a bare digest is not literal authority.
import catalog from './native-filename-footer-catalog.json' with {type:'json'};
import {boundedSourceSHA256 as sha} from './bounded-source-sha.mjs';
import {captureNativeItemOwnershipRowForDocument,nativeOwnedPrimaryLineIndicesForDocument} from './native-item-ownership.mjs';
const own=(o,k)=>{const d=Object.getOwnPropertyDescriptor(o,k);return d&&Object.hasOwn(d,'value')?d.value:undefined;};
const dense=(a,n)=>Array.isArray(a)&&Object.getPrototypeOf(a)===Array.prototype&&own(a,'length')===n&&Reflect.ownKeys(a).length===n+1&&Array.from({length:n},(_,i)=>own(a,String(i))!==undefined).every(Boolean);
const finite=v=>typeof v==='number'&&Number.isFinite(v);
const byPage=new Map();
for(const record of catalog){
 const key=record.edition+':'+record.page+':'+record.index;
 if(byPage.has(key))throw Error('duplicate native filename footer');
 byPage.set(key,Object.freeze({...record}));
}
// Candidate source identity only, used also by the independent actual QA
// observer which must additionally reproduce its own native witness.
export function publicFilenameFooterSource(source,context={}){
 try{
  if(typeof source!=='string'||source.length>128||/[^\x20-\x7e]/u.test(source))return null;
  const documentDigest=own(context,'documentDigest'),sourcePage=own(context,'sourcePage'),sourceOrdinal=own(context,'sourceOrdinal'),nativePageLines=own(context,'nativePageLines');
  if(!Number.isSafeInteger(sourcePage)||!Number.isSafeInteger(sourceOrdinal)||typeof documentDigest!=='string')return null;
  const r=byPage.get(documentDigest+':'+sourcePage+':'+sourceOrdinal);
  if(!r||sha(source)!==r.sourceSHA)return null;
  // These two exact printed filename+page variants have a separately
  // witnessed original integer. Ordinary filename shape is unchanged.
  if(Object.hasOwn(r,'trailingPrintedPage')){
   const m=source.match(/^.+\.docx ([1-9][0-9]{0,3})$/u);if(!m||m[1]!==r.trailingPrintedPage)return null;
  }else if(!/^.+\.(?:docx?|pdf|pptx?|xlsx?)$/iu.test(source))return null;
  if(r.count>1500||!dense(nativePageLines,r.count))return null;
  const lines=Array.from({length:r.count},(_,i)=>own(nativePageLines,String(i)));
  if(lines.some(v=>typeof v!=='string'||v.length>20000)||lines.reduce((n,v)=>n+v.length,0)>60000||lines[sourceOrdinal]!==source||lines.filter(v=>v===source).length!==1||
     sha(lines[sourceOrdinal-1])!==r.prevSHA||sha(lines[sourceOrdinal+1])!==r.nextSHA||sha(JSON.stringify(lines))!==r.pageLinesSHA)return null;
  return r;
 }catch{return null;}
}
function nativeGraph(context,r,allowTop=false){
 const units=own(context,'nativePageUnits'),lines=own(context,'nativePageLines'),view=own(context,'nativePageView');
 if(!view||!dense(units,r.count)||own(context,'nativePageRotation')!==0||own(view,'rotation')!==0)return null;
 const items=(v,n)=>dense(v,n)?Array.from({length:n},(_,i)=>own(v,String(i))):null;
 const bounds=items(own(view,'viewBox'),4),transform=items(own(view,'transform'),6);
 const numbers=['userUnit','scale','rotation','offsetX','offsetY','width','height'].map(k=>own(view,k));
 if(!bounds?.every(finite)||!transform?.every(finite)||!numbers.every(finite)||bounds[2]<=bounds[0]||bounds[3]<=bounds[1]||numbers[0]<=0||numbers[1]!==1||numbers[5]<=0||numbers[6]<=0)return null;
 const rows=[];
 for(let i=0;i<r.count;i++){
  const u=own(units,String(i)),text=own(u,'text'),orig=own(u,'orig'),boxes=own(u,'boxes'),n=own(boxes,'length');
  if(text!==own(lines,String(i))||orig!==text||!Number.isSafeInteger(n)||n<1||n>20||!dense(boxes,n))return null;
  const pieces=[];
  for(let j=0;j<n;j++){
   const b=own(boxes,String(j)),q=['x','y','w','h'].map(k=>own(b,k)),noOverlay=own(b,'noOverlay');
   if(!q.every(finite)||q[2]<0||q[3]<=0||Object.hasOwn(b,'noOverlay')&&typeof noOverlay!=='boolean')return null;
   pieces.push([...q,noOverlay===true]);
  }
  rows.push([text,orig,pieces]);
 }
 const selected=rows[r.index][2];if(selected.length!==1||selected[0][4])return null;
 const [x,y,w,h]=selected[0],bottom=y>=bounds[1]&&y+h<=bounds[1]+(bounds[3]-bounds[1])*.10,top=allowTop&&y>=bounds[3]-(bounds[3]-bounds[1])*.10&&y+h<=bounds[3];if(w<=0||!bottom&&!top||allowTop&&(x<bounds[0]||x+w>bounds[2]))return null;
 if(rows.some((u,i)=>i!==r.index&&u[2].some(([a,b,c,d])=>Math.min(a+c,x+w)>Math.max(a,x)&&Math.min(b+d,y+h)>Math.max(b,y))))return null;
 const projection=[bounds,...numbers.slice(0,5),transform,...numbers.slice(5),rows];
 return {selected,projection,margin:bottom?'bottom':'top'};
}
// Live product native group: full viewport/ordered source+geometry, exact
// selected bottom-band box and no other intersecting source. No paint or
// learning authority; every caller rechecks before its own commit.
export function verifiedPublicFilenameFooterLiteral(source,context={}){
 try{
  const r=publicFilenameFooterSource(source,context);if(!r)return false;
  const graph=nativeGraph(context,r);return !!graph&&sha(JSON.stringify(graph.selected))===r.boxSHA&&sha(JSON.stringify(graph.projection))===r.nativeGraphSHA;
 }catch{return false;}
}

// Repeated standalone document filename in a genuinely owned native margin.
// Not a catalogue bypass: each exact current native page and selected raw
// owner must independently prove the same literal role. No paint or memory.
const repeatedByDocument=new WeakMap(),sourceBindingDocuments=new WeakMap();
const filenameShape=s=>typeof s==='string'&&s.length>=12&&s.length<=128&&/^[A-Za-z0-9][A-Za-z0-9 _-]{4,100} [0-9]{4,12}\.(?:docx?|pdf|pptx?|xlsx?)$/u.test(s);
function repeatedOccurrence(doc,page,source){
 const section=own(doc.sections,String(page-1)),units=own(section,'units'),view=own(section,'view');
 if(own(section,'p')!==page||!Array.isArray(units)||units.length<1||units.length>1500||!dense(units,units.length))return null;
 const lines=units.map(x=>own(x,'text'));if(lines.some(x=>typeof x!=='string'))return null;
 const indices=lines.map((x,i)=>x===source?i:-1).filter(i=>i>=0);
 if(!indices.length)return false;
 if(indices.length!==1)return null;
 const index=indices[0],context={nativePageUnits:units,nativePageLines:lines,nativePageView:view,nativePageRotation:own(view,'rotation')};
 const graph=nativeGraph(context,{count:units.length,index},true),lease=captureNativeItemOwnershipRowForDocument(doc,page,index),rawLease=nativeOwnedPrimaryLineIndicesForDocument(doc,page,index);
 if(!graph||!lease?.current()||lease.owner?.role!=='native-extraction-source-items-only'||lease.owner.sourceSHA!==sha(source)||!lease.owner.indices?.length||!rawLease?.current()||rawLease.lines.length!==1||rawLease.lines[0].indices.length!==lease.owner.indices.length||rawLease.lines[0].indices.some((v,i)=>v!==lease.owner.indices[i]))return null;
 return {page,index,section,units,view,unit:units[index],graph:JSON.stringify(graph.projection),margin:graph.margin,rawLease};
}
export function verifiedRepeatedNativeFilenameLiteral(source,context={}){
 try{
  if(!filenameShape(source))return false;
  const doc=own(context,'nativeDocumentRef'),section=own(context,'nativeSectionRef'),page=own(context,'sourcePage'),index=own(context,'sourceOrdinal'),edition=own(context,'documentDigest');
  if(!doc||typeof edition!=='string'||!/^[a-f0-9]{64}$/u.test(edition)||own(doc,'fileDigest')!==edition||!Number.isSafeInteger(page)||!Number.isSafeInteger(index)||index<0)return false;
  const sections=own(doc,'sections'),binding=own(doc,'nativeSourceItemAt'),bound=typeof binding==='function'?sourceBindingDocuments.get(binding):null;
  if(typeof binding!=='function'||bound&&bound!==doc||!Array.isArray(sections)||sections.length<2||sections.length>120||!dense(sections,sections.length)||sections[page-1]!==section||own(section,'units')!==own(context,'nativePageUnits')||own(section,'view')!==own(context,'nativePageView')||own(context,'nativePageRotation')!==0)return false;
  const selected=own(section.units,String(index));if(own(selected,'text')!==source||own(selected,'orig')!==source||!dense(own(context,'nativePageLines'),section.units.length)||context.nativePageLines.some((v,i)=>v!==own(section.units[i],'text')))return false;
  let cache=repeatedByDocument.get(doc);if(!cache)repeatedByDocument.set(doc,cache=new Map());
  if(cache.has(source)){const r=cache.get(source);return !!r&&r.current()&&r.rows.some(q=>q.page===page&&q.index===index&&q.section===section&&q.unit===selected);}
  // One genuine per-document source view. Invalid/ambiguous role remains
  // held, and any observed subsequent drift permanently retires this lease.
  const refs=sections.slice(),rows=[];
  for(let p=1;p<=sections.length;p++){const q=repeatedOccurrence(doc,p,source);if(q===null){cache.set(source,null);return false;}if(q)rows.push(q);}
  if(rows.length<2||rows.some(q=>q.margin!==rows[0].margin)){cache.set(source,null);return false;}
  let valid=true;
  const current=()=>{try{
   if(!valid||own(doc,'nativeSourceItemAt')!==binding||own(doc,'sections')!==sections||own(doc,'fileDigest')!==edition||!dense(sections,refs.length)||refs.some((s,i)=>sections[i]!==s))return valid=false;
   for(let p=1;p<=sections.length;p++){
    const q=rows.find(r=>r.page===p),s=sections[p-1],units=own(s,'units');if(!Array.isArray(units)||!dense(units,units.length))return valid=false;
    const lines=units.map(x=>own(x,'text')),matches=lines.map((x,i)=>x===source?i:-1).filter(i=>i>=0);
    if(!q){if(matches.length)return valid=false;continue;}
    if(matches.length!==1||matches[0]!==q.index||s!==q.section||units!==q.units||own(s,'view')!==q.view||units[q.index]!==q.unit||!q.rawLease.current())return valid=false;
    const graph=nativeGraph({nativePageUnits:units,nativePageLines:lines,nativePageView:q.view,nativePageRotation:own(q.view,'rotation')},{count:units.length,index:q.index},true);
    if(!graph||JSON.stringify(graph.projection)!==q.graph||graph.margin!==q.margin)return valid=false;
   }
   return true;
  }catch{return valid=false;}};
  const record={rows,current};cache.set(source,record);
  if(!current())return false;sourceBindingDocuments.set(binding,doc);
  return rows.some(q=>q.page===page&&q.index===index&&q.section===section&&q.unit===selected);
 }catch{return false;}
}
