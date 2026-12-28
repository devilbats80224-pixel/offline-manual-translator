import test from 'node:test';
import assert from 'node:assert/strict';
import {classifyFullRawLiveFailure,classifyFullRawPageTerminal} from './full-raw-live-stage.mjs';
test('actual packaged harness failure classes separate renderer crash, context loss, locator and resource holds without raw messages',()=>{
 const cases=[
 ['page-crashed',Error('page.waitForFunction: Page crashed')],
 ['target-closed',Error('Target page, context or browser has been closed')],
 ['execution-context-lost',Error('Execution context was destroyed, most likely because of a navigation')],
 ['execution-context-lost',Error('Cannot find context with specified id')],
 ['locator-ambiguous',Error('strict mode violation: fixture-private value')],
 ['script-context-policy',Error('Refused to evaluate a string due to Content Security Policy')],
 ['timeout',Object.assign(Error('fixture-private value'),{name:'TimeoutError'})],
 ['assertion-held',Object.assign(Error('fixture-private value'),{name:'AssertionError'})],
 ['other-held',Error('fixture-private value')]
 ];
 for(const [want,error] of cases){assert.equal(classifyFullRawLiveFailure(error),want);assert.ok(!classifyFullRawLiveFailure(error).includes('fixture-private'));}
 assert.equal(classifyFullRawLiveFailure(Error('page crashed'),{stopped:true}),'resource-held');
 assert.equal(classifyFullRawLiveFailure(Error('unknown'),{crashed:true}),'page-crashed');
 assert.equal(classifyFullRawLiveFailure(Error('unknown'),{closed:true}),'target-closed');
});

test('single-page terminal observer immediately holds actual application errors and never waits for the full document',()=>{
 const waiting={pages:0,firstPageCount:0,pageStep:true,statusBad:false,paused:false,finishedOne:false,goEnabled:false};
 assert.equal(classifyFullRawPageTerminal(waiting),'waiting');
 assert.equal(classifyFullRawPageTerminal({...waiting,statusBad:true}),'application-held');
 assert.equal(classifyFullRawPageTerminal({...waiting,paused:true}),'application-paused');
 assert.equal(classifyFullRawPageTerminal({...waiting,pageStep:false}),'page-step-drift');
 assert.equal(classifyFullRawPageTerminal({...waiting,pages:2,firstPageCount:1}),'page-count-drift');
 assert.equal(classifyFullRawPageTerminal({...waiting,pages:1,firstPageCount:0}),'page-count-drift');
 assert.equal(classifyFullRawPageTerminal({...waiting,finishedOne:true,goEnabled:true}),'terminal-no-page');
 assert.equal(classifyFullRawPageTerminal({...waiting,pages:1,firstPageCount:1}),'result-ready');
 assert.equal(classifyFullRawPageTerminal({...waiting,pages:1,firstPageCount:1,statusBad:true}),'application-held');
 assert.equal(classifyFullRawLiveFailure({code:'FULL_RAW_APP_HELD',message:'fixture-private'}),'application-held');
});
