import {compileReconstructedFixture,compileSourceExtraction} from './source-extraction-closure.mjs';
// Actual fixed public complete wipe/recovery and nitride problem descriptions, reading only. No original
// text bundled and no broad maintenance-context or learning exemption.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFile} from 'node:fs/promises';
import catalog from '../src/public-reconstructed-body-catalog.json' with {type:'json'};
import {preparePublicReconstructedBodyReading,readPublicReconstructedBodyReading,readPublicReconstructedPrimaryGroups,sealPublicReconstructedBodyDocument} from '../src/public-reconstructed-body-reading.mjs';
import {preparePublicTechnicalPhrasePage,publicTechnicalPhraseReading,commitPublicPrimaryBodyReadings,clearPublicPrimaryBodyReading,readPublicPrimaryBodyReading} from '../src/public-technical-phrases.mjs';
import {printedNumericInvariant,printedNumericTokens} from '../src/printed-literal-policy.mjs';
import {translationIssues} from '../src/translation-quality.mjs';
import {guardDomainSenseDraft,admitsDomainSentence} from '../src/domain-candidate-admission.mjs';
import {parseGlossary} from '../src/core.mjs';
import {defaultTerms} from '../src/glossary.mjs';
import {detectDocumentProfile} from '../src/document-profile.mjs';
import {deriveConsumableTerms,catalogConflict} from '../src/document-consumables.mjs';
import {applyCatalogFacts} from '../src/public-catalog.mjs';
import {reviewedCorpusTerms} from '../src/verified-corpus-terms.mjs';
import {resolveScopedLexicalTerms,scopedLexicalConflict} from '../src/scoped-lexical-resolution.mjs';
import {verifiedPublicSource} from '../src/verified-public-query.mjs';
import {bindNativeItemOwnershipDocument} from '../src/native-item-ownership.mjs';
import {detectAutomaticMemoryScopeForDocument} from '../src/automatic-translation-memory.mjs';
import {prepareReviewedCompleteNativeAssociations,reviewedNativeCompleteGroupsForPage,translateNativeContinuedParagraph,commitContinuedParagraphReading,currentApprovedCommittedParagraphReading} from '../src/source-semantic-group.mjs';
import {verifyNativeMainBodyProjectionSource} from './native-main-body-projection-source-fixture.mjs';
const H=x=>createHash('sha256').update(x).digest('hex');
export const recoveryScopes=Object.freeze([{"id":"foamtec-10","edition":"e0d1ddd1ce70631d6b9eec37859238098472c962a8028444de849a10c5d07acf","page":2,"indices":[12],"sourceSHA":"1bdc26e819d03c4d26bd56cab54ac67d60a7b5ff54af6b7dceab821c861d682a","targetSHA":"96aa3edaf8e46d8690a56160229d7d0a4e9efac643277892e67ad53e15625bfd","prevSHA":"e8703e3b527f4acc320594518548584da02e76c37e2cbdc56b0557849d33e6d0","nextSHA":"f0664932f922ec0ff3b179a24ca6aae86d07515d693e8b5e8dee54fb9664fd63"},{"id":"foamtec-21","edition":"009de74c2d94476e98ae357461c258600b53cdc404b2430caf2502e713240f73","page":8,"indices":[7],"sourceSHA":"4fd5072c5da8d7ac83359323ebec14336e13e60384175219b0b5da8f65442886","targetSHA":"004a9c05acf85162db07908975e559fdcc3cbfe3dd393cea0e7eea2b7eda9539","prevSHA":"92971a77815870f2f45d87e5947e82f4e5a4b142d8e4e599964499c89efd2698","nextSHA":"f49efb0845473c0305ed5a3dce3affd2c4ba9dd3535379d987a5f6b5e5d21dde"},{"id":"foamtec-27","edition":"9c0cd91bef50a834fa9d6a4d501840527ef10d81ce1041571d9ec88535e9c784","page":2,"indices":[12],"sourceSHA":"ebb1232d6f2028dadd7213faad4404c8676a1b6a39ee448f127e81765394789f","targetSHA":"5a6ccaf62a555e1e29290e2048d2b43bc0a47dbf5f964325792b833b5eaa1542","prevSHA":"c9442c92efb5d42b8a9d44ab948b9df9f2bee1d117f7374a3ebc6612e8c18b6d","nextSHA":"ef7eefba95be686dea306f2ae7503b1d4ab1a82e8013e7518da217ce47e9485a"},{"id":"foamtec-34","edition":"cdbbb2b056c4b96c6743f881d3f8bfde0c1ede949a8d6f70f1948b507b293178","page":6,"indices":[5],"sourceSHA":"b3dccabe2887830641ede556169686dd59d9816d5c8d1cd51003b5cd7c659f7b","targetSHA":"cc43276a6fb7b265b9f1a937d4b9e841e6c893de19a0880949d102ba6bd78d42","prevSHA":"ce9fb143bdd80e5970ea9558aeea20dbde3a835495311c844b5c4501c1305dee","nextSHA":"f4e90803f956ccbc6c618e75211214e3fe7d032aca318e6efddf1e9735afdecc"},{"id":"foamtec-33","edition":"59d42b5af1b75860e635233d988bef6182cba92b07302a07b9a68f3d7009244a","page":12,"indices":[7],"sourceSHA":"92a46c416db187443a24612e64208cdb0d52c5c264f130532fcddfdceb3dcfe1","targetSHA":"167663eb2938dc8a13f58fc52bc5879096e251238a843890a2ab48a76dcf1835","prevSHA":"fa2cb69bacee1edd49d9c34177c395fddd9c3cd8c8e7b7c6bc009b1f12bc4e0b","nextSHA":"3ca0ed6aa5dea9415ae7d3fc5304932188ba67d41aae18fe57bc66be944e05ed"},{"id":"tel-oxs-appnote","edition":"74e5101041acbe79c79ffbb571f20b04756fec4f42e5b6223520d47c49321e03","page":2,"indices":[8],"sourceSHA":"5443415ba4063c7a8986dd7900fe1f3deada39d7cb6a2994716ca443e1b9875b","targetSHA":"d401d18339f6395bbc5384a5091f26f5322403e0064d47987acf53c801bbb6a8","prevSHA":"685dfdfeed80d859037e777f4abeea134bc99e29a2e1e1521855de3e3e090f74","nextSHA":"4537665e9932ed6008725092fd10ebf033e134712b6f0f7f2222898bd4a78a4b"},{"id":"tel-oxs-appnote","edition":"74e5101041acbe79c79ffbb571f20b04756fec4f42e5b6223520d47c49321e03","page":7,"indices":[5],"sourceSHA":"adb314426bc9718ecca891700b20dbf691de82783d345654367e8e3e1fa7d2b5","targetSHA":"5e280f65f0ccc7bf7ab39bc4faedc6d05baa69bfb0b11a63af7a9ff900b159c1","prevSHA":"62824fc258c73de454f0b82d4be5cdc47cfd286740eb560040c5d654270aafc7","nextSHA":"c95304d376f44c7608a2f6ff73332252909529235db263c84f9452c390769f27"},{"id":"tel-oxs-appnote","edition":"74e5101041acbe79c79ffbb571f20b04756fec4f42e5b6223520d47c49321e03","page":7,"indices":[11],"sourceSHA":"3a56a6028a88cd61e3c66f8aa7a541db368cf05c521f536d920387a6b86096e8","targetSHA":"2978ef71996ac87b46eee0ea6f7415d6b5ce7dd23afdc0f68806fc2331f2dc2f","prevSHA":"4537665e9932ed6008725092fd10ebf033e134712b6f0f7f2222898bd4a78a4b","nextSHA":"e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855"},{"id":"foamtec-23","edition":"e39aad0ef6b51cc4a807fc5705a3cc2367cd511fea639813693fff9104ed5ee3","page":5,"indices":[9,10],"sourceSHA":"89ae3bcc17bd431c6d51bd68157144db9cbd507d7091135b9fefa847ff48bf26","targetSHA":"c5726b944fe44ccc56c18850cb0bae3a285cf923d09b92c03afe39e9a5860861","prevSHA":"d7bdf2251ffd45813a715ccb7041eb588b9eda6b8ebd83cecdedaf1ac3f5745a","nextSHA":"87c9234e32bfd29b526a513142bfa9f60d7521726c32f25849b4254034d850a4"},{"id":"tel-rie-pc","edition":"288d7fb5a12303647d36b8100f719010ce415eb258279bc975275d7723ef76b3","page":8,"indices":[5],"sourceSHA":"92dd492a58a917c09b87ad00b26a12c6653f10186e46e349401f900b2334df95","targetSHA":"414783e9c385c5b71f93b80e96274e6a32e9261e54b2266ae82b80f150ea90a0","prevSHA":"53c9449e70db315e176a2dcd0386a28706ca7dd904f5d03b806459c78ecb52b5","nextSHA":"058d49d173dd7d0410c865276ca7ed683129c52affbf5e55c6dcfcc4eef8b682"},{"id":"foamtec-28","edition":"f7d1ad71431854d5ccae3501aee8fc7e71d8f58215b6f4d09b598d64af067677","page":2,"indices":[9,10],"sourceSHA":"5dd4796b73a24e930fbac50c2e66fe460731a3aad8634d4a76ede15d76bd5857","targetSHA":"328498441d192f457e8fb820afe7de7b68b21db9ca000eb156fa368b35a51cf0","prevSHA":"4f47bbe8198b05880409b72ee6a9b26592d1b2380f286b2008b1622389a2587c","nextSHA":"3ead1405345a7e2c65b10dc49c54bfc3c2c7c5d76d3d84da4ee867a05f113315"},{"id":"foamtec-29","edition":"91eb5db343ef5edb6a86c3f819850d2d954cc346af6355730a68e53f92c68cb4","page":9,"indices":[7],"sourceSHA":"d57c5928f58240fb6bcd5232d48df6739a1ad27e5f84f39c6278f134ae37b83b","targetSHA":"1f89191f297b68c7fea722d47301f0348aa155d154fcba3751624adbb093835b","prevSHA":"4a84b49b81841dc7dba47337307c83a5ab9fbbc1dc2138298a72e0a4eb8db4f1","nextSHA":"07d7a44f4415f18717dac38ea18787df5b9bf3c70763ee090cf73007a332feb7"},{"id":"amat-wxp-wxz-correct","edition":"c3282c495a90aff9f9ef0e6d472a6d5ef61a4e5c272e3e3e30b8fd5284609fb3","page":7,"indices":[6],"sourceSHA":"01047cd3be47c382e0f14d69e4d5def4dd380512a0e6fe8ac5982f2f57e118a9","targetSHA":"bbe68471ee46e29396396ec80517c27a29b4aa2a9d7e61d9084628ca69f0aeee","prevSHA":"1c5a75492ab7d1428285e8b9c6358db276fd64392d1e275531b256cb372760f3","nextSHA":"e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855"},{"id":"foamtec-26","edition":"dc6fb99874c296f7c1da9aec8709c98fc355fa925f63466d8fbe76a14b5aac7b","page":2,"indices":[11],"sourceSHA":"1461873c9110645b7312c3cdb2be889ad9d81f7984a86f1b7f755c51e0210508","targetSHA":"97a0d64a93868fe69f0d84aa0d0b225e88d95d68135c8f5dfcea8414197f7f7a","prevSHA":"9dd90118b9d43d555ad860547b7259e5dea674d2c3a4a0071403f176ba3c1a01","nextSHA":"f69e7ee5a1a64948fbe533688c8c2b6b042912c8910ad498de36147a165e4f4d"},{"id":"foamtec-32","edition":"3b4c5d049ec50a503afe9a433796409d278b45cea4843f46334073a5c8fe1db4","page":1,"indices":[24],"sourceSHA":"ba080cfd11ae0711f0e386a25aab288dd4761e963b7f3d7ea195cc157c07d356","targetSHA":"bbdde476560126ceca651d45d5c6d9a32a0e02f81f62ef141a2bbef0057d4e4f","prevSHA":"5fbf91145b174f8dc60e89c0de73d1ed568b8b145050aae09f9189211e2c9437","nextSHA":"c341c7fe1027f9487e8019198223ad7af0b9cfe1564d41c7e7c4d139cd0226f3"},{"id":"foamtec-31","edition":"d2285e0fd8031c9102a7ea459e99b65864cef64b176aa470b36d1b3aad61e5e3","page":1,"indices":[23],"sourceSHA":"ba080cfd11ae0711f0e386a25aab288dd4761e963b7f3d7ea195cc157c07d356","targetSHA":"bbdde476560126ceca651d45d5c6d9a32a0e02f81f62ef141a2bbef0057d4e4f","prevSHA":"96cae62d66986e6f36807729dd23e77481794c907699358e73c3d6ce35497ce7","nextSHA":"e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855"},{"id":"foamtec-11","edition":"055856c92056b76851d49f2ca0d54e52104967bdfb3f41f4062098bb4cd91e39","page":1,"indices":[3,4,5,6],"sourceSHA":"1cec0fdf35d3eae586901cb372574c42481113eeaff7f13d277213e994e232a4","targetSHA":"c252e1e3d92f8a98c43df446cbcf1699f88436b7da225615508275a2456cde47","prevSHA":"4204e14466dc61d8f8923ebf33664638eab13ef32600f3b4a4eec6a3eb94fc1a","nextSHA":"b24abaf4d99282d3e02a702c4bf56abce281b26d0bd65b04e519a6b47f9939a0"}].map(Object.freeze));
export async function verifyRecoverySourceFixture({doc,args,token,proof}){
 const selected=recoveryScopes.filter(x=>x.edition===args.edition&&x.page===args.section.p);let negatives=0;
 for(const q of selected)negatives+=await verifyOneRecoverySource({doc,args,token,proof},q);return {groups:selected.length,negatives};
}
async function verifyOneRecoverySource({doc,args,token,proof},q){
 const {edition,section:s}=args;
 const indices=q.indices,i=indices[0],mixed=q.id==='foamtec-11',legacySingle=q.id==='foamtec-33'&&q.page===12&&i===7,joinedAlias=q.sourceSHA==='5dd4796b73a24e930fbac50c2e66fe460731a3aad8634d4a76ede15d76bd5857',source=indices.map(i=>s.units[i].text).join(' '),reading=proof.readings.find(r=>r.sourceSHA===q.sourceSHA);
 assert.ok(reading);assert.equal(H(source),q.sourceSHA);assert.equal(H(s.units[i-1]?.text??''),q.prevSHA);assert.equal(H(s.units[indices.at(-1)+1]?.text??''),q.nextSHA);
 assert.equal(H(reading.target),q.targetSHA);assert.ok(indices.every(i=>proof.affectedRows.some(r=>r.index===i&&r.sourceSHA===H(s.units[i].text))));
 assert.ok(printedNumericInvariant(source,reading.target).exact);assert.deepEqual(translationIssues(source,reading.target,true),[]);
 assert.equal(reading.paintAuthority,false);assert.equal(reading.ownerApproved,false);assert.equal(reading.automaticStore,false);
 assert.equal(sealPublicReconstructedBodyDocument(token,doc.sections),mixed);
 if(mixed){const primary=readPublicReconstructedPrimaryGroups(proof,{edition,section:s,sections:doc.sections});assert.deepEqual(primary.map(g=>g.member),[0,1]);assert.deepEqual(primary.flatMap(g=>g.rows.map(r=>r.index)),[17,18,19,20,21,22]);const prior=reading.target.replaceAll('Scotch-Brite™','ScotchBrite™');assert.equal(admitsDomainSentence(source,prior),false);assert.ok(admitsDomainSentence(source,reading.target));assert.equal((reading.target.match(/Scotch-Brite™/gu)||[]).length,2);}else assert.equal(readPublicReconstructedPrimaryGroups(proof,{edition,section:s,sections:doc.sections}),null);
 const catalogue=applyCatalogFacts(deriveConsumableTerms(doc.sections),doc.sections,[]),defaults=parseGlossary(defaultTerms(detectDocumentProfile(doc.sections))),reviewed=reviewedCorpusTerms(doc.sections,edition),resolution=resolveScopedLexicalTerms({defaults,current:defaults,catalogue,reviewed,reviewedAuthoritative:!!verifiedPublicSource(edition)}),lexical=t=>catalogConflict(t,catalogue)??scopedLexicalConflict(t,resolution);
 assert.equal(Boolean(lexical(source)),false);assert.ok(indices.every(i=>!lexical(s.units[i].text)));
 let negatives=0;
 const compile=await compileReconstructedFixture();
 for(const mutate of [
  (g,m)=>m.target+=' 999',
  (g,m)=>{if(m.nativeIndices)m.nativeIndices[0]=i-1;else m.index=i-1;},
  (g,m)=>g.affected.push({index:i,sourceSHA:m.sourceSHA}),
  (g,m)=>m.sourceSHA='0'.repeat(64),
 ]){
  const entries=structuredClone(catalog),g=entries.find(x=>x.edition===edition&&x.page===s.p),group=mixed?g.fo11NitrideSupplement:g,m=mixed?group:group.members.find(x=>x.sourceSHA===q.sourceSHA);mutate(group,m);
  const api=compile(entries);
  const bad=await api.preparePublicReconstructedBodyReading(args);
  if(mixed){const p=api.readPublicReconstructedBodyReading(bad);assert.ok(p);assert.deepEqual(p.readings,proof.readings.filter(r=>r.sourceSHA!==q.sourceSHA));assert.deepEqual(p.affectedRows,proof.affectedRows.filter(r=>!indices.includes(r.index)));}
  else assert.equal(bad,null);negatives++;
 }

 for(const idx of [i-1,...indices,indices.at(-1)+1].filter(idx=>s.units[idx])){const u=s.units[idx],old=u.orig;u.orig='foreign';try{assert.equal(readPublicReconstructedBodyReading(token),null);assert.equal(await preparePublicReconstructedBodyReading(args),null);negatives+=2;}finally{u.orig=old;}}
 const box=s.units[i].boxes[0],x=box.x;box.x+=.001;try{assert.equal(readPublicReconstructedBodyReading(token),null);assert.equal(await preparePublicReconstructedBodyReading(args),null);negatives+=2;}finally{box.x=x;}
 assert.equal(await preparePublicReconstructedBodyReading({...args,edition:'0'.repeat(64)}),null);negatives++;
 const clone={...s,units:s.units.map(u=>({...u,boxes:u.boxes.map(b=>({...b}))}))},sections=doc.sections.slice();sections[s.p-1]=clone;
 const restored=await preparePublicReconstructedBodyReading({...args,raw:structuredClone(args.raw),section:clone,sections});
 assert.equal(readPublicReconstructedBodyReading(restored)?.readings.find(r=>r.sourceSHA===q.sourceSHA)?.targetSHA,(legacySingle||joinedAlias)?undefined:q.targetSHA);assert.equal(sealPublicReconstructedBodyDocument(restored,sections),mixed);
 // The new exact legacy single must not reappear as the old unbound card.
 // The genuine actual main+history and raw preservation are exercised by
 // the independent legacy-complete-native-groups fixture on the same scope.
 if(joinedAlias){
  // Same actual source bytes and copied owner graph. Remove only the new
  // declared alias fallback filter to re-prove the old observed behavior.
  const sourceURL=new URL('../src/public-reconstructed-body-reading.mjs',import.meta.url),moduleSource=await readFile(sourceURL,'utf8'),oldBody=moduleSource.replace(/^  for\(const pin of g\.reviewedJoinedNativeAliases\?\?\[\]\)if\(pin&&Reflect\.ownKeys\(pin\)\.length===4[^\n]+declaredLegacy\.add\(readings\[pin\.member\]\);$/mu,'').replace(/^import .*;$/gmu,'').replace(/export /gu,'');
  assert.ok(!oldBody.includes('pin.associationOnly===true&&own(pin,'));
  const oldCompiler=await compileSourceExtraction({sourceURL,source:moduleSource,body:oldBody,suffix:'return {preparePublicReconstructedBodyReading,readPublicReconstructedBodyReading};'}),oldApi=oldCompiler({});
  const oldCopy=oldApi.readPublicReconstructedBodyReading(await oldApi.preparePublicReconstructedBodyReading({...args,raw:structuredClone(args.raw),section:clone,sections}));
  assert.equal(oldCopy?.readings.find(r=>r.sourceSHA===q.sourceSHA)?.targetSHA,q.targetSHA,'old unbound side returned the declared target');
  assert.ok(admitsDomainSentence(source,reading.target));assert.ok(!/Chamber/iu.test(reading.target));
  assert.equal(reading.reviewedAssociationRequired,true);assert.equal(reading.reviewedCompleteNativeGroup,true);
  const fresh=await preparePublicReconstructedBodyReading(args);assert.ok(fresh);
  const d={...doc,fileDigest:edition,sections:doc.sections,scannedPages:[],renderComparison(){throw Error('source-only');},nativeSourceItemAt:bindNativeItemOwnershipDocument(doc.sections,edition),publicReconstructedBodyReadingAt:p=>p===s.p?readPublicReconstructedBodyReading(fresh):null};
  const profile=detectDocumentProfile(d.sections),scope=detectAutomaticMemoryScopeForDocument(d,profile),terms=resolution.terms,live=()=>true;
  let blocked=null;const settings={profile,scope,terms,current:live,blocked:t=>t===blocked};
  const lookup=prepareReviewedCompleteNativeAssociations(d,s.p-1,settings),active=lookup.active.find(x=>x.reading.sourceSHA===q.sourceSHA);
  assert.ok(active?.current());assert.equal(H(active.text),q.targetSHA);
  const group=reviewedNativeCompleteGroupsForPage(d,s.p-1,lookup).find(g=>H(g.source)===q.sourceSHA);assert.deepEqual(group?.members.map(x=>x.ordinal),indices);
  const committed=await translateNativeContinuedParagraph(group,d,{current:live,translate:()=>{throw Error('approved target must not invoke provider');},reviewedProfile:profile,reviewedScope:scope,reviewedTerms:terms,maintenance:true});
  assert.equal(H(committed.text),q.targetSHA);assert.ok(commitContinuedParagraphReading(committed,d,live));assert.ok(currentApprovedCommittedParagraphReading(committed,d,s.p));assert.ok(s.units.every(u=>u.tr===null));
  const appSource=await readFile(new URL('../src/app.mjs',import.meta.url),'utf8');
  await verifyNativeMainBodyProjectionSource({doc:d,section:s,reading:committed,sourceBytes:args.source,appSource});
  blocked=source;assert.equal(active.current(),false);blocked=null;assert.equal(active.current(),false);
  const newLookup=prepareReviewedCompleteNativeAssociations(d,s.p-1,settings),newActive=newLookup.active.find(x=>x.reading.sourceSHA===q.sourceSHA);assert.ok(newActive?.current());
  terms.userKeys.add('ipa');assert.equal(newActive.current(),false);terms.userKeys.delete('ipa');assert.equal(newActive.current(),false);
  return negatives+4;
 }
 if(legacySingle){assert.equal(reading.reviewedAssociationRequired,true);assert.equal(reading.reviewedCompleteNativeGroup,true);return negatives+1;}
 const app=await readFile(new URL('../src/app.mjs',import.meta.url),'utf8'),a=app.indexOf('async function reconstructedBodySection('),b=app.indexOf('function card(',a);assert.ok(a>=0&&b>a);
 let revision=0,correction=null;
 const bindings={coverageRevision:()=>[revision],termsFor:()=>new Map(),memoryScopeFor:()=> 'fab',fileCorrectionScope:()=> 'fab:document-'+edition,scopeFor:()=> 'fab',sourceConflictFor:lexical,findScopedCorrection:(_c,_scope,t)=>t===correction?'explicit correction':null,corrections:[],guardDomainSenseDraft,readPublicReconstructedPrimaryGroups,readPublicPrimaryBodyReading};
 const run=new Function(...Object.keys(bindings),app.slice(a,b)+'return reconstructedBodySection;')(...Object.values(bindings));
 for(const [section,graph,t] of [[s,doc.sections,token],[clone,sections,restored]]){
  const d={fileDigest:edition,sections:graph,publicReconstructedBodyReadingAt:p=>p===s.p?readPublicReconstructedBodyReading(t):null},body={label:section.label,lines:section.units.map(u=>u.text),result:section.units.map(u=>u.orig)},job={doc:d,sections:[body]};
  let pending=[];if(mixed){body.result[5]=',該清除不值得汙染';assert.equal(H(body.result[5]),'311d6d9a0ae52cf2311639f2ea466959472fc152ca2f5b1aee7280e8bffea519');const gs=readPublicReconstructedPrimaryGroups(d.publicReconstructedBodyReadingAt(s.p),{edition,section,sections:graph}),phrase=await preparePublicTechnicalPhrasePage(d,section,{overridden:u=>!!lexical(u.text)});pending=gs.flatMap(g=>g.rows.map(r=>({u:section.units[r.index],index:r.index,reading:publicTechnicalPhraseReading(phrase,section.units[r.index])})));assert.equal(pending.length,6);assert.ok(commitPublicPrimaryBodyReadings(phrase,pending));for(const x of pending)body.result[x.index]=x.reading.text;}
  const before=H(JSON.stringify(body)),card=await run(job,body);assert.ok(card?.current());assert.ok(card.section.result.map(H).includes(q.targetSHA));assert.equal(H(JSON.stringify(body)),before);
  correction=section.units[i].text;revision++;assert.equal(card.current(),false);assert.equal(await run(job,body),null);correction=null;negatives++;
  const tail=body.result.pop();assert.equal(await run(job,body),null);body.result.push(tail);negatives++;for(const x of pending)clearPublicPrimaryBodyReading(x.u);
 }
 return negatives;
}
