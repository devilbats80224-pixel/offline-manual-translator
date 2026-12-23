import {readFile} from 'node:fs/promises';
import {validateRegistry,sha} from './public-51-batch-gate.mjs';
import {outputIdentity} from './public-51-output-gate.mjs';
const registry=JSON.parse(await readFile(new URL('./public-51-source-pins.json',import.meta.url))),rows=validateRegistry(registry),packageSha=process.env.PUBLIC_BATCH_PACKAGE_SHA;
const need=x=>{if(!x)throw Error('output aggregate receipt guard');};
const validCount=x=>Number.isSafeInteger(x)&&x>=0&&x<=10000000;
const all=[],missing=[];
for(let shard=0;shard<8;shard++){
 let d;try{const b='proof-shards/served-51-'+shard,bytes=await readFile(b+'/receipt.json'),hash=(await readFile(b+'/receipt.sha256','utf8')).trim();need(sha(bytes)===hash);d=JSON.parse(bytes);}catch{missing.push(shard);continue;}
 need(d.schema===1&&d.run===process.env.GITHUB_RUN_ID&&d.attempt===process.env.GITHUB_RUN_ATTEMPT&&d.shard===shard&&d.packageSha===packageSha&&Array.isArray(d.receipts));
 const assigned=rows.filter((_,i)=>i%8===shard);need(d.receipts.length===assigned.length);
 for(let i=0;i<assigned.length;i++){
  const expected=assigned[i],r=d.receipts[i];need(r.id===expected.id&&r.sourceSha===expected.sha256&&r.packageSha===packageSha&&r.pages===expected.pages&&typeof r.successful==='boolean'&&Array.isArray(r.pagesObserved));
  need(r.pagesObserved.length===0||r.pagesObserved.length===r.pages);
  need(r.pagesObserved.every((p,j)=>p.page===j+1&&p.semanticAcceptance===0&&p.nativeVisibleAcceptance===0&&p.visualCoverage==='unverified'&&p.termActivation==='unverified'&&[p.nativeItems,p.nativeBoundItems,p.nativeUnboundItems,p.bodyRows,p.ocrRows].every(validCount)&&p.nativeItems===p.nativeBoundItems+p.nativeUnboundItems&&Object.values(p.reading).every(validCount)&&Object.values(p.placement).every(validCount)&&Object.values(p.reading).reduce((n,x)=>n+x,0)===p.bodyRows+p.ocrRows&&Object.values(p.placement).reduce((n,x)=>n+x,0)===p.bodyRows+p.ocrRows));
  if(r.outputSha&&r.pagesObserved.length)need(r.resultSha===outputIdentity({sourceSha:r.sourceSha,packageSha,outputSha:r.outputSha,rows:r.pagesObserved}));
  if(r.successful)need(r.stage==='observed'&&r.outward===0&&r.pagesObserved.length===r.pages&&r.pagesObserved.every(p=>p.bodyPaired)&&r.outputSha);
  all.push(r);
 }
}
const sums={},add=(k,v)=>sums[k]=(sums[k]??0)+v;
const docs=rows.map(row=>{
 const r=all.find(x=>x.id===row.id);
 if(!r)return {id:row.id,pages:row.pages,stage:'missing-shard'};
 const counts={};const addDoc=(k,v)=>counts[k]=(counts[k]??0)+v;
 for(const p of r.pagesObserved){
  for(const k of ['nativeItems','nativeBoundItems','nativeUnboundItems','bodyRows','ocrRows'])addDoc(k,p[k]);
  for(const [key,v]of Object.entries(p.reading))addDoc('reading_'+key,v);
  for(const [key,v]of Object.entries(p.placement))addDoc('placement_'+key,v);
 }
 for(const [key,v]of Object.entries(counts))add(key,v);
 return {id:r.id,pages:r.pages,stage:r.stage,successful:r.successful,observedPages:r.pagesObserved.length,memoryHits:r.memoryHits,procedureHits:r.procedureHits,modelRequests:r.modelRequests,reviewedPack:r.reviewedPack,...counts};
});
console.log(JSON.stringify({documents:rows.length,pages:384,observedDocuments:all.length,successfulDocuments:all.filter(x=>x.successful).length,missingShards:missing,currentServedAsset:packageSha,semanticallyAccepted:0,nativeVisibleAccepted:0,visualCoverage:'not measured',termActivationPerUnit:'not measured',releaseAccepted:false,counts:sums,documentsSummary:docs}));
if(missing.length||all.some(x=>!x.successful))process.exitCode=1;
