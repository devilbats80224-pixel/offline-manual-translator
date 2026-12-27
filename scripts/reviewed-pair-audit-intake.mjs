// Metadata-only bulk review queue. Actual product QA is not semantic approval.
// No source/target prose is loaded or emitted, and this module never builds,
// activates or imports a translation-memory index or modifies a user store.
import {createHash} from 'node:crypto';
import {constants,closeSync,fstatSync,openSync,readSync} from 'node:fs';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {bundledReviewedPairSourcePins} from '../src/reviewed-pair-bundled.mjs';
import {isBundledIndependentOccurrenceAnchor} from '../src/reviewed-pair-occurrence-source-pins.mjs';
const hash=b=>createHash('sha256').update(b).digest('hex');
const hex=x=>typeof x==='string'&&/^[a-f0-9]{64}$/u.test(x);
const sha1=x=>typeof x==='string'&&/^[a-f0-9]{40}$/u.test(x);
const pos=x=>Number.isSafeInteger(x)&&x>0;
const nonnegative=x=>Number.isSafeInteger(x)&&x>=0;
const need=(x,code)=>{if(!x)throw Error(code);};
const loc=(edition,page,ordinal)=>JSON.stringify([edition,page,ordinal]);
const verifiedState=new Set(['approved-complete','verified-relation','context-verified-relation','page-local-context-verified','typed-role-verified','typed-label-verified','named-header-verified','structural-role-verified']);
const authorizedState=new Set([...verifiedState,'source-only','candidate']);
const boundRows=20000;
const sameSource=(record,page,row)=>record.sourceSHA===row.sourceSHA&&record.targetSHA===row.targetSHA&&record.sourceNativeSHA===page.sourceNativeSHA&&record.sourceGeometrySHA===page.sourceGeometrySHA;
const same=(record,page,row)=>sameSource(record,page,row)&&record.nativeAnchorSHA===row.sourceAnchorSHA;
const complete=(p,r)=>[r.sourceSHA,r.targetSHA,p.sourceNativeSHA,p.sourceGeometrySHA,r.sourceAnchorSHA].every(hex)&&r.sourceSHA!==r.targetSHA;

