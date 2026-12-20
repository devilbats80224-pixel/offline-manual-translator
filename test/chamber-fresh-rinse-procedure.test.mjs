import test from 'node:test';
import assert from 'node:assert/strict';
import {renderText,parseGlossary} from '../src/core.mjs';
import {defaultTerms} from '../src/glossary.mjs';
import {readVerifiedCleaningClause} from '../src/verified-maintenance-phrases.mjs';
const terms=parseGlossary(defaultTerms('fab'));
const model='MX – ARC™ 7200 Etch Chamber';
const make=(m=model,second=m,water='DI water',left='31',right='32')=>
 'When deposition has been sufficiently removed throughout the entire '+m+
 ', rinse the UltraSOLV™ Sponge with fresh '+water+' and rewipe the entire '+second+
 ' in preparation for the final wipe procedure (see Figure '+left+' and '+right+').';
test('a source-proved rinse restates the degree, same surface, fresh DI water and purpose without changing figure IDs',async()=>{
 let modelCalls=0;
 const second='MX – ARC™ 7200 etch chamber';
 const source=make(model,second).replace(', rinse',',\nrinse');
 const a=await renderText(source,terms,async()=>{modelCalls++; return '';},{maintenanceContext:true});
 assert.equal(modelCalls,0);
 assert.equal(a.text,'等整個 '+model+' 的沉積物都已充分去除後，用新的去離子水沖洗無塵清潔海綿（UltraSOLV™），再把整個 '+second+' 擦拭一遍，為後續最後擦拭作業做準備（見圖 31 和 32）。');
});
test('plain water remains plain despite a different nearby DI instruction; preserves printed ID order literally',async()=>{
 const mm='QX® 6300 PLASMA Chamber',source=make(mm,mm,'water','05','07a');
 const a=await renderText(source,terms,async()=>{throw Error('unexpected model');},{maintenanceContext:true,nativePageLines:[source,'A separate chamber uses DI water.']});
 assert.match(a.text,/用新的水沖洗/u);
 assert.doesNotMatch(a.text,/去離子水/u);
 assert.match(a.text,/QX® 6300 PLASMA Chamber/u);
 assert.match(a.text,/見圖 05 和 07a/u);
});
test('never joins different source actions, surfaces, steps, or restriction instead of condition',()=>{
 for(const s of [
  make(model,'MX – ARC™ 7201 Etch Chamber'),make().replace('sufficiently','completely'),
  make().replace('fresh DI water','IPA'),make().replace('and rewipe','or rewipe'),
  make().replace('in preparation for','to complete'),make().replace('rinse the','do not rinse the'),
  make().replace('Sponge','brush'),make().replace('fresh DI water','30 mL of fresh DI water'),
  make().replace('and 32','and 31'),make().replace('Figure 31','Step 31')
 ]) assert.equal(readVerifiedCleaningClause(s),null);
});
