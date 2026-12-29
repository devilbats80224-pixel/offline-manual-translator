import assert from 'node:assert/strict';import test from 'node:test';import {readFile} from 'node:fs/promises';import {filterRelationRows} from '../src/relation-browser.mjs';
test('relation search shows exact paired words and their distinct context only',()=>{
 const rows=[{source:'Wafer',target:'晶圓',kind:'glossary',context:'薄膜'},{source:'Wafer',target:'晶圓',kind:'glossary',context:'黃光'},{source:'Wafer',target:'晶圓',kind:'glossary',context:'薄膜'},{source:'deadbeef',target:'未核對',kind:'draft',context:'其他'},{target:'甲',kind:'local',context:'只保留指紋'},{source:'Cassette',target:'晶圓匣',kind:'equipment',context:'Endura'}];
 assert.equal(filterRelationRows(rows,{query:'Wafer'}).length,2);assert.deepEqual(filterRelationRows(rows,{query:'晶圓 Endura'}).map(x=>x.source),['Cassette']);assert.deepEqual(filterRelationRows(rows,{kind:'local'}),[]);
});
test('ordinary entry has no separate pair tool or visible engine check, and primary preview controls are not nested',async()=>{
 const html=await readFile(new URL('../src/shell.html',import.meta.url),'utf8'),ids=[...html.matchAll(/\bid="([^"]+)"/gu)].map(m=>m[1]);assert.equal(ids.length,new Set(ids).size);
 assert.match(html,/<details id="finished-pair" hidden aria-hidden="true">/u);assert.match(html,/<div id="engine-recovery" hidden>/u);assert.doesNotMatch(html,/檢查翻譯引擎/u);
 assert.match(html,/<div id="preview-more" class="preview-actions"><div class="controls"><button id="region-mode"/u);assert.match(html,/<input id="saved-results-enabled" type="checkbox">/u);assert.match(html,/<input id="history-enabled" type="checkbox" hidden>/u);assert.match(html,/<input type="checkbox" id="repeat-enabled" hidden>/u);
});

 test('actual combined saved preference preserves old mixed state until intentional user toggle',async()=>{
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
  const start=new Function('$','localStorage','fullSopOffline','contextualSopReceiver','__LITE__','openEngine','openPackagedEngine','status','calls','bad','let session=null,engineBoot=null;'+app.slice(a,b)+';return ensureEngine;')($,{setItem(k,v){values.set(k,v);}},false,false,false,null,async()=>{calls.push('boot');if(!bad&&calls.length===1)throw new DOMException('fictional-private-path','TimeoutError');return {translate(s){calls.push(s);return bad?'': '安全檢查';},close(){calls.push('close');}};},()=>{},calls,bad);
  return {start,values,nodes,calls};
 };
 const recovered=make(false);await recovered.start();assert.deepEqual(recovered.calls,['boot','boot','Safety check']);const diagnostic=JSON.parse([...recovered.values.values()][0]);assert.equal(diagnostic.recovery,'recovered');assert.equal(diagnostic.error,'timeout');assert.doesNotMatch(JSON.stringify(diagnostic),/fictional-private-path|Safety check/u);
 const wrong=make(true);await assert.rejects(wrong.start(),/未回傳中文/u);assert.deepEqual(wrong.calls,['boot','Safety check','close']);assert.equal(JSON.parse([...wrong.values.values()][0]).recovery,'manual-retry-needed');
 });
