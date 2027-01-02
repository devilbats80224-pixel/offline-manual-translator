import test from 'node:test';
import assert from 'node:assert/strict';
import manifest from '../src/public-manual-source-manifest.json' with {type:'json'};
import {parseGlossary} from '../src/core.mjs';
import {defaultTerms} from '../src/glossary.mjs';
import {reviewedCorpusTerms} from '../src/verified-corpus-terms.mjs';
import {resolveScopedLexicalTerms} from '../src/scoped-lexical-resolution.mjs';
import {capturePriorSeedReviewedScopedGlossary} from '../src/prior-seed-reviewed-chemical.mjs';
const row=text=>({orig:text,text});
function fixture(source,page=1,id='mit-lam-rainbow'){
 const r=manifest.rows.find(r=>r.id===id),sections=Array.from({length:r.pages},(_,i)=>({p:i+1,units:[row(i===0?'LAM RAINBOW 9600':'Unrelated heading')]}));
 sections[page-1].units.push(row(source));const doc={fileDigest:r.sha256,sections},defaults=parseGlossary(defaultTerms('fab')),terms=resolveScopedLexicalTerms({defaults,current:defaults,catalogue:new Map(),reviewed:reviewedCorpusTerms(sections,r.sha256)}).terms;
 return {source,doc,page,terms,capture:target=>capturePriorSeedReviewedScopedGlossary(source,target,terms,'fab',doc,page)};
}
test('exact reviewed MIT source-role terms accept approved equivalent wording with current scope, count and order only',()=>{
 const examples=[
 ['The transfer arm handles the wafer.','傳送手臂搬運晶圓。'],
 ['The entrance load lock reaches transfer pressure.','入口端真空裝載室達到傳送壓力。'],
 ['Maintain transfer pressure until transfer pressure is stable.','維持傳送壓力直到傳送壓力穩定。'],
 ['From the exit load lock, the rinse station performs wet passivation before the wafer is spin-dried and placed in the exit storage cassette.','晶圓由出口端真空裝載室送往沖洗站進行濕式鈍化，接著旋轉甩乾，再放入出口端的儲存晶圓匣。'],
 ['Hard alarm and soft alarm indications are different.','硬性警報與軟性警報的指示不同。'],
 ['Hard alarm and soft alarm indications are different.','重大警報與非重大警報的指示不同。']
 ];
 for(const [source,target] of examples){const f=fixture(source),lease=f.capture(target);assert.ok(lease&&lease(),source);}
 const f=fixture(examples[1][0]);assert.equal(f.capture('傳送壓力達到入口端真空裝載室。'),null);assert.equal(f.capture('入口端真空裝載室。'),null);assert.equal(f.capture('入口端真空裝載室和入口端真空裝載室達到傳送壓力。'),null);
 const alarm=fixture(examples[4][0]);assert.equal(alarm.capture('軟性警報與硬性警報的指示不同。'),null);assert.equal(alarm.capture('非重大警報與非重大警報的指示不同。'),null);
 assert.equal(fixture(examples[1][0],2).capture(examples[1][1]),null);
 assert.equal(fixture(examples[1][0],1,'foamtec-02').capture(examples[1][1]),null);
 const valid=f.capture(examples[1][1]);assert.ok(valid);f.terms.userKeys.add('entrance load lock');assert.equal(f.capture(examples[1][1]),null);assert.equal(valid(),false);f.terms.userKeys.delete('entrance load lock');assert.equal(valid(),false);
});

test('actual Rainbow RF power reading retains newly approved exact domain sense without treating it as a competing correction',()=>{
 const f=fixture('e. The processing gasses are turned on and stabilized, then the RF power turns and the process begins.');const target='e. 開啟製程氣體並使其穩定，接著開啟 RF 射頻電源，製程隨即開始。';
 assert.equal(f.terms.get('rf power'),'射頻電源');const live=f.capture(target);assert.ok(live?.());assert.equal(f.capture(target.replace('射頻電源','電池')),null);f.terms.userKeys.add('rf power');assert.equal(live(),false);assert.equal(f.capture(target),null);
});
