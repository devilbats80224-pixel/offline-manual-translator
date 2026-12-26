import {compileReconstructedFixture} from './source-extraction-closure.mjs';
// Actual fixed public RIT source, exact six-title source layout and single
// printed PAS 5500 model suffix. Reading only, never a layout or owner grant.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFile} from 'node:fs/promises';
import catalog from '../src/public-reconstructed-body-catalog.json' with {type:'json'};
import {preparePublicReconstructedBodyReading,readPublicReconstructedBodyReading} from '../src/public-reconstructed-body-reading.mjs';
import {printedNumericInvariant,printedNumericTokens} from '../src/printed-literal-policy.mjs';
import {translationIssues} from '../src/translation-quality.mjs';
import {parseGlossary} from '../src/core.mjs';
import {defaultTerms} from '../src/glossary.mjs';
import {detectDocumentProfile} from '../src/document-profile.mjs';
import {deriveConsumableTerms,catalogConflict} from '../src/document-consumables.mjs';
import {applyCatalogFacts} from '../src/public-catalog.mjs';
import {reviewedCorpusTerms} from '../src/verified-corpus-terms.mjs';
import {resolveScopedLexicalTerms,scopedLexicalConflict} from '../src/scoped-lexical-resolution.mjs';
import {verifiedPublicSource} from '../src/verified-public-query.mjs';
import {verifyPublicPrimaryBodyFixture} from './public-primary-body-fixture.mjs';
const H=x=>createHash('sha256').update(x).digest('hex');
const edition='311eb23235d25c57912cfc20ee2da7ae811d9ce074e8abdb2bb16e2fa25973d9';
export async function verifyRitAsmlReferenceRoleFixture({doc,args,token,proof}){
 const s=args.section,g=catalog.find(x=>x.edition===edition&&x.page===1);
 // The independently pinned complete description has its own source-only
 // scope. Preserve the original reference primary one-to-one exactly.
 const primaryReadings=proof.readings.filter(r=>!r.reviewedCompleteNativeGroup);
 assert.deepEqual(proof.affectedRows.filter(r=>g.affected.some(a=>a.index===r.index)).map(r=>r.index),[13]);assert.equal(primaryReadings.length,1);
 assert.equal(proof.affected,2);assert.deepEqual(proof.affectedRows.map(r=>r.index),[13,17]);
 const [reading]=primaryReadings,source=s.units[13].text,target=reading.target;
 assert.equal(source,reading.source);assert.equal(H(source),'147cab704a7cc7f2e82b11f6d0210fcba7fd9abcb7b08df26957c17c0e475fa9');assert.equal(H(target),'30073f94c0e75cfb50d28dbf0c482c7d61b45d75a3bc65f3385f69fb47f984be');
 const titleRaw=args.raw.items.slice(46,52);assert.equal(titleRaw.length,6);assert.equal(titleRaw.map(t=>t.str).join(' ').replace(/\s+/g,' ').trim(),source);
 assert.ok(titleRaw.slice(0,5).every(t=>!t.str.includes('/300')));assert.ok(titleRaw[5].str.includes('/300'));
 assert.deepEqual(printedNumericTokens(source),['5500','5500','5500','5500','300']);assert.deepEqual(printedNumericTokens(target),printedNumericTokens(source));
 assert.equal((source.match(/\/300/g)||[]).length,1);assert.equal((target.match(/\/300/g)||[]).length,1);
 assert.equal(printedNumericInvariant(source,target).exact,false);
 assert.ok(printedNumericInvariant(source.replace('/300','MODEL-SUFFIX'),target.replace('/300','MODEL-SUFFIX')).exact);
 assert.deepEqual(translationIssues(source,target,true),[]);assert.equal(reading.ownerApproved,false);assert.equal(reading.paintAuthority,false);assert.equal(reading.automaticStore,false);
 const catalogue=applyCatalogFacts(deriveConsumableTerms(doc.sections),doc.sections,[]),defaults=parseGlossary(defaultTerms(detectDocumentProfile(doc.sections))),reviewed=reviewedCorpusTerms(doc.sections,doc.fileDigest),resolution=resolveScopedLexicalTerms({defaults,current:defaults,catalogue,reviewed,reviewedAuthoritative:!!verifiedPublicSource(doc.fileDigest)});
 assert.equal(catalogConflict(source,catalogue),null);assert.equal(scopedLexicalConflict(source,resolution),null);
 const independentDescription=proof.readings.filter(r=>r.reviewedCompleteNativeGroup);assert.equal(independentDescription.length,1);assert.equal(independentDescription[0].sourceSHA,'4b30273d9c1a6c1e983fcd82b55ba0d68fdb41a7f80f5d9e6f727b8042073bc5');assert.equal(independentDescription[0].targetSHA,'95ec859ec4d972089b6ec6806df3975e40674abc8c2b38d1a29e7e69e63f3784');
 assert.equal(await verifyPublicPrimaryBodyFixture(doc,s,token,g,{supplementalExpected:independentDescription.map(r=>r.target)}),1);
 let negatives=0;
 const compile=await compileReconstructedFixture();
 const bad=[q=>delete q.referenceModelSuffix,q=>q.referenceModelSuffix=false,q=>q.affected[0].index=12,q=>q.members[0].sourceSHA='0'.repeat(64),q=>q.page=2];
 for(const alteredTarget of [target.replace('/300','300'),target.replace('/300','/250'),target.replace('/300','300 nm'),target+' /300',target.replace('/300','/300 mm'),target.replace('PAS 5500','PAS 5000'),target.replace('PAS 5500','PAS 5500 /300').replace('至 /300 型','至該型')]){
  // Rewriting both hashes cannot assign authority to a different translation
  // or suffix, even if a generic parser would consider it numerically clear.
  bad.push(q=>{q.members[0].target=alteredTarget;q.members[0].targetSHA=H(alteredTarget);q.primaryGroups[0].rows[0].target=alteredTarget;q.primaryGroups[0].rows[0].targetSHA=H(alteredTarget);});
 }
 for(const mutate of bad){const altered=structuredClone(catalog),q=altered.find(x=>x.edition===edition&&x.page===1);mutate(q);const api=compile(altered).preparePublicReconstructedBodyReading;assert.equal(await api(args),null);negatives++;}
 const title=titleRaw[5],baseline=title.transform[5];title.transform[5]+=.01;try{assert.equal(readPublicReconstructedBodyReading(token),null);assert.equal(await preparePublicReconstructedBodyReading(args),null);negatives+=2;}finally{title.transform[5]=baseline;}
 const neighbor=s.units[12],orig=neighbor.orig;neighbor.orig='foreign';try{assert.equal(readPublicReconstructedBodyReading(token),null);assert.equal(await preparePublicReconstructedBodyReading(args),null);negatives+=2;}finally{neighbor.orig=orig;}
 return {groups:1,negatives};
}
