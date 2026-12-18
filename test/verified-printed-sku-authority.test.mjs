import test from 'node:test';
import assert from 'node:assert/strict';
import {deriveConsumableTerms,catalogConflict} from '../src/document-consumables.mjs';
import {resolveScopedLexicalTerms,scopedLexicalConflict} from '../src/scoped-lexical-resolution.mjs';
const asDoc=(...lines)=>[{p:1,units:lines.map(text=>({text}))}];
const lookup=(lines,sku,reviewed)=>{
 const catalogue=deriveConsumableTerms(asDoc(...lines));
 const d=resolveScopedLexicalTerms({defaults:new Map(),current:new Map(),catalogue,reviewed:new Map([[sku.toLowerCase(),reviewed]])});
 return [scopedLexicalConflict(sku,d),catalogConflict(sku,catalogue),catalogue.get(sku.toLowerCase())];
};
test('printed suffix grit proves equivalent full-item classification but does not insert digits into text',()=>{
 const seq=['• XT4320-1: Diamond ScrubBELT® 800 Grit','Wrap XT4320-1 Diamond ScrubBELT® around holder.'];
 const [lex,catalog,label]=lookup(seq,'XT4320-1','800 號鑽石研磨帶');
 assert.equal(lex,null);assert.equal(catalog,null);assert.doesNotMatch(label,/800/u);
 assert.equal(lookup(seq,'XT4320-1','400 號鑽石研磨帶')[0],'xt4320-1');
 assert.equal(lookup(seq,'XT4320-1','800 號鑽石研磨墊')[0],'xt4320-1');
 assert.equal(lookup([...seq,'• XT4320-1: Diamond ScrubBELT® 400 Grit'],'XT4320-1','800 號鑽石研磨帶')[1],'XT4320-1');
 assert.equal(lookup(['XT4320-1 800 Grit Diamond ScrubBelt®'],'XT4320-1','800 號鑽石研磨帶（ScrubBelt®）')[0],null);
 assert.equal(lookup(['XT4320-1 800 Grit Diamond ScrubBelt®'],'XT4320-1','800 號鑽石研磨帶（ScrubPAD®）')[0],'xt4320-1');
});
test('a printed full kit heading does not bind two different included parts as a standalone suffix SKU',()=>{
 const lines=['Products KA4500-RT23:','Use KA4500 RT23 MiraSWAB®','Use KA4500 RT23 MiraWIPE®'];
 const known=deriveConsumableTerms(asDoc(...lines));
 assert.equal(catalogConflict(lines[1],known),null);
 assert.equal(catalogConflict(lines[1],deriveConsumableTerms(asDoc(...lines.slice(1)))),'RT23');
 const distinct=deriveConsumableTerms(asDoc(...lines,'RT23 MiraSWAB®','RT23 MiraWIPE®'));
 assert.equal(catalogConflict('Use RT23 MiraSWAB®',distinct),'RT23');
 assert.equal(catalogConflict(lines[1],distinct),null);
 assert.equal(catalogConflict('Use XB7590 RT23 MiraSWAB®',distinct),'RT23');
});
