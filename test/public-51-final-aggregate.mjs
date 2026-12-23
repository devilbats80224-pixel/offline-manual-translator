import {readFile} from 'node:fs/promises';
import {validateRegistry,makeBatch,sha} from './public-51-batch-gate.mjs';
const registry=JSON.parse(await readFile(new URL('./public-51-source-pins.json',import.meta.url))),rows=validateRegistry(registry);
const pins=JSON.parse(await readFile(new URL('./public-51-final-pins.json',import.meta.url))),packageSha=pins.packageSha;
const pending=new Set(pins.routes.map(r=>r.id));
const old=JSON.parse(await readFile('prior-verified/prior-receipts.json','utf8'));
if(sha(await readFile('prior-verified/prior-receipts.json'))!==process.env.PRIOR_RECEIPT_SHA||old.run!==pins.priorRun||old.packageSha!==packageSha||old.receipts.length!==47||old.failures.length!==4)throw Error('prior proof identity');
const base=makeBatch(registry,packageSha,old.receipts);
if(base.exactInventory!==47||base.pending.length!==4||!base.pending.every(id=>pending.has(id)))throw Error('prior exact evidence mismatch');
const selected=pins.routes.map(r=>rows.find(x=>x.id===r.id)),receipts=[...old.receipts],failures=[],missing=[];
const codes=new Set(['ENOTFOUND','EAI_AGAIN','ECONNRESET','ECONNREFUSED','ETIMEDOUT','UND_ERR_CONNECT_TIMEOUT','UND_ERR_HEADERS_TIMEOUT','UND_ERR_SOCKET','CERT_HAS_EXPIRED','UNABLE_TO_VERIFY_LEAF_SIGNATURE','ERR_TLS_CERT_ALTNAME_INVALID','unclassified']);
const reasons=new Set(['timeout','network','response-origin','redirect-not-followed','publisher-access-check','rate-limit','http-status','non-pdf-content-type','missing-body','body-timeout','body-read','source-size-bound','non-pdf-magic','source-sha-mismatch','source-observation-error','native-extraction-error']);
for(let shard=0;shard<4;shard++){
 let d;try{const dir=`recovery-shards/public-51-final-${shard}`,b=await readFile(dir+'/receipt.json'),m=(await readFile(dir+'/receipt.sha256','utf8')).trim();if(sha(b)!==m)throw Error('bad receipt');d=JSON.parse(b);}catch{missing.push(shard);continue;}
 if(d.schema!==1||d.run!==process.env.GITHUB_RUN_ID||d.attempt!==process.env.GITHUB_RUN_ATTEMPT||d.shard!==shard||d.packageSha!==packageSha||!Array.isArray(d.receipts)||!Array.isArray(d.failures))throw Error('recovery shard identity');
 const ids=selected.filter((_,i)=>i%4===shard).map(r=>r.id),delivered=[...d.receipts,...d.failures].map(x=>x.id);
 if(delivered.length!==ids.length||new Set(delivered).size!==ids.length||!ids.every(id=>delivered.includes(id)))throw Error('recovery scope mismatch');
 receipts.push(...d.receipts);
 for(const x of d.failures){
  if(x.networkCode!==undefined&&!codes.has(x.networkCode)||!reasons.has(x.reason)||!['exact-public-source','current-native-source-inventory'].includes(x.firstFailedStage)||x.httpStatus!==undefined&&(!Number.isInteger(x.httpStatus)||x.httpStatus<100||x.httpStatus>599))throw Error('typed source failure malformed');
  failures.push({id:x.id,firstFailedStage:x.firstFailedStage,reason:x.reason,...(x.httpStatus?{httpStatus:x.httpStatus}:{}),...(x.networkCode?{networkCode:x.networkCode}:{})});
 }
}
const final=makeBatch(registry,packageSha,receipts);
console.log(JSON.stringify({documents:51,pages:384,previousExactInventory:47,additionalExactInventory:final.exactInventory-47,exactNativeInventory:final.exactInventory,visibleOrSemanticAcceptance:0,producerOutcome:pins.producerOutcome,releaseAccepted:false,missing,failures,pending:final.pending,scope:'Exact previously verified source receipts reused, only4 attempted; no translation acceptance.'}));
if(final.pending.length||missing.length||failures.length)process.exitCode=1;
