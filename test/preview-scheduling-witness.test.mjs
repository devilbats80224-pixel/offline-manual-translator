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
