// Explicit local audited corpus input; never auto-approve new associations.
// Source text remains in existing authorized evidence, target text remains
// in the single installed accepted association pack.
import {readFile,writeFile} from 'node:fs/promises';import {createHash} from 'node:crypto';import {resolve,join} from 'node:path';
const [auditDir,outFile='src/positive-approved-semantic-reference-index.json']=process.argv.slice(2);
if(!auditDir)throw Error('Expected the existing independently audited source catalogue directory');
const H=x=>createHash('sha256').update(x).digest('hex'),N=x=>x.normalize('NFKC').toLowerCase().replace(/\s+/gu,' ').trim(),T=x=>x.normalize('NFKC').replace(/\s+/gu,' ').trim();
const read=async n=>JSON.parse(await readFile(join(auditDir,n),'utf8')),readLines=async n=>(await readFile(join(auditDir,n),'utf8')).trim().split('\n').filter(Boolean).map(JSON.parse);
const packBytes=await readFile('src/reviewed-accepted-page-associations.json'),pack=JSON.parse(packBytes);
const census=await read('all-approved-semantic-default-audit-receipt.json'),independent=await read('balanced-known-v8-independent-audit.json');
if(census.associationSHA!==H(packBytes)||independent.eligibleRelationshipsCovered!==census.trainEligibleCurrentPairs||independent.reservedHeldoutOverlap!==0||independent.newPublicCandidatesIncluded!==0)throw Error('Exact current source independent audit required');
const current=await readLines('all-current-association-audit.jsonl'),canon=await readLines('raw-model-canonical-known-probe-plan.jsonl'),clusters=await read('all-approved-ambiguity-clusters.json');
const ordinal=new Map(pack.pairs.map((p,i)=>[p.sourceSHA+':'+p.targetSHA,i])),eligible=new Set(),by=new Map();
for(const x of current){
 const index=ordinal.get(x.sourceSHA+':'+x.targetSHA);
 if(index===undefined||typeof x.source!=='string'||H(x.source)!==x.sourceSHA||H(x.target)!==x.targetSHA||pack.pairs[index].translation!==x.target)throw Error('Current source and target mismatch');
 if(x.status!=='verified-train-eligible')continue;eligible.add(index);const k=N(x.source),rows=by.get(k)??[];rows.push(x);by.set(k,rows);
}
if(eligible.size!==independent.eligibleRelationshipsCovered||canon.length!==independent.canonicalInputs)throw Error('Audit count mismatch');
const refs={};
for(const x of canon){const k=N(x.input),match=by.get(k)?.find(p=>T(p.target)===T(x.expected));if(match)refs[H(k)]=ordinal.get(match.sourceSHA+':'+match.targetSHA);}
const bits=Buffer.alloc(Math.ceil(pack.pairs.length/8));for(const i of eligible)bits[i>>3]|=1<<(i%8);
const result={schema:'exact-current-positive-reference-index-v1',associationFileSHA:census.associationSHA,associationLedgerSHA:pack.ledgerSHA,sourceOnly:true,paintAuthority:false,saveAuthority:false,automaticStore:false,pairCount:pack.pairs.length,eligibleBits:bits.toString('base64'),canonicalRefs:refs,scopeRequired:clusters.map(c=>H(c.sourceKey)),canonicalCountAudit:canon.length,knownReferenceCount:Object.keys(refs).length};
await writeFile(resolve(outFile),JSON.stringify(result)+'\n');console.log({references:Object.keys(refs).length,eligible:eligible.size,scopeRequired:result.scopeRequired.length,indexSHA:H(JSON.stringify(result)+'\n')});
