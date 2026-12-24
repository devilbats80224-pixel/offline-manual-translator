import test from 'node:test';
import assert from 'node:assert/strict';
import pack from '../src/public-technical-phrase-pack.json' with {type:'json'};
import {hasPublicTechnicalPhrasePage,preparePublicTechnicalPhrasePage,publicTechnicalPhraseReading,publicTechnicalPhraseForSource,publicTechnicalPhraseStats} from '../src/public-technical-phrases.mjs';
test('public exact technical pack has no raw source, owner, or private memory fields and no duplicate positions',()=>{
 const seen=new Set(),editions=new Set();
 for(const g of pack){
  assert.deepEqual(Object.keys(g).sort(),['edition','group','page','pageCount','pageSHA','rotation','rows'].sort());
  editions.add(g.edition);
  assert.match(g.edition,/^[a-f0-9]{64}$/);assert.match(g.pageSHA,/^[a-f0-9]{64}$/);
  assert.ok(Object.isFrozen(g)&&Object.isFrozen(g.rows));
  assert.equal(hasPublicTechnicalPhrasePage(g.edition,g.page),true);
  for(const r of g.rows){
   assert.deepEqual(Object.keys(r).sort(),['index','sourceSHA','target','targetSHA'].sort());
   assert.ok(Object.isFrozen(r)&&/\p{Script=Han}/u.test(r.target));
   const k=[g.edition,g.page,r.index].join(':');assert.equal(seen.has(k),false);seen.add(k);
  }
 }
 assert.deepEqual(publicTechnicalPhraseStats,{editions:editions.size,groups:pack.length,positions:seen.size});
});
test('unknown edition, fabricated native source, wrong page, sparse and copied tokens cannot activate a public phrase',async()=>{
 const first=pack[0],section={p:first.page,view:{rotation:0},units:[{text:'invented label',orig:'invented label',boxes:[{x:10,y:10,w:10,h:10}]}]};
 const doc={fileDigest:first.edition,sections:Array.from({length:first.pageCount},()=>({}))};doc.sections[first.page-1]=section;
 assert.equal(await preparePublicTechnicalPhrasePage(doc,section),null);
 assert.equal(await preparePublicTechnicalPhrasePage({...doc,fileDigest:'0'.repeat(64)},section),null);
 assert.equal(await preparePublicTechnicalPhrasePage(doc,{...section,p:999}),null);
 let called=0;Object.defineProperty(section.units,0,{get(){called++;return null;}});assert.equal(await preparePublicTechnicalPhrasePage(doc,section),null);assert.equal(called,0);
 assert.equal(publicTechnicalPhraseReading(Object.freeze({}),{}),null);
 assert.equal(publicTechnicalPhraseForSource(Object.freeze({}),'invented label'),null);
});
test('exact reviewed consumable targets retain the approved technical material names',()=>{
 const expected=[
  ['foamtec-22-source-order-1-17',16,['MiraSWABS® 超細纖維無塵清潔棉棒']],
  ['foamtec-23-source-order-1-18',17,['800D 清潔研磨墊（ScrubPAD）']],
  ['foamtec-12-current-qa-5-13',12,['360 Diamond Grit ScrubBELT™ 鑽石研磨帶','FTPEN-1 腔室細部清潔工具（ScrubWRIGHT™ 研磨筆）']],
  ['foamtec-12-current-qa-5-15',14,['ScrubBELT™ 清潔研磨帶']],
  ['foamtec-12-current-qa-6-11',10,['ScrubPAD 清潔研磨墊']],
  ['foamtec-09-current-qa-3-9',8,['UltraSOLV® 無塵泡棉清潔棉棒']],
  ['foamtec-35-current-qa-3-8',7,['ScrubPADS 清潔研磨墊','HT4580D ScrubPAD 清潔研磨墊','280 Grit 鑽石研磨墊']],
 ];
 for(const [id,index,terms] of expected){
  const group=pack.find(g=>g.group===id),target=group?.rows.find(r=>r.index===index)?.target;
  assert.ok(target);
  for(const term of terms)assert.ok(target.includes(term),id+' requires approved material term');
 }
});
