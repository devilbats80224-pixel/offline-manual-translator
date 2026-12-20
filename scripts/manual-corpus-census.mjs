import {createHash} from 'node:crypto';
import {lstat,readFile} from 'node:fs/promises';
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';
import {PDFDocument,PDFName,PDFNumber} from 'pdf-lib';
import {rotatedObservationBox} from './manual-corpus-rotated-source.mjs';

const sha=x=>typeof x==='string'&&/^[a-f0-9]{64}$/u.test(x);
const id=x=>typeof x==='string'&&/^[A-Za-z0-9][A-Za-z0-9_-]{0,79}$/u.test(x);
const hash=x=>createHash('sha256').update(x).digest('hex');
const key=(...parts)=>hash(JSON.stringify(parts));
const pinned=(b,d)=>Buffer.isBuffer(b)&&sha(d)&&hash(b)===d;
const parsed=b=>{try{return JSON.parse(b);}catch{return null;}};
const jsonl=b=>{
 try{
  if(b.length>16*1024*1024)return null;
  const a=b.toString('utf8').trimEnd().split('\n');
  return a.length<=10_000?a.map(r=>JSON.parse(r)):null;
 }catch{return null;}
};
const rect=a=>Array.isArray(a)&&a.length===4&&a.every(Number.isFinite)&&a[0]<a[2]&&a[1]<a[3];
const tolerance=.08;
const equal=(a,b)=>a.length===b.length&&a.every((x,i)=>Math.abs(x-b[i])<=tolerance);
const fromOrigin=(a)=>Array.isArray(a)&&a.length===4&&a.every(Number.isFinite)?[a[0],a[1],a[0]+a[2],a[1]+a[3]]:[];
const fits=(b,g)=>rect(b)&&b[0]>=g[0]-tolerance&&b[1]>=g[1]-tolerance&&b[2]<=g[2]+tolerance&&b[3]<=g[3]+tolerance;
const original=(r,id,sha,pageCount)=>r?.role==='original'&&r.doc===id&&r.sha256===sha&&r.pageCount===pageCount;
const orderedPages=(r,n)=>Array.isArray(r)&&r.length===n&&r.every((p,i)=>p?.page===i+1);

