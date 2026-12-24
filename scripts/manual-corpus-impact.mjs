import {createHash} from 'node:crypto';
import {readFile,lstat} from 'node:fs/promises';
import {pathToFileURL} from 'node:url';

const stages=['extract','segment','translate','layout','preview-translator','preview-sop','export','surface-smoke'];
const signature=x=>typeof x==='string'&&/^[a-f0-9]{64}$/u.test(x)?x:null;
const id=x=>typeof x==='string'&&/^[A-Za-z0-9][A-Za-z0-9_-]{0,79}$/u.test(x);
const digest=(...parts)=>parts.some(x=>x===null)?null:createHash('sha256').update(JSON.stringify([1,...parts])).digest('hex');
const atKey=at=>JSON.stringify([at.id,at.page,at.row??null,at.stage]);
const stop=reason=>{throw new Error(reason);};
const statuses=new Set(['passed','manual','failed']);
function stageEvidence(baseline){
 const map=new Map(),duplicates=new Set();
 if(baseline?.schema!==1||!Array.isArray(baseline.checks))return map;
 if(baseline.checks.length>1_000_000)stop('previous-check-limit');
 for(const check of baseline.checks){
  const a=check?.at;
  if(!a||!id(a.id)||!Number.isSafeInteger(a.page)||a.page<1||!stages.includes(a.stage)||
     (a.stage==='translate'?!id(a.row):a.row!==undefined))continue;
  const key=atKey(a);
  if(map.has(key))duplicates.add(key);
  map.set(key,signature(check.key)&&signature(check.proof)&&statuses.has(check.result)?check:null);
 }
 for(const key of duplicates)map.delete(key);
 return map;
}

export function planManualCorpusImpact(candidate,baseline){
 if(candidate?.schema!==1||!Array.isArray(candidate.cases)||!candidate.cases.length||candidate.cases.length>5000)
   stop('invalid-candidate');
 const old=stageEvidence(baseline), keys=candidate.keys??{}, versions=candidate.glossaryTerms??{};
 const counts=Object.fromEntries(stages.map(s=>[s,{reuse:0,recheck:0,manual:0}]));
 const steps=[], ids=new Set();let pageCount=0,rowCount=0,pagesWithoutInventory=0;
 function add(at,key,prerequisites=[]){
  const prev=old.get(atKey(at));
  let action='recheck',reason='no-compatible-proof';
  if(at.stage==='surface-smoke')reason='every-page';
  else if(prerequisites.some(x=>x.action==='manual')){action='manual';reason='manual-upstream';}
  else if(prerequisites.some(x=>x.action==='recheck'))reason='upstream-recheck';
  else if(!key)reason='missing-current-provenance';
  else if(prev?.key===key){
   if(prev.result==='passed'){action='reuse';reason='compatible-proof';}
   else if(prev.result==='manual'){action='manual';reason='unresolved-review';}
   else reason='previous-check-failed';
  }else if(prev)reason='changed-provenance';
  counts[at.stage][action]++;
  const step={at,key,action,reason};steps.push(step);return step;
 }
 for(const d of candidate.cases){
  if(!id(d?.id)||ids.has(d.id)||!Array.isArray(d.pages)||!d.pages.length||d.pages.length>10_000)
    stop('invalid-document');
  ids.add(d.id);
  for(const [index,p] of d.pages.entries()){
   if(p?.page!==index+1||++pageCount>40_000||!Array.isArray(p.rows)||p.rows.length>10_000)
     stop('invalid-page');
   const slot={id:d.id,page:p.page};
   if(!signature(p.inventory))pagesWithoutInventory++;
   const mark=(stage,key,needs=[],row)=>add({...slot,stage,...(row===undefined?{}:{row})},key,needs);
   // Only independently established raster-only can skip native invalidation
   // (and vice versa). New and uncertain pages carry both extraction keys.
   const mode=['native','raster','hybrid'].includes(p.mode)?p.mode:'unknown';
   const extraction=digest('extract',signature(d.sourceSha),p.page,signature(p.geometry),mode,
    mode==='raster'?false:signature(keys.native),mode==='native'?false:signature(keys.raster));
   const e=mark('extract',extraction);
   const segmentation=digest('segment',extraction,signature(keys.segment),signature(p.inventory));
   const g=mark('segment',segmentation,[e]);
   const rows=new Set(), translations=[];
   for(const r of p.rows){
    if(!id(r?.id)||rows.has(r.id)||++rowCount>250_000)stop('invalid-row');
    rows.add(r.id);
    let dictionary=signature(keys.glossary);
    // A complete dependency list is an assertion about consulted candidate
    // keys, including exact misses. Without it, use the whole glossary key.
    if(Array.isArray(r.terms)){
      const terms=[...new Set(r.terms)].sort();
      if(terms.length>512||terms.some(x=>!id(x)))stop('invalid-glossary-dependency');
      const keyed=terms.map(k=>[k,Object.hasOwn(versions,k)?signature(versions[k]):null]);
      dictionary=keyed.some(([,v])=>v===null)?null:digest('selected-glossary',keyed);
    }
    const t=digest('translate',segmentation,r.id,signature(r.segment),signature(keys.rules),dictionary);
    translations.push(mark('translate',t,[g],r.id));
   }
   const ordered=translations.some(t=>!t.key)?null:translations.map(t=>t.key);
   const layout=digest('layout',segmentation,ordered,signature(keys.layout));
   const l=mark('layout',layout,[g,...translations]);
   mark('preview-translator',digest('preview-translator',layout,signature(keys.translator)),[l]);
   mark('preview-sop',digest('preview-sop',layout,signature(keys.sop)),[l]);
   mark('export',digest('export',layout,signature(keys.export)),[l]);
   // Intended for a lightweight existence/page-number/status probe, not
   // manual review or translation of this list.
   mark('surface-smoke',null);
  }
 }
 return {schema:1,documents:ids.size,pages:pageCount,listedRows:rowCount,pagesWithoutInventory,counts,steps};
}

const readPrivate=async path=>{
 const info=await lstat(path);
 if(!info.isFile()||info.size>32*1024*1024)stop('input-not-bounded-file');
 try{return JSON.parse(await readFile(path,'utf8'));}
 catch{stop('invalid-json');}
};
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 try{
  const [candidate,baseline,detail,...extra]=process.argv.slice(2);
  if(!candidate||!baseline||extra.length||detail&&detail!=='--steps')stop('expected-arguments');
  const plan=planManualCorpusImpact(await readPrivate(candidate),baseline==='-'?null:await readPrivate(baseline));
  if(detail!=='--steps')delete plan.steps;
  console.log(JSON.stringify(plan));
 }catch(e){
  const internal=['invalid-candidate','previous-check-limit','invalid-document','invalid-page','invalid-row','invalid-glossary-dependency','input-not-bounded-file','invalid-json','expected-arguments'];
  console.error('manual-corpus-impact: '+(internal.includes(e.message)?e.message:'cannot-read-input'));
  process.exitCode=1;
 }
}
