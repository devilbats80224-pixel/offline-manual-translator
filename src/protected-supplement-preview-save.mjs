import{preparedDecorationRawEdits,preparedNativeRectangleMarks}from './protected-native-authored-decoration.mjs';
import{tokenize}from './pdf-native-row-span-pilot.mjs';
import {appendNativeLogicalRoleImageOperators} from './pdf-native-chinese-carrier.mjs';
import {readAcceptedNativeBodyOccurrence} from './reviewed-accepted-page-associations.mjs';
// Exact current ordinary group pixels captured once from its mounted preview.
// A strict native neighbor is not replaced by a raster page: only the
// independently selected original group SHOWs and its own visible delta.
import {PDFDocument,PDFName,PDFArray,PDFDict,PDFRawStream,decodePDFRawStream} from 'pdf-lib';
import {prepareProtectedSupplementOriginalOmission} from './pdf-native-scoped-omission.mjs';
import {attachSearchFont} from './visual-draft-pdf.mjs';
const H=async b=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',b)),v=>v.toString(16).padStart(2,'0')).join('');
const N=PDFName.of,rect=q=>Array.isArray(q)&&q.length===4&&q.every(Number.isFinite)&&q[0]<q[2]&&q[1]<q[3],same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
export function protectedSupplementDelta(prior,after,width,height){
 if(!(prior instanceof Uint8ClampedArray)||!(after instanceof Uint8ClampedArray)||!Number.isSafeInteger(width)||!Number.isSafeInteger(height)||width<1||height<1||prior.length!==width*height*4||after.length!==prior.length)return null;
 const out=new Uint8ClampedArray(prior.length);let changes=0;
 for(let i=0;i<prior.length;i+=4){if(prior[i]===after[i]&&prior[i+1]===after[i+1]&&prior[i+2]===after[i+2]&&prior[i+3]===after[i+3])continue;if(prior[i+3]!==255||after[i+3]!==255)return null;out.set(after.subarray(i,i+4),i);changes++;}
 return changes?out:null;
}
export async function captureProtectedSupplementPreview({group,mounted,backup,reading,doc,section,viewport,createCanvas,current}={}){
 try{
  if(!group?.protectedSourceRows?.length||!mounted?.current()||!reading?.current()||!current()||viewport.rotation!==0||group.placements.length!==1||group.placements[0].target!==reading.target||!same(group.placements[0].ordinals,reading.ordinals))return null;
  const {width,height,data}=group.imageData,delta=protectedSupplementDelta(backup.data,data,width,height);if(!delta)return null;
  const a=viewport.convertToPdfPoint(group.x,group.y+height),b=viewport.convertToPdfPoint(group.x+width,group.y),box=[a[0],a[1],b[0],b[1]],targets=group.protectedSourceRows.map(r=>({ordinal:r.ordinal,scope:r.scope.slice(),original:r.original,shows:r.shows.slice()}));
  const lines=group.plan.lines.map(r=>({text:r.text,scope:r.scope.slice()})),target=reading.target,ordinals=reading.ordinals.slice(),units=ordinals.map(i=>section.units[i]),unitKey=units.map(u=>[u.orig,u.text,u.tr]);
  if(!rect(box)||targets.some(r=>!rect(r.scope))||lines.some(r=>!rect(r.scope))||lines.map(r=>r.text).join('')!==target)return null;
  const c=createCanvas(width,height);let png;try{const ctx=c.getContext('2d'),im=ctx.createImageData(width,height);im.data.set(delta);ctx.putImageData(im,0,0);const blob=await new Promise(r=>c.toBlob(r,'image/png'));if(!blob)return null;png=new Uint8Array(await blob.arrayBuffer());}finally{c.width=c.height=1;}
  if(!mounted.current()||!reading.current()||!current())return null;
  const digest=await H(png);if(!mounted.current()||!reading.current()||!current())return null;
  let valid=true;const live=()=>{try{return valid=valid&&reading.current()===true&&ordinals.every((i,k)=>section.units[i]===units[k]&&same([units[k].orig,units[k].text,units[k].tr],unitKey[k]));}catch{return valid=false;}};
  return live()?Object.freeze({doc,page:section.p,target,source:reading.source,ordinals:Object.freeze(ordinals),box:Object.freeze(box),owners:Object.freeze([Object.freeze({ordinals:Object.freeze(ordinals.slice()),source:reading.source,target,current:live})]),targets:Object.freeze(targets.map(r=>Object.freeze({ordinal:r.ordinal,scope:Object.freeze(r.scope),original:r.original,shows:Object.freeze(r.shows)}))),lines:Object.freeze(lines.map(r=>Object.freeze({ownerOrdinal:ordinals[0],scope:Object.freeze(r.scope),text:r.text}))),png,pngSHA:digest,current:live}):null;
 }catch{return null;}
}
// Capture one exact composed shared selected-source body cohort from its
// already mounted result. No original reread, model, OCR or repaint.
// Each accepted source occurrence and every actual physical row remains
// separately identified even when two source words are identical.
export async function captureProtectedOrdinaryBatchPreview({batch,doc,section,viewport,createCanvas,current}={}){
 try{
  if(!batch?.current()||!current()||viewport.rotation!==0||!batch.placements.length)return null;
  const rows=batch.placements,owners=[],targets=[],lines=[],ordinals=[],unitSet=new Set();
  const toPDF=q=>{const a=viewport.convertToPdfPoint(q[0],q[3]),b=viewport.convertToPdfPoint(q[2],q[1]);return [a[0],a[1],b[0],b[1]];};
  for(const p of rows){const a=readAcceptedNativeBodyOccurrence(p.protectedApprovedAuthority,{doc,section});if(!a||a.ordinal!==p.ordinal||p.ordinals.length!==1||p.source!==a.source||p.target!==a.target||!batch.mountedOwnerCurrent(p.ordinal)||!p.sourcePixels||!p.protectedSourceRows?.length||!p.protectedTargetLines?.length||p.protectedTargetLines.map(l=>l.text).join('')!==a.target||unitSet.has(a.ordinal))return null;
   unitSet.add(a.ordinal);ordinals.push(a.ordinal);const live=()=>current()===true&&readAcceptedNativeBodyOccurrence(a,{doc,section})===a&&batch.mountedOwnerCurrent(a.ordinal);
   owners.push(Object.freeze({ordinals:Object.freeze([a.ordinal]),source:a.source,target:a.target,authority:a,current:live}));
   for(const r of p.protectedSourceRows){if(!rect(r.scope)||r.ordinal!==a.ordinal||!r.shows?.length)return null;targets.push(Object.freeze({ordinal:a.ordinal,scope:Object.freeze(r.scope.slice()),original:r.original,shows:Object.freeze(r.shows.slice())}));}
   for(const l of p.protectedTargetLines){const scope=toPDF(l.box);if(!rect(scope))return null;lines.push(Object.freeze({ownerOrdinal:a.ordinal,text:l.text,scope:Object.freeze(scope)}));}
  }
  const {width,height,data}=batch.protectedBatchImageData,prior=batch.protectedBatchPrior?.data,delta=protectedSupplementDelta(prior,data,width,height);if(!delta)return null;
  // Crop once to actual mounted changed pixel bounds, not a whole page
  // layer. Transparency retains every preexisting native owner intact.
  let L=width,T=height,R=0,B=0;for(let k=3;k<delta.length;k+=4)if(delta[k]){const p=(k-3)/4,x=p%width,y=Math.floor(p/width);L=Math.min(L,x);T=Math.min(T,y);R=Math.max(R,x+1);B=Math.max(B,y+1);}
  if(L>=R||T>=B)return null;const w=R-L,h=B-T,c=createCanvas(w,h);let png;try{const ctx=c.getContext('2d'),im=ctx.createImageData(w,h);for(let y=T;y<B;y++)im.data.set(delta.subarray((y*width+L)*4,(y*width+R)*4),(y-T)*w*4);ctx.putImageData(im,0,0);const blob=await new Promise(r=>c.toBlob(r,'image/png'));if(!blob)return null;png=new Uint8Array(await blob.arrayBuffer());}finally{c.width=c.height=1;}
  const pngSHA=await H(png),live=()=>current()===true&&owners.every(o=>o.current());if(!live())return null;
  return Object.freeze({doc,page:section.p,ordinals:Object.freeze(ordinals),source:owners.map(o=>o.source).join(' '),target:owners.map(o=>o.target).join(''),box:Object.freeze(toPDF([L,T,R,B])),owners:Object.freeze(owners),targets:Object.freeze(targets),lines:Object.freeze(lines),png,pngSHA,current:live});
 }catch{return null;}
}
export function mergeProtectedSupplementEdits(original,strict,clean,edits){
 try{
  if(!Array.isArray(edits)||!edits.length||![original,strict,clean].every(x=>x instanceof Uint8Array))return null;
  const sameBytes=(a,b)=>a.length===b.length&&a.every((v,i)=>v===b[i]),raw=x=>Array.from(x,c=>String.fromCharCode(c)).join(''),pack=x=>Uint8Array.from(x,c=>c.charCodeAt(0));
  const ordered=edits.slice().sort((a,b)=>a.offset-b.offset);if(ordered.some((e,i)=>!Number.isSafeInteger(e.offset)||!Number.isSafeInteger(e.length)||e.offset<0||e.length<1||e.offset+e.length>original.length||i&&ordered[i-1].offset+ordered[i-1].length>e.offset||typeof e.value!=='string'))return null;
  const apply=(src,rows)=>{let text=raw(src);for(const e of rows.slice().reverse())text=text.slice(0,e.offset)+e.value+text.slice(e.offset+e.length);return pack(text);};
  if(!sameBytes(apply(original,ordered),clean))return null;
  let p=0,q=0;while(p<Math.min(original.length,strict.length)&&original[p]===strict[p])p++;while(q<Math.min(original.length-p,strict.length-p)&&original[original.length-1-q]===strict[strict.length-1-q])q++;
  // Two or more independent existing native edits may surround a newly
  // selected ordinary owner. A middle edit can be mapped only by exact
  // source/strict unique contextual bytes, never by a similar source string
  // or guessed offset. Independent searchable owner readback is still required.
  const a=raw(original),b=raw(strict),unique=(s,needle)=>{const first=s.indexOf(needle);return first>=0&&s.indexOf(needle,first+1)<0?first:-1;};
  const anchor=e=>{let l=e.offset,r=e.offset+e.length,canL=l>0,canR=r<a.length;while(true){const piece=a.slice(l,r),u=unique(a,piece),v=unique(b,piece);if(u===l&&v>=0)return {...e,offset:v+e.offset-l};if(!canL&&!canR)return null;
    if(canL){const candidate=a.slice(l-1,r);if(b.includes(candidate)){l--;canL=l>0;}else canL=false;}
    if(canR){const candidate=a.slice(l,r+1);if(b.includes(candidate)){r++;canR=r<a.length;}else canR=false;}
  }};
  const mapped=ordered.map(e=>e.offset+e.length<=p?e:e.offset>=original.length-q?{...e,offset:e.offset+strict.length-original.length}:anchor(e));if(mapped.some((e,i)=>!e||i&&mapped[i-1].offset+mapped[i-1].length>e.offset||b.slice(e.offset,e.offset+e.length)!==a.slice(ordered[i].offset,ordered[i].offset+ordered[i].length)))return null;
  return apply(strict,mapped);
 }catch{return null;}
}
// Assemble separately mounted disjoint current owner deltas into one
// source-native omission transaction per page. Keep each exact PNG layer;
// native PDF composition consumes those existing bytes, never repaints.
export function combineProtectedSupplementReceipts(receipts){
 try{
  if(!Array.isArray(receipts)||!receipts.length||receipts.some(r=>!r?.current()||r.doc!==receipts[0].doc||r.page!==receipts[0].page||!r.owners?.length||!r.targets?.length||!r.lines?.length||r.lines.map(l=>l.text).join('')!==r.target))return null;
  const owners=receipts.flatMap(r=>r.owners).sort((a,b)=>a.ordinals[0]-b.ordinals[0]),ordinals=owners.flatMap(o=>o.ordinals),targets=receipts.flatMap(r=>r.targets).sort((a,b)=>a.shows[0]-b.shows[0]);
  if(new Set(ordinals).size!==ordinals.length||new Set(targets.flatMap(t=>t.shows)).size!==targets.flatMap(t=>t.shows).length||targets.some(t=>!ordinals.includes(t.ordinal)))return null;
  const lines=receipts.flatMap(r=>r.lines).sort((a,b)=>a.ownerOrdinal-b.ownerOrdinal),live=()=>receipts.every(r=>r.current())&&owners.every(o=>o.current());if(!live()||lines.map(l=>l.text).join('')!==owners.map(o=>o.target).join(''))return null;
  return Object.freeze({doc:receipts[0].doc,page:receipts[0].page,ordinals:Object.freeze(ordinals),owners:Object.freeze(owners),targets:Object.freeze(targets),lines:Object.freeze(lines),source:owners.map(o=>o.source).join(' '),target:lines.map(l=>l.text).join(''),layers:Object.freeze(receipts.slice()),current:live});
 }catch{return null;}
}
const readRows=async(open,bytes,page,defaultNormalization=false,decorationOPS=null)=>{let task;try{task=open(bytes.slice(),{disableFontFace:true});const d=await task.promise,p=await d.getPage(page),t=await p.getTextContent(defaultNormalization?{}:{disableNormalization:true});return {pages:d.numPages,view:p.view,rotation:p.rotate,vectors:decorationOPS?preparedNativeRectangleMarks(await p.getOperatorList(),decorationOPS).map(m=>[m.ink,m.box]):null,rows:t.items.filter(r=>typeof r.str==='string'&&r.str.trim()).map(r=>[r.str,r.transform,r.width,r.height])};}finally{await task?.destroy?.();}};
// Exact original parser tuple occurrence difference. Identical words are
// distinct when physically located at different source coordinates. Preserve
// order of every unchanged tuple and compare exact removed/added occurrences.
export function protectedSupplementSearchableDelta(before,after){
 try{if(!Array.isArray(before)||!Array.isArray(after))return null;const key=r=>JSON.stringify(r),counts=rows=>{const m=new Map();for(const r of rows){if(!Array.isArray(r)||r.length!==4||typeof r[0]!=='string'||!Array.isArray(r[1])||r[1].length!==6||!r[1].every(Number.isFinite)||!Number.isFinite(r[2])||!Number.isFinite(r[3]))return null;const k=key(r);m.set(k,(m.get(k)??0)+1);}return m;},a=counts(before),b=counts(after);if(!a||!b)return null;
  const common=new Map([...a].flatMap(([k,n])=>b.has(k)?[[k,Math.min(n,b.get(k))]]:[])),partition=rows=>{const left=new Map(common),sameRows=[],changed=[];for(const r of rows){const k=key(r),n=left.get(k)??0;if(n){left.set(k,n-1);sameRows.push(k);}else changed.push(k);}return {sameRows,changed};},x=partition(before),y=partition(after);
  return same(x.sameRows,y.sameRows)?Object.freeze({removed:Object.freeze(x.changed),added:Object.freeze(y.changed)}):null;
 }catch{return null;}
}
export async function applyProtectedSupplementPreview({source,output,receipt,sourceReceipt=null,open,OPS,current,nativePrepared=false,onStage=null}={}){
 try{
  const exactBoundary=()=>current()===true&&(nativePrepared?sourceReceipt?.current()===true:receipt.current()===true),live=()=>current()===true&&(!nativePrepared?receipt.current()===true:true),layers=receipt.layers??[receipt];if(!exactBoundary()||!(await Promise.all(layers.map(async r=>await H(r.png)===r.pngSHA))).every(Boolean))return null;
  const timing=phase=>{try{if(nativePrepared)onStage?.('prepared-native-approved-'+phase);}catch{}};timing('omission-start');
  const original=source.slice(),sourceSha=await H(original),omission=await prepareProtectedSupplementOriginalOmission({source:original,sourceSha,receipt:nativePrepared?sourceReceipt:receipt,open,OPS,current:live});
  if(!exactBoundary()||!omission?.binding||omission.binding.sourceSha!==sourceSha||omission.binding.pageNumber!==receipt.page||await H(omission.bytes)!==omission.binding.sha)return null;
  timing('omission-current');
  const load=b=>PDFDocument.load(b,{updateMetadata:false,throwOnInvalidObject:true}),native=await load(output),base=await load(original),omitted=await load(omission.bytes),page=native.getPage(receipt.page-1),originalPage=base.getPage(receipt.page-1);
  const refs=p=>{const v=p.node.get(N('Contents'));return v instanceof PDFArray?v.asArray():[v];},raw=(d,r)=>{const v=d.context.lookup(r);return v instanceof PDFRawStream?decodePDFRawStream(v).decode():null;};
  const before=refs(originalPage),after=refs(omitted.getPage(receipt.page-1)),strict=refs(page);if(before.length!==1||after.length!==1||native.getPageCount()!==base.getPageCount())return null;
  const sourceStream=raw(base,before[0]),cleanStream=raw(omitted,after[0]);if(!sourceStream||!cleanStream)return null;
  const decorations=nativePrepared?sourceReceipt.decorations??[]:[],decorationEdits=preparedDecorationRawEdits(sourceStream,decorations,tokenize);if(!decorationEdits||decorations.length&&receipt.decorations!==decorations)return null;
  const replacements=[...omission.binding.protectedSupplementEdits,...decorationEdits],applyRaw=(src,edits)=>{let v=Array.from(src,x=>String.fromCharCode(x)).join('');for(const e of edits.slice().sort((a,b)=>b.offset-a.offset))v=v.slice(0,e.offset)+e.value+v.slice(e.offset+e.length);return Uint8Array.from(v,x=>x.charCodeAt(0));},cleanAll=decorations.length?applyRaw(sourceStream,replacements):cleanStream;
  const candidates=strict.flatMap(ref=>{const bytes=raw(native,ref),merged=bytes&&mergeProtectedSupplementEdits(sourceStream,bytes,cleanAll,replacements);return merged?[{ref,merged}]:[];});
  if(candidates.length!==1||!live())return null;
  const chosen=candidates[0],merged=chosen.merged;
  const hashRaw=async d=>new Map(await Promise.all(d.context.enumerateIndirectObjects().filter(([,o])=>o instanceof PDFRawStream).map(async([r,o])=>[String(r),await H(o.getContents())])));
  const originalHashes=await hashRaw(native);
  native.context.assign(chosen.ref,native.context.flateStream(merged));
  const omittedStrict=await native.save({useObjectStreams:false}),omittedRead=await load(omittedStrict),omittedHashes=await hashRaw(omittedRead);if([...originalHashes].some(([r,h])=>r!==String(chosen.ref)&&omittedHashes.get(r)!==h)||await H(raw(omittedRead,chosen.ref))!==await H(merged))return null;
  const nativeDelta=omission.binding.protectedSupplementSearchDelta,defaultNormalization=nativeDelta?.normalization==='pdfjs-default';
  const decorationOPS=decorations.length?OPS:null,a=await readRows(open,omittedStrict,receipt.page,defaultNormalization,decorationOPS);if(!live()||a.rotation!==0)return null;
  const priorRows=await readRows(open,output,receipt.page,defaultNormalization,decorationOPS),compact=s=>s.normalize('NFC').replace(/\s/gu,'');
  if(decorations.length){const keys=decorations.map(d=>JSON.stringify([d.ink,d.bounds]));if(keys.some(k=>priorRows.vectors.filter(v=>JSON.stringify(v)===k).length!==1)||!same(priorRows.vectors.filter(v=>!keys.includes(JSON.stringify(v))),a.vectors))return null;}
  if(defaultNormalization){const expected=protectedSupplementSearchableDelta(nativeDelta.original,nativeDelta.omitted),actual=protectedSupplementSearchableDelta(priorRows.rows,a.rows);if(!expected||!actual||!same(expected,actual))return null;}
  else{if(receipt.layers)return null;let priorText=compact(priorRows.rows.map(r=>r[0]).join(''));for(const t of receipt.targets){const needle=compact(t.original);if(!needle||priorText.split(needle).length!==2)return null;priorText=priorText.replace(needle,'');}if(compact(a.rows.map(r=>r[0]).join(''))!==priorText)return null;}
  timing('strict-merge-current');
  // The independently reopened strict graph above is still untouched.
  // Its raw stream checks and PDF.js source readback remain independent;
  // reuse this exact parsed writer and still independently reopen final bytes.
  const pdf=omittedRead,pageOut=pdf.getPage(receipt.page-1);
  const append=[];for(const layer of layers){const [x,y,X,Y]=layer.box;if(!rect(layer.box))return null;const image=await pdf.embedPng(layer.png);if(nativePrepared)append.push({image,x,y,width:X-x,height:Y-y});else pageOut.drawImage(image,{x,y,width:X-x,height:Y-y});}if(nativePrepared&&!appendNativeLogicalRoleImageOperators(pdf,pageOut,append))return null;
  const resources=pageOut.node.Resources(),cloned=resources.clone(pdf.context),fonts=resources.lookup(N('Font'));if(!(fonts instanceof PDFDict))return null;cloned.set(N('Font'),fonts.clone(pdf.context));pageOut.node.set(N('Resources'),cloned);
  const commands=[];let id=0;
  for(const {text,scope:[l,b,r,t]} of receipt.lines){const chars=[...text];for(let start=0;start<chars.length;start+=120){const part=chars.slice(start,start+120).join('');while(cloned.lookup(N('Font')).has(N('VisualDraftSearch'+id)))id++;const f=attachSearchFont(pdf,pageOut,part,id++);if(!f)return null;const size=(t-b)*.78,px=l+(r-l)*start/chars.length,scale=(r-l)/chars.length/size*100;if(!(size>0&&scale>0))return null;commands.push('q BT '+f.key+' '+size.toFixed(6)+' Tf '+scale.toFixed(8)+' Tz 3 Tr 1 0 0 1 '+px.toFixed(6)+' '+(b+(t-b-size)*.5).toFixed(6)+' Tm <'+f.encoded+'> Tj ET Q\n');}}
  const ref=pdf.context.register(pdf.context.flateStream(new TextEncoder().encode(commands.join('')))),contents=pageOut.node.get(N('Contents'));pageOut.node.set(N('Contents'),pdf.context.obj([...(contents instanceof PDFArray?contents.asArray():[contents]),ref]));
  const bytes=await pdf.save({useObjectStreams:false});if(!live())return null;const finalGraph=await load(bytes),finalHashes=await hashRaw(finalGraph);if([...omittedHashes].some(([r,h])=>finalHashes.get(r)!==h))return null;
  timing('target-write-current');
  const reopened=await readRows(open,bytes,receipt.page,defaultNormalization),suffix=reopened.rows.slice(a.rows.length),norm=s=>s.normalize('NFC').replace(/\s/gu,'');
  timing('target-reopen-current');
  return exactBoundary()&&reopened.pages===a.pages&&same(reopened.view,a.view)&&reopened.rotation===a.rotation&&same(reopened.rows.slice(0,a.rows.length),a.rows)&&norm(suffix.map(r=>r[0]).join(''))===norm(nativePrepared?receipt.renderedTarget??receipt.target:receipt.target)?bytes:null;
 }catch{return null;}
}
