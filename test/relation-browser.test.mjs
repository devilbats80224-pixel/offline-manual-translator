import {usesPrivatePortableModel} from '../src/portable-private-model.mjs';
import {requestMeta} from '../src/local-model-request-observation.mjs';
import assert from 'node:assert/strict';import test from 'node:test';import {readFile} from 'node:fs/promises';import {filterRelationRows,groupRelationRows,relationProcesses,profileGlossaryRelationRows} from '../src/relation-browser.mjs';import {reviewedCorpusRelationRows} from '../src/verified-corpus-terms.mjs';
test('relation search shows exact paired words and their distinct context only',()=>{
 const rows=[{source:'Wafer',target:'晶圓',kind:'glossary',context:'薄膜'},{source:'Wafer',target:'晶圓',kind:'glossary',context:'黃光'},{source:'Wafer',target:'晶圓',kind:'glossary',context:'薄膜'},{source:'deadbeef',target:'未核對',kind:'draft',context:'其他'},{target:'甲',kind:'local',context:'只保留指紋'},{source:'Cassette',target:'晶圓匣',kind:'equipment',context:'Endura'}];
 assert.equal(filterRelationRows(rows,{query:'Wafer'}).length,2);assert.deepEqual(filterRelationRows(rows,{query:'晶圓 Endura'}).map(x=>x.source),['Cassette']);assert.deepEqual(filterRelationRows(rows,{kind:'local'}),[]);
});
test('dictionary groups exact paired display only; preserves every scope, source, URL and pages',()=>{
 const r1={source:'Wafer',target:'晶圓',kind:'glossary',context:'薄膜',processes:['薄膜'],pages:[1]},r2={source:'Wafer',target:'晶圓',kind:'equipment',context:'ASML DUV',processes:['黃光'],url:'https://example.com/a',pages:[2]},r3={...r2,url:'https://example.com/b',pages:[3]},r4={source:'Wafer',target:'基板',kind:'local',context:'原始核對',editable:true,id:'local-1'},r5={source:'wafer',target:'晶圓',kind:'custom',context:'自訂術語',editable:true,id:'custom-2'};
 const rows=[r1,r2,r3,r4,r5,{source:'bad',target:'甲',kind:'draft',context:'待核對'}];
 const groups=groupRelationRows(rows);assert.equal(groups.length,3);
 const pair=groups.find(x=>x.source==='Wafer'&&x.target==='晶圓');assert.equal(pair.rows.length,3);assert.ok(pair.rows.includes(r1)&&pair.rows.includes(r2)&&pair.rows.includes(r3));
 assert.deepEqual(pair.processes,['黃光','薄膜']);assert.equal(groupRelationRows(rows,{query:'晶圓 ASML',process:'黃光'})[0].rows.length,3);
 assert.equal(groupRelationRows(rows,{query:'Wafer ASML',process:'薄膜'}).length,0,'must match process and scope in the same original row');
 assert.equal(groupRelationRows(rows,{process:'未分類'}).length,2);assert.equal(rows.length,6,'display filtering is read-only');
 const keepOriginal={source:'MFC',target:'MFC',kind:'custom',context:'自訂術語',editable:true};assert.equal(groupRelationRows([keepOriginal]).length,1,'existing custom original-language term stays editable');
});
test('process chips follow known corpus group metadata; unknown remains explicit',()=>{
 const rows=reviewedCorpusRelationRows();const scopes={};for(const row of rows)scopes[row.context]=row.processes;
 assert.deepEqual(scopes['cornell asml job cheat sheet'],['黃光']);assert.ok(scopes['lam 4520'].includes('蝕刻'));assert.deepEqual(scopes['utah tencor p10'],['量測']);assert.ok(scopes['amat cmp tungsten oxide'].includes('CMP'));assert.deepEqual(scopes['tel unity drm'],['未分類']);
 assert.deepEqual(relationProcesses({kind:'glossary',context:'薄膜／電鍍／PM'}),['薄膜','電鍍']);assert.deepEqual(relationProcesses({kind:'glossary',context:'黃光／量測／維修'}),['黃光','量測']);assert.deepEqual(relationProcesses({kind:'equipment',context:'廠商名稱'}),['通用']);assert.deepEqual(relationProcesses({kind:'local',context:'Endura 無關自訂設備'}),['未分類']);
});

