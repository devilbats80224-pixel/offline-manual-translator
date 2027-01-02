import assert from'node:assert/strict';import{createHash}from'node:crypto';
import packs from '../src/public-draft-result-pack.json'with{type:'json'};import pins from './cornell-current-paragraph-source-pins.json'with{type:'json'};
import custody from '../src/current-cornell-mask-history-semantic-revision.json' with{type:'json'};
import{nativeSemanticGroupsForPage}from'../src/source-semantic-group.mjs';
import{readRetainedSearchablePage}from'../src/retained-searchable-archive.mjs';
import{readEarlyBundledDraft,readBundledCompletedVisualFrame,readVerifiedInstalledVisualArchive}from'../src/reviewed-results-pack.mjs';
const H=x=>createHash('sha256').update(x).digest('hex'),pack=packs.find(x=>x.id==='asml-cornell-stepper-training');
const currentOwned=(pin,section,body,rows)=>{try{const ids=pin.memberOrdinals;if(!ids.every((i,k)=>Number.isSafeInteger(i)&&i>=0&&(!k||i===ids[k-1]+1))||!ids.every(i=>section.units[i]?.orig===body.lines[i]&&section.units[i].text===body.lines[i]&&!body.unresolved[i]))return false;
 if(H(ids.map(i=>section.units[i].orig).join(' '))!==pin.sourceSHA||H(ids.map(i=>body.result[i]).filter(Boolean).join(' '))!==pin.targetSHA)return false;
 const actual=rows.filter(row=>row.memberOrdinals?.some(i=>ids.includes(i)));return JSON.stringify(actual.map(x=>({rowId:x.rowId,memberOrdinals:x.memberOrdinals,sourceSHA:H(x.source),targetSHA:H(x.translation)})))===JSON.stringify(pin.rows)&&JSON.stringify(actual.flatMap(r=>r.memberOrdinals))===JSON.stringify(ids);
}catch{return false;}};
// The current cross-page mask history correction touched different owners
// on the same two source pages. Accept the exact registered correction
// successor only if the prior archive, unchanged original, corrected visual
// bytes and disjoint local rows are all authenticated by the active reader.
function currentParagraphArchiveProof(pin,q){
 try{
  if(!q?.record||q.record.edition!==pack.rawSHA||q.record.page!==pin.page)return false;
  if(q.proofSHA===pin.archiveProofSHA)return true;
  const c=q.record.localTerminologyCorrection,proof=custody.localProofs.filter(r=>r.edition===pack.rawSHA&&r.page===pin.page);
  return proof.length===1&&c?.schema==='exact-inherited-local-terminology-v1'&&c.edition===pack.rawSHA&&c.page===pin.page&&q.record.priorArchiveProofSHA===pin.archiveProofSHA&&c.priorArchiveProofSHA===pin.archiveProofSHA&&
   q.proofSHA===proof[0].proofSHA&&H(JSON.stringify(c))===q.proofSHA&&c.priorBeforeSHA===q.record.beforeSHA&&c.priorAfterSHA===proof[0].priorAfterSHA&&c.afterSHA===proof[0].afterSHA&&c.afterSHA===q.record.afterSHA&&
   c.sourceOnly===true&&c.paintAuthority===false&&c.saveAuthority===false&&c.automaticStore===false&&c.exteriorChanged===0&&c.foreignChanged===0&&Array.isArray(c.rows)&&c.rows.length>0&&c.rows.every(r=>Number.isSafeInteger(r.ordinal)&&!pin.memberOrdinals.includes(r.ordinal));
 }catch{return false;}
}
// Current source owns the same ten printed complete paragraphs through
// compact logical extraction and exact accepted archive, not obsolete split
// members/targets. No fabricated native-paint or old app-path claims.
export async function verifyCornellCurrentParagraphArchive(doc,historyPins,sourceBytes){
 assert.equal(doc.fileDigest,pack.rawSHA);assert.equal(H(sourceBytes),pack.rawSHA);assert.equal(sourceBytes.length,pack.rawBytes);
 assert.equal(pins.length,10);assert.equal(historyPins.length,10);const prior=readEarlyBundledDraft({sha:pack.rawSHA,bytes:pack.rawBytes,recipe:pack.recipe}),frames=new Map();let members=0,legacyMembers=0,retainedNativeGroups=0;
 for(const pin of pins){
  const historical=historyPins.find(r=>r.page===pin.page&&r.sourceSHA===pin.sourceSHA);assert.ok(historical&&historical.members.length===pin.legacyMemberCount);
  const section=doc.sections[pin.page-1],body=prior.body[pin.page-1],image=prior.images[pin.page-1],q=readRetainedSearchablePage(pack,pin.page);
  assert.ok(currentParagraphArchiveProof(pin,q),'exact current archive proof or authenticated disjoint local correction successor');assert.deepEqual(section.units.map(u=>u.orig),q.body.lines);assert.ok(currentOwned(pin,section,body,q.rows),'complete actual current source and target span');
  const actualNative=nativeSemanticGroupsForPage(doc,pin.page-1).filter(g=>g.role==='native-continued-paragraph'&&H(g.source)===pin.sourceSHA);
  // Current extraction still retains the exact two-member p2 paragraph.
  // Its physical current owner must agree with the reviewed archive;
  // nine other old paragraph groupings no longer exist.
  if(pin.page===2&&pin.sourceSHA==='f6a16a6cf37d1dfbb83278450345c639e587407dbe7b40ed15737632652d6039'){
   assert.equal(actualNative.length,1);assert.deepEqual(actualNative[0].members.map(m=>m.ordinal),pin.memberOrdinals);assert.equal(actualNative[0].sourceProvenance,'native-item-bound');retainedNativeGroups++;
  }else assert.equal(actualNative.length,0,'no obsolete duplicated continued paragraph');
  if(!frames.has(pin.page)){const f=await readBundledCompletedVisualFrame(prior,pin.page,{body,image,geometry:section.view,current:()=>true});assert.ok(f?.current());const proof=readVerifiedInstalledVisualArchive(f,{page:pin.page,body,image});assert.ok(proof?.current());assert.equal(f.paintAuthority,false);assert.equal(f.saveAuthority,false);assert.deepEqual(proof.concealedOrdinals,[]);frames.set(pin.page,{f,proof,q});}
  for(const i of pin.memberOrdinals){assert.ok(frames.get(pin.page).proof.bodyMembers.includes(i));}members+=pin.memberOrdinals.length;legacyMembers+=pin.legacyMemberCount;
 }
 assert.equal(members,13);assert.equal(legacyMembers,22);assert.equal(frames.size,7);assert.equal(retainedNativeGroups,1);
 const pin=pins[0],section=doc.sections[0],body=prior.body[0],q=frames.get(1).q,ids=pin.memberOrdinals;
 const badTarget=structuredClone(body);badTarget.result[ids[0]]='錯誤譯文';assert.equal(currentOwned(pin,section,badTarget,q.rows),false);
 const badSource={...section,units:section.units.map((u,i)=>i===ids[0]?{...u,orig:'unrelated source'}:u)};assert.equal(currentOwned(pin,badSource,body,q.rows),false);
 assert.equal(currentOwned(pin,section,body,q.rows.filter(r=>!r.memberOrdinals.includes(ids[0]))),false);
 const badSpan={...pin,memberOrdinals:[...ids,ids.at(-1)+1]};assert.equal(currentOwned(badSpan,section,body,q.rows),false);
 assert.equal(currentParagraphArchiveProof({...pin,archiveProofSHA:'0'.repeat(64)},q),false);assert.equal(currentParagraphArchiveProof({...pin,memberOrdinals:[...ids,q.record.localTerminologyCorrection.rows[0].ordinal]},q),false);assert.equal(currentParagraphArchiveProof(pin,{...q,record:{...q.record,afterSHA:'0'.repeat(64)}}),false);
 assert.equal(readVerifiedInstalledVisualArchive(frames.get(1).f,{page:1,body:structuredClone(body),image:prior.images[0]}),null);
 return {groups:10,members:13,legacyMembers:22,archivePages:7,retainedNativeGroups,provider:0,negatives:8,route:'current-source-reviewed-archive',sourceOnly:true,paintAuthority:false,automaticStore:false};
}
