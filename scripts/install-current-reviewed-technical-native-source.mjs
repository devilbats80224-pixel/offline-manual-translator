// Existing independently reviewed whole source phrases only. Fragment
// children of an existing native source group are not new language actions.
import {readFile,writeFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import manuals from '../src/public-draft-result-pack.json' with {type:'json'};
import technical from '../src/public-technical-phrase-pack.json' with {type:'json'};
import {contextualPageDigest} from '../src/private-contextual-reviewed-batch.mjs';
import {preparePublicTechnicalPhrasePage,publicTechnicalPhraseReading,completePublicProcedureCandidate} from '../src/public-technical-phrases.mjs';
import {readRetainedSearchablePage} from '../src/retained-searchable-archive.mjs';
import {translationIssues} from '../src/translation-quality.mjs';
import {printedNumericInvariant} from '../src/printed-literal-policy.mjs';
import {conditionScreen,exactBrandOrder} from '../src/whole-source-operational-screen.mjs';
import {admitsDomainSentence} from '../src/domain-candidate-admission.mjs';
const H=x=>createHash('sha256').update(x).digest('hex'),J=x=>H(JSON.stringify(x)),eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const need=(v,m)=>{if(!v)throw Error('native technical exact current source: '+m);};
const normalized=s=>H(s.normalize('NFKC').toLowerCase().replace(/\s+/gu,' ').trim());
export async function verifyCurrentReviewedTechnicalNativeSource(row){
 try{
  const g=technical.find(x=>x.group===row.group),p=manuals.find(x=>x.rawSHA===row.edition),index=row.ordinals?.[0],u=p?.nativeSkeleton?.[row.page-1]?.units;
  if(!g||!p||g.edition!==row.edition||g.page!==row.page||g.rows.length!==1||g.raisedDegree===true||!eq(row.ordinals,[g.rows[0].index])||J(g)!==row.groupSHA||g.pageSHA!==row.pageSHA||!u||J(u[index])!==row.nativeUnitSHA||J(u.map(x=>x.orig))!==row.nativeSourceRosterSHA)return null;
  const r=g.rows[0],source=u[index].orig,target=r.target;
  if(u[index].text!==source||H(source)!==r.sourceSHA||H(target)!==r.targetSHA||r.sourceSHA!==row.sourceSHA||r.targetSHA!==row.targetSHA||source.includes('\ufffd')||translationIssues(source,target,true).length||!printedNumericInvariant(source,target).exact||!exactBrandOrder(source,target)||!conditionScreen(source,target)||!admitsDomainSentence(source,target)||g.completeProcedure===true&&!completePublicProcedureCandidate(source,target))return null;
  if(J(['exact-current-reviewed-public-technical-native-source-v1',row.edition,row.page,index,row.groupSHA,row.pageSHA,row.sourceSHA,row.targetSHA,row.nativeUnitSHA,row.nativeSourceRosterSHA,row.retainedProofSHA??null,row.retainedSourceEvidenceSHA??null])!==row.evidenceSHA)return null;
  if(row.retainedProofSHA){
   // Actual current retained row (e.g. Fo12) rather than the older source
   // geometry digest. Exact same source and target; no new bitmap authority.
   const q=readRetainedSearchablePage(p,row.page),hits=q?.rows.filter(v=>eq(v.memberOrdinals,[index])&&H(v.source)===row.sourceSHA&&H(v.translation)===row.targetSHA);
   if(q?.proofSHA!==row.retainedProofSHA||hits?.length!==1||q.record.groups.filter(v=>eq(v.ordinals,[index])&&v.sourceSHA===row.sourceSHA&&v.targetSHA===row.targetSHA&&v.positionEvidenceSHA===row.retainedSourceEvidenceSHA).length!==1)return null;
  }else{
   const doc={fileDigest:p.rawSHA,sections:structuredClone(p.nativeSkeleton),renderComparison(){}},section=doc.sections[row.page-1];
   if(await contextualPageDigest(section)!==g.pageSHA)return null;
   const token=await preparePublicTechnicalPhrasePage(doc,section),reading=publicTechnicalPhraseReading(token,section.units[index]);
   if(reading?.targetSHA!==row.targetSHA||reading.text!==target||reading.paintAuthority!==false)return null;
  }
  return {source,target};
 }catch{return null;}
}
export async function installCurrentReviewedTechnicalNativeSource({pack,index,custody,packSHA,indexSHA}){
 need(custody.schema==='exact-current-reviewed-public-technical-source-custody-v1'&&custody.sourceOnly===true&&custody.paintAuthority===false&&custody.saveAuthority===false&&custody.automaticStore===false&&custody.priorPackSHA===packSHA&&custody.priorIndexSHA===indexSHA&&index.associationFileSHA===packSHA&&index.pairCount===pack.pairs.length,'prior authority digest');
 const next=structuredClone(pack),ref=structuredClone(index),bits=Buffer.alloc(Math.ceil((pack.pairs.length+custody.rows.length)/8));Buffer.from(index.eligibleBits,'base64').copy(bits);const changes=[];
 for(const r of custody.rows){
  const scoped=await verifyCurrentReviewedTechnicalNativeSource(r);need(scoped,'exact independent source role '+r.group);
  need(!next.pairs.some(p=>p.sourceSHA===r.sourceSHA&&p.origins.some(o=>o.edition===r.edition&&o.page===r.page&&o.kind==='body')),'existing exact source scope');
  const existing=next.pairs.findIndex(p=>p.sourceSHA===r.sourceSHA&&p.targetSHA===r.targetSHA);const origin={edition:r.edition,page:r.page,kind:'body',evidenceSHA:r.evidenceSHA};let ordinal=existing;
  if(existing>=0){need((bits[existing>>3]&(1<<(existing%8)))!==0&&next.pairs[existing].translation===scoped.target,'retired or differing canonical pair');next.pairs[existing].origins.push(origin);}
  else{ordinal=next.pairs.length;next.pairs.push({sourceSHA:r.sourceSHA,targetSHA:r.targetSHA,translation:scoped.target,origins:[origin]});bits[ordinal>>3]|=1<<(ordinal%8);}
  const key=normalized(scoped.source);delete ref.canonicalRefs[key];if(!ref.scopeRequired.includes(key))ref.scopeRequired.push(key);
  changes.push({group:r.group,pairOrdinal:ordinal,sourceSHA:r.sourceSHA,targetSHA:r.targetSHA,origin});
 }
 ref.pairCount=next.pairs.length;ref.eligibleBits=bits.subarray(0,Math.ceil(next.pairs.length/8)).toString('base64');ref.knownReferenceCount=Object.keys(ref.canonicalRefs).length;
 const bytes=JSON.stringify(next)+'\n';ref.associationFileSHA=H(bytes);return {pack:next,index:ref,bytes,changes};
}
if(process.argv[1]&&pathToFileURL(resolve(process.argv[1])).href===import.meta.url){
 const pf='src/reviewed-accepted-page-associations.json',ix='src/positive-approved-semantic-reference-index.json',cf='src/current-reviewed-technical-native-source-custody.json',a=await readFile(pf),b=await readFile(ix),c=JSON.parse(await readFile(cf));const r=await installCurrentReviewedTechnicalNativeSource({pack:JSON.parse(a),index:JSON.parse(b),custody:c,packSHA:H(a),indexSHA:H(b)});
 if(process.argv.includes('--install')){await writeFile(pf,r.bytes);await writeFile(ix,JSON.stringify(r.index)+'\n');}
 console.log(JSON.stringify({changes:r.changes,packSHA:r.index.associationFileSHA,indexSHA:H(JSON.stringify(r.index)+'\n'),pairCount:r.index.pairCount}));
}
