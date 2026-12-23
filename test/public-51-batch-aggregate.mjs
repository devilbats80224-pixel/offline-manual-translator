import {readFile} from 'node:fs/promises';
import {validateRegistry,makeBatch,sha} from './public-51-batch-gate.mjs';
const registry=JSON.parse(await readFile(new URL('./public-51-source-pins.json',import.meta.url))),rows=validateRegistry(registry),packageSha=process.env.PUBLIC_BATCH_PACKAGE_SHA;
const outcome=process.env.PRODUCER_OUTCOME,producerSha=process.env.PRODUCER_SHA;
if(!['success','failure'].includes(outcome)||!/^[a-f0-9]{64}$/u.test(producerSha??''))throw Error('missing exact build producer provenance');
const receipts=[],failures=[],missing=[];
for(let shard=0;shard<8;shard++){
 let d;try{const base=`proof-shards/public-51-${shard}`,bytes=await readFile(base+'/receipt.json'),marker=(await readFile(base+'/receipt.sha256','utf8')).trim();if(sha(bytes)!==marker)throw Error('receipt hash mismatch');d=JSON.parse(bytes);}catch{missing.push(shard);continue;}
 if(d.schema!==1||d.run!==process.env.GITHUB_RUN_ID||d.attempt!==process.env.GITHUB_RUN_ATTEMPT||d.shard!==shard||d.packageSha!==packageSha||!Array.isArray(d.receipts)||!Array.isArray(d.failures))throw Error('shard identity mismatch');
 const ids=rows.filter((_,i)=>i%8===shard).map(r=>r.id);
 const delivered=[...d.receipts,...d.failures].map(r=>r.id);
 if(delivered.length!==ids.length||new Set(delivered).size!==ids.length||!ids.every(id=>delivered.includes(id)))throw Error('shard coverage mismatch');
 receipts.push(...d.receipts);failures.push(...d.failures.map(x=>({id:x.id,firstFailedStage:['exact-public-source','current-native-source-inventory'].includes(x.firstFailedStage)?x.firstFailedStage:'receipt-invalid'})));
}
const proof=makeBatch(registry,packageSha,receipts);
console.log(JSON.stringify({documents:proof.documents,pages:proof.pages,exactNativeInventory:proof.exactInventory,visibleOrSemanticAcceptance:0,producerOutcome:outcome,producerSha,releaseAccepted:false,missingShards:missing,failures,pending:proof.pending,scope:'Current package-bound source census only; native items are not translation completeness.'}));
if(proof.pending.length||missing.length||failures.length)process.exitCode=1;
