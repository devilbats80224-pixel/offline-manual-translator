import test from 'node:test';
import assert from 'node:assert/strict';
import packs from '../src/public-draft-result-pack.json' with {type:'json'};
import {ordinaryRequiredBodyRepairPlan} from '../src/ordinary-visual-completion.mjs';
import {parseGlossary} from '../src/core.mjs';
import {defaultTerms} from '../src/glossary.mjs';
import {readAcceptedPageAssociation} from '../src/reviewed-accepted-page-associations.mjs';
const pack=packs.find(p=>p.id==='rit-asml'),b=pack.body[4],terms=parseGlossary(defaultTerms('fab')),source=b.lines.slice(9,11).join(' ');
const options={edition:pack.rawSHA,page:5,terms},get=(body,extra={})=>ordinaryRequiredBodyRepairPlan({...options,body,...extra}).filter(r=>[9,10].includes(r.ordinal));
test('Actual RIT p5 current fragmented motion target must use existing approved whole reading in distinct native members',()=>{
 const plan=get(b);assert.deepEqual(plan.map(r=>r.ordinal),[9,10]);assert.deepEqual(plan[0].atomicGroup,[9,10]);assert.equal(plan[0].atomicGroup,plan[1].atomicGroup);
 assert.equal(plan.map(r=>r.target).join(''),readAcceptedPageAssociation({edition:pack.rawSHA,page:5,kind:'body-group',source}).translation);
 const next={...b,result:b.result.slice()};for(const r of plan)next.result[r.ordinal]=r.target;
 assert.deepEqual(get(next),[]);
 for(const extra of [{edition:'f'.repeat(64)},{page:6},{blocked:(s,i)=>i===10}])assert.ok(get(b,extra).every(r=>!r.atomicGroup&&r.ordinal!==9));
 const changed={...b,lines:b.lines.slice()};changed.lines[8]+=' elsewhere';assert.ok(get(changed).every(r=>!r.atomicGroup&&r.ordinal!==9));
 const wrong={...b,result:b.result.slice()};wrong.result[9]+='錯';assert.ok(get(wrong).every(r=>!r.atomicGroup&&r.ordinal!==9));
 const unresolved={...b,unresolved:b.lines.map((_,i)=>i===10)};assert.deepEqual(get(unresolved),[]);
 const override=new Map(terms);override.userKeys=new Set(['reticle']);assert.ok(get(b,{terms:override}).every(r=>!r.atomicGroup&&r.ordinal!==9));
});
test('Prior exact observed draft and projected degree wording converge, not independently approved fragments',()=>{
 const old={...b,result:b.result.slice()};
 old.result[9]='6.2.2 將光罩盒垂直提高 2 cm，讓前端向上傾斜，再';
 old.result[10]='以 45 度角移離步進式曝光機。務必托住光罩盒底部，避免光罩掉出。';
 const v=get(old);assert.deepEqual(v.map(r=>r.ordinal),[9,10]);
 assert.equal(v.map(r=>r.target).join(''),readAcceptedPageAssociation({edition:pack.rawSHA,page:5,kind:'body-group',source}).translation);
});
