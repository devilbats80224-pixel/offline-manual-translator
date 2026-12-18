import {test} from 'node:test';
import assert from 'node:assert/strict';
import {acceptedFullSopOpen,fullSopNavigation} from '../src/sop-full-handoff.mjs';
import {localSopBundle,localFullSopBundle} from '../scripts/stage-pages.mjs';
const origin='http://127.0.0.1:8642', nonce='c'.repeat(32), id='d'.repeat(32);
const parent={location:{pathname:'/sop-browser/'}};
const file=new File(['%PDF-1.7\n'],'s.pdf',{type:'application/pdf'});
const port={postMessage(){}};
const data={type:'sop:full-open:v1',nonce,id,page:2,file};
const e={source:parent,origin,ports:[port],data};
test('allow only armed exact parent, PDF, private route, bounded data and pinned challenge',async()=>{
 assert.equal(await acceptedFullSopOpen(e,{parent,origin,nonce,localOnly:true}),true);
 for(const event of [{...e,origin:'null'},{...e,source:{}},{...e,ports:[]},{...e,data:{...data,nonce:'b'.repeat(32)}},{...e,data:{...data,path:'forbidden'}},{...e,data:{...data,page:0}},{...e,data:{...data,file:new File(['fake bytes'],'s.pdf',{type:'application/pdf'})}}]){
  assert.equal(await acceptedFullSopOpen(event,{parent,origin,nonce,localOnly:true}),false);
 }
 assert.equal(await acceptedFullSopOpen(e,{parent,origin,nonce,localOnly:false}),false);
 const untrusted={location:{origin,pathname:'/unrelated/'}};
 assert.equal(await acceptedFullSopOpen({...e,source:untrusted},{parent:untrusted,origin,nonce,localOnly:true}),false);
});
test('same active job may change page with isolated metadata only',()=>{
 assert.equal(fullSopNavigation({type:'sop:full-page:v1',id,page:3},id,4),3);
 for (const d of [{type:'sop:full-page:v1',id:'stale',page:3},{type:'sop:full-page:v1',id,page:5},{type:'sop:full-page:v1',id,page:3,file}]) assert.equal(fullSopNavigation(d,id,4),0);
});
test('build has dedicated offline-only endpoint; old bridge mode stays separate',()=>{
 const fixture='<html lang="zh"><meta http-equiv="Content-Security-Policy" content="connect-src blob: https://example.com; object-src \'none\'">';
 const full=localFullSopBundle(fixture), inline=localSopBundle(fixture);
 assert.match(full,/data-sop-full-bridge="v1"/);
 assert.doesNotMatch(full,/https:|sop-pdf-bridge/);
 assert.match(inline,/data-sop-pdf-bridge="v1"/);
 assert.doesNotMatch(inline,/sop-full-bridge/);
});
test('page focus is separately negotiated and never silently accepted by the older receiver',async()=>{
 const settings={parent,origin,nonce,localOnly:true};
 const focused={...e,data:{...data,mode:'page-focus'}};
 assert.equal(await acceptedFullSopOpen(focused,settings),false);
 assert.equal(await acceptedFullSopOpen(focused,{...settings,regionOnly:true}),false);
 assert.equal(await acceptedFullSopOpen(focused,{...settings,pageFocus:true}),true);
 assert.equal(await acceptedFullSopOpen({...focused,data:{...focused.data,rect:{x:.1}}},{...settings,pageFocus:true}),false);
 assert.equal(await acceptedFullSopOpen({...focused,origin:'null'},{...settings,pageFocus:true}),false);
});
