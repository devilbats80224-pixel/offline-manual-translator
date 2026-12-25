// Fixed original TOC reference only. A corrected semantic reading does not
// establish bold placement authority for this row or any of its neighbors.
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
const H=x=>createHash('sha256').update(x).digest('hex'),edition='f534328bd2d1f3bbb1f85bcb0f025110e3f38e5dc238742ef100488ecfe1a793';
export async function verifyKlaUtahRecipeReferenceFixture({doc,args,token,proof}){
 const s=args.section,g=catalog.find(x=>x.edition===edition&&x.page===2),u=s.units[17],reading=proof.readings[0];
 assert.equal(proof.affected,1);assert.deepEqual(proof.affectedRows.map(r=>r.index),[17]);assert.equal(proof.readings.length,1);
 assert.equal(H(u.text),'3ed107b18b393df6d4626041166932263dbd61b0fbac209f9874e9acb856ef11');assert.equal(reading.source,u.text);assert.equal(reading.targetSHA,'14fd1cd40cfd69fdc4b7f918695132204e9606a5aebc721a83eec5b316457fe2');assert.equal(H(reading.target),reading.targetSHA);
 assert.deepEqual(printedNumericTokens(u.text),['1','7']);assert.deepEqual(printedNumericTokens(reading.target),['1','7']);assert.ok(printedNumericInvariant(u.text,reading.target).exact);assert.deepEqual(translationIssues(u.text,reading.target,true),[]);
 assert.equal(reading.ownerApproved,false);assert.equal(reading.paintAuthority,false);assert.equal(reading.automaticStore,false);assert.equal(Object.hasOwn(reading,'styleAuthority'),false);
 const title=args.raw.items.filter(x=>H(x.str)==='285c639859beb409e5b62bebd7a847bbaeec49a1023b0394f778dfedf6d671c8');
 assert.equal(title.length,1);assert.equal(title[0].transform[4],57.649140000000045);assert.equal(title[0].transform[5],489.29237999999964);assert.equal(title[0].width,167.0530140000002);
 const cat=applyCatalogFacts(deriveConsumableTerms(doc.sections),doc.sections,[]),defaults=parseGlossary(defaultTerms(detectDocumentProfile(doc.sections))),reviewed=reviewedCorpusTerms(doc.sections,doc.fileDigest),resolution=resolveScopedLexicalTerms({defaults,current:defaults,catalogue:cat,reviewed,reviewedAuthoritative:!!verifiedPublicSource(doc.fileDigest)});
 assert.equal(catalogConflict(u.text,cat),null);assert.equal(scopedLexicalConflict(u.text,resolution),null);
 assert.equal(await verifyPublicPrimaryBodyFixture(doc,s,token,g),1);
 let negatives=0;
 for(const bad of [reading.target.replace('1','2'),reading.target.replace('7','8'),reading.target.replace('1','7').replace(/7$/u,'1'),reading.target+' 7',reading.target.replace('7','7 mm')]){assert.equal(printedNumericInvariant(u.text,bad).exact,false);negatives++;}
 const mutated=structuredClone(catalog),q=mutated.find(x=>x.edition===edition&&x.page===2);q.members[0].target='表 1，其他參數 7';
 const code=(await readFile(new URL('../src/public-reconstructed-body-reading.mjs',import.meta.url),'utf8')).replace(/^import .*;$/gmu,'').replace(/export /gu,'');
 const bad=new Function('catalog','printedNumericInvariant','printedNumericTokens','translationIssues',code+';return preparePublicReconstructedBodyReading;')(mutated,printedNumericInvariant,printedNumericTokens,translationIssues);assert.equal(await bad(args),null);negatives++;
 for(const x of [u,s.units[16],s.units[18]]){const prior=x.orig;x.orig='foreign';try{assert.equal(readPublicReconstructedBodyReading(token),null);assert.equal(await preparePublicReconstructedBodyReading(args),null);negatives+=2;}finally{x.orig=prior;}}
 return {groups:1,negatives};
}
