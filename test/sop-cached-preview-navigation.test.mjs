import test from 'node:test';import assert from 'node:assert/strict';import {readFile} from 'node:fs/promises';import {MessageChannel} from 'node:worker_threads';import {compileSourceExtraction} from './source-extraction-closure.mjs';import {captureOrdinaryVisualQueueGeneration,committedRenderFrameCurrent,committedRenderFrameGeneration,bindCommittedRenderFrame} from '../src/current-render-generation.mjs';import {capturePdfPageRenderGeneration} from '../src/pdf-preview-scope.mjs';
const sourceURL=new URL('../src/app.mjs',import.meta.url),source=await readFile(sourceURL,'utf8');
const a=source.indexOf('function currentOrdinaryCapturedMountInput('),b=source.indexOf('\nfunction refreshPdfPreviewProgress',a),c=source.indexOf(' const render=()=>{',source.indexOf('// This receiver is enabled only')),d=source.indexOf('\n new MutationObserver(render)',c);assert.ok(a>=0&&b>a&&c>b&&d>c);
const compile=await compileSourceExtraction({sourceURL,source,body:source.slice(source.indexOf('const hasSourceReviewedRaster='),source.indexOf('const previewReadyCount='))+'\n'+source.slice(a,b)+'\n'+source.slice(c,d),mockImports:['promotePdfPreview'],prelude:`
 const {ordinaryVisualCompletionStates,document,$,createImageBitmap,coverageRevision,setButtons,recordWarm,send,port,stage,select,compareJob}=ctx;
 const fullSopOffline=false,corrections=[];
 let wanted=2,lastSent=null,compareTicket=0,batchSettled=true,contextualNonce=null,warmRevision='test';
 const renderComparisonPage=async()=>{const ticket=++compareTicket,page=Number(select.value);if(ticket>3)return false;const ok=await mountOrdinaryVisualCompletionFrame(compareJob,page,stage,()=>ticket===compareTicket&&ctx.active(),{explicitSelection:true});if(ok)render();return ok;};
`,suffix:`return {render,renderComparisonPage,choose(page,dispatch=true){wanted=page;lastSent=null;if(dispatch)render();},ticket(){return compareTicket;}};`});
function fixture(){
 const unit=(text,tr)=>({text,orig:text,tr,boxes:[{text,orig:text,x:25,y:45,w:180,h:12}]});const sections=[{p:1,units:[unit('Maintenance instructions','維修說明')]},{p:2,units:[unit('Safety check','安全檢查')]}];
 const job={doc:{fileDigest:'invented-two-page-sop-edition',sections,renderComparison(){}},sections:sections.map(q=>({lines:q.units.map(u=>u.orig),result:q.units.map(u=>u.tr)})),imageSections:[{lines:[],result:[]},{lines:[],result:[]}],repairs:[],glossary:'terms'};
 const stage={dataset:{}},select={value:'2',options:[{value:'1'},{value:'2'}]},nodes=new Map(),ordinaryVisualCompletionStates=new WeakMap(),generation=captureOrdinaryVisualQueueGeneration(job,()=>['terms']);assert.ok(generation?.current());
 let active=true,decodeHold=null,encodeHold=null;const invalid=new Set(),blank=()=>({width:0,height:0,replaceWith(c){nodes.set(c.id,c)},getContext(){return {drawImage(image){this.image=image}}},toBlob(cb){if(encodeHold){encodeHold.push(()=>cb(new Blob([this.payload],{type:'image/png'})));return;}queueMicrotask(()=>cb(new Blob([this.payload],{type:'image/png'})))}});
 const document={createElement(){const q=blank();q.getContext=()=>({drawImage(image){q.payload=image.payload;}});return q;}};
 for(const id of ['pdf-compare-before','pdf-compare-after','pdf-compare-note'])nodes.set(id,id.endsWith('note')?{textContent:'ready'}:blank());
 const f=page=>Object.freeze({page,canvasWidth:10,canvasHeight:10,originalPNG:Uint8Array.of(page,0),png:Uint8Array.of(page,1),current:()=>!invalid.has(page)}),frames=new Map([[1,f(1)],[2,f(2)]]),queue={generation,frames,complete:new Set([1,2]),attempted:new Set(),pageEvidence:new Map(),strictPreviewPages:new Map()};ordinaryVisualCompletionStates.set(job,queue);
 const decode=async blob=>{const payload=new Uint8Array(await blob.arrayBuffer());if(decodeHold)await new Promise(r=>decodeHold.push(r));return {width:10,height:10,payload,close(){}};};
 const {port1,port2}=new MessageChannel(),messages=[];port2.on('message',m=>messages.push(m));let awaits=0;
 const ctx={ordinaryVisualCompletionStates,document,$:id=>nodes.get(id),createImageBitmap:decode,coverageRevision:()=>['terms'],setButtons(){},recordWarm:async()=>false,send:(type,fields)=>port1.postMessage({type,...fields}),port:port1,stage,select,compareJob:job,active:()=>active,promotePdfPreview(){}};
 const code=compile(ctx);return {job,queue,stage,select,nodes,code,messages,invalid,mountPreviouslyRenderedPage2(){const generation=capturePdfPageRenderGeneration(job,2,undefined,{figureRevision:()=>['terms']});assert.ok(generation?.current());for(const [id,side]of [['pdf-compare-before',0],['pdf-compare-after',1]]){const canvas=document.createElement('canvas');canvas.width=10;canvas.height=10;canvas.payload=Uint8Array.of(2,side);canvas.id=id;bindCommittedRenderFrame(canvas,generation);nodes.set(id,canvas);}Object.assign(stage.dataset,{ready:'true',page:'2',imagesReady:'true',updating:'false'});code.render();},wait:async()=>{await new Promise(r=>setImmediate(r));if(awaits++===0)await new Promise(r=>setImmediate(r));},holdDecode(){decodeHold=[];return decodeHold;},holdEncode(){encodeHold=[];return encodeHold;},deactivate(){active=false;},close(){port1.close();port2.close();}};
}
test('actual archive mount and SOP receiver can publish page 2 then page 1, never remount unbound or publish stale lease',async()=>{
 const x=fixture();try{
  assert.equal(await x.code.renderComparisonPage(),true);await x.wait();assert.equal(x.messages.length,1);assert.equal(x.messages[0].page,2);assert.deepEqual([...new Uint8Array(await x.messages[0].blob.arrayBuffer())],[2,1]);
  const old=x.nodes.get('pdf-compare-after');assert.ok(committedRenderFrameCurrent(old));
  x.code.choose(1);for(let i=0;i<6&&x.messages.length<2;i++)await x.wait();assert.equal(x.messages.length,2);assert.equal(x.messages[1].page,1);assert.deepEqual([...new Uint8Array(await x.messages[1].blob.arrayBuffer())],[1,1]);assert.equal(x.code.ticket(),2,'exactly two renders, no unbound-frame background loop');
  const now=x.nodes.get('pdf-compare-after'),before=x.nodes.get('pdf-compare-before');assert.equal(committedRenderFrameGeneration(now),committedRenderFrameGeneration(before));assert.ok(committedRenderFrameCurrent(now));assert.equal(committedRenderFrameCurrent(old),false);
  x.job.sections[0].result[0]+=' changed';assert.equal(committedRenderFrameCurrent(now),false);x.job.sections[0].result[0]='維修說明';assert.equal(committedRenderFrameCurrent(now),false,'observed source drift remains revoked');
 }finally{x.close();}
});
test('selection change during decode and revoked physical frame during encode cannot publish any previous bitmap',async()=>{
 const x=fixture();try{
  const pending=x.holdDecode(),first=x.code.renderComparisonPage();for(let i=0;i<5&&pending.length<2;i++)await x.wait();assert.equal(pending.length,2);x.select.value='1';x.code.choose(1,false);const second=x.code.renderComparisonPage();for(let i=0;i<5&&pending.length<4;i++)await x.wait();assert.equal(pending.length,4);pending[0]();pending[1]();assert.equal(await first,false);const encoded=x.holdEncode();pending[2]();pending[3]();assert.equal(await second,true);assert.equal(encoded.length,1);x.invalid.add(1);encoded[0]();await x.wait();assert.deepEqual(x.messages,[]);assert.equal(committedRenderFrameCurrent(x.nodes.get('pdf-compare-after')),false);
 }finally{x.close();}
});

test('observed Android route first sends a current directly rendered page 2, then the ordinary cached page 1 through the same actual port',async()=>{
 const x=fixture();try{x.mountPreviouslyRenderedPage2();await x.wait();assert.equal(x.messages.length,1);assert.equal(x.messages[0].page,2);x.code.choose(1);for(let i=0;i<6&&x.messages.length<2;i++)await x.wait();assert.equal(x.messages.length,2,'cached page 1 must not remain in updating/recursive rendering');assert.equal(x.messages[1].page,1);assert.equal(x.code.ticket(),1);assert.equal(x.stage.dataset.updating,'false');assert.ok(committedRenderFrameCurrent(x.nodes.get('pdf-compare-after')));}finally{x.close();}
});
