import test from 'node:test';
import assert from 'node:assert/strict';
test('a live preview phase reaches the external observer before a blocked frame can answer evaluate',async()=>{
 const {installPreviewSchedulingTrace,recordPreviewSchedulingConsole,previewSchedulingPhases}=await import('./preview-scheduling-witness.mjs');
 const oldWindow=globalThis.window,oldDocument=globalThis.document,oldConsole=console.debug;
 const messages=[],outside=[];let receive;
 globalThis.window={};
 globalThis.document={addEventListener(type,cb){assert.equal(type,'paperflow-preview-ui-phase');receive=cb;}};
 console.debug=text=>messages.push(text);
 try{
  installPreviewSchedulingTrace(previewSchedulingPhases);
  const event={target:{id:'pdf-compare-stage'},detail:{page:7,ticket:2,phase:'ui-direct-export-start',at:0}};
  receive(event);
  receive({...event,detail:{...event.detail,phase:'private raw value'}});
  receive({...event,target:{id:'foreign'}});
  assert.equal(messages.length,1);
  assert.equal(recordPreviewSchedulingConsole(outside,messages[0]),true);
  assert.deepEqual(outside,[event.detail]);
  assert.equal(recordPreviewSchedulingConsole(outside,'paperflow-qa-preview-phase:'+JSON.stringify({...event.detail,source:'private raw content'})),false);
  assert.equal(recordPreviewSchedulingConsole(outside,'paperflow-qa-preview-phase:'+JSON.stringify({...event.detail,phase:'private raw value'})),false);
  assert.equal(recordPreviewSchedulingConsole(outside,'paperflow-qa-preview-phase:'+JSON.stringify({...event.detail,at:-1})),false);
  assert.equal(outside.length,1);
  for(let i=0;i<30;i++)recordPreviewSchedulingConsole(outside,'paperflow-qa-preview-phase:'+JSON.stringify({...event.detail,ticket:i+1}));
  assert.equal(outside.length,24);
  assert.equal(outside.at(-1).ticket,30);
  assert.doesNotMatch(JSON.stringify(outside),/private/);
 }finally{globalThis.window=oldWindow;globalThis.document=oldDocument;console.debug=oldConsole;}
});

test('all closed atomic intent, worker, and host stages reach the independent witness',async()=>{
 const {installPreviewSchedulingTrace,recordPreviewSchedulingConsole,previewSchedulingPhases}=await import('./preview-scheduling-witness.mjs');
 const exact=['ui-layout-atomic-background-deferred','ui-layout-atomic-intent-current','ui-layout-atomic-intent-held','ui-layout-atomic-worker-start','ui-layout-atomic-worker-end','ui-layout-atomic-worker-held','ui-layout-atomic-host-start','ui-layout-atomic-host-proved','ui-layout-atomic-host-held','ui-layout-atomic-incompatible'];
 const oldWindow=globalThis.window,oldDocument=globalThis.document,oldConsole=console.debug;const messages=[],outside=[];let receive;
 globalThis.window={};globalThis.document={addEventListener(type,cb){assert.equal(type,'paperflow-preview-ui-phase');receive=cb;}};console.debug=text=>messages.push(text);
 try{installPreviewSchedulingTrace(previewSchedulingPhases);
  for(const phase of exact)receive({target:{id:'pdf-compare-stage'},detail:{page:7,ticket:4,phase,at:0}});
  assert.equal(messages.length,exact.length,'every fixed atomic phase must survive the in-page observer');for(const m of messages)assert.equal(recordPreviewSchedulingConsole(outside,m),true);
  assert.deepEqual(outside.map(r=>r.phase),exact);assert.deepEqual(window.__qaPreviewSchedulingPhases().map(r=>r.phase),exact);
  const foreign={page:7,ticket:4,phase:'ui-layout-atomic-private-raw-text',at:0};receive({target:{id:'pdf-compare-stage'},detail:foreign});assert.equal(messages.length,exact.length);assert.equal(recordPreviewSchedulingConsole(outside,'paperflow-qa-preview-phase:'+JSON.stringify(foreign)),false);
 }finally{globalThis.window=oldWindow;globalThis.document=oldDocument;console.debug=oldConsole;}
});

test('actual ordinary fast painter typed holds reach external witness without arbitrary text',async()=>{
 const {recordPreviewSchedulingConsole,previewSchedulingPhases}=await import('./preview-scheduling-witness.mjs');
 const {ordinaryFastHoldStages}=await import('../src/ordinary-source-stage-diagnostic.mjs');
 const rows=[],prefix='paperflow-qa-preview-phase:';
 assert.ok(ordinaryFastHoldStages.includes('ordinary-fast-source-owner-held'));
 for(const hold of ordinaryFastHoldStages){
  const phase='ui-layout-'+hold;assert.ok(previewSchedulingPhases.includes(phase));
  assert.ok(recordPreviewSchedulingConsole(rows,prefix+JSON.stringify({page:7,ticket:1,at:100,phase})));
 }
 assert.equal(recordPreviewSchedulingConsole(rows,prefix+JSON.stringify({page:7,ticket:1,at:100,phase:'ui-layout-ordinary-fast-private-content-held'})),false);
});

test('style scope diagnostic forwards only opaque current owner identity and rejects private or unrelated variant',async()=>{
 const {installPreviewSchedulingTrace,recordPreviewSchedulingConsole,previewSchedulingPhases}=await import('./preview-scheduling-witness.mjs');
 const oldWindow=globalThis.window,oldDocument=globalThis.document,oldConsole=console.debug,messages=[],outside=[];let receive;
 globalThis.window={};globalThis.document={addEventListener(type,cb){receive=cb;}};console.debug=text=>messages.push(text);
 try{
  installPreviewSchedulingTrace(previewSchedulingPhases);
  const correct={page:7,ticket:2,phase:'ui-layout-ordinary-fast-source-style-p6',at:0,styleOwner:{ordinal:19,session:2,scope:3,selected:5}},send=detail=>receive({target:{id:'pdf-compare-stage'},detail});
  send(correct);send({...correct,styleOwner:{...correct.styleOwner,source:'private'}});send({...correct,phase:'ui-layout-ordinary-fast-source-style-held'});send({...correct,styleOwner:{...correct.styleOwner,ordinal:-1}});
  assert.equal(messages.length,1);assert.ok(recordPreviewSchedulingConsole(outside,messages[0]));assert.deepEqual(outside,[correct]);
  for(const q of [{...correct,styleOwner:{...correct.styleOwner,source:'private'}},{...correct,phase:'ui-layout-ordinary-fast-source-style-held'},{...correct,styleOwner:{...correct.styleOwner,scope:0}}])assert.equal(recordPreviewSchedulingConsole(outside,'paperflow-qa-preview-phase:'+JSON.stringify(q)),false);
 }finally{globalThis.window=oldWindow;globalThis.document=oldDocument;console.debug=oldConsole;}
});
