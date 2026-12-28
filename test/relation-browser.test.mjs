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
