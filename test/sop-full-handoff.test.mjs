import {test} from 'node:test';
import assert from 'node:assert/strict';
import {acceptedFullSopOpen,acceptedFullSopFile,createFullSopOpenGate,fullSopNavigation} from '../src/sop-full-handoff.mjs';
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
 assert.equal(await acceptedFullSopOpen({...focused,ports:[{close(){}}]},{...settings,pageFocus:true}),false);
 assert.equal(await acceptedFullSopOpen({...focused,ports:[]},{...settings,pageFocus:true}),false);
 const channel=new MessageChannel();
 channel.port1.close();channel.port2.close();
 // MessagePort exposes no closed flag. An authorized, closed endpoint
 // cannot produce a result or broaden admission; the protocol stays isolated.
 assert.equal(await acceptedFullSopOpen({...focused,ports:[channel.port1],data:{...focused.data,file:new File(['%PDF!'],'not-a-pdf',{type:'application/pdf'})}},{...settings,pageFocus:true}),false);
});

test('cold header starts only an independent exact five-byte binary read, and wrong media cannot use text',async()=>{
 const original=new TextEncoder().encode('%PDF-').buffer;
 const changed=new TextEncoder().encode('%PDF!').buffer;
 const short=new TextEncoder().encode('%PDF').buffer;
 const stuck=()=>new Promise(()=>{});
 const options={recoverHeader:true,headerTimeout:5};
 let binaryReads=0,textReads=0,sliceArgs=null;
 const simulated=(text,bytes)=>({slice(...args){sliceArgs=args;return {text(){textReads++;return text();},
  arrayBuffer(){binaryReads++;return bytes();}};}});
 assert.equal(await acceptedFullSopFile(simulated(stuck,async()=>original),options),true);
 assert.equal(binaryReads,1);
 assert.deepEqual(sliceArgs,[0,5]);
 assert.equal(await acceptedFullSopFile(simulated(async()=>'%PDF-',async()=>changed),options),false);
 assert.equal(await acceptedFullSopFile(simulated(async()=>'%PDF-',async()=>short),options),false);
 assert.equal(await acceptedFullSopFile(simulated(async()=>'%PDF-',stuck),options),false);
 assert.equal(await acceptedFullSopFile(simulated(async()=>'%PDF-',async()=>{throw Error('local read failure');}),options),false);
 assert.equal(textReads,0,'a healthy, malformed, stalled or failed binary read cannot be overridden by the textual decoder');
});

test('a pending header admits no duplicate; unsuccessful authorization does not consume next valid open',()=>{
 const opening=createFullSopOpenGate();
 assert.equal(opening.begin(),true);
 assert.equal(opening.begin(),false,'a duplicate cannot read bytes or replace port during validation');
 opening.end();
 assert.equal(opening.begin(),true,'a failed authentication did not consume the iframe');
 opening.consume();
 assert.equal(opening.begin(),false);
 opening.end();
 assert.equal(opening.begin(),false,'once accepted, even after async finalization no second port can open this iframe');
});
test('owner local review file needs explicit focus negotiation and the same origin/challenge',async()=>{
 const setting={parent,origin,nonce,localOnly:true,pageFocus:true,ownerReviewedRaster:true};
 const pack=new File(['{"schema":"paperflow-corrections-v1","items":[]}'],'review.json',{type:'application/json'});
 const request={...e,data:{...data,mode:'page-focus',ownerReviewedFile:pack}};
 assert.equal(await acceptedFullSopOpen(request,setting),true);
 for(const [changed,flags] of [
   [request,{...setting,ownerReviewedRaster:false}],
   [{...request,origin:'https://example.org'},setting],
   [{...request,source:{}},setting],
   [{...request,data:{...request.data,nonce:'e'.repeat(32)}},setting],
   [{...request,data:{...request.data,mode:'region-only'}},setting],
   [{...request,data:{...request.data,ownerReviewedFile:new File(['{}'],'bad.txt',{type:'text/plain'})}},setting],
   [{...request,data:{...request.data,ownerReviewedFile:new File(['x'.repeat(131073)],'large.json',{type:'application/json'})}},setting],
 ])assert.equal(await acceptedFullSopOpen(changed,flags),false);
});
test('slow real local binary header remains eligible until it resolves or the exact session closes',async(t)=>{
 t.mock.timers.enable({apis:['setTimeout']});
 const bytes=new TextEncoder().encode('%PDF-').buffer;
 let complete;const file={slice(){return {arrayBuffer(){return new Promise(resolve=>{complete=resolve;});}};}};
 let terminal=false;const operation=acceptedFullSopFile(file,{recoverHeader:true}).then(result=>(terminal=true,result));
 await Promise.resolve();t.mock.timers.tick(1701);await Promise.resolve();await Promise.resolve();
 assert.equal(terminal,false);complete(bytes);assert.equal(await operation,true);
});
