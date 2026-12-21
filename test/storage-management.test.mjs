import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {describeLocalStorage, formatStorageSize} from '../src/storage-management.mjs';

test('inventory reads exact registered keys; distinguishes unavailable from empty', ()=>{
 const calls=[];
 const view=describeLocalStorage(()=>({getItem(k){calls.push(k);return k==='paperflow.cache'?'中a':null;}}),['paperflow.cache','paperflow.optional']);
 assert.deepEqual(calls,['paperflow.cache','paperflow.optional']);
 assert.deepEqual(view,{bytes:4,items:1});
 assert.deepEqual(describeLocalStorage(()=>({getItem:()=>null}),['only']),{bytes:0,items:0});
 assert.equal(describeLocalStorage(()=>{throw Error('blocked');},['only']),null);
 assert.match(formatStorageSize(2048),/2.*KiB/u);
});
test('the panel has its own exact cache control and labels shared estimate',async()=>{
 const html=await readFile(new URL('../src/shell.html',import.meta.url),'utf8');
 for(const s of ['id="storage-management"','data-storage-action="cache"','data-storage-action="history"','data-storage-action="memory"','IndexedDB','LocalStorage','原始文件','同網域']) assert.ok(html.includes(s),s);
});

test('the panel names what clearing each category affects before action',async()=>{
 const html=await readFile(new URL('../src/shell.html',import.meta.url),'utf8');
 for(const k of ['cache','learning','catalog','history','memory']) assert.match(html,new RegExp('id="storage-impact-'+k+'"[^>]*>[^<]+</small>','u'));
 assert.match(html,/查看及逐份移除翻譯紀錄/u);
 assert.match(html,/備份.*還原/u);
});
