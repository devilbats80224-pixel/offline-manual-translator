import {readFileSync} from 'node:fs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {printedLiteralPolicy} from '../src/printed-literal-policy.mjs';
import {renderText} from '../src/core.mjs';
import {screenReading} from '../src/upload-coverage.mjs';
const digest='5b3e3c74885d505247a36a98916158e555458e61ebc71aae0d40313e8023fbe7';
const lines=Array.from({length:24},(_,i)=>'sample '+i);
lines[0]='RIT';lines[1]='Title: P5000 Chamber A - TEOS';lines[5]='RIT SMFL';
const exact={documentDigest:digest,sourcePage:2,sourceOrdinal:0,nativePageLines:lines};
test('a source-bound repeated institution mark is an exact printed literal, not a model translation',async()=>{
 assert.deepEqual(printedLiteralPolicy('RIT',exact),{role:'verified-institution-header',preserve:true,approved:true});
 let model=0;
 assert.deepEqual(await renderText('RIT',new Map(),()=>{model++;throw Error('no inference');},exact),{text:'RIT',caution:false,review:false});
 assert.equal(model,0);
 assert.deepEqual(screenReading('RIT','RIT',exact),{state:'exact-printed-literal',issues:[]});
});

test('same bare token, wrong source context and changed target never receive the scoped role',()=>{
 const change=(index,value)=>lines.map((x,i)=>i===index?value:x);
 const variants=[{}, {...exact,documentDigest:'0'.repeat(64)}, {...exact,sourcePage:3}, {...exact,sourcePage:9},{...exact,sourceOrdinal:1},{...exact,sourceOrdinal:null},
  {...exact,nativePageLines:change(1,'Title: other equipment')},
  {...exact,nativePageLines:change(5,'SMFL')},
  {...exact,nativePageLines:change(8,'RIT')},
  {...exact,nativePageLines:change(8,lines[1])},
  {...exact,nativePageLines:[...lines,'extra']},
  {...exact,nativePageLines:change(0,'RIT source prose')}];
 for(const context of variants)assert.equal(printedLiteralPolicy('RIT',context).approved,false);
 for(const source of ['rit','RIT.','RIT inspection','Visit RIT','RIT and SMFL'])assert.equal(printedLiteralPolicy(source,exact).approved,false);
 assert.equal(printedLiteralPolicy('RIT SMFL').approved,true);
 assert.equal(printedLiteralPolicy('R · I · T').approved,true);
 assert.deepEqual(screenReading('RIT','RIT'),{state:'unchanged-needs-role-review',issues:[]});
 assert.deepEqual(screenReading('RIT','unverified alternative',exact),{state:'quality-screen',issues:['printed-institution-header-changed']});
});

test('current ordinary, restore and partial reuse bind the exact source ordinal and bypass paint and learning',()=>{
 const app=readFileSync(new URL('../src/app.mjs',import.meta.url),'utf8');
 assert.match(app,/verifiedInstitutionHeaderLiteral\(u\.text,\{\.\.\.renderContext,sourceOrdinal:s\.units\.indexOf\(u\)\}\)[\s\S]*?sourceInstitutionHeader:true\},remembered:null,builtinText:null,autoHit:null/);
 assert.match(app,/verifiedInstitutionHeaderLiteral\(u\.text,\{\.\.\.restoredContext,sourceOrdinal:k\}\)[\s\S]*?receipt\[i\]\.result\[k\]=u\.text;[\s\S]*?u\.put\(null\);continue;/);
 assert.match(app,/verifiedInstitutionHeaderLiteral\(u\.text,\{\.\.\.partialContext,sourceOrdinal:k\}\)[\s\S]*?revisedResults\[k\]=u\.text;revisedUnresolved\[k\]=false;stagedPuts\.push\(\(\)=>u\.put\(null\)\);continue;/);
 assert.match(app,/if\(!a\.sourceInstitutionHeader&&!a\.privateReviewedSlot/);
 assert.match(app,/if\(draft\.sourceInstitutionHeader\)\{[\s\S]*?sourceOrdinal:lines\.length[\s\S]*?u\.put\(null\);\s*\}\s*else if\(draft\.primaryOnly/);
});
