import test from 'node:test';import assert from 'node:assert/strict';
import catalog from '../src/public-local-native-group-reading.json' with {type:'json'};
import pack from '../src/public-draft-result-pack.json' with {type:'json'};
import {readExactLocalNativeGroup} from '../src/local-native-group-reading.mjs';
test('Fo16 exact source split groups are complete, ordered and scoped without paint or Save authority',()=>{
 const x=pack.find(p=>p.id==='foamtec-16');const g=catalog.groups.find(g=>g.id==='combined-fig12-13');let current=true;
 const lines=x.body[4].lines.slice(),args={edition:x.rawSHA,page:5,lines,current:()=>current};
 const out=readExactLocalNativeGroup(g,args);assert.ok(out);assert.deepEqual(out.ordinals,[9,10,11,12]);assert.ok(out.targetLines.join('').includes('完成刷洗保養後'));assert.equal(out.paintAuthority,false);assert.equal(out.automaticStore,false);assert.equal(out.saveAuthority,false);assert.ok(out.current());
 assert.equal(readExactLocalNativeGroup(g,{...args,page:6}),null);assert.equal(readExactLocalNativeGroup(g,{...args,edition:'0'.repeat(64)}),null);lines[11]='different';assert.equal(out.current(),false);lines[11]=g.source[2];assert.equal(out.current(),false);
});
test('every locally reviewed Fo16 group is tied to exact existing source line hashes',()=>{
 const x=pack.find(p=>p.id==='foamtec-16');
 for(const g of catalog.groups){const out=readExactLocalNativeGroup(g,{edition:x.rawSHA,page:g.page,lines:x.body[g.page-1].lines,current:()=>true});assert.ok(out,g.id);}
 const old=catalog.groups.find(g=>g.id==='cover-old-method');assert.equal(old.sourceVisualCorrection.actualPrinted,'H₂O₂');assert.ok(old.targetLines[0].includes('H2O2'));assert.ok(old.targetLines[0].includes('300+'));
});
