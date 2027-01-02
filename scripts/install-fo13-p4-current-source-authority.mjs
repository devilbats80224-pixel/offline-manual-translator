// Source-qualified exact association delta. The existing independent overlay
// is already verified; do not fetch/reparse its PDF or publish its evidence.
import {readFile,writeFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import manuals from '../src/public-draft-result-pack.json' with {type:'json'};
const H=x=>createHash('sha256').update(x).digest('hex'),J=x=>H(JSON.stringify(x)),eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b),hex=x=>typeof x==='string'&&/^[a-f0-9]{64}$/u.test(x);
const need=(v,s)=>{if(!v)throw Error('Fo13 exact current source association: '+s);};
const scopeKey=s=>H(s.normalize('NFKC').toLowerCase().replace(/\s+/gu,' ').trim());
const fields=['qualifiedLedgerSHA','sourceNativePackSHA','reviewSHA','receiptSHA','actualBeforeSHA','actualAfterSHA','actualSavedPDFSHA','actualReopenedTextSHA'];
export function verifyFo13P4AuthorityCustody(c){
 try{
  if(c.schema!=='current-fo13-p4-exact-source-authority-v1'||c.overlaySHA!=='d2b4ba3dfcc4dd551d6120f99ae97446156cc49c049a28701fb440278ae199ac'||c.edition!=='fb13fa4bc3db01823fa9c11b8425efb7b217bf77f2fb5c4f4c368acbede93899'||c.page!==4||c.sourceOnly!==true||c.paintAuthority!==false||c.saveAuthority!==false||c.automaticStore!==false||!fields.every(k=>hex(c[k]))||c.reviewSHA!=='6d69c214d64cf19a717e3f506861a4523ed879fbcd639f1b89dabf48f6108b56'||c.sourceCandidateSHA!=='4ac34ab6843c69eb9e9287b74c6f0011ea7bdffe')return false;
  const p=manuals.find(x=>x.rawSHA===c.edition),u=p?.nativeSkeleton[c.page-1]?.units,b=p?.body[c.page-1];
  if(!u||u.length!==c.sourceCount||J(u.map(x=>x.orig))!==c.nativeSourceSHA||!eq(c.rows.map(r=>r.ordinal),[11,15,16]))return false;
  const expected=[[11,-1,-1,'768460828611c2c9a164313ff6935a9b01ce24c8cae5a1f7c153691b6fcac8c3'],[15,444,471,'1338c2d4c9e0eb6f27b869516a11d0d6ecf55d61d9ca311d0b6ad4de7c1aa8e5'],[16,445,-1,'3a146d30e34e937e42cd17c908f4cb91a8dffe248f4d7ec061a0f66e46bddbbd']];
  return c.rows.every((r,i)=>eq([r.ordinal,r.priorPairOrdinal,r.existingPairOrdinal,r.targetSHA],expected[i])&&r.evidenceSHA===c.reviewSHA&&H(u[r.ordinal].orig)===r.sourceSHA&&u[r.ordinal].orig===u[r.ordinal].text&&H(b.result[r.ordinal])===r.priorTargetSHA&&H(r.target)===r.targetSHA&&r.targetSHA!==r.priorTargetSHA&&(r.priorPairOrdinal<0?r.priorOrigin===null:r.priorOrigin?.edition===c.edition&&r.priorOrigin.page===c.page&&r.priorOrigin.kind==='body'&&hex(r.priorOrigin.evidenceSHA)));
 }catch{return false;}
}
export function installFo13P4Authority({pack,index,custody,packSHA,indexSHA}){
 need(verifyFo13P4AuthorityCustody(custody),'independent source/capture proof');
 need(packSHA===custody.priorPackSHA&&indexSHA===custody.priorIndexSHA&&index.associationFileSHA===packSHA&&index.pairCount===pack.pairs.length,'prior exact source digest');
 const next=structuredClone(pack),ref=structuredClone(index),oldBits=Buffer.from(index.eligibleBits,'base64'),bits=Buffer.alloc(Math.ceil((pack.pairs.length+2)/8));oldBits.copy(bits);
 const live=i=>!!(bits[i>>3]&(1<<(i%8))),scope=o=>o.edition===custody.edition&&o.page===custody.page&&o.kind==='body',changes=[];
 const units=manuals.find(x=>x.rawSHA===custody.edition).nativeSkeleton[custody.page-1].units;
 for(const q of custody.rows){
  const hits=next.pairs.flatMap((p,i)=>p.sourceSHA===q.sourceSHA?[{p,i}]:[]);
  const scoped=hits.flatMap(({p})=>p.origins.filter(scope));
  need(scoped.length===(q.priorOrigin?1:0),'exact prior scope multiplicity');
  if(q.priorOrigin){const old=next.pairs[q.priorPairOrdinal];need(live(q.priorPairOrdinal)&&old?.sourceSHA===q.sourceSHA&&old.targetSHA===q.priorTargetSHA&&eq(scoped[0],q.priorOrigin)&&old.origins.length>1,'old source retains independent other scopes');old.origins=old.origins.filter(o=>!eq(o,q.priorOrigin));}
  const origin={edition:custody.edition,page:custody.page,kind:'body',evidenceSHA:q.evidenceSHA};
  let newOrdinal=q.existingPairOrdinal;
  if(newOrdinal>=0){const p=next.pairs[newOrdinal];need(live(newOrdinal)&&p.sourceSHA===q.sourceSHA&&p.targetSHA===q.targetSHA&&p.translation===q.target&&eq(p.origins,q.existingEquivalentOtherOrigins),'existing pair origin exact');p.origins.push(origin);}
  else{need(!hits.some(({p})=>p.targetSHA===q.targetSHA),'new pair already exists');newOrdinal=next.pairs.length;next.pairs.push({sourceSHA:q.sourceSHA,targetSHA:q.targetSHA,translation:q.target,origins:[origin]});bits[newOrdinal>>3]|=1<<(newOrdinal%8);}
  // The original seed's prior review cannot certify a fresh target.
  next.seeds=next.seeds.filter(s=>!(s.edition===custody.edition&&s.page===custody.page&&s.unitSha===q.sourceSHA&&s.targetSha===q.priorTargetSHA));
  const key=scopeKey(units[q.ordinal].orig);delete ref.canonicalRefs[key];if(!ref.scopeRequired.includes(key))ref.scopeRequired.push(key);
  changes.push({ordinal:q.ordinal,sourceSHA:q.sourceSHA,oldPairOrdinal:q.priorPairOrdinal,newPairOrdinal:newOrdinal,origin});
 }
 ref.pairCount=next.pairs.length;ref.eligibleBits=bits.toString('base64');ref.knownReferenceCount=Object.keys(ref.canonicalRefs).length;
 const bytes=JSON.stringify(next)+'\n';ref.associationFileSHA=H(bytes);return {pack:next,index:ref,bytes,changes};
}
if(process.argv[1]&&pathToFileURL(resolve(process.argv[1])).href===import.meta.url){
 const pf='src/reviewed-accepted-page-associations.json',ix='src/positive-approved-semantic-reference-index.json',cf='src/current-fo13-p4-exact-source-authority-custody.json',a=await readFile(pf),b=await readFile(ix),c=JSON.parse(await readFile(cf));const r=installFo13P4Authority({pack:JSON.parse(a),index:JSON.parse(b),custody:c,packSHA:H(a),indexSHA:H(b)});
 if(process.argv.includes('--install')){await writeFile(pf,r.bytes);await writeFile(ix,JSON.stringify(r.index)+'\n');}
 console.log(JSON.stringify({changes:r.changes,packSHA:r.index.associationFileSHA,indexSHA:H(JSON.stringify(r.index)+'\n'),pairCount:r.index.pairCount}));
}
