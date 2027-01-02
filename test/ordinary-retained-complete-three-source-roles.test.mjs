import test from 'node:test';import assert from 'node:assert/strict';
import packs from '../src/public-draft-result-pack.json' with {type:'json'};
import {readApprovedDomainRelation} from '../src/approved-domain-relations.mjs';
import {renderText,verifySavedProcedure,parseGlossary,glossarySeed} from '../src/core.mjs';
import {printedNumericInvariant} from '../src/printed-literal-policy.mjs';
import {conditionScreen} from '../src/whole-source-operational-screen.mjs';
const cases=[
 ['foamtec-07',1,5,'AMAT ENDURA®* PVD 除氣腔室第 1 代加熱器'],
 ['foamtec-25',8,6,'圖 20：取用剩餘的 MiraWIPES® 高纖無塵布，以異丙醇（IPA）進行最終擦拭。'],
 ['yale-kla-p7',7,23,'4. 若要儲存資料，使用「檔案（File）」選單將掃描結果儲存到電腦。檔案無法以純文字讀取，但可供日後分析。']];
test('all three actual prior body unresolved have standalone complete qualified source/target roles',async()=>{
 for(const [id,pn,i,target] of cases){const p=packs.find(x=>x.id===id),b=p.body[pn-1],source=b.lines[i],terms=parseGlossary(glossarySeed),ctx={maintenanceContext:true,nativePageLines:b.lines};
  assert.equal(b.unresolved[i],true);assert.equal(readApprovedDomainRelation(source,b.lines),target,id);
  const r=await renderText(source,terms,()=>assert.fail('deterministic source reading must not use model'),ctx);
  assert.equal(r.text,target,id);assert.ok(!r.untranslated);assert.equal(await verifySavedProcedure(source,target,terms,ctx),true);
  assert.ok(printedNumericInvariant(source,target).exact);assert.ok(conditionScreen(source,target));assert.equal(readApprovedDomainRelation(source,[source]),null);
 }
});
test('no title generation, figure reference or plaintext role guessed from a foreign/incomplete context',()=>{
 for(const [id,pn,i] of cases){const b=packs.find(x=>x.id===id).body[pn-1],source=b.lines[i],bad=b.lines.slice();bad[id==='foamtec-07'?i+2:id==='foamtec-25'?i-1:i+1]='unrelated';
  assert.equal(readApprovedDomainRelation(source,bad),null,id);
  assert.equal(readApprovedDomainRelation(source,[...b.lines,source]),null,id+' duplicate');
 }
 const title=packs.find(x=>x.id==='foamtec-07').body[0].lines,other=title.map(x=>x.replace(/1ST GENERATION/g,'3RD GENERATION'));
 assert.equal(readApprovedDomainRelation(other[5],other),'AMAT ENDURA®* PVD 除氣腔室第 3 代加熱器');
 const fig=packs.find(x=>x.id==='foamtec-25').body[7].lines,foreign=fig.map((x,i)=>i===5?x.replace('See Fig 20','See Fig 21'):x);
 assert.equal(readApprovedDomainRelation(fig[6],foreign),null);
});
