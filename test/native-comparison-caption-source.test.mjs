import assert from 'node:assert/strict';
import test from 'node:test';
import {comparisonCaptionPair,createComparisonCaptionCurrent} from '../src/native-comparison-caption-source.mjs';
// Existing exact public original ROI of the paired photograph captions.
const left={x:164.9365,y:537.2775,w:32.1324,h:16.056},right={x:366.8555,y:537.2775,w:24.3672,h:16.056};
const exact={left:'Before',right:'After',leftBoxes:[left],rightBoxes:[right],source:'After',target:'之後'};
test('only complete native comparison labels in distinct same-baseline islands',()=>{
 assert.equal(comparisonCaptionPair(exact),true);
 assert.equal(comparisonCaptionPair({...exact,source:'Before',target:'之前'}),true);
 for(const bad of [{left:'Prior'},{right:'After cleaning'},{target:'之前'},{source:'cleanup'},{leftBoxes:[]},{rightBoxes:[{...right,y:600}]},{rightBoxes:[{...right,x:190}]},{rightBoxes:[{...right,h:35}]},{rightBoxes:[{...right,x:40}]},{rightBoxes:[{...right,w:-1}]},{rightBoxes:[right,right]}])assert.equal(comparisonCaptionPair({...exact,...bad}),false);
});

test('paired source lease verifies after each callback and revokes observed ABA',()=>{
 for(const i of [0,1,2]){
  const state={owner:'exact',terms:'exact',context:'exact'};
  const sealed=()=>state.owner==='exact'&&state.terms==='exact'&&state.context==='exact';
  let bad=false;
  const keys=['owner','terms','context'],lease=createComparisonCaptionCurrent(sealed,keys.map((key,j)=>()=>{if(bad&&j===i)state[key]='foreign';return true;}));
  assert.equal(lease(),true);bad=true;assert.equal(lease(),false);state[keys[i]]='exact';bad=false;assert.equal(lease(),false);
 }
});
