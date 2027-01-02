// Source-only replacement of independently re-proven canonical rotated
// words; malformed extractor aliases remain historical/held, not candidates.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFile,writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import manuals from '../src/public-draft-result-pack.json' with {type:'json'};
import review from '../src/fo04-orthogonal-original-source-review.json' with {type:'json'};
import {retainedCanonicalSourceGroups} from '../src/retained-reading-alignment.mjs';
import {readRetainedSearchablePage} from '../src/retained-searchable-archive.mjs';
const H=v=>createHash('sha256').update(v).digest('hex'),J=x=>H(JSON.stringify(x)),hex=x=>typeof x==='string'&&/^[a-f0-9]{64}$/u.test(x),eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b),key=x=>x.sourceSHA+':'+x.targetSHA,norm=s=>s.normalize('NFKC').toLowerCase().replace(/\s+/gu,' ').trim();
export function verifyRotatedCanonicalAssociation(q){
 try{
  const {evidenceSHA,...p}=q;
  if(p.schema!=='current-qualified-canonical-rotated-source-correction-proposal-v1'||p.sourceOnly!==true||p.paintAuthority!==false||p.saveAuthority!==false||p.automaticStore!==false||p.installedArchiveAuthority!==false||p.sourceExact!==true||p.targetUnchanged!==true||p.edition!==review.edition||!review.sourceCompletePages.includes(p.page)||p.kind!=='body-group'||J(p)!==evidenceSHA||H(p.source)!==p.sourceSHA||H(p.target)!==p.targetSHA||H(p.priorMalformedSource)!==p.priorMalformedSourceSHA||p.source===p.priorMalformedSource||![p.captureSHA,p.packageSHA,p.beforeSHA,p.afterSHA,p.receiptSHA,p.independentReviewSHA,p.placementSHA].every(hex))return false;
  const manual=manuals.find(m=>m.rawSHA===p.edition),a=readRetainedSearchablePage(manual,p.page),s=manual.nativeSkeleton[p.page-1].units.map(u=>u.orig);
  if(!a||a.proofSHA!==p.priorArchiveProofSHA||!eq(p.sourceMembers,p.ordinals.map(i=>({ordinal:i,sourceSHA:H(s[i]),rawSource:s[i]})))||!a.rows.some(r=>eq(r.memberOrdinals,p.ordinals)&&r.source===p.priorMalformedSource&&r.translation===p.target)||!eq(p.priorOrigin,{edition:p.edition,page:p.page,kind:p.kind,evidenceSHA:a.record.afterSHA}))return false;
  const g=retainedCanonicalSourceGroups({edition:p.edition,page:p.page,sources:s}).find(r=>eq(r.indices,p.ordinals)&&r.source===p.source&&r.target===p.target&&!r.needsReview);
  return !!g&&J(g)===p.canonicalSourceAuthoritySHA&&J({indices:g.indices,sourceSHA:g.sourceSHA,targetSHA:g.targetSHA,kind:g.kind,needsReview:g.needsReview})===p.canonicalBindingSHA;
 }catch{return false;}
}
export function installRotatedCanonicalAssociationCustody({pack,index,custody,packSHA,indexSHA}){
 assert.equal(custody.schema,'current-rotated-canonical-source-association-custody-v1');
 assert.equal(custody.priorAssociationFileSHA,packSHA);assert.equal(custody.priorIndexSHA,indexSHA);assert.equal(index.associationFileSHA,packSHA);assert.equal(index.pairCount,pack.pairs.length);
 assert.equal(custody.sourceOnly,true);for(const k of ['automaticStore','paintAuthority','saveAuthority','installedArchiveAuthority'])assert.equal(custody[k],false);
 const retired=new Map(custody.retiredPairs.map(p=>[key(p),p])),scope=new Set(),canonical=new Map(),priorBits=Buffer.from(index.eligibleBits,'base64');
 assert.equal(retired.size,custody.retiredPairs.length);
 for(const q of custody.proofs){assert.ok(verifyRotatedCanonicalAssociation(q),'canonical source proof');assert.equal(q.packageSHA,custody.actualPackageSHA);const sk=q.edition+':'+q.page+':'+q.kind+':'+q.sourceSHA;assert.ok(!scope.has(sk));scope.add(sk);
  const old=retired.get(q.priorMalformedSourceSHA+':'+q.targetSHA);assert.ok(old&&old.translation===q.target&&old.retireOrigins.some(o=>eq(o,q.priorOrigin)));
  const k=key(q),row=canonical.get(k)??{source:q.source,sourceSHA:q.sourceSHA,targetSHA:q.targetSHA,translation:q.target,origins:[]};assert.equal(row.source,q.source);row.origins.push({edition:q.edition,page:q.page,kind:q.kind,evidenceSHA:q.evidenceSHA});canonical.set(k,row);
 }
 for(const [k,r] of retired){const p=pack.pairs.find(x=>key(x)===k);assert.ok(p&&p.translation===r.translation&&H(r.oldSource)===r.sourceSHA&&eq(p.origins,r.allOrigins));const fromProof=custody.proofs.filter(q=>q.priorMalformedSourceSHA===r.sourceSHA&&q.targetSHA===r.targetSHA).map(q=>q.priorOrigin);assert.equal(fromProof.length,r.retireOrigins.length);assert.ok(fromProof.every(o=>r.retireOrigins.some(v=>eq(o,v))));
  const remaining=p.origins.filter(o=>!r.retireOrigins.some(v=>eq(o,v)));assert.ok(eq(remaining,r.heldOrigins)&&remaining.every(o=>o.edition===review.edition&&o.kind==='body-group'&&review.sourceHeldPages.some(x=>x.page===o.page)),'unrelated valid origins cannot be removed');
  assert.ok(!pack.seeds.some(s=>s.unitSha===r.sourceSHA&&s.targetSha===r.targetSHA));
 }
 const pairs=[],remap=new Map(),nextEligible=new Set(),retiredCanon=new Set([...retired.values()].map(r=>H(norm(r.oldSource))));
 for(const [i,p] of pack.pairs.entries()){
  if(retired.has(key(p))){assert.ok(priorBits[i>>3]&(1<<(i%8)));continue;}
  remap.set(i,pairs.length);if(priorBits[i>>3]&(1<<(i%8)))nextEligible.add(pairs.length);pairs.push(p);
 }
 const refs={};for(const [h,i] of Object.entries(index.canonicalRefs)){if(!remap.has(i)){assert.ok(retiredCanon.has(h));continue;}refs[h]=remap.get(i);}
 for(const [,p]of canonical){const h=H(norm(p.source));assert.ok(!pack.pairs.some(x=>x.sourceSHA===p.sourceSHA)&&!Object.hasOwn(refs,h)&&!index.scopeRequired.includes(h));refs[h]=pairs.length;nextEligible.add(pairs.length);const {source,...record}=p;pairs.push(record);}
 const bits=Buffer.alloc(Math.ceil(pairs.length/8));for(const i of nextEligible)bits[i>>3]|=1<<(i%8);
 const next={...pack,pairs},bytes=JSON.stringify(next)+'\n',ref={...index,associationFileSHA:H(bytes),pairCount:pairs.length,eligibleBits:bits.toString('base64'),canonicalRefs:refs,canonicalCountAudit:index.canonicalCountAudit-retiredCanon.size+canonical.size,knownReferenceCount:Object.keys(refs).length};
 return {pack:next,index:ref,bytes,added:canonical.size,retired:retired.size,heldHistoricalOrigins:[...retired.values()].reduce((n,x)=>n+x.heldOrigins.length,0),eligible:nextEligible.size};
}
if(process.argv[1]&&pathToFileURL(resolve(process.argv[1])).href===import.meta.url){
 const pf='src/reviewed-accepted-page-associations.json',ix='src/positive-approved-semantic-reference-index.json',cf='src/current-rotated-canonical-association-custody.json',a=await readFile(pf),b=await readFile(ix),c=JSON.parse(await readFile(cf));
 const result=installRotatedCanonicalAssociationCustody({pack:JSON.parse(a),index:JSON.parse(b),custody:c,packSHA:H(a),indexSHA:H(b)});
 if(process.argv.includes('--install')){await writeFile(pf,result.bytes);await writeFile(ix,JSON.stringify(result.index)+'\n');}
 console.log({added:result.added,retired:result.retired,heldHistoricalOrigins:result.heldHistoricalOrigins,pairs:result.pack.pairs.length,eligible:result.eligible,packSHA:result.index.associationFileSHA,indexSHA:H(JSON.stringify(result.index)+'\n')});
}
