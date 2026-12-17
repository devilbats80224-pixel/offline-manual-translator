import {test} from 'node:test';
import assert from 'node:assert/strict';
import {canonicalNativeRegionResult,currentNativeRegionLookup,planNativePreviewRegion} from '../src/standalone-native-region.mjs';
const title={rowId:0,source:'AMAT ENDURA®* PVD DEGAS CHAMBER 3RD GENERATION HEATER',boxes:[[20,40,180,54],[20,62,175,76],[20,84,136,98]]};
const other={rowId:1,source:'This unrelated next row is not selected.',boxes:[[20,109,180,125]]};
const placed={rowId:0,source:title.source,translation:'AMAT Endura® PVD 除氣腔室第 3 代加熱器',boxes:title.boxes};
const box={x:.05,y:.13,w:.95,h:.22};
test('reuse whole native superscript heading and already aligned Chinese paint, never an OCR rewrite',()=>{
 const frame={width:200,height:300,rows:[title,other],placements:[placed]};
 assert.deepEqual(planNativePreviewRegion(frame,box),{state:'placed',source:title.source,units:[{rowId:0,source:title.source}],translation:placed.translation,boxes:placed.boxes});
});
test('crossing another row or neighboring paint is held; incomplete verified rows do not masquerade as translated',()=>{
 const frame={width:200,height:300,rows:[title,other],placements:[placed]};
 assert.equal(planNativePreviewRegion(frame,{...box,h:.12}).state,'partial');
 assert.equal(planNativePreviewRegion({...frame,placements:[]},box).state,'native-unplaced');
 assert.equal(planNativePreviewRegion({...frame,placements:[placed,{rowId:1,source:other.source,boxes:[[30,40,35,46]]}]},box).state,'native-unplaced');
 assert.equal(planNativePreviewRegion({...frame,placements:[{...placed,boxes:[[20,40,181,115]]}]},box).state,'native-unplaced');
 assert.equal(planNativePreviewRegion(frame,{x:.05,y:.8,w:.1,h:.1}).state,'no-native');
});

test('a tight full-title selection excludes blank neighboring metrics but never visible ink or a partial title',()=>{
 const frame={width:200,height:300,rows:[title,other],placements:[placed]};
 const throughPadding={...box,h:.246};
 const observed=[];
 const white=(x,y,w,h)=>{observed.push([x,y,w,h]);return {data:new Uint8ClampedArray(w*h*4).fill(255)};};
 assert.equal(planNativePreviewRegion(frame,throughPadding).state,'partial','without original pixels the overlap remains unverified');
 assert.equal(planNativePreviewRegion(frame,throughPadding,white).state,'placed');
 assert.deepEqual(observed,[[20,109,160,4]]);
 const ink=(...rect)=>{const result=white(...rect);result.data[1]=254;return result;};
 assert.equal(planNativePreviewRegion(frame,throughPadding,ink).state,'partial','even one near-white antialiased pixel is not blank');
 assert.equal(planNativePreviewRegion(frame,throughPadding,()=>{throw Error('unavailable canvas');}).state,'partial');
 assert.equal(planNativePreviewRegion(frame,{...throughPadding,w:.25},ink).state,'partial','cropped title is not a safe candidate');
 const collision={...frame,protectedPaint:[[30,44,31,45]]};
 assert.equal(planNativePreviewRegion(collision,throughPadding,white).state,'native-unplaced','existing artwork guard still wins');
});

test('only the existing per-file plan’s exact same-page native source is linked to consent',()=>{
 const valid={section:1,unit:4,text:'The surface appearance is uniform.'};
 const plan=[valid,{...valid,section:7},{...valid,unit:9},{...valid,text:'Changed source text.'}];
 const units=[{rowId:4,source:valid.text}];
 assert.deepEqual(currentNativeRegionLookup(plan,2,units),[valid]);
 assert.deepEqual(currentNativeRegionLookup(plan,2),[]);
});

test('unresolved or absent native rows have no competing result; accepted rows stay available',()=>{
 const u=[{rowId:0,source:'First'},{rowId:1,source:'Second'}];
 assert.deepEqual(canonicalNativeRegionResult({lines:['First','Second'],result:['第一','第二'],unresolved:[false,true]},u),{complete:false,results:['第一',null]});
 assert.deepEqual(canonicalNativeRegionResult({lines:['First','Wrong'],result:['第一','第二']},u),{complete:false,results:['第一',null]});
 assert.deepEqual(canonicalNativeRegionResult({lines:['First','Second'],result:['第一','第二']},u),{complete:true,results:['第一','第二']});
});

test('a measured paper-only source fringe may be trimmed only with the same canonical tile and byte-identical outside',()=>{
 const one={rowId:4,source:'Verified title',boxes:[[20,36,80,49]]};
 const tile={rowId:4,source:one.source,translation:'經核對的標題',boxes:[[20,36,80,49]]};
 const frame={width:100,height:100,rows:[one],placements:[tile],protectedPaint:[]};
 const selection={x:.19,y:.38,w:.64,h:.15};
 const white=(_x,_y,w,h)=>({data:new Uint8ClampedArray(w*h*4).fill(255)});
 const source=(x,y,w,h)=>{const out=white(x,y,w,h);if(y>=38)out.data[0]=0;return out;};
 const actual=planNativePreviewRegion(frame,selection,source,white);
 assert.equal(actual.state,'placed');
 assert.deepEqual(actual.boxes,[[20,38,80,49]]);
 assert.equal(planNativePreviewRegion(frame,selection,source).state,'partial');
 const dirty=(x,y,w,h)=>{const d=white(x,y,w,h);d.data[0]=254;return d;};
 for(const solid of [dirty,()=>{throw Error('source canvas failure');},()=>({data:[255]})])
  assert.equal(planNativePreviewRegion(frame,selection,solid,white).state,'partial');
 assert.notEqual(planNativePreviewRegion(frame,selection,source,dirty).state,'placed');
 assert.notEqual(planNativePreviewRegion({...frame,protectedPaint:[[22,36,23,37]]},selection,source,white).state,'placed');
 assert.notEqual(planNativePreviewRegion({...frame,rows:[one,{...one,rowId:5}]},selection,source,white).state,'placed');
 assert.notEqual(planNativePreviewRegion({...frame,placements:[{...tile,translation:'unverified English'}]},selection,source,white).state,'placed');
 assert.notEqual(planNativePreviewRegion({...frame,placements:[{...tile,boxes:[[20,30,80,49]]}]},selection,source,white).state,'placed');
 assert.equal(planNativePreviewRegion(frame,{...selection,y:.43},source,white).state,'partial','wide crop cannot be rescued by white callback');
});