test('ordinary entry has no separate pair tool or visible engine check, and primary preview controls are not nested',async()=>{
 const html=await readFile(new URL('../src/shell.html',import.meta.url),'utf8'),ids=[...html.matchAll(/\bid="([^"]+)"/gu)].map(m=>m[1]);assert.equal(ids.length,new Set(ids).size);
 assert.match(html,/<details id="finished-pair" hidden aria-hidden="true">/u);assert.match(html,/<div id="engine-recovery" hidden>/u);assert.doesNotMatch(html,/檢查翻譯引擎/u);
 assert.match(html,/<div id="preview-more" class="preview-actions"><div class="controls"><button id="region-mode"/u);assert.match(html,/<input(?=[^>]*id="saved-results-enabled")(?=[^>]*type="checkbox")[^>]*>/u);assert.match(html,/<div id="workflow-state" hidden inert/u);assert.match(html,/<input id="history-enabled" type="checkbox" hidden>/u);assert.match(html,/<input type="checkbox" id="repeat-enabled" hidden>/u);
});

 test('internal combined storage control preserves mixed diagnostic state without exposing a user toggle',async()=>{
 const app=await readFile(new URL('../src/app.mjs',import.meta.url),'utf8'),a=app.indexOf("const savedResults=$('saved-results-enabled');"),b=app.indexOf("$('repeat-clear').onclick",a);assert.ok(a>=0&&b>a);
 const saved={},note={},writes=[];const historyOption={checkbox:{checked:true,onchange(){writes.push('history:'+this.checked);}}},repeatOption={checkbox:{checked:false,onchange(){writes.push('repeat:'+this.checked);}}};
 const $=id=>id==='saved-results-enabled'?saved:note;
 new Function('$','historyOption','repeatOption','fullSopOffline','loading','running',app.slice(a,b))($,historyOption,repeatOption,false,false,null);
 assert.equal(saved.indeterminate,true);assert.deepEqual(writes,[]);assert.equal(historyOption.checkbox.checked,true);assert.equal(repeatOption.checkbox.checked,false);
 saved.checked=false;await saved.onchange();assert.deepEqual(writes,['history:false','repeat:false']);assert.equal(saved.indeterminate,false);
 });
 test('actual engine initialization retries only a typed boot timeout and stores closed diagnostic without source',async()=>{
 const app=await readFile(new URL('../src/app.mjs',import.meta.url),'utf8'),a=app.indexOf('let engineDiagnostic=null;'),b=app.indexOf('async function translateOnDemand',a);assert.ok(a>=0&&b>a);
 const make=bad=>{
  const values=new Map(),nodes=new Map(),calls=[];const $=id=>{if(!nodes.has(id))nodes.set(id,{dataset:{},hidden:true});return nodes.get(id);};
  const start=new Function('$','localStorage','fullSopOffline','contextualSopReceiver','__LITE__','openEngine','openPackagedEngine','status','calls','bad','requestMeta','usesPrivatePortableModel','let session=null,engineBoot=null;'+app.slice(a,b)+';return ensureEngine;')($,{setItem(k,v){values.set(k,v);}},false,false,false,null,async()=>{calls.push('boot');if(!bad&&calls.length===1)throw new DOMException('fictional-private-path','TimeoutError');return {translate(s){calls.push(s);return bad?'': '安全檢查';},close(){calls.push('close');}};},()=>{},calls,bad,requestMeta,usesPrivatePortableModel);
  return {start,values,nodes,calls};
 };
 const recovered=make(false);await recovered.start();assert.deepEqual(recovered.calls,['boot','boot','Safety check']);const diagnostic=JSON.parse([...recovered.values.values()][0]);assert.equal(diagnostic.recovery,'recovered');assert.equal(diagnostic.error,'timeout');assert.doesNotMatch(JSON.stringify(diagnostic),/fictional-private-path|Safety check/u);
 const wrong=make(true);await assert.rejects(wrong.start(),/未回傳中文/u);assert.deepEqual(wrong.calls,['boot','Safety check','close']);assert.equal(JSON.parse([...wrong.values.values()][0]).recovery,'manual-retry-needed');
 });

test('shared process filter contains only exact pairs present across both real glossary profiles',()=>{
 const rows=profileGlossaryRelationRows([['薄膜／電鍍／PM',new Map([['wafer','晶圓'],['other','其他']])],['黃光／量測／維修',new Map([['wafer','晶圓'],['other','另一譯法']])]]);
 assert.deepEqual(groupRelationRows(rows,{process:'通用'}).map(q=>[q.source,q.target]),[['wafer','晶圓']]);
 assert.equal(groupRelationRows(rows).find(x=>x.source==='wafer').rows.length,2);
});
test('exact searched term comes first; shared summary hides repetition but keeps scope detail',()=>{
 const shared=profileGlossaryRelationRows([['薄膜／電鍍／PM',new Map([['wafer','晶圓'],['a300 wafer','晶圓傳送盒'],['wafer edge','晶圓邊緣']])],['黃光／量測／維修',new Map([['wafer','晶圓'],['a300 wafer','晶圓傳送盒']])]]);
 const rows=groupRelationRows(shared,{query:'Wafer'});
 assert.deepEqual(rows.map(r=>r.source),['wafer','wafer edge','a300 wafer']);
 assert.deepEqual(rows[0].summary,['通用']);
 assert.deepEqual(rows[0].rows.map(r=>r.context),['薄膜／電鍍／PM','黃光／量測／維修']);
 assert.equal(groupRelationRows(shared,{query:'晶圓'})[0].source,'wafer');
});

test('only actual scoped local draft rows enter the same relation table as explicitly unverified candidates',()=>{
 const entry={kind:'local-observed-v1',status:'draft',sourceOnly:true,source:'Ceramic holder',target:'陶瓷承座'},row={source:entry.source,target:entry.target,kind:'draft',context:'PE-CVD · 圖字',entry};
 assert.deepEqual(filterRelationRows([row],{kind:'draft'}),[row]);
 assert.deepEqual(filterRelationRows([{...row,entry:{...entry,sourceOnly:false}},{...row,entry:{...entry,status:'removed'}},{...row,target:'不符'},{...row,entry:undefined}],{kind:'draft'}),[]);
 assert.deepEqual(filterRelationRows([row],{kind:'local'}),[]);
});
