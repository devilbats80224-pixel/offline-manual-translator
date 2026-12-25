import test from 'node:test';
import assert from 'node:assert/strict';
import {rasterBounds} from '../src/pdf-image-bounds.mjs';
import {sourceGraphicInventory,sourceCoverageCensus,graphicSourceBinding,currentGraphicInventory} from '../src/source-graphic-inventory.mjs';
const ops={showText:1,constructPath:2,paintImageXObject:3,shadingFill:4,save:5,fill:6,clip:7,beginAnnotation:8};
const of=(fnArray,raster=[],argsArray=[],receipts=[])=>sourceGraphicInventory({fnArray,argsArray},ops,raster,receipts,0);
test('pure native source has no graphic census; vector-only and tiny image pages require quick scan',()=>{
 assert.deepEqual(of([1,5]),{vector:false,annotation:false,annotationCount:0,annotationUnknown:false,rasterCount:0,tiny:0,unboundRaster:false,needsQuickScan:false});
 assert.deepEqual(of([2],[],[[6]]),{vector:true,annotation:false,annotationCount:0,annotationUnknown:false,rasterCount:0,tiny:0,unboundRaster:false,needsQuickScan:true});
 assert.equal(of([4]).needsQuickScan,true);
 assert.equal(of([8]).annotation,true);
 const annotation=sourceGraphicInventory({fnArray:[1],argsArray:[]},ops,[],[],1);assert.equal(annotation.annotation,true);assert.equal(annotation.needsQuickScan,true);
 const unavailable=sourceGraphicInventory({fnArray:[1],argsArray:[]},ops,[],[],null);assert.equal(unavailable.annotationUnknown,true);assert.equal(unavailable.needsQuickScan,true);
 assert.throws(()=>{annotation.needsQuickScan=false;},TypeError);assert.equal(of([8]).needsQuickScan,true);
 assert.equal(of([2],[],[[7]]).needsQuickScan,false);
 assert.equal(of([3]).unboundRaster,true);
 assert.deepEqual(of([3],[[1,2,5,10]],[],[{operatorIndex:0,expected:1,bound:1,malformed:false}]),{vector:false,annotation:false,annotationCount:0,annotationUnknown:false,rasterCount:1,tiny:1,unboundRaster:false,needsQuickScan:true});
});
test('unknown graphic source remains held even without positive recognized labels',()=>{
 const data={regions:[{x:1,y:2,w:89,h:38,ownerFigure:[1,2,90,40]}],plans:[{x:0,y:0,w:100,h:50}],completed:1,quickDone:true,labels:[]};
 const inv=of([3],[[1,2,90,40]]);
 const negative=sourceCoverageCensus(inv,data);assert.equal(negative.held,1);assert.equal(negative.regions[0].state,'negative-unverified');
 const positive=sourceCoverageCensus(inv,{...data,labels:[{rect:{x:5,y:8,w:10,h:7},box:[1,2,3,4],figure:[1,2,90,40]}]});assert.equal(positive.held,1);assert.equal(positive.regions[0].state,'positive-unverified');assert.equal(positive.regions[0].mapped,1);
 const foreign=sourceCoverageCensus(inv,{...data,labels:[{rect:{x:5,y:8,w:10,h:7},box:[1,2,3,4],figure:[2,2,90,40]}]});assert.equal(foreign.regions[0].mapped,0);assert.equal(foreign.regions[0].state,'observed-unmapped');
 assert.equal(sourceCoverageCensus(inv,{...data,completed:0}).regions[0].state,'scan-incomplete');
 assert.equal(sourceCoverageCensus(inv,{...data,uncertainRows:2}).uncertainRows,2);
 assert.equal(sourceCoverageCensus(of([1]),{...data,regions:[],plans:[],completed:0}).held,0);
 assert.throws(()=>of([3],[[1,2,1,9]]),RangeError);
});

test('valid repeated image placements cannot hide a separate degenerate raster operator',()=>{
 const o={save:1,restore:2,transform:3,paintImageXObjectRepeat:4,paintImageXObject:5};
 const list={fnArray:[1,4,2,3,5],argsArray:[[],['first',10,10,[0,0,20,20]],[],[0,0,0,0,0,0],['bad',1,1]]};
 const receipts=[];const raster=rasterBounds(list,o,{onRasterPaint:x=>receipts.push(x)});
 assert.equal(raster.length,2);
 assert.deepEqual(receipts,[{operatorIndex:1,expected:2,bound:2,malformed:false},{operatorIndex:4,expected:1,bound:0,malformed:false}]);
 assert.equal(sourceGraphicInventory(list,o,raster,receipts).unboundRaster,true);
 const allGood={fnArray:[4],argsArray:[list.argsArray[1]]},good=[];
 const valid=rasterBounds(allGood,o,{onRasterPaint:r=>good.push(r)});
 assert.equal(sourceGraphicInventory(allGood,o,valid,good).unboundRaster,false);
});

test('graphic no-source exemption binds exact native page/box geometry and identity',()=>{
 const section={p:1,units:[{text:'source',orig:'source',boxes:[{x:1,y:2,w:3,h:4}]}]},inventory=of([1]);
 const binding=graphicSourceBinding(section,inventory);
 assert.equal(currentGraphicInventory(binding,section),inventory);
 section.units[0].boxes[0].x=9;assert.equal(currentGraphicInventory(binding,section),undefined);
 const other={p:1,units:[{text:'source',orig:'source',boxes:[{x:1,y:2,w:3,h:4}]}]};assert.equal(currentGraphicInventory(binding,other),undefined);
});

test('whole-page OCR without a complete source-area crop stays quick-only unknown, not negative-crop evidence',()=>{
 const inv=of([3],[[1,2,90,40]]),data={regions:[{x:1,y:2,w:89,h:38,ownerFigure:[1,2,90,40]}],quickDone:true,labels:[]};
 for(const [plans,completed] of [[[],0],[[{x:1,y:2,w:20,h:20}],1]]){
  const r=sourceCoverageCensus(inv,{...data,plans,completed});assert.equal(r.regions[0].state,'quick-only-unverified');assert.equal(r.regions[0].fullyCropped,false);assert.equal(r.held,1);
 }
 const complete=sourceCoverageCensus(inv,{...data,plans:[{x:0,y:0,w:100,h:50}],completed:1});
 assert.equal(complete.regions[0].state,'negative-unverified');assert.equal(complete.regions[0].fullyCropped,true);assert.equal(complete.held,1);
});
