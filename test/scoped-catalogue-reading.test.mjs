import assert from 'node:assert/strict';
import test from 'node:test';
import {deriveConsumableTerms} from '../src/document-consumables.mjs';
import {applyCatalogFacts} from '../src/public-catalog.mjs';
import {resolveScopedLexicalTerms,readScopedVerifiedCatalogueLabel} from '../src/scoped-lexical-resolution.mjs';
import {parseGlossary,renderText,isMarianBudgetHold} from '../src/core.mjs';
import {defaultTerms} from '../src/glossary.mjs';
const original=['Foamtec International private 19018','LAM 4520 Oxide Etch','HT4580D ScrubPAD'];
const record={sku:'HT4580D',grit:800,material:'diamond',zh:'800 號鑽石研磨墊',source:'https://www.foamtecintlwcc.com/product/ht4580d/'};
function scope(lines=original,records=[record],{user=false}={}){
 const sections=[{units:lines.map(text=>({text}))}],catalogue=applyCatalogFacts(deriveConsumableTerms(sections),sections,records);
 const defaults=parseGlossary(defaultTerms('fab')),current=new Map(defaults);
 if(user)current.set('ht4580d','人工校正版');
 return {catalogue,terms:resolveScopedLexicalTerms({defaults,current,catalogue,reviewed:new Map(),reviewedAuthoritative:false}).terms};
}
test('second real fixture source reuses verified independent exact catalogue label without provider',async()=>{
 const {catalogue,terms}=scope();
 assert.equal(catalogue.get('ht4580d'),'800 Grit 鑽石研磨墊（HT4580D）');assert.equal(terms.get('ht4580d'),catalogue.get('ht4580d'));
 let calls=0;const draft=await renderText(original[2],terms,()=>{calls++;throw Object.assign(Error('budget'),{code:'MARIAN_OUTPUT_TOKEN_LIMIT'});},{nativePageLines:original});
 assert.equal(calls,0);assert.equal(draft.text,'800 Grit 鑽石研磨墊（HT4580D ScrubPAD）');assert.equal(draft.review,false);assert.equal(draft.verifiedProcedure,false);
 assert.equal(isMarianBudgetHold(draft),false);
});
test('one independently verified unseen exact SKU/family, no suffix inference or fabricated source identity',async()=>{
 const fresh={sku:'HT891234-X',grit:420,material:'silicon carbide',zh:'420 號碳化矽研磨墊',source:'https://www.foamtecintlwcc.com/product/ht891234-x/'};
 const lines=['Foamtec International','HT891234-X ScrubPAD®'],{terms}=scope(lines,[fresh]);
 assert.equal((await renderText(lines[1],terms,()=>assert.fail('no provider'))).text,'420 Grit 碳化矽研磨墊（HT891234-X ScrubPAD®）');
 for(const source of ['HT891234 ScrubPAD','HT891234-X ScrubTIP','HT891234-X ScrubBELT','Use HT891234-X ScrubPAD','HT891234-X 800 Grit Diamond ScrubPAD','HT891234-X ScrubPAD before operation'])assert.equal(readScopedVerifiedCatalogueLabel(source,terms),null);
});
test('foreign publisher, conflicting printed family/grade, custom or copied terms cannot manufacture catalogue authority',()=>{
 const source=original[2];
 assert.equal(readScopedVerifiedCatalogueLabel(source,scope(['Independent other manufacturer',source]).terms),null);
 assert.equal(readScopedVerifiedCatalogueLabel(source,scope([...original,'HT4580D ScrubTIP']).terms),null);
 assert.equal(readScopedVerifiedCatalogueLabel(source,scope([...original,'HT4580D 360 Grit Diamond ScrubPAD']).terms),null);
 assert.equal(readScopedVerifiedCatalogueLabel(source,scope(original,[record],{user:true}).terms),null);
 assert.equal(readScopedVerifiedCatalogueLabel(source,new Map(scope().terms)),null);
 const {terms}=scope();terms.set('ht4580d','偽造 800 號');assert.equal(readScopedVerifiedCatalogueLabel(source,terms),null);
});
