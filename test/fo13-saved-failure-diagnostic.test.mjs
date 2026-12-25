import test from 'node:test';import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {collectFo13SavedFailure,preserveFo13SavedFirstFailure} from './fo13-saved-failure-diagnostic.mjs';
import {publicFo13Diagnostic} from '../src/public-fo13-native-binding.mjs';
test('first actual Save assertion survives optional report and failed later page/scale; both native pages and six same-output metric checks still run',async()=>{
 const visits=[],first={case:'saved-native-pixels',page:4,expected:1,actual:0},e=new Error('original assertion');let captured;
 const collect=()=>collectFo13SavedFailure({layout:async()=>{throw Error('private');},native:async p=>{visits.push('n'+p);if(p===4)throw Error('held');return {targetExact:true};},raster:async(p,dpi)=>{visits.push(p+':'+dpi);if(dpi===144)throw Error('renderer');return {count:p};}});
 await assert.rejects(preserveFo13SavedFirstFailure(e,first,collect,(f,d)=>{assert.equal(f,first);captured=d;}),x=>x===e);
 assert.deepEqual(visits,['n4','4:72','4:144','4:216','n5','5:72','5:144','5:216']);
 assert.deepEqual(captured,{layout:null,pages:[{page:4,native:null,rasters:[{dpi:72,proof:{count:4}},{dpi:144,proof:null},{dpi:216,proof:{count:4}}]},{page:5,native:{targetExact:true},rasters:[{dpi:72,proof:{count:5}},{dpi:144,proof:null},{dpi:216,proof:{count:5}}]}]});
 await assert.rejects(preserveFo13SavedFirstFailure(e,first,async()=>{throw Error('secondary');},()=>{}),x=>x===e);
});
test('actual Save typed host attribution bounded page/scope and raw fields ignored; attached only after original strict failure',async()=>{
 const row={page:4,intent:true,direct:false,enabled:true,stage:'worker-verified',gate:'worker-ready',workerStage:'pixel-proof',pageStage:'worker-verified',host:'host-protected-pixels',placed:0,fallback:true,saveHost:{stage:'host-protected-pixels',detail:{scale:1.5,scopeIndex:5}}};
 assert.deepEqual(publicFo13Diagnostic(row),row);
 for(const detail of [{scale:2,scopeIndex:5},{scale:1.5,scopeIndex:6},{scale:1,scopeIndex:0,pixels:[0]}])assert.deepEqual(publicFo13Diagnostic({...row,saveHost:{stage:'host-protected-pixels',detail}}).saveHost,{stage:'host-protected-pixels'});
 assert.equal(publicFo13Diagnostic({...row,saveHost:{stage:'private text'}}).saveHost,undefined);
 assert.equal(publicFo13Diagnostic({...row,direct:true}).saveHost,undefined);
 const harness=await readFile(new URL('./public-technical-phrase-browser.mjs',import.meta.url),'utf8'),layout=await readFile(new URL('../src/layout.mjs',import.meta.url),'utf8'),proof=await readFile(new URL('../src/pdf-native-display-replacement.mjs',import.meta.url),'utf8');
 assert.match(harness,/try\{await verifyOutput\(output\);\}catch\(error\)\{const first=firstVisualFailure;await preserveFo13SavedFirstFailure/);
 assert.match(harness,/if\(isFo13\)\{await verifyFo13Page4Output\(output\);await verifyFo13Output\(output\);\}/);
 assert.match(harness,/finally\{await d\?\.delete\(\)\.catch\(\(\)=>\{\}\);\}/);
 assert.match(layout,/trace\.saveHost=\{stage,/);
 assert.match(proof,/if\(r\.pixels\[k\]!==t\.pixels\[k\]\)\{if\(fo13TwoLine\)note\('host-protected-pixels',\{scale:\[1,1\.5\]\[i\],scopeIndex\}\);return false;\}/);
});
