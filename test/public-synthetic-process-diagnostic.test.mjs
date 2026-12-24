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