export function importCorpusSource({id:doc,sourceSha,actualSourceSha,actual,ocr,result,expectedPages,pin,recovery,rotationRecovery}){
 if(!id(doc)||!sha(sourceSha)||!Number.isInteger(expectedPages)||expectedPages<1||expectedPages>10_000)
   throw Error('invalid-source-census-identity');
 const old=pinned(ocr,pin?.legacySha)&&sha(pin?.legacyRecipe)?jsonl(ocr):null;
 const meta=pinned(result,pin?.resultSha)?parsed(result):null;
 const matched=actualSourceSha===sourceSha&&actual?.length===expectedPages;
 const legacyBound=matched&&meta?.id===doc&&meta.sourceSHA===sourceSha&&meta.originalPages===expectedPages&&orderedPages(old,expectedPages);
 const p=recovery?.pin;
 const overrideSetValid=Array.isArray(p?.pages)&&p.pages.length>0&&p.pages.length<=expectedPages&&
    new Set(p.pages).size===p.pages.length&&p.pages.every((n,i)=>Number.isInteger(n)&&n>=1&&n<=expectedPages&&(!i||n>p.pages[i-1]));
 const correction=pinned(recovery?.ocr,p?.ocrSha)&&pinned(recovery?.recipe,p?.recipeSha)&&pinned(recovery?.geometry,p?.geometrySha)&&
    matched&&legacyBound&&p.sourceSha===sourceSha&&overrideSetValid&&p.pages.every(n=>
      Array.isArray(old[n-1]?.lines)&&old[n-1].lines.length===0)?jsonl(recovery.ocr):null;
 const comparator=correction?jsonl(recovery.geometry):null;
 const pagesAgree=list=>Array.isArray(list)&&list.length===p.pages.length&&list.every((r,i)=>r?.page===p.pages[i]&&original(r,doc,sourceSha,expectedPages));
 const override=correction?.every(x=>x?.schema===2)&&pagesAgree(correction)&&pagesAgree(comparator)
   ?new Map(correction.map((r,i)=>[r.page,{ocr:r,source:comparator[i]}])):null;
 const rp=rotationRecovery?.pin;
 const requestedRotations=Array.isArray(rp?.pages)&&rp.pages.length<=11&&rp.pages.every((n,i)=>
   Number.isInteger(n)&&n>=1&&n<=expectedPages&&(!i||n>rp.pages[i-1]))?rp.pages:[];
 const rotated=legacyBound&&rp?.sourceSha===sourceSha&&pinned(rotationRecovery?.ocr,rp.ocrSha)&&
   pinned(rotationRecovery?.recipe,rp.recipeSha)?jsonl(rotationRecovery.ocr):null;
 const rotatedIndex=rotated?.length===requestedRotations.length&&rotated.every((r,i)=>r?.schema===3&&
   r.page===requestedRotations[i]&&original(r,doc,sourceSha,expectedPages)&&r.recipeSha===rp.recipeSha&&
   r.coordinateSystem==='crop-pdf-v1')?new Map(rotated.map(r=>[r.page,r])):null;
 const pages=Array.from({length:expectedPages},(_,i)=>{
   const page=i+1,a=actual?.[i],sourcePage=matched&&rect(a?.view)&&rect(a?.media)&&[0,90,180,270].includes(a?.rotation)&&Number.isFinite(a?.userUnit)&&a.userUnit>0;
   const geometry=sourcePage?key('source-geometry',a.view,a.media,a.rotation,a.userUnit):null;
   const unknown=(reason,unplacedObservations=0)=>({page,mode:'unknown',geometry,rows:[],state:'reextract',content:'unknown',reason,
     ...(unplacedObservations?{unplacedObservations}:{})});
   if(!sourcePage||!legacyBound)return unknown('source-or-archive-not-bound');
   const isOverride=overrideSetValid&&p.pages.includes(page);
   const fixed=isOverride?override?.get(page):null;
   if(isOverride&&(!fixed||!equal(fromOrigin(fixed.source.media),a.media)))return unknown('recovery-not-bound');
   const isRotating=requestedRotations.includes(page);
   const model=isRotating?rotatedIndex?.get(page):null;
   if(isRotating&&(!model||isOverride||a.userUnit!==1||model.rotation!==a.rotation||
      !rect(model.view)||!rect(model.media)||!equal(model.view,a.view)||!equal(model.media,a.media)))
      return unknown('rotation-sidecar-not-bound');
   const observation=model??fixed?.ocr??old[i], observations=model?model.observations:observation?.lines;
   if(observation?.rotation!==a.rotation||!model&&a.rotation!==0||a.userUnit!==1)
     return unknown('rotation-or-unit-unproven',Array.isArray(observations)?observations.filter(r=>typeof r?.t==='string'&&r.t.trim()).length:0);
   if(!fixed&&!model&&(Math.abs(a.media[0])>tolerance||Math.abs(a.media[1])>tolerance))
     return unknown('legacy-origin-offset-unproven');
   if(!Array.isArray(observations)||!observations.length||observations.length>10_000)
     return unknown('no-ocr-observations-not-blank');
   const roles=observations.map((r,j)=>{
    const b=model?rotatedObservationBox(a.view,a.rotation,model.raster,r?.boxNormBL):fromOrigin(r?.b);
    if(model&&(!b||!rect(r?.boxPdf)||!equal(b,r.boxPdf)))return null;
    if(!fits(b,a.media)||!fits(b,a.view)||typeof r?.t!=='string'||!r.t.trim()||r.t.length>8192||
       !Number.isFinite(r.c)||r.c<0||r.c>1)return null;
    return {id:'obs-'+(j+1),segment:key('observed-ocr-line',geometry,b,r.t),terms:null,
      confidence:r.c<.8?'under-0.8':'at-least-0.8'};
   });
   if(roles.some(x=>!x))return unknown('observation-geometry-unproven');
   const recipe=model?rp.recipeSha:fixed?p.recipeSha:pin.legacyRecipe;
   const observationKey=key('candidate-observations',recipe,sourceSha,page,geometry,roles.map(r=>r.segment));
   // No planner inventory and no approval: OCR candidate lines are neither
   // source-complete nor reviewed segmentation.
   return {page,mode:'unknown',geometry,rows:roles,state:model?'rotated-source-observations':fixed?'recovered-source-observations':'legacy-source-observations',
    content:'ocr-text-observed',observationKey,recipe};
 });
 return {id:doc,sourceSha,pages};
}

