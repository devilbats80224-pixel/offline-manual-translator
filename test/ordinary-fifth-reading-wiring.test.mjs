import test from 'node:test';import assert from 'node:assert/strict';
import packs from '../src/public-draft-result-pack.json' with {type:'json'};
import {readCompleteRetainedProcedure} from '../src/complete-retained-procedure.mjs';
import {parseGlossary} from '../src/core.mjs';import {defaultTerms} from '../src/glossary.mjs';import {maintenanceContext,translationIssues} from '../src/translation-quality.mjs';
import {deriveConsumableTerms} from '../src/document-consumables.mjs';import {applyCatalogFacts} from '../src/public-catalog.mjs';import {reviewedCorpusTerms} from '../src/verified-corpus-terms.mjs';import {resolveScopedLexicalTerms} from '../src/scoped-lexical-resolution.mjs';
import {conditionScreen} from '../src/whole-source-operational-screen.mjs';import {projectRequiredTerminology} from '../src/required-chamber-terminology.mjs';import {printedNumericInvariant} from '../src/printed-literal-policy.mjs';
const termsFor=p=>{const defaults=parseGlossary(defaultTerms('fab')),sec=p.nativeSkeleton;return resolveScopedLexicalTerms({defaults,current:defaults,catalogue:applyCatalogFacts(deriveConsumableTerms(sec),sec,[]),reviewed:reviewedCorpusTerms(sec,p.rawSHA),reviewedAuthoritative:true}).terms;};
test('actual OXS text has false app page/document maintenance flags; complete source-scoped branded operational grammar still translates',()=>{
 const p=packs.find(p=>p.id==='tel-oxs-sop'),body=p.body[1],terms=termsFor(p),context={maintenanceContext:maintenanceContext(body.lines),documentMaintenanceContext:maintenanceContext(p.body.slice(0,2).flatMap(r=>r.lines)),nativePageLines:body.lines};assert.equal(context.maintenanceContext,false);assert.equal(context.documentMaintenanceContext,false);
 for(const i of [15,17]){const s=body.lines[i],q=readCompleteRetainedProcedure(s,terms,context);assert.ok(q);assert.ok(printedNumericInvariant(s,q.text).exact);assert.ok(conditionScreen(s,q.text));assert.equal(q.paintAuthority,false);assert.equal(readCompleteRetainedProcedure(s+' unknown continuation',terms,context),null);}
});
test('actual fifth displayed wipe drift corrects number order and Chamber while not changing an unrelated alternate',()=>{
 const p=packs.find(p=>p.id==='foamtec-32'),s=p.body[5].lines[5],bad='務必使用額外的 IPA 沾濕的 HT5790S MiraWIPES® 高纖無塵布，擦拭所有放回 LAM 9600 金屬蝕刻 Chamber 內的備用零件。',target=projectRequiredTerminology(s,bad,termsFor(p),{retainHeldReading:true});assert.equal(printedNumericInvariant(s,bad).exact,false);assert.equal(printedNumericInvariant(s,target).exact,true);assert.match(target,/LAM 9600 金屬蝕刻腔室.*HT5790S MiraWIPES®/u);assert.notEqual(target,bad);
});
test('actual MIT "do not have to" removes necessity, not a prohibition, and does not authorize skipping necessary actions',()=>{
 const p=packs.find(p=>p.id==='mit-lam-rainbow'),s=p.body[0].lines[28],t=p.body[0].result[28];assert.ok(conditionScreen(s,t));assert.equal(conditionScreen(s,t.replace('不必','不得')),false);assert.equal(conditionScreen('Do not orient the wafers prior to loading.','載入前不必先對晶圓進行定向。'),false);assert.equal(conditionScreen(s,t.replace('不必','必須')),false);
});
