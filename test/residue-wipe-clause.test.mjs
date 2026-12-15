import {test} from 'node:test';
import assert from 'node:assert/strict';
import {renderCleaningGrammar} from '../src/supply-labels.mjs';
test('retains the buildup condition, target surfaces, named sponge and deposit-removal goal without ending punctuation',()=>{
 const s='When loosened deposition begins to accumulate on the chamber wall and plate, use an UltraSOLV® Sponge to wipe the area free of deposition';
 assert.equal(renderCleaningGrammar(s),'當已鬆動的沉積物開始堆積在腔室壁和板面時，用 UltraSOLV® 無塵清潔海綿擦掉該區域的沉積物。');
 for(const t of [s+' unless cleared',s.replace('When','Before'),s.replace('Sponge','Swab'),s.replace('chamber wall and plate','electrode'),s.replace('loosened deposition','acid'),s.replace('to wipe','to rinse'),s+' using IPA'])assert.equal(renderCleaningGrammar(t),null,t);
});
