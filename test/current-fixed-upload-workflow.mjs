import assert from 'node:assert/strict';
import {coreWorkflowDefaults} from '../src/automatic-workflow.mjs';
import {assertTestWorkflowState} from './open-advanced.mjs';

// Observe genuine packaged defaults. A test may isolate network at its
// existing request boundary; it must not turn off retired user preferences.
export async function assertCurrentFixedUploadWorkflow(view,mode){
 assert.ok(mode==='ordinary'||mode==='sop');
 for(const id of Object.keys(coreWorkflowDefaults)){
  assert.equal(await view.locator('#'+id).count(),0,'retired workflow control: '+id);
  await assertTestWorkflowState(view,id,mode==='sop'?false:coreWorkflowDefaults[id]);
 }
}
// A full SOP receiver intentionally requires its real Go button, unless
// the exact uploaded document already has its complete current result.
export function currentSopUploadStartState(pages,doc=globalThis.document){
 const status=doc.getElementById('status'),go=doc.getElementById('go'),save=doc.getElementById('save'),stop=doc.getElementById('stop');
 if(status?.dataset.bad==='true')return 'held';
 if(go&&!go.disabled&&!go.hidden)return 'start';
 if(save&&!save.disabled&&stop?.disabled===true&&doc.querySelectorAll('#results > section').length===pages)return 'ready';
 return 'pending';
}
export async function startCurrentSopUpload(view,pages){
 // Wait only for a genuine actionable or completed state.
 await view.waitForFunction(n=>{
  const status=document.getElementById('status'),go=document.getElementById('go'),save=document.getElementById('save'),stop=document.getElementById('stop');
  return status?.dataset.bad==='true'||go&&!go.disabled&&!go.hidden||save&&!save.disabled&&stop?.disabled===true&&document.querySelectorAll('#results > section').length===n;
 },pages,{timeout:120000});
 const state=await view.evaluate(currentSopUploadStartState,pages);
 assert.notEqual(state,'held','actual SOP translation admission held');
 if(state==='start')await view.locator('#go').click({timeout:15000});
 else assert.equal(state,'ready','current SOP upload is neither startable nor complete');
 return state;
}
