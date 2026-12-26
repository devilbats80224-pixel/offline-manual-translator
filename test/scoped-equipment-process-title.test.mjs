import assert from 'node:assert/strict';
import test from 'node:test';
import {renderText,parseGlossary} from '../src/core.mjs';
import {defaultTerms} from '../src/glossary.mjs';
import {renderScopedEquipmentProcessTitle} from '../src/maintenance-title-roles.mjs';
const terms=parseGlossary(defaultTerms('fab'));
test('actual second-file fixture vendor/model and oxide etch process, no model call or chemical sense',async()=>{
 const source='LAM 4520 Oxide Etch';let calls=0;
 const draft=await renderText(source,terms,()=>{calls++;return 'LAM 4520 氧化乙烷';},{nativePageLines:['Foamtec International private 19018',source,'HT4580D ScrubPAD']});
 assert.equal(calls,0);assert.equal(draft.text,'LAM 4520 氧化物蝕刻');assert.equal(draft.verifiedProcedure,false);
});
test('unseen complete independent title roles preserve exact equipment prefix',async()=>{
 for(const [source,target] of [['LAM 9400 Oxide Etch','LAM 9400 氧化物蝕刻'],['AMAT DPS® Metal Etch','AMAT DPS® 金屬蝕刻'],['LAM 2300 Poly Etch','LAM 2300 多晶矽蝕刻']]){
  assert.equal((await renderText(source,terms,()=>assert.fail('closed source no model'),{nativePageLines:[source]})).text,target);
 }
});
test('chemical/prose/unknown equipment and stale or duplicate source do not enter the title path',()=>{
 for(const source of ['ethylene oxide','LAM 4520 ethylene oxide','Use LAM 4520 Oxide Etch','LAM 9999 Oxide Etch','LAM 4520 Oxide Etch before cleaning','Oxide Etch','LAM 4520 Oxide Etch 5'])assert.equal(renderScopedEquipmentProcessTitle(source,[source]),null);
 assert.equal(renderScopedEquipmentProcessTitle('LAM 4520 Oxide Etch',['LAM 4520 Metal Etch']),null);
 assert.equal(renderScopedEquipmentProcessTitle('LAM 4520 Oxide Etch',['LAM 4520 Oxide Etch','LAM 4520 Oxide Etch']),null);
});
