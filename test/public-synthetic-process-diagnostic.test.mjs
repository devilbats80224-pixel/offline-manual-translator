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


test('actual synthetic scope revocation uses the real flat settings control and verifies stale output denial',async()=>{
 const shell=await readFile(new URL('../src/shell.html',import.meta.url),'utf8');
 const source=await readFile(new URL('./public-synthetic-semantic-paired-browser.mjs',import.meta.url),'utf8');
 // The real settings pane starts hidden. A direct selectOption on the
 // initially hidden profile is not a genuine visible user operation.
 assert.match(shell,/<button id="settings-open"[^>]*>設定<\/button>/u);
 const settings=shell.slice(shell.indexOf('<section data-utility="settings" id="settings-panel" hidden'),shell.indexOf('</article><article class="intake">'));
 assert.match(settings,/<label for="profile">[^<]+<select id="profile">/u);
 assert.doesNotMatch(shell,/<section data-utility="settings" id="settings-panel"(?! hidden)/u);
 const section=source.slice(source.indexOf("stage='actual-parent-revocation-disclosure'"),source.indexOf("console.log(JSON.stringify({stage:'actual-public-invented-semantic-pair'"));
 assert.match(section,/profile\.isVisible\(\),false[\s\S]*openUtility\(p,'settings'\)[\s\S]*profile\.waitFor\(\{state:'visible'[\s\S]*profile\.isEnabled\(\)[\s\S]*profile\.selectOption/u);
 assert.match(section,/public-synthetic-frame[^\n]*state:'detached'/u);
 assert.match(section,/public-synthetic-bitmap'\)\.count\(\),0/u);
 assert.match(section,/#save'\)\.isDisabled\(\)[\s\S]*#pdf-compare-open'\)\.isDisabled\(\)/u);
 assert.match(section,/#public-synthetic-full'\)\.click\(\)[\s\S]*#public-synthetic-frame'\)\.count\(\),0[\s\S]*prompts,5/u);
 assert.doesNotMatch(section,/dispatchEvent|evaluate\(.*disabled/u);
});
