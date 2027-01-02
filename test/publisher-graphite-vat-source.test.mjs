import test from 'node:test';import assert from 'node:assert/strict';
import {readApprovedDomainRelation} from '../src/approved-domain-relations.mjs';
import {renderText,verifySavedProcedure} from '../src/core.mjs';
import packs from '../src/public-draft-result-pack.json' with {type:'json'};
const cases=[
 ['foamtec-25',8,10,'• 依照應用說明清潔石墨'],['foamtec-25',8,11,'電極。'],
 ['foamtec-33',1,4,'VAT Series 65 鐘擺閥原位保養'],['foamtec-33',1,12,'VAT SERIES 65 鐘擺閥'],
];
test('current publisher source graphite-electrode continuation and VAT equipment identities',async()=>{
 for(const [id,page,i,target] of cases){
  const p=packs.find(x=>x.id===id),b=p.body[page-1],source=b.lines[i],ctx={maintenanceContext:true,nativePageLines:b.lines};
  assert.equal(readApprovedDomainRelation(source,b.lines),target,source);
  const r=await renderText(source,new Map(),()=>assert.fail('model not needed'),ctx);
  assert.equal(r.text,target,source);assert.equal(await verifySavedProcedure(source,target,new Map(),ctx),true);
  assert.equal(readApprovedDomainRelation(source,[source]),null);
 }
});
test('foreign context, different material and financial VAT not promoted',()=>{
 const a='• FOLLOW APPLICATION NOTE FOR CLEANING OF GRAPHITE';
 assert.equal(readApprovedDomainRelation(a,[a,'WINDOW']),null);
 assert.equal(readApprovedDomainRelation('ELECTRODE',[a.replace('GRAPHITE','PLASTIC'),'ELECTRODE']),null);
 assert.equal(readApprovedDomainRelation('VAT Series 65 Pendulum Valve In-Place',['Tax calculation','VAT Series 65 Pendulum Valve In-Place','OBJECTIVE:']),null);
 assert.equal(readApprovedDomainRelation('VAT Series 65 Pendulum Valve',['VAT tax rate','VAT Series 65 Pendulum Valve']),null);
 assert.equal(readApprovedDomainRelation('VAT Series 660 Pendulum Valve In-Place',['VACUUM CHAMBER PM TECHNIQUE','VAT Series 660 Pendulum Valve In-Place','OBJECTIVE:']),'VAT Series 660 鐘擺閥原位保養');
});
