import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
const source=await readFile(new URL('../src/app.mjs',import.meta.url),'utf8');
const a=source.indexOf('function openPdfPreview(j,'),b=source.indexOf("$('pdf-compare-open').onclick",a);
const f=new Function(`${source.slice(a,b)}
const current={earlyDraft:{prior:{body:[{},{}]}}},calls=[];let loading=false;
const $=()=>({value:'2'}),openEarlyDraftPreview=j=>calls.push(['archive',j===current]),materializeEarlyDraft=(j,p)=>calls.push(['actual',j===current,p]);
openPdfPreview(current,{automatic:true});openPdfPreview(current,{background:true});openPdfPreview(current);openPdfPreview({earlyDraft:{prior:{body:[{}]}}});return calls;`);
test('automatic reading frame remains instant; explicit reopen of same job requests actual source at current page, never another job',()=>{
 assert.deepEqual(f(),[['archive',true],['archive',true],['actual',true,2]]);
});
