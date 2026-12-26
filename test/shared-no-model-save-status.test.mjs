import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {assertHeldNoModelSaveStatus} from './shared-no-model-save-status.mjs';

test('actual Save status separates unresolved ordinary restore from protected confirmed instructions',()=>{
 const app=readFileSync(new URL('../src/app.mjs',import.meta.url),'utf8');
 const start=app.indexOf("    status(j.overflow.length?'已匯出 PDF 草稿"),end=app.indexOf('    await saveHistory(j);',start);
 assert.ok(start>=0&&end>start);
 const show=new Function('j','gaps','coverage','imageNotice','suffix','sourceScreenPending','status','$',app.slice(start,end));
 const coverage={body:4,counts:{'reading-screen-clear':3,'unresolved-target':1},graphicSourceUnknown:1,semanticAccepted:false,visualAccepted:false};
 function actual(j={overflow:[{}, {}, {}],incomplete:1,protected:0},gaps=[{}],audit=coverage){
  const element={textContent:''};show(j,gaps,audit,'','_繁中_有待排版',audit.body-(audit.counts['reading-screen-clear']??0)-(audit.counts['exact-printed-literal']??0),s=>element.textContent=s,()=>element);return element.textContent;
 }
 const status=actual();
 // The exact former Windows oracle failed against this actual source path.
 assert.throws(()=>assert.match(status,/1 處操作指令保留英文/u));
 assertHeldNoModelSaveStatus(status,coverage);
 assert.throws(()=>assertHeldNoModelSaveStatus(actual({overflow:[{}],incomplete:0,protected:1},[]),coverage));
 assert.throws(()=>assertHeldNoModelSaveStatus(status,{...coverage,graphicSourceUnknown:0}));
 assert.throws(()=>assertHeldNoModelSaveStatus(status,{...coverage,semanticAccepted:true}));
 assert.throws(()=>assertHeldNoModelSaveStatus(status,{...coverage,counts:{'reading-screen-clear':4}}));
});
