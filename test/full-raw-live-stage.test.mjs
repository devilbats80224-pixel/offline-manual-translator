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

test('first-page automatic terminal observer immediately holds actual application errors and never waits for the full document',()=>{
 const waiting={pages:0,firstPageCount:0,automatic:true,statusBad:false,paused:false,finishedOne:false,goEnabled:false};
 assert.equal(classifyFullRawPageTerminal(waiting),'waiting');
 assert.equal(classifyFullRawPageTerminal({...waiting,statusBad:true}),'application-held');
 assert.equal(classifyFullRawPageTerminal({...waiting,paused:true}),'application-paused');
 assert.equal(classifyFullRawPageTerminal({...waiting,automatic:false}),'workflow-drift');
 assert.equal(classifyFullRawPageTerminal({...waiting,pages:2,firstPageCount:1}),'result-ready');
 assert.equal(classifyFullRawPageTerminal({...waiting,pages:1,firstPageCount:0}),'waiting');
 assert.equal(classifyFullRawPageTerminal({...waiting,finishedOne:true,goEnabled:true}),'terminal-no-page');
 assert.equal(classifyFullRawPageTerminal({...waiting,pages:1,firstPageCount:1}),'result-ready');
 assert.equal(classifyFullRawPageTerminal({...waiting,pages:3,firstPageCount:1,paused:true}),'result-ready');
 assert.equal(classifyFullRawPageTerminal({...waiting,pages:3,firstPageCount:2}),'page-count-drift');
 assert.equal(classifyFullRawPageTerminal({...waiting,pages:1,firstPageCount:1,statusBad:true}),'application-held');
 assert.equal(classifyFullRawLiveFailure({code:'FULL_RAW_APP_HELD',message:'fixture-private'}),'application-held');
});

test('local actual first-page assay observes normal automatic upload and real Stop, never manipulates retired page-step',async()=>{
 const {readFile}=await import('node:fs/promises'),s=await readFile(new URL('./native-full-raw-live-reading.mjs',import.meta.url),'utf8');
 assert.match(s,/assertCurrentFixedUploadWorkflow\(page,'ordinary'\)/u);
 assert.match(s,/if\(!pendingOnly\)await armRealStopAfterBody\(page,1\);[\s\S]*?locator\('#file'\)\.setInputFiles\(source\)/u);
 assert.doesNotMatch(s,/locator\('#page-step'\)\.(?:check|isChecked|evaluate)|terminalState\.pageStep/u);
 assert.match(s,/terminalState\.firstPageCount===0/u);assert.match(s,/observed\.firstPageCount===1/u);
 assert.match(s,/verifyExpectedFullRawMainOwners\(/u);assert.match(s,/verifyExpectedPendingCanonicalOwners\(/u);
});
