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
 for(const g of catalog.groups){const x=pack.find(p=>p.rawSHA===g.edition);assert.ok(x);const out=readExactLocalNativeGroup(g,{edition:x.rawSHA,page:g.page,lines:x.body[g.page-1].lines,current:()=>true});assert.ok(out,g.id);}
 const old=catalog.groups.find(g=>g.id==='cover-old-method');assert.equal(old.sourceLiteralWitness.printedLiteral,'H202');assert.ok(old.targetLines[0].includes('H202'));assert.ok(old.targetLines.join('').includes('300+'));
});
test('TEL contiguous real step and caption groups do not imply paint or native Save',()=>{
 const x=pack.find(p=>p.id==='tel-lithius-pm'),groups=catalog.groups.filter(g=>g.edition===x.rawSHA);assert.equal(groups.length,2);
 for(const g of groups){const lines=x.body[g.page-1].lines.slice(),args={edition:x.rawSHA,page:g.page,lines,current:()=>true};const v=readExactLocalNativeGroup(g,args);assert.ok(v);assert.equal(v.paintAuthority,false);assert.equal(v.saveAuthority,false);assert.equal(v.automaticStore,false);assert.equal(readExactLocalNativeGroup(g,{...args,page:g.page+1}),null);lines[g.ordinals[1]]+=' mismatch';assert.equal(v.current(),false);}
 assert.ok(groups[0].targetLines.join('').includes('重複步驟 1–9'));assert.ok(groups[1].targetLines.join('').includes('烘烤爐堆疊模組'));
});
