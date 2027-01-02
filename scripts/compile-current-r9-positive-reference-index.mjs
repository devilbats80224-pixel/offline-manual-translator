// Reproduce the current incremental R9 positive source authority from the
// already independently checked R8 immutable source data. No model inference,
// inactive target resurrection, global semantic promotion or physical authority.
import {createHash} from 'node:crypto';
import {readFile,writeFile} from 'node:fs/promises';
import {verifyCurrentR9SourceOwners} from './verify-current-r9-source-owner.mjs';
const [previousAssociationFile,previousPositiveFile,outFile]=process.argv.slice(2);
if(!previousAssociationFile||!previousPositiveFile||!outFile)throw Error('Expected exact R8 association file, R8 positive index and output path');
const H=x=>createHash('sha256').update(x).digest('hex'),N=x=>x.normalize('NFKC').toLowerCase().replace(/\s+/gu,' ').trim(),J=x=>JSON.stringify(x),same=(a,b)=>J(a)===J(b),require=(ok,reason)=>{if(!ok)throw Error(reason);};
const read=async f=>JSON.parse(await readFile(f,'utf8'));
const proof=await read('src/current-r9-independent-source-owner-approval.json'),sourcePackBytes=await readFile('src/reviewed-accepted-page-associations.json'),oldPackBytes=await readFile(previousAssociationFile),oldIndexBytes=await readFile(previousPositiveFile);
require(H(oldPackBytes)===proof.previousAssociationFileSHA&&H(oldIndexBytes)===proof.previousPositiveIndexSHA&&H(sourcePackBytes)===proof.candidateAssociationFileSHA,'Exact current/prior source pins');
const old=JSON.parse(oldIndexBytes),previous=JSON.parse(oldPackBytes),pack=JSON.parse(sourcePackBytes),docs=await read('src/public-draft-result-pack.json'),rows=verifyCurrentR9SourceOwners(proof,pack,docs);
require(rows?.length===26&&old.associationFileSHA===proof.previousAssociationFileSHA&&old.associationLedgerSHA===pack.ledgerSHA&&old.pairCount===previous.pairs.length&&pack.pairs.length===old.pairCount+18,'Exact source eligibility delta');
const affected=new Set(rows.map(x=>x.r.pairOrdinal));
for(let i=0;i<previous.pairs.length;i++){
 const p=previous.pairs[i],q=pack.pairs[i];
 if(!affected.has(i)){require(same(p,q),'Foreign prior relationship changed');continue;}
 const {origins:po,...pv}=p,{origins:qo,...qv}=q;require(same(pv,qv)&&po.every(o=>qo.some(v=>same(o,v))),'Prior source or target changed');
 const added=qo.filter(o=>!po.some(v=>same(o,v)));require(added.every(o=>rows.some(x=>x.r.pairOrdinal===i&&same(o,x.origin))),'Unknown added scope');
}
for(let i=previous.pairs.length;i<pack.pairs.length;i++)require(affected.has(i)&&pack.pairs[i].origins.every(o=>rows.some(x=>x.r.pairOrdinal===i&&same(o,x.origin))),'Unproven new relationship');
const bits=Buffer.alloc(Math.ceil(pack.pairs.length/8)),previousBits=Buffer.from(old.eligibleBits,'base64');previousBits.copy(bits);
const scope=new Set(old.scopeRequired);
for(const i of proof.nativeActionOrdinals){
 const r=rows.find(x=>x.r.pairOrdinal===i);require(r&&!(bits[i>>3]&(1<<(i%8))),'Expected newly eligible exact native meaning');
 bits[i>>3]|=1<<(i%8);const k=H(N(r.source));require(!Object.hasOwn(old.canonicalRefs,k),'No global semantic promotion');scope.add(k);
}
require(!(bits[117>>3]&(1<<(117%8))),'Retired heading must remain inactive');
const result={...old,associationFileSHA:proof.candidateAssociationFileSHA,pairCount:pack.pairs.length,eligibleBits:bits.toString('base64'),scopeRequired:[...scope]},bytes=J(result)+'\n';
require(H(bytes)===proof.candidatePositiveIndexSHA,'Reproduced exact pinned R9 positive index');
await writeFile(outFile,bytes,{flag:'wx'});console.log(JSON.stringify({eligible:[...bits].reduce((n,b)=>n+b.toString(2).replace(/0/g,'').length,0),scopeRequired:scope.size,sha256:H(bytes)}));
