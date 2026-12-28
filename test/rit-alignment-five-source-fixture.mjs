import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readReticleUnloadUiWhole} from '../src/publisher-equipment-ui-relations.mjs';
import {renderText,parseGlossary} from '../src/core.mjs';
import {defaultTerms} from '../src/glossary.mjs';
import {translationIssues} from '../src/translation-quality.mjs';
import {printedNumericInvariant} from '../src/printed-literal-policy.mjs';
import {admitsDomainSentence} from '../src/domain-candidate-admission.mjs';
import {preparePublicReconstructedBodyReading,readPublicReconstructedBodyReading,sealPublicReconstructedBodyDocument} from '../src/public-reconstructed-body-reading.mjs';
import {preparePublicTechnicalPhrasePage,publicTechnicalPhraseReading,publicTechnicalPhraseForSource,commitPublicPrimaryBodyReadings,readPublicPrimaryBodyReading,clearPublicPrimaryBodyReading} from '../src/public-technical-phrases.mjs';
const H=s=>createHash('sha256').update(s).digest('hex');
const edition='311eb23235d25c57912cfc20ee2da7ae811d9ce074e8abdb2bb16e2fa25973d9';
const known=new Map([
 [2,[
  [10,'c87bf8c3bb86f185c661bda5f4aadfeeda198fe6215ce63f902ba09a46cfade4','24e5c2ec051d0155b7ac7467b8c6a51361adb82d4e0f4a8611bf89e3cfd47903','a4ec4bff29aaf2199f8ba88c8225fa1a10c38b5db4c71dccec4c0795e4d9b195'],
  [12,'aeb4bba5775c1f1a2d1d332bc69e63b37ea2746220ddf6dae760cd775704de72','509cbc1add88b1fc867711f8095eb0be81b2fb1a25eb47a64553cd6e8289b49d','576d1e373cac6725b27f19d57dc47404f8f9c87c19cb234d1fd554536253d95d'],
  [13,'dfc0bafd056c6a696dbcd7149c15e3ba1024a293d4ce39a58683ceefbe4c56cc','640040e8e3c08083a56f7651529a0f0ff8f8b52e3e6f4d1e4ca28312275dca3e','44c872220f5580001822e6fb70e0af4ec123d883b345712afd436c6d6149b154'],
  [14,'4d536a3915ba08a6f6251b4f5e0b660d75b8f0235e3706ea1c55432af9b13612','6785fb3cef4072cafd8ed82a634f908e8779dc0279ad321388aa826799184ae4','3223ee4ce549e1caf0dfa114a69ab801f8594c045930b2543e34e52d92e717aa']
 ]],
 [5,[[8,'dd3ffa6ce9e6ee02f4a33c70852eae838e786fe757bacac104f3dadabb70166c','22c9335b60a842e16f1d82d965b1cbd7bd9521a3b59e321bb38c55803b5bacf6','cd2d2d7dd69dfc62a3e71159ef6f2c6c33a31fb80de775346697837172850f7d']]]
]);
export async function verifyRitAlignmentFiveSource({doc,args,token,proof,entry}){
 if(args.edition!==edition||!known.has(args.section.p))return {groups:0,negatives:0};
 const s=args.section,lines=s.units.map(u=>u.text),expected=known.get(s.p),groups=entry.primaryGroups;
 assert.equal(proof.affected,expected.length);assert.equal(proof.readings.length,expected.length);assert.equal(groups.length,expected.length);
 let negatives=0;
 for(const [i,[index,sourceSHA,targetSHA,priorSHA]] of expected.entries()){
  const u=s.units[index],r=groups[i].rows[0];assert.equal(r.index,index);assert.equal(H(u.text),sourceSHA);assert.equal(r.sourceSHA,sourceSHA);assert.equal(r.targetSHA,targetSHA);assert.equal(H(r.target),targetSHA);assert.equal(proof.readings[i].targetSHA,targetSHA);
  // Mock-only old transport reproduces the exact prior actual partial output.
  let calls=0;const prior=await renderText(u.text,parseGlossary(defaultTerms('litho')),()=>{calls++;return null;},{documentDigest:edition,sourcePage:s.p,sourceOrdinal:index,nativePageLines:lines,maintenanceContext:true,documentMaintenanceContext:true,allowSentenceRetry:false,allowInstructionRetry:false});
  assert.equal(H(prior.text),priorSHA);assert.ok(calls>0);assert.notEqual(prior.text,r.target);
  assert.deepEqual(translationIssues(u.text,r.target,true),[]);assert.ok(printedNumericInvariant(u.text,r.target).exact&&admitsDomainSentence(u.text,r.target));
  const old=u.orig;u.orig='foreign';assert.equal(readPublicReconstructedBodyReading(token),null);assert.equal(await preparePublicReconstructedBodyReading(args),null);u.orig=old;negatives+=2;
 }
 if(s.p===2){
  assert.match(groups[1].rows[0].target,/M1.*M2.*139mm.*F1.*F2/u);
  assert.match(groups[2].rows[0].target,/1200A \+\/- 10%.*未與零層對準.*疊對精度會降低/u);
  assert.match(groups[3].rows[0].target,/W1、W2.*兩個.*25.*若使用超過兩個標記.*相同設定曝光所有晶粒.*透過鏡頭/u);
 }
 if(s.p===5){
  const target=groups[0].rows[0].target;assert.equal(readReticleUnloadUiWhole(lines,8),target);assert.doesNotMatch(target,/Main Menu/u);
  const mutate=(i,t)=>lines.map((x,k)=>i===k?t:x);
  for(const bad of [mutate(7,'Foreign heading'),mutate(8,lines[8].replace('3 –','4 –')),mutate(8,lines[8].replace('Unlock','Lock')),mutate(9,lines[9].replace('6.2.2','6.2.3')),[...lines,lines[8]]]){assert.equal(readReticleUnloadUiWhole(bad,8),null);negatives++;}
 }
 assert.equal(await preparePublicReconstructedBodyReading({...args,edition:'0'.repeat(64)}),null);negatives++;
 const neighbor=s.units[expected[0][0]-1],prior=neighbor.orig;neighbor.orig='foreign';assert.equal(readPublicReconstructedBodyReading(token),null);assert.equal(await preparePublicReconstructedBodyReading(args),null);neighbor.orig=prior;negatives+=2;
 assert.ok(sealPublicReconstructedBodyDocument(token,doc.sections));const original=doc.publicReconstructedBodyReadingAt;doc.publicReconstructedBodyReadingAt=()=>readPublicReconstructedBodyReading(token);
 try{
  const current=await preparePublicTechnicalPhrasePage(doc,s),members=expected.map(([i])=>({u:s.units[i],reading:publicTechnicalPhraseReading(current,s.units[i])}));
  assert.ok(members.every(x=>x.reading?.primaryOnly&&x.reading.paintAuthority===false&&x.reading.ownerApproved===false));
  assert.deepEqual(members.map(x=>x.reading.targetSHA),expected.map(x=>x[2]));
  assert.equal(publicTechnicalPhraseReading(current,{text:members[0].u.text}),null);negatives++;
  if(s.p===5){assert.equal(publicTechnicalPhraseForSource(current,members[0].u.text,{documentDigest:edition,sourcePage:5,nativePageLines:lines}),null);negatives++;}
  assert.equal(commitPublicPrimaryBodyReadings(current,members.slice(0,-1)),false);negatives++;
  const blocked=await preparePublicTechnicalPhrasePage(doc,s,{overridden:u=>u===members[0].u});assert.equal(publicTechnicalPhraseReading(blocked,members[0].u),null);negatives++;
  assert.equal(commitPublicPrimaryBodyReadings(current,members),true);assert.ok(members.every(x=>!x.u.tr&&readPublicPrimaryBodyReading(x.u)===x.reading));
  for(const x of members)clearPublicPrimaryBodyReading(x.u);
 }finally{if(original)doc.publicReconstructedBodyReadingAt=original;else delete doc.publicReconstructedBodyReadingAt;}
 assert.equal(proof.paintAuthority,false);assert.equal(proof.ownerApproved,false);assert.equal(proof.automaticStore,false);
 return {groups:expected.length,negatives};
}
