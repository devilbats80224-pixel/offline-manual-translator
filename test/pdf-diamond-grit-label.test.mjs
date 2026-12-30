import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as grouping from '../src/pdf-grouping.mjs';
import {readSupplyLabel} from '../src/supply-labels.mjs';
const box=(text,x,y,w,h=10)=>({text,x,y,w,h});
test('stacked abrasive rating joins exactly the two adjacent left-aligned label boxes',()=>{
 const head=box('420 Diamond',24,151,65),tail=box('Grit',24,139,19);
 assert.equal(grouping.isPdfStackedDiamondGritLabel?.(head,tail),true);
 for(const broken of [
  box('Grit',260,139,19),box('Grit',24,99,19),box('Grit',24,151,19),
  box('Grit',24,139,65),box('Grit size',24,139,44),box('Grit',24,139,19,15),
 ]) assert.equal(grouping.isPdfStackedDiamondGritLabel?.(head,broken),false);
 assert.equal(grouping.isPdfStackedDiamondGritLabel?.(box('420 Diamond tooling',24,151,65),tail),false);
});
test('translate the complete label, not a heading fragment, and retain every printed grade digit',()=>{
 assert.equal(readSupplyLabel('0420 Diamond Grit'),'0420 Grit 鑽石磨粒');
 for(const unknown of ['0420 Diamond','Grit','the 420 Diamond Grit','420 Diamond Grit for steel'])assert.equal(readSupplyLabel(unknown),null);
});
