// Actual fixed public complete wetting, rinsing and drying clauses, reading only. No original
// text bundled and no broad maintenance-context or learning exemption.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFile} from 'node:fs/promises';
import catalog from '../src/public-reconstructed-body-catalog.json' with {type:'json'};
import {preparePublicReconstructedBodyReading,readPublicReconstructedBodyReading,readPublicReconstructedPrimaryGroups,sealPublicReconstructedBodyDocument} from '../src/public-reconstructed-body-reading.mjs';
import {readPublicPrimaryBodyReading} from '../src/public-technical-phrases.mjs';
import {printedNumericInvariant,printedNumericTokens} from '../src/printed-literal-policy.mjs';
import {translationIssues} from '../src/translation-quality.mjs';
import {guardDomainSenseDraft} from '../src/domain-candidate-admission.mjs';
import {parseGlossary} from '../src/core.mjs';
import {defaultTerms} from '../src/glossary.mjs';
import {detectDocumentProfile} from '../src/document-profile.mjs';
import {deriveConsumableTerms,catalogConflict} from '../src/document-consumables.mjs';
import {applyCatalogFacts} from '../src/public-catalog.mjs';
import {reviewedCorpusTerms} from '../src/verified-corpus-terms.mjs';
import {resolveScopedLexicalTerms,scopedLexicalConflict} from '../src/scoped-lexical-resolution.mjs';
import {verifiedPublicSource} from '../src/verified-public-query.mjs';
const H=x=>createHash('sha256').update(x).digest('hex');
export const wettingScopes=Object.freeze([{"id":"foamtec-13","edition":"fb13fa4bc3db01823fa9c11b8425efb7b217bf77f2fb5c4f4c368acbede93899","page":5,"indices":[10],"sourceSHA":"21c5a09cdfdf4390f1ef89e4a16e9f17476df39adef2249bb1f42fac1da5252a","targetSHA":"f4548cdbf52b8a46360b2fc3bf3dca3edd11cf85cadd532abb7f78ff573d70f9","prevSHA":"1824051a0010e8c7e99386eb9526e6830181fb2f9d83c5d5fb74a28f5d787973","nextSHA":"0fb57199da9cdb28d2730008e9c7472bf65b6ea703cb3262436271cc50658e67","index":10},{"id":"foamtec-13","edition":"fb13fa4bc3db01823fa9c11b8425efb7b217bf77f2fb5c4f4c368acbede93899","page":6,"indices":[5],"sourceSHA":"a38168ee6aae2e0ca2c9bdd400e4f735f0ce3f080892f64e7e384d4e9a313c2c","targetSHA":"9373bf7e822797d77389e028ad6610b04e415aa980f0ab66f349ed4ef9d76762","prevSHA":"32fd326a50893dd2da102146ed0f4ae9b023446ca80a8d0cec121a562f3c976e","nextSHA":"d7bdf2251ffd45813a715ccb7041eb588b9eda6b8ebd83cecdedaf1ac3f5745a","index":5},{"id":"foamtec-27","edition":"9c0cd91bef50a834fa9d6a4d501840527ef10d81ce1041571d9ec88535e9c784","page":3,"indices":[7],"sourceSHA":"5225ea4de05334a1e93e0bac2a8683d8cf90e60b607f2e7dda9f12911f61636c","targetSHA":"21e8c1807dbbe77dccaebaf2801bfa407fdc99ba468fc479617cc8aa3dbc8a51","prevSHA":"1c298bcd53ada50f2c09be24d86071ddb4d57193de3f062241fc7165c0e40915","nextSHA":"e8703e3b527f4acc320594518548584da02e76c37e2cbdc56b0557849d33e6d0","index":7},{"id":"foamtec-26","edition":"dc6fb99874c296f7c1da9aec8709c98fc355fa925f63466d8fbe76a14b5aac7b","page":3,"indices":[7],"sourceSHA":"e5275a471fce53ee449046efbf9938043a8369fba389b71a51b9e86b1483f254","targetSHA":"5bd4a2d0787aebaae360abbb8befb0b60c9b784994e0864c5017283d5730b426","prevSHA":"1c298bcd53ada50f2c09be24d86071ddb4d57193de3f062241fc7165c0e40915","nextSHA":"e8703e3b527f4acc320594518548584da02e76c37e2cbdc56b0557849d33e6d0","index":7},{"id":"foamtec-33","edition":"59d42b5af1b75860e635233d988bef6182cba92b07302a07b9a68f3d7009244a","page":8,"indices":[9],"sourceSHA":"c0ca9fa8576f9e1fad6c8acf8b15886b0cc9f3444c801ac6fed6b90d408306e0","targetSHA":"5b9eaa77feb93b93a1c36130979357f6c591b9cddb04c68b0fb8d857c00334e5","prevSHA":"2ea1351a94b47c4460becefa83ab4a6f3bc3aa4183e2a25bd58bb03f8e6ac939","nextSHA":"92971a77815870f2f45d87e5947e82f4e5a4b142d8e4e599964499c89efd2698","index":9},{"id":"foamtec-29","edition":"91eb5db343ef5edb6a86c3f819850d2d954cc346af6355730a68e53f92c68cb4","page":6,"indices":[9],"sourceSHA":"20af2e12959760f2dc3868ebc37efd1e5d3e0c91db30306d662379c54c99c1cb","targetSHA":"084650260c989b6729f63d68aaac428be5d4ff553accdc5823cd039eb64f58fc","prevSHA":"362a1bdcbc640197ad605a2cd94cebe1fdd0eb8d1da718fe5c9f9f0361996069","nextSHA":"abb8793978529df0550f5cdc08e54bbbd8c9cea1793ee5e77ea343819f0ab8ba","index":9},{"id":"foamtec-07","edition":"47ebfb3224f0748255fbe6187fd5daa26be55b5535c892d8fcaee0adb8b9abef","page":8,"indices":[6],"sourceSHA":"845807b1a919cbd10aa7f01fba69fd571f271dc6f803cb26749a92a10e4bc76d","targetSHA":"376fccb1fa7d02485a51a8aef471783d74e3826258e812d5740e4c9baa349163","prevSHA":"1c298bcd53ada50f2c09be24d86071ddb4d57193de3f062241fc7165c0e40915","nextSHA":"8f3eb065c52607b90927523237e59e83ee5cff2cba3df07c0090e7722a73e94f","index":6},{"id":"foamtec-10","edition":"e0d1ddd1ce70631d6b9eec37859238098472c962a8028444de849a10c5d07acf","page":7,"indices":[9],"sourceSHA":"0b9af2a1d5f33f6dad458fb74e0d351f90e20d62cd33f2122f40d82ebc322e66","targetSHA":"5f8730577cd8aed901d045e524d55a7eb97a9a193656e19e77b23a9e1a46ceaa","prevSHA":"b1c2c869ee4b69d78d1a438d14677fd138181706f53ae6375a02b165926e13d7","nextSHA":"84435829ad710a04ec8595c790abd82c4b0cc158acf19561f82bf54d0c8d9996","index":9},{"id":"foamtec-33","edition":"59d42b5af1b75860e635233d988bef6182cba92b07302a07b9a68f3d7009244a","page":12,"indices":[9],"sourceSHA":"ca9a9c32f93e5157b13c04d51591e6fef0cf66b4d5933db7a9dd4078bee8034b","targetSHA":"458368da009545a13c1cba1810181d3960612db3bf6454c353b51969b05d0fdf","prevSHA":"3ca0ed6aa5dea9415ae7d3fc5304932188ba67d41aae18fe57bc66be944e05ed","nextSHA":"523beb16fbb3d788ff7cb98fcaf706f68cb55d7317aeb2a2765aaeeb3083806f","index":9},{"id":"foamtec-33","edition":"59d42b5af1b75860e635233d988bef6182cba92b07302a07b9a68f3d7009244a","page":13,"indices":[5],"sourceSHA":"3d35c0bc88f9efe4cf7a91bb51b1aa6172608764edf95909612f9307aa8833a1","targetSHA":"2c10efb3f056f6d55ebeb746db3788461cbb4da4f47d45456673fc9833c2d172","prevSHA":"50078686e65a08780b969aee4a0c1c8c1d3499dc7d0e15a0fe86571b7d612285","nextSHA":"67948955c6372ec407660a77516f2be063d9edd3de1b06e4d197c3d46f737472","index":5},{"id":"tel-rie-pc","edition":"288d7fb5a12303647d36b8100f719010ce415eb258279bc975275d7723ef76b3","page":6,"indices":[8],"sourceSHA":"f969ccdd852275a192d49a8fc3bfe12dde1004d51bc6b4d8e127a63a6ee0f16b","targetSHA":"cae781524482bb32444b29db7d879cf3dcd00ff8c0053994821a711106b131ef","prevSHA":"6d861ee0204b8897d2b74a074541932c898c33b6674cdc97fb4e790aaa686397","nextSHA":"8b2d1d6289aa0340b8ef73117c183964c693e6433cbdeb30b52c206d4c788e12","index":8},{"id":"tel-rie-pc","edition":"288d7fb5a12303647d36b8100f719010ce415eb258279bc975275d7723ef76b3","page":6,"indices":[10],"sourceSHA":"491d2eef82c643816a6b18912e4c2fd058a07206304570693532cb5c0a3c5a79","targetSHA":"5c510a33e892c4b1adcbbd6060baa8979a9bade815100d1ee7c54d1bee828c11","prevSHA":"8b2d1d6289aa0340b8ef73117c183964c693e6433cbdeb30b52c206d4c788e12","nextSHA":"fcfcc9e09fbdd6a4f3309e62a5172e467f02f8581c2ab2786e69e55eb39acf2c","index":10},{"id":"tel-rie-pc","edition":"288d7fb5a12303647d36b8100f719010ce415eb258279bc975275d7723ef76b3","page":7,"indices":[9],"sourceSHA":"0863b923653f98f60d8169e9c5f044d6c38250bc9985665d8daa4446a1777781","targetSHA":"54529305eba2f1427249569b74fe5caad022653a07bbc2b1d2a2dd3e571aa49b","prevSHA":"7fb53317df11295046bfcc6b68ad8092795a78ee8c62d327a0b052e6263175aa","nextSHA":"2d38893db7bfb82137b8cc2d272315af9f9953318e4bb6abaebb3cb11733ed08","index":9},{"id":"foamtec-06","edition":"40328dda117a2b4d8c16b962d95bfd19b81482e5a6d7b556da4692ab63972589","page":6,"indices":[7],"sourceSHA":"fb79f481ddf3f77eba8f6dcb8bc5195fbe8f64a1447d27366ed7774822431b40","targetSHA":"1092be75b3155a5c60210a1e67eabff67eab3b14ece751928848d407450ce485","prevSHA":"362a1bdcbc640197ad605a2cd94cebe1fdd0eb8d1da718fe5c9f9f0361996069","nextSHA":"2dd4dc74684d3de0126e53b27ff095b04607c2eaae05a25bf827ea9fe82ed90c","index":7}].map(Object.freeze));
export async function verifyWettingSourceFixture({doc,args,token,proof}){
 const selected=wettingScopes.filter(x=>x.edition===args.edition&&x.page===args.section.p);let negatives=0;
 for(const q of selected)negatives+=await verifyOneWettingSource({doc,args,token,proof},q);return {groups:selected.length,negatives};
}
async function verifyOneWettingSource({doc,args,token,proof},q){
 const {edition,section:s}=args;
 const i=q.index,source=s.units[i].text,reading=proof.readings.find(r=>r.sourceSHA===q.sourceSHA);
 assert.ok(reading);assert.equal(H(source),q.sourceSHA);assert.equal(H(s.units[i-1]?.text??''),q.prevSHA);assert.equal(H(s.units[i+1]?.text??''),q.nextSHA);
 assert.equal(H(reading.target),q.targetSHA);assert.ok(proof.affectedRows.some(r=>r.index===i&&r.sourceSHA===q.sourceSHA));
 assert.ok(printedNumericInvariant(source,reading.target).exact);assert.deepEqual(translationIssues(source,reading.target,true),[]);
 assert.equal(reading.paintAuthority,false);assert.equal(reading.ownerApproved,false);assert.equal(reading.automaticStore,false);
 assert.equal(readPublicReconstructedPrimaryGroups(proof,{edition,section:s,sections:doc.sections}),null);
 const catalogue=applyCatalogFacts(deriveConsumableTerms(doc.sections),doc.sections,[]),defaults=parseGlossary(defaultTerms(detectDocumentProfile(doc.sections))),reviewed=reviewedCorpusTerms(doc.sections,edition),resolution=resolveScopedLexicalTerms({defaults,current:defaults,catalogue,reviewed,reviewedAuthoritative:!!verifiedPublicSource(edition)}),lexical=t=>catalogConflict(t,catalogue)??scopedLexicalConflict(t,resolution);
 assert.equal(Boolean(lexical(source)),false);
 let negatives=0;
 const exactCode=(await readFile(new URL('../src/public-reconstructed-body-reading.mjs',import.meta.url),'utf8')).replace(/^import .*;$/gmu,'').replace(/export /gu,'');
 for(const mutate of [
  (g,m)=>m.target+=' 999',
  (g,m)=>m.index=i-1,
  (g,m)=>g.affected.push({index:i,sourceSHA:m.sourceSHA}),
  (g,m)=>m.sourceSHA='0'.repeat(64),
 ]){
  const entries=structuredClone(catalog),g=entries.find(x=>x.edition===edition&&x.page===s.p),m=g.members.find(x=>x.sourceSHA===q.sourceSHA);mutate(g,m);
  const api=new Function('catalog','printedNumericInvariant','printedNumericTokens','translationIssues',exactCode+';return preparePublicReconstructedBodyReading;')(entries,printedNumericInvariant,printedNumericTokens,translationIssues);
  assert.equal(await api(args),null);negatives++;
 }

 for(const idx of [i-1,i,i+1].filter(idx=>s.units[idx])){const u=s.units[idx],old=u.orig;u.orig='foreign';try{assert.equal(readPublicReconstructedBodyReading(token),null);assert.equal(await preparePublicReconstructedBodyReading(args),null);negatives+=2;}finally{u.orig=old;}}
 const box=s.units[i].boxes[0],x=box.x;box.x+=.001;try{assert.equal(readPublicReconstructedBodyReading(token),null);assert.equal(await preparePublicReconstructedBodyReading(args),null);negatives+=2;}finally{box.x=x;}
 assert.equal(await preparePublicReconstructedBodyReading({...args,edition:'0'.repeat(64)}),null);negatives++;
 const clone={...s,units:s.units.map(u=>({...u,boxes:u.boxes.map(b=>({...b}))}))},sections=doc.sections.slice();sections[s.p-1]=clone;
 const restored=await preparePublicReconstructedBodyReading({...args,raw:structuredClone(args.raw),section:clone,sections});
 assert.equal(readPublicReconstructedBodyReading(restored)?.readings.find(r=>r.sourceSHA===q.sourceSHA)?.targetSHA,q.targetSHA);
 const app=await readFile(new URL('../src/app.mjs',import.meta.url),'utf8'),a=app.indexOf('async function reconstructedBodySection('),b=app.indexOf('function card(',a);assert.ok(a>=0&&b>a);
 let revision=0,correction=null;
 const bindings={coverageRevision:()=>[revision],termsFor:()=>new Map(),memoryScopeFor:()=> 'fab',fileCorrectionScope:()=> 'fab:document-'+edition,scopeFor:()=> 'fab',sourceConflictFor:lexical,findScopedCorrection:(_c,_scope,t)=>t===correction?'explicit correction':null,corrections:[],guardDomainSenseDraft,readPublicReconstructedPrimaryGroups,readPublicPrimaryBodyReading};
 const run=new Function(...Object.keys(bindings),app.slice(a,b)+'return reconstructedBodySection;')(...Object.values(bindings));
 for(const [section,graph,t] of [[s,doc.sections,token],[clone,sections,restored]]){
  const d={fileDigest:edition,sections:graph,publicReconstructedBodyReadingAt:p=>p===s.p?readPublicReconstructedBodyReading(t):null},body={label:section.label,lines:section.units.map(u=>u.text),result:section.units.map(u=>u.orig)},job={doc:d,sections:[body]};
  const before=H(JSON.stringify(body)),card=await run(job,body);assert.ok(card?.current());assert.ok(card.section.result.map(H).includes(q.targetSHA));assert.equal(H(JSON.stringify(body)),before);
  correction=source;revision++;assert.equal(card.current(),false);assert.equal(await run(job,body),null);correction=null;negatives++;
  const tail=body.result.pop();assert.equal(await run(job,body),null);body.result.push(tail);negatives++;
 }
 return negatives;
}
