import test from 'node:test';import assert from 'node:assert/strict';
import packs from '../src/public-draft-result-pack.json' with {type:'json'};
import {readApprovedDomainRelation} from '../src/approved-domain-relations.mjs';
import {exactBrandOrder,conditionScreen} from '../src/whole-source-operational-screen.mjs';
import {printedNumericInvariant} from '../src/printed-literal-policy.mjs';
test('real retained Fo07 repeated header no longer falls back to brand-altered old reading',()=>{
 const p=packs.find(x=>x.id==='foamtec-07'),hits=[];
 for(const [i,b] of p.body.entries()){
  const k=b.lines.findIndex(s=>/^AMAT ENDURA®\* DEGAS CHAMBER PM PROCEDURE\s*\(CONT’D\):$/u.test(s));if(k<0||!b.unresolved?.[k])continue;
  const s=b.lines[k],old=b.result[k],t=readApprovedDomainRelation(s,b.lines);
  assert.equal(t,'AMAT ENDURA®* 除氣腔室預防保養流程（續）：');
  assert.equal(exactBrandOrder(s,old),false);assert.ok(exactBrandOrder(s,t)&&conditionScreen(s,t)&&printedNumericInvariant(s,t).exact);
  assert.equal(readApprovedDomainRelation(s,[]),null);
  hits.push(i+1);
 }
 assert.ok(hits.length>=7);
 const s='AMAT ENDURA®* PRECLEAN CHAMBER PM PROCEDURE (CONT’D):',lines=['www.foamtecintlwcc.com','This Document For Reference Only',s];
 assert.equal(readApprovedDomainRelation(s,lines),'AMAT ENDURA®* 預清洗腔室預防保養流程（續）：');
 assert.equal(readApprovedDomainRelation(s.replace('PRECLEAN','FAKE'),lines),null);
 assert.equal(readApprovedDomainRelation(s,[...lines,s]),null);
});