export function classifyReviewedPairAudit(pages,pins){
 need(Array.isArray(pages)&&Array.isArray(pins)&&pages.length<=1200&&pins.length<=boundRows,'audit-bounds');
 const prior=new Map(),seen=new Set(),seenPages=new Set(),queue=[];
 for(const r of pins){
  need(r&&hex(r.edition)&&pos(r.page)&&pos(r.ordinal)&&[r.sourceSHA,r.targetSHA,r.sourceNativeSHA,r.sourceGeometrySHA,r.nativeAnchorSHA,r.contextSHA,r.reviewEvidenceSHA].every(hex)&&authorizedState.has(r.state),'prior-pin-shape');
  const k=loc(r.edition,r.page,r.ordinal);need(!prior.has(k),'prior-physical-conflict');prior.set(k,r);
 }
 const counts={body:0,ocr:0,bodyScreenClear:0,existingExact:0,existingIndependentAnchor:0,existingDeterministic:0,existingSourceOnlyOrCandidate:0,existingDrift:0,pinsNotObserved:0,unindexedClear:0,priorityReproof:0,unindexedClearReview:0,otherBody:0};
 const pinSeen=new Set();
 for(const p of pages){
  need(p&&hex(p.edition)&&pos(p.page)&&Array.isArray(p.rows)&&p.rows.length<=2500,'page-shape');
  const pageKey=loc(p.edition,p.page,0);need(!seenPages.has(pageKey),'duplicate-page');seenPages.add(pageKey);
  for(const r of p.rows){
   need(r&&['body','ocr'].includes(r.kind)&&pos(r.ordinal)&&typeof r.category==='string'&&Array.isArray(r.qaFlags)&&typeof r.procedureRelation==='boolean','row-shape');
   const k=loc(p.edition,p.page,r.ordinal)+':'+r.kind;need(!seen.has(k)&&seen.size<boundRows,'duplicate-row-or-bound');seen.add(k);
   if(r.kind==='ocr'){counts.ocr++;continue;}
   counts.body++;const clear=r.category==='chineseScreenClear';if(clear)counts.bodyScreenClear++;
   const key=loc(p.edition,p.page,r.ordinal),existing=prior.get(key);
   if(existing){
    pinSeen.add(key);
    if(same(existing,p,r)){counts.existingExact++;if(verifiedState.has(existing.state))counts.existingDeterministic++;else counts.existingSourceOnlyOrCandidate++;}
    else if(r.sourceAnchorSHA===null&&sameSource(existing,p,r)&&verifiedState.has(existing.state)&&isBundledIndependentOccurrenceAnchor(existing)){counts.existingIndependentAnchor++;counts.existingDeterministic++;}
    else counts.existingDrift++;
    continue;
   }
   if(!clear){counts.otherBody++;continue;}
   counts.unindexedClear++;
   const priority=complete(p,r)&&r.procedureRelation===true&&r.qaFlags.length===0;
   if(priority)counts.priorityReproof++;else counts.unindexedClearReview++;
   // Only exact source-linear metadata can enter the later review queue;
   // unavailable anchors are still counted, never manufactured or learned.
   if(complete(p,r))queue.push(Object.freeze({edition:p.edition,page:p.page,ordinal:r.ordinal,sourceSHA:r.sourceSHA,targetSHA:r.targetSHA,
    sourceNativeSHA:p.sourceNativeSHA,sourceGeometrySHA:p.sourceGeometrySHA,nativeAnchorSHA:r.sourceAnchorSHA,disposition:priority?'deterministic-reproof-required':'semantic-review-required',automaticStore:false,paintAuthority:false}));
  }
 }
 counts.pinsNotObserved=prior.size-pinSeen.size;
 return Object.freeze({counts:Object.freeze(counts),queue:Object.freeze(queue),approval:'not-granted',automaticStore:false,paintAuthority:false});
}
const maxFile=16*1024*1024;
function readPinned(file,expected,size=null){
 need(hex(expected)&&(size===null||pos(size)&&size<=maxFile),'receipt-pin-shape');
 let fd;try{
  fd=openSync(file,constants.O_RDONLY|constants.O_NOFOLLOW|constants.O_NONBLOCK);
  const a=fstatSync(fd);need(a.isFile()&&a.size>0&&a.size<=maxFile&&(size===null||a.size===size),'receipt-file-shape');
  const buffer=Buffer.alloc(a.size+1);let length=0;
  while(length<buffer.length){const n=readSync(fd,buffer,length,buffer.length-length,null);if(n===0)break;length+=n;}
  const bytes=buffer.subarray(0,length),b=fstatSync(fd);
  need(bytes.length===a.size&&a.dev===b.dev&&a.ino===b.ino&&a.size===b.size&&a.mtimeMs===b.mtimeMs&&a.ctimeMs===b.ctimeMs&&hash(bytes)===expected,'receipt-digest');
  return JSON.parse(bytes.toString('utf8'));
 }finally{if(fd!==undefined)closeSync(fd);}
}
const fields=['run','attempt','packageSha','manifestSha','publicCommit','fixtureCheckoutSHA','prHeadSHA','prBaseSHA'];
const identity=(a,b)=>fields.every(k=>a[k]===b[k]);
export function readExactAuditBatch(directory,indexSHA){
 const index=readPinned(resolve(directory,'owner-index.json'),indexSHA);
 need(index?.schema==='owner-exact-typed-shards-v1'&&typeof index.run==='string'&&/^[0-9]{1,20}$/u.test(index.run)&&hex(index.manifestSha)&&Array.isArray(index.shards)&&index.shards.length>0&&index.shards.length<=32,'owner-index-shape');
 const s=index.summary,summary=readPinned(resolve(directory,'current-product-qa-summary.json'),s?.receiptSHA,s?.receiptBytes);
 need(summary?.schema==='actual-current-product-qa-aggregate-v1'&&summary.run===index.run&&summary.manifestSha===index.manifestSha&&hex(summary.packageSha)&&
  ['publicCommit','fixtureCheckoutSHA','prHeadSHA','prBaseSHA'].every(k=>sha1(summary[k]))&&summary.completeActualPairedOutput===true&&summary.semanticAcceptance==='unknown'&&summary.visualAcceptance==='unknown'&&summary.sourceRegionAcceptance==='unknown'&&
  pos(summary.expectedDocuments)&&pos(summary.expectedPages)&&summary.observedDocuments===summary.expectedDocuments&&summary.missingShards===0,'aggregate-identity');
 const pages=[],docs=new Set(),shards=new Set(),expectedDocs=new Map();
 need(Array.isArray(summary.documents)&&summary.documents.length===summary.expectedDocuments,'aggregate-document-list');
 for(const d of summary.documents){
  need(d.successful===true&&typeof d.id==='string'&&/^[a-z0-9-]{1,100}$/u.test(d.id)&&hex(d.sourceSHA)&&pos(d.expectedPages)&&d.observedPages===d.expectedPages&&d.completePairedPages===d.expectedPages&&!expectedDocs.has(d.sourceSHA),'aggregate-document-identity');
  expectedDocs.set(d.sourceSHA,d);
 }
 for(const pin of index.shards){
  need(nonnegative(pin.shard)&&pin.shard<32&&!shards.has(pin.shard)&&identity({...pin,run:index.run},summary),'shard-pin-identity');shards.add(pin.shard);
  const r=readPinned(resolve(directory,'current-product-qa-'+pin.shard+'.json'),pin.receiptSHA,pin.receiptBytes);
  need(r.schema===4&&r.shard===pin.shard&&identity(r,summary)&&Array.isArray(r.receipts),'shard-identity');
  for(const d of r.receipts){
   need(d.successful===true&&hex(d.sourceSha)&&hex(d.outputSha)&&d.packageSha===summary.packageSha&&pos(d.pages)&&!docs.has(d.sourceSha)&&Array.isArray(d.pagesObserved)&&d.pagesObserved.length===d.pages,'document-identity');const expected=expectedDocs.get(d.sourceSha);need(expected?.id===d.id&&expected.expectedPages===d.pages,'document-aggregate-drift');docs.add(d.sourceSha);
   for(const [i,p] of d.pagesObserved.entries()){
    need(p.page===i+1&&p.edition===d.sourceSha&&p.packageSHA===summary.packageSha&&p.outputSHA===d.outputSha&&Array.isArray(p.rows)&&p.observedPairIdentityComplete===true&&p.semanticAcceptance==='unknown'&&p.visualAcceptance==='unknown'&&p.sourceRegionAcceptance==='unknown','page-identity');
    pages.push(p);
   }
  }
 }
 need([...shards].sort((a,b)=>a-b).every((n,i)=>n===i)&&docs.size===summary.expectedDocuments&&pages.length===summary.expectedPages&&summary.totals?.rows===pages.reduce((n,p)=>n+p.rows.length,0),'aggregate-cardinality');
 return {pages,identity:Object.freeze(Object.fromEntries(fields.map(k=>[k,summary[k]])))};
}
if(process.argv[1]&&pathToFileURL(resolve(process.argv[1])).href===import.meta.url){
 try{
  need(process.argv.length===4,'usage');
  const {pages,identity}=readExactAuditBatch(process.argv[2],process.argv[3]),result=classifyReviewedPairAudit(pages,bundledReviewedPairSourcePins());
  console.log(JSON.stringify({schema:'reviewed-pair-audit-intake-v1',identity,...result.counts,exactAnchorQueue:result.queue.length,approval:result.approval,automaticStore:false,paintAuthority:false}));
 }catch{console.error('reviewed-pair audit intake held: exact receipt or candidate identity invalid');process.exitCode=1;}
}
