import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {verifyDisplayNativeAfterPaint} from '../src/pdf-native-display-replacement.mjs';
import {classifySyntheticStartupLine} from './public-synthetic-process-diagnostic.mjs';
test('paired browser imports the real independent protected native and pixel verifier',async()=>{
 const source=await readFile(new URL('./public-synthetic-semantic-paired-browser.mjs',import.meta.url),'utf8');
 assert.equal(typeof verifyDisplayNativeAfterPaint,'function');
 assert.match(source,/import \{verifyDisplayNativeAfterPaint\} from '\.\.\/src\/pdf-native-display-replacement\.mjs';/u);
 assert.match(source,/assert\.equal\(await verifyDisplayNativeAfterPaint\(\{candidate:bytes,output,pageNumber:1,scopes,open,createCanvas\}\),true\)/u);
 assert.doesNotMatch(source,/verifyDisplayNativeProtectedPixels/u);
});
test('prelaunch failure diagnostics are fixed enums, not raw child log content',()=>{
 const samples=[
  ["SyntaxError: The requested module './synthetic-secret-path.mjs' does not provide an export named 'synthetic-secret-function'",'esm-missing-export'],
  ["Error [ERR_MODULE_NOT_FOUND]: Cannot find package 'synthetic-secret-package'",'esm-import-failed'],
  ['SyntaxError: synthetic-secret','esm-syntax-failed'],
  ['AssertionError [ERR_ASSERTION]: synthetic-secret','startup-assertion-failed'],
  ['ReferenceError: synthetic-secret','startup-reference-failed'],
  ['TypeError: synthetic-secret','startup-type-failed'],
  ['random synthetic-secret',null],
  ['SyntaxError: '+ 'synthetic-secret'.repeat(300),null],
 ];
 for(const [raw,expected] of samples){const result=classifySyntheticStartupLine(raw);assert.equal(result,expected);assert.doesNotMatch(JSON.stringify(result),/synthetic-secret/u);}
});


test('actual synthetic scope revocation uses the internal profile change handler and verifies stale output denial',async()=>{
 const shell=await readFile(new URL('../src/shell.html',import.meta.url),'utf8');
 const source=await readFile(new URL('./public-synthetic-semantic-paired-browser.mjs',import.meta.url),'utf8');
 // Scope is automatic in ordinary use. The stale authorization test
 // intentionally changes the private profile input, not a visible selector.
 assert.match(shell,/<button id="settings-open"[^>]*data-open-utility="storage"[^>]*>設定<\/button>/u);
 assert.match(shell,/<div id="workflow-state" hidden inert[^>]*>[\s\S]*<input id="profile" value="auto" type="hidden">/u);
 assert.doesNotMatch(shell,/<select id="profile"/u);
 const section=source.slice(source.indexOf("stage='actual-parent-revocation-disclosure'"),source.indexOf("console.log(JSON.stringify({stage:'actual-public-invented-semantic-pair'"));
 assert.match(section,/profile\.isVisible\(\),false[\s\S]*setTestWorkflowProfile\(p,/u);
 assert.match(section,/public-synthetic-frame[^\n]*state:'detached'/u);
 assert.match(section,/public-synthetic-bitmap'\)\.count\(\),0/u);
 assert.match(section,/#save'\)\.isDisabled\(\)[\s\S]*#pdf-compare-open'\)\.isDisabled\(\)/u);
 assert.match(section,/#public-synthetic-full'\)\.click\(\)[\s\S]*#public-synthetic-frame'\)\.count\(\),0[\s\S]*prompts,5/u);
 assert.doesNotMatch(section,/dispatchEvent|evaluate\(.*disabled/u);
});

test('paired browser records exact setup phase and only bounded exception categories',async()=>{
 const {classifySyntheticPairFailure}=await import('./public-synthetic-process-diagnostic.mjs');
 const browser=await readFile(new URL('./public-synthetic-semantic-paired-browser.mjs',import.meta.url),'utf8');
 const parent=await readFile(new URL('./run-public-synthetic-semantic-paired.mjs',import.meta.url),'utf8');
 assert.equal(classifySyntheticPairFailure({name:'TimeoutError',message:'private path'}),'timeout');
 assert.equal(classifySyntheticPairFailure({name:'Error',message:'Target page, context or browser has been closed: private path'}),'browser-closed');
 assert.equal(classifySyntheticPairFailure({name:'TypeError',message:'private'}),'type-error');
 assert.equal(classifySyntheticPairFailure({name:'unknown private detail'}),'other');
 for(const phase of ['actual-launch-context','actual-launch-routes','actual-launch-init','actual-launch-page','actual-launch-navigation'])assert.ok(browser.includes("stage='"+phase+"'"));
 assert.match(parent,/pairFailureKinds\.has\(o\.failureKind\)/u);
});

test('typed HTTP startup phases survive the parent receipt without arbitrary log content',async()=>{
 const {filterSyntheticPairTrace}=await import('./public-synthetic-process-diagnostic.mjs');
 const phases=['parent-http-request','parent-http-response-finished','response-committed','callable-ready','child-http-request','child-http-response-finished'];
 assert.equal(typeof filterSyntheticPairTrace,'function');
 assert.deepEqual(filterSyntheticPairTrace([...phases,'private URL http://localhost/token','parent-http-request-private']),phases);
});
