import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import * as selector from '../scripts/manual-corpus-impact.mjs';
const h=x=>createHash('sha256').update(x).digest('hex');
const make=()=>({schema:1,keys:Object.fromEntries(['native','raster','segment','rules','glossary','layout','translator','sop','export'].map(x=>[x,h(x)])),glossaryTerms:{a:h('term-a'),b:h('term-b')},
 cases:[{id:'d1',sourceSha:h('pdf'),pages:[
 {page:1,mode:'native',geometry:h('g1'),inventory:h('r1'),rows:[{id:'row1',segment:h('s1'),terms:['a']},{id:'row2',segment:h('s2'),terms:['b']}]},
 {page:2,mode:'raster',geometry:h('g2'),inventory:h('r2'),rows:[{id:'row3',segment:h('s3'),terms:['b']}]},
 {page:3,mode:'unknown',geometry:h('g3'),inventory:h('r3'),rows:[]}]}]});
const plan=(m,baseline)=>selector.planManualCorpusImpact(m,baseline);
const evidence=(m)=>({schema:1,checks:plan(m).steps.filter(x=>x.key).map(x=>({at:x.at,key:x.key,proof:h('private-receipt-'+x.key),result:'passed'}))});
const state=(p,stage,page,row)=>p.steps.find(x=>x.at.stage===stage&&x.at.page===page&&x.at.row===row)?.action;
test('known evidence reuses stable stages, but always deep-free smoke checks all pages',()=>{
 const m=make();const p=plan(m,evidence(m));
 assert.equal(state(p,'extract',1),'reuse');
 assert.equal(state(p,'translate',1,'row1'),'reuse');
 assert.equal(state(p,'preview-sop',1),'reuse');
 assert.equal(state(p,'export',2),'reuse');
 assert.equal(state(p,'surface-smoke',3),'recheck');
 assert.equal(p.counts['surface-smoke'].recheck,3);
 assert.ok(!JSON.stringify(p).includes('term-a'));
});
test('known glossary edit scopes to dependent row and page paint, not other rows or extraction',()=>{
 const m=make(),b=evidence(m);m.glossaryTerms.a=h('changed');m.keys.glossary=h('new-glossary');
 const p=plan(m,b);
 assert.equal(state(p,'extract',1),'reuse');assert.equal(state(p,'segment',1),'reuse');
 assert.equal(state(p,'translate',1,'row1'),'recheck');assert.equal(state(p,'translate',1,'row2'),'reuse');
 for(const s of ['layout','preview-translator','preview-sop','export'])assert.equal(state(p,s,1),'recheck',s);
 assert.equal(state(p,'preview-sop',2),'reuse');
});
test('native extraction change invalidates known native and unknown including old manual flags, not raster-only',()=>{
 const m=make(),b=evidence(m);b.checks.find(x=>x.at.page===3&&x.at.stage==='extract').result='manual';
 m.keys.native=h('native fix');const p=plan(m,b);
 assert.equal(state(p,'extract',1),'recheck');assert.equal(state(p,'extract',3),'recheck');
 assert.equal(state(p,'extract',2),'reuse');
 assert.equal(state(p,'segment',1),'recheck');assert.equal(state(p,'export',3),'recheck');
});
test('missing provenance reruns by default; unchanged uncertainty is manual and never passed',()=>{
 const m=make(),b=evidence(m);
 b.checks=b.checks.filter(x=>!(x.at.stage==='extract'&&x.at.page===1));
 b.checks.find(x=>x.at.stage==='translate'&&x.at.page===2).result='manual';
 const p=plan(m,b);
 assert.equal(state(p,'extract',1),'recheck');assert.equal(state(p,'translate',1,'row1'),'recheck');
 assert.equal(state(p,'translate',2,'row3'),'manual');assert.equal(state(p,'export',2),'manual');
 assert.equal(plan(m,{oldVersion:true}).counts.extract.recheck,3);
});
test('surfaces fingerprint independently and no gloss reuse for rows with incomplete dependencies',()=>{
 const m=make();m.cases[0].pages[0].rows[1].terms=null;
 const b=evidence(m);m.keys.sop=h('different SOP receiver only');
 let p=plan(m,b);
 assert.equal(state(p,'preview-translator',1),'reuse');assert.equal(state(p,'preview-sop',1),'recheck');
 assert.equal(state(p,'export',1),'reuse');
 m.keys.glossary=h('changed-glossary');p=plan(m,b);
 assert.equal(state(p,'translate',1,'row1'),'reuse');assert.equal(state(p,'translate',1,'row2'),'recheck');
});

test('source identity and row-inventory provenance are independent and conservative',()=>{
 const m=make(),b=evidence(m);
 delete m.cases[0].pages[0].inventory;
 let p=plan(m,b);
 assert.equal(state(p,'extract',1),'reuse');
 assert.equal(state(p,'segment',1),'recheck');
 assert.equal(state(p,'preview-sop',1),'recheck');
 assert.equal(state(p,'preview-sop',2),'reuse');
 m.cases[0].sourceSha=h('different PDF');
 p=plan(m,b);
 assert.equal(p.counts.extract.recheck,3);
});
test('legacy geometry archive or duplicate stage receipts never become passed stage evidence',()=>{
 const m=make(),b=evidence(m);
 const rect=b.checks.find(x=>x.at.stage==='extract'&&x.at.page===1);
 b.checks.push({...rect});
 assert.equal(state(plan(m,b),'extract',1),'recheck');
 const noReceipt=evidence(m);delete noReceipt.checks[0].proof;
 assert.equal(state(plan(m,noReceipt),'extract',1),'recheck');
 const legacy={schema:1,rows:[{id:'d1',sourcePages:3,aligned:[1,2,3],privateSourceText:'Example secret row'}]};
 const p=plan(m,legacy);
 assert.equal(p.counts.extract.reuse,0);
 assert.equal(p.counts.export.reuse,0);
 assert.ok(!JSON.stringify(p).includes('Example secret row'));
});
