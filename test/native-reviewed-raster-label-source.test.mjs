import test from 'node:test';
import assert from 'node:assert/strict';
import {matchesBundledNativeRasterLabel,matchesBundledNativeRasterLabelDisplay,prepareBundledNativeRasterLabelSource,readBundledNativeRasterLabelSource} from '../src/native-reviewed-raster-label-source.mjs';
import {boundedSourceSHA256 as sha} from '../src/bounded-source-sha.mjs';
import {readNavigation} from '../src/core.mjs';
import {readPublisherShortLabelRelation} from '../src/publisher-short-labels-relations.mjs';
import {exactVerifiedEquipmentLabel} from '../src/verified-equipment-lexical-labels.mjs';
// Existing public closed role reader examples. Do not copy original PDF lines
// or any private raw receipts into the focused regression.
const edition='762f9b40602d95fa60be69bd7094c1480b1be0c69bebaa07485eb61db71a16d3';
test('exact native label contender is role/edition/page/ordinal/target bound, not an approval',async()=>{
 const source='Position',target=readNavigation(source);
 const row={edition,page:6,ordinal:5,source,target};
 assert.equal(typeof target,'string');
 assert.equal(matchesBundledNativeRasterLabel(row),true);
 for(const changed of [{edition:'0'.repeat(64)},{page:5,ordinal:5},{ordinal:4},{target:target+'。'},{source:source+'X'}])
  assert.equal(matchesBundledNativeRasterLabel({...row,...changed}),false);
 const shortSource='Stylus XY',shortTarget=readPublisherShortLabelRelation(shortSource,{});
 assert.equal(typeof shortTarget,'string');
 assert.equal(/^[A-Za-z]{3,24}$/u.test(shortSource),false);
 assert.equal(/^\p{Script=Han}+$/u.test(shortTarget),false);
 assert.equal(matchesBundledNativeRasterLabel({edition,page:6,ordinal:4,source:shortSource,target:shortTarget}),true);
 const second={edition,page:6,ordinal:10,source:'Wafer',target:exactVerifiedEquipmentLabel('Wafer',new Map(),[])};
 assert.equal(matchesBundledNativeRasterLabel(second),true);
 assert.equal(await prepareBundledNativeRasterLabelSource({doc:{fileDigest:edition},ordinal:5,current:()=>true,blocked:()=>false}),null);
 assert.equal(readBundledNativeRasterLabelSource(Object.freeze({})),null);assert.equal(readBundledNativeRasterLabelSource(Object.freeze({}),{doc:{},unit:{}}),null);
});

test('typed optical display is exact canonical label or independently closed compact noun, never arbitrary trim',()=>{
 const source='Wafer',target=exactVerifiedEquipmentLabel(source,new Map(),[]);
 const row={edition,page:6,ordinal:10,source,target,typedLabelRole:'wafer-workpiece-noun',displayTargetSha:sha('晶圓'),nativePageLines:[source]};
 assert.equal(matchesBundledNativeRasterLabelDisplay(row),true);
 for(const changed of [{displayTargetSha:sha(target)},{displayTargetSha:sha('晶片')},{typedLabelRole:'navigation-control-label'},{ordinal:9},{edition:'0'.repeat(64)},{nativePageLines:null}])
  assert.equal(matchesBundledNativeRasterLabelDisplay({...row,...changed}),false);
 const control={edition,page:6,ordinal:5,source:'Position',target:readNavigation('Position'),typedLabelRole:'navigation-control-label',nativePageLines:['Position']};
 assert.equal(matchesBundledNativeRasterLabelDisplay({...control,displayTargetSha:sha(control.target)}),true);
 assert.equal(matchesBundledNativeRasterLabelDisplay({...control,displayTargetSha:sha('位置')}),false);
});
