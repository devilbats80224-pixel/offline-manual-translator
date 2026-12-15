import test from 'node:test';
import assert from 'node:assert/strict';
import {renderCatalogConflictDraft} from '../src/catalog-conflict-draft.mjs';

test('an unseen conflicting source sentence is translated without looking up a conflicting substitute',async()=>{
  const source='The package lists HT4754 as 120 grit and contains two sheets.';
  const terms=new Map([['ht4754','無塵海綿']]);
  const catalog=new Map();
  Object.defineProperty(catalog,'conflicts',{value:new Set(['ht4754'])});
  const calls=[];
  const result=await renderCatalogConflictDraft(source,terms,catalog,async input=>{
    calls.push(input);return '包裝標示 HT4754 為 120 號，內含兩片。';
  });
  assert.deepEqual(calls,[source]);
  assert.match(result.text,/包裝標示 HT4754 為 120 號/);
  assert.equal(result.untranslated,false);
  assert.equal(result.caution,true);
  assert.equal(result.review,true);
  assert.equal(result.verifiedProcedure,false);
  assert.equal(result.issue,'catalog-conflict-draft:HT4754');
  assert.equal(terms.get('ht4754'),'無塵海綿');
});

test('a changed grit or substituted part number never becomes a successful draft',async()=>{
  const source='The package lists HT4754 as 120 grit and contains two sheets.';
  const catalog=new Map();
  Object.defineProperty(catalog,'conflicts',{value:new Set(['ht4754'])});
  for (const altered of ['包裝標示 HT4754 為 240 號，內含兩片。','包裝標示 HT4536D 為 120 號，內含兩片。']){
    let calls=0;const result=await renderCatalogConflictDraft(source,new Map(),catalog,async()=>{calls++;return altered;});
    assert.ok(calls>0);
    assert.equal(result.untranslated,true);
    assert.equal(result.verifiedProcedure,false);
  }
});


test('a complete printed supply label describes the source item, never the conflicting catalog alias',async()=>{
  const catalog=new Map();
  Object.defineProperty(catalog,'conflicts',{value:new Set(['ht4754'])});
  for(const [source,part] of [['HT4754 120 Grit Diamond ScrubPAD','120 號鑽石研磨墊'],['HT4754 280 Grit Diamond ScrubBELT','280 號鑽石研磨帶'],['HT4754 600 Grit Diamond ScrubTIP','600 號鑽石研磨頭'],['HT4754 600 Grit Silicon Carbide ScrubTIP','600 號碳化矽研磨頭']]){
    const draft=await renderCatalogConflictDraft(source,new Map([['ht4754','無塵海綿']]),catalog,()=>{throw new Error('complete printed label needs no model guess');});
    assert.equal(draft.untranslated,false);
    assert.equal(draft.verifiedProcedure,false);
    assert.match(draft.text,/HT4754/);
    assert.ok(draft.text.includes(part));
    assert.ok(!draft.text.includes('海綿'));
  }
});
