import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {parseGlossary} from '../src/core.mjs';
import {defaultTerms} from '../src/glossary.mjs';
import {detectDocumentProfile} from '../src/document-profile.mjs';
import {detectAutomaticMemoryScopeForDocument} from '../src/automatic-translation-memory.mjs';
import {deriveConsumableTerms} from '../src/document-consumables.mjs';
import {applyCatalogFacts} from '../src/public-catalog.mjs';
import {reviewedCorpusTerms} from '../src/verified-corpus-terms.mjs';
import {resolveScopedLexicalTerms} from '../src/scoped-lexical-resolution.mjs';
import {verifiedPublicSource} from '../src/verified-public-query.mjs';
import {maintenanceContext} from '../src/translation-quality.mjs';
import {legacyCompletePrimaryCases,observeLegacyInitialReading} from './legacy-complete-primary-body-fixture.mjs';
import pack from '../src/public-draft-result-pack.json' with {type:'json'};
const H=x=>createHash('sha256').update(x).digest('hex');
test('all 23 exact retained source cases now have non-authoritative approved-sense local readings before the independently tested native primary path',async()=>{
 const app=readFileSync(new URL('../src/app.mjs',import.meta.url),'utf8'),a=app.indexOf('function maintenanceRenderingContext('),b=app.indexOf('globalThis.pdfjsWorker=',a);assert.ok(a>=0&&b>a);
 let complete=0;
 for(const [id,rows]of legacyCompletePrimaryCases){
  const p=pack.find(x=>x.id===id),sections=structuredClone(p.nativeSkeleton),doc={fileDigest:p.edition,sections,scannedPages:[],renderComparison(){}},profile=detectDocumentProfile(sections),scope=detectAutomaticMemoryScopeForDocument(doc,profile),defaults=parseGlossary(defaultTerms(profile)),catalogue=applyCatalogFacts(deriveConsumableTerms(sections),sections,[]),terms=resolveScopedLexicalTerms({defaults,current:defaults,catalogue,reviewed:reviewedCorpusTerms(sections,p.edition),reviewedAuthoritative:!!verifiedPublicSource(p.edition)}).terms;
  const documentMaintenanceFor=()=>maintenanceContext(sections.slice(0,2).flatMap(s=>s.units.map(u=>u.text))),context=new Function('maintenanceContext','documentMaintenanceFor','automaticRenderingScope',app.slice(a,b)+'return maintenanceRenderingContext;')(maintenanceContext,documentMaintenanceFor,x=>x);
  for(const [page,index,sourceSHA] of rows){
   const source=sections[page-1].units[index].orig;assert.equal(H(source),sourceSHA);
   assert.deepEqual(await observeLegacyInitialReading(source,terms,{...context(doc,page-1,null,documentMaintenanceFor(),null,scope),sourceOrdinal:index}),{providerBoundary:0,sourceOnly:1});complete++;
  }
 }
 assert.equal(complete,23);
});