const mediaBox=b=>[b.x,b.y,b.x+b.width,b.y+b.height];
export async function inspectSourcePageGeometry(bytes){
 const pdf=await PDFDocument.load(bytes,{updateMetadata:false,throwOnInvalidObject:true});
 return pdf.getPages().map(page=>{
  const media=mediaBox(page.getMediaBox()),crop=mediaBox(page.getCropBox()),unit=page.node.lookupMaybe(PDFName.of('UserUnit'),PDFNumber);
  const rotation=((page.getRotation().angle%360)+360)%360;
  const view=[Math.max(media[0],crop[0]),Math.max(media[1],crop[1]),Math.min(media[2],crop[2]),Math.min(media[3],crop[3])];
  return {media,view,rotation,userUnit:unit?.asNumber()??1};
 });
}
async function local(path,limit=16*1024*1024){
 const st=await lstat(path);
 if(!st.isFile()||st.size>limit)throw Error('cannot-read-private-census');
 return readFile(path);
}
async function optional(path,limit){try{return await local(path,limit);}catch{return null;}}
async function cli([queuePath,policyPath,policySha,archiveRoot,detail,...extra]){
 if(!queuePath||!policyPath||!sha(policySha)||!archiveRoot||extra.length||detail&&detail!=='--steps')
   throw Error('expected-census-arguments');
 const bytes=await local(policyPath),policy=pinned(bytes,policySha)?parsed(bytes):null;
 const queueBytes=await local(queuePath);
 const queue=policy?.schema===1&&pinned(queueBytes,policy.queueSha)?parsed(queueBytes):null;
 if(!Array.isArray(queue?.rows)||!queue.rows.length||queue.rows.length>1000||!pinned(await optional(join(archiveRoot,'independent-readback.swift')),policy.legacyRecipe))throw Error('unbound-census-catalog');
 const cases=[],ids=new Set(),byState={},confidence={'under-0.8':0,'at-least-0.8':0};
 let catalogPageCount=0;
 for(const entry of queue.rows){
  if(!id(entry?.id)||ids.has(entry.id)||!Number.isInteger(entry.pages)||entry.pages<1||
     (catalogPageCount+=entry.pages)>40_000)throw Error('invalid-source-census-identity');
  ids.add(entry.id);
  const pin=Object.hasOwn(policy.documents??{},entry.id)?policy.documents[entry.id]:null;
  const [ocr,result,pdf]=await Promise.all([
   optional(join(archiveRoot,entry.id,'original-ocr.jsonl')),optional(join(archiveRoot,entry.id,'result.json')),optional(entry.absolute,80*1024*1024)
  ]);
  const actualSourceSha=pdf?hash(pdf):null;
  let actual;
  if(actualSourceSha===entry.sha256)try{actual=await inspectSourcePageGeometry(pdf);}catch{}
  const adjust=pin?.recovery;let recovery;
  if(adjust){
   const [ocr,geometry,recipe]=await Promise.all([optional(adjust.ocrPath),optional(adjust.geometryPath),optional(adjust.recipePath)]);
   recovery={ocr,geometry,recipe,pin:adjust};
  }
  const selected=pin?.rotationRecovery;let rotationRecovery;
  if(selected){
   const [ocr,recipe]=await Promise.all([optional(selected.ocrPath),optional(selected.recipePath)]);
   rotationRecovery={ocr,recipe,pin:selected};
  }
  const doc=importCorpusSource({id:entry.id,sourceSha:entry.sha256,expectedPages:entry.pages,actualSourceSha,actual,ocr,result,recovery,rotationRecovery,
   pin:{...pin,legacyRecipe:policy.legacyRecipe}});
  for(const page of doc.pages){
   const b=byState[page.state]??={pages:0,observations:0,unplacedObservations:0,unknownContent:0,byReason:{}};
   b.pages++;b.observations+=page.rows.length;b.unplacedObservations+=page.unplacedObservations??0;b.unknownContent+=page.content==='unknown'?1:0;
   if(page.reason)b.byReason[page.reason]=(b.byReason[page.reason]??0)+1;
   for(const r of page.rows)confidence[r.confidence]++;
  }
  cases.push(doc);
 }
 const counts={documents:cases.length,pages:catalogPageCount,byState,confidence,approvedPages:0,knownBlankPages:0};
 console.log(JSON.stringify(detail==='--steps'?{schema:1,keys:{},cases,counts}:counts));
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 try{await cli(process.argv.slice(2));}
 catch(e){
  console.error('manual-corpus-census: '+(['expected-census-arguments','unbound-census-catalog','invalid-source-census-identity'].includes(e.message)?e.message:'cannot-read-private-census'));
  process.exitCode=1;
 }
}
