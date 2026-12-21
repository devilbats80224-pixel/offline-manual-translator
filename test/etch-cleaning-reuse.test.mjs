import test from 'node:test';
import assert from 'node:assert/strict';
import {parseGlossary,renderText} from '../src/core.mjs';
import {defaultTerms} from '../src/glossary.mjs';
import * as grouping from '../src/pdf-grouping.mjs';
import {renderCleaningProcedure} from '../src/cleaning-context.mjs';
const terms=parseGlossary(defaultTerms('fab'));
test('reuses a sourced vacuum-after-scrubbing action without model calls',async()=>{
 const x=await renderText('Vacuum the scrubbed areas to ensure final removal of loosened particles.',terms,()=>assert.fail('known maintenance phrase called the model'));
 assert.equal(x.text,'把刷過的區域吸塵，清掉已刷鬆的微粒。');
 assert.equal(x.verifiedProcedure,true);
});
test('keeps explicitly named direction, material and waste destination separate',()=>{
 assert.equal(renderCleaningProcedure('To clear ScrubPAD of sludge, wipe lightly, in one direction, with an UltraSOLV Sponge'),
  '把研磨墊在無塵清潔海綿上往同一方向輕輕擦，清掉墊上沾到的泥狀殘渣。');
 assert.equal(renderCleaningProcedure('Unload the UltraSOLV Sponge by rinsing out with DI water and wringing out into a HazMat container'),
  '用去離子水（DI Water）沖掉無塵清潔海綿上的殘渣，再擰乾海綿，讓擰出的液體流進有害廢棄物容器。');
 assert.equal(renderCleaningProcedure('Vacuum the scrubbed areas unless the specimen is wet'),null);
 assert.equal(renderCleaningProcedure('To clear ScrubPAD of sludge, wipe lightly, in one direction, with a cotton cloth'),null);
 assert.equal(renderCleaningProcedure('Unload the UltraSOLV Sponge by rinsing out with IPA and wringing out into a HazMat container'),null);
});

test('places two identified consumables in a measured DI-water bath without borrowing adjacent text',async()=>{
 const source='Place the ZX4281 UltraSOLV Sponge and the 630 Grit Diamond ScrubPAD in a container filled with about 2.5 liters of DI water (see Fig. 7b).';
 const expected='將 ZX4281 無塵清潔海綿（UltraSOLV Sponge）和 630 Grit 鑽石研磨墊（Diamond ScrubPAD）放進裝有約 2.5 liters 去離子水的容器。見圖 7b。';
 const model=()=>assert.fail('a verified source grammar must not call the model');
 assert.deepEqual(await renderText(source,terms,model),{text:expected,caution:true,review:false,verifiedProcedure:true});
 assert.equal((await renderText(source.replace('UltraSOLV Sponge','UltraSOLV\nSponge').replace('with about','with\nabout'),terms,model)).text,expected);
 assert.equal(renderCleaningProcedure(source.replace(/\.$/u,'').replace('about ','')).includes('有 2.5 liters 去離子水'),true);
 for(const changed of [
  source.replace('DI water','tap water'),source.replace('DI water','UPW'),
  source.replace(' filled with about',' next to about'),source.replace(' and the ',' or the '),
  source.replace('ScrubPAD','ScrubBELT'),source.replace('Sponge','Wiper'),
  source.replace('2.5 liters','0 liters'),source.replace('2.5 liters','2.5 lit'),
  source.replace('Place','Do not place'),source.replace(' of DI water (see',' of DI water after use (see'),
  source+' Step 8: Inspect the cover.', 'With about 2.5 liters of DI water (see Fig. 7b).',
 ])assert.equal(renderCleaningProcedure(changed.replace(/\.$/u,'')),null,changed);
});


test('joins only the contiguous same-body PDF fragments of a complete measured bath placement',()=>{
 const boxes=[
  {text:'Put ZX9364 UltraSOLV',x:132,y:586,w:127,h:12},
  {text:'Sponge and 490 Grit Diamond ScrubPAD in a container',x:268,y:586,w:256,h:12},
  {text:'with about 3 liters of DI water (refer to Figure 4c)',x:132,y:571.5,w:251,h:12},
 ].map(b=>({...b,styleRuns:[{fontName:'fixture-body',x:b.x,y:b.y,w:b.w,text:b.text}]}));
 const join=(...args)=>grouping.joinPdfDiWaterPlacement?.(...args)??null;
 const joined=join(...boxes);assert.ok(joined);
 assert.deepEqual(joined.boxes.map(({x,y,w})=>[x,y,w]),[[132,586,392],[132,571.5,251]]);
 assert.equal(joined.boxes[0].styleRuns.length,2);
 assert.match(renderCleaningProcedure(joined.text),/ZX9364.*490 Grit.*裝有約 3 liters 去離子水的容器。見圖 4c。/u);
 for(const changed of [
  [boxes[0],{...boxes[1],x:320},boxes[2]],
  [boxes[0],{...boxes[1],x:251},boxes[2]],
  [boxes[0],boxes[1],{...boxes[2],x:180}],
  [boxes[0],boxes[1],{...boxes[2],y:556}],
  [boxes[0],boxes[1],{...boxes[2],text:'Step 7: '+boxes[2].text}],
  [boxes[0],boxes[1],{...boxes[2],text:boxes[2].text.replace('DI water','IPA')}],
  [boxes[0],{...boxes[1],noOverlay:true},boxes[2]],
  [boxes[0],boxes[1],{...boxes[2],styleRuns:[{fontName:'different'}]}],
 ])assert.equal(join(...changed),null);
});
