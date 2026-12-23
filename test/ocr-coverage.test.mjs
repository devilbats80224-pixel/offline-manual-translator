import test from 'node:test';
import assert from 'node:assert/strict';
import {imageTextCandidates} from '../src/ocr-coverage.mjs';
const row=(text,x0,y0,x1,y1,confidence=91)=>({text,bbox:{x0,y0,x1,y1},confidence});
test('OCR picks image labels without counting PDF text, outside regions or nonsense as translated',()=>{
 const result=imageTextCandidates([
  row('SHUTTER SENSOR',15,20,90,30),
  row('Safety Notes',20,51,90,64),
  row('Chamber ready',100,20,160,30),
  row('OVERRIDE',20,32,60,44,55),
  row('---',20,36,60,44),
  row('SHUTTER SENSOR',15,20,90,30)
 ],{imageRegions:[{x:10,y:10,w:80,h:60}],textRegions:[{x:20,y:50,w:70,h:16}]});
 assert.deepEqual(result.labels.map(x=>x.text),['SHUTTER SENSOR']);
 assert.equal(result.rejected.lowConfidence,1);
 assert.equal(result.rejected.textLayer,1);
});
test('image text candidate coordinates are numerically valid and duplicates on distinct photos survive',()=>{
 const result=imageTextCandidates([
  row('A1',10,10,23,20),row('A1',60,10,74,20),row('BAD',1,2,0,5), row('INVALID',NaN,2,60,5)
 ],{imageRegions:[{x:0,y:0,w:29,h:30},{x:50,y:0,w:29,h:30}],textRegions:[]});
 assert.equal(result.labels.length,2);
 assert.equal(result.rejected.invalid,2);
});

test('preserves readable reference marks but does not turn photo date stamps or random fragments into translated instructions',()=>{
 const result=imageTextCandidates([
  row('a 2007/05/26 16:19',2,2,100,10),
  row('E 7] —',2,12,65,20),
  row('1 N',2,22,45,30),
  row('A1',2,32,36,40),
  row('RF',2,42,28,50),
  row('DEGAS HEATER',2,52,90,60)
 ],{imageRegions:[{x:0,y:0,w:120,h:70}],textRegions:[]});
 assert.deepEqual(result.labels.map(x=>[x.text,x.kind]),[['A1','reference'],['RF','label'],['DEGAS HEATER','label']]);
 assert.equal(result.rejected.unverified,3);
});

test('plans zoomed image crops through known labels and deduplicates repeated image instructions',()=>{
 const detected=[{rect:{x:18,y:20,w:28,h:15}}];
 const regions=[{x:0,y:10,w:80,h:90},{x:280,y:190,w:130,h:45}, {x:50,y:40,w:6,h:10}];
 const crops=planImageCrops([...regions,regions[1]],detected,360,230);
 const covers=(x,y)=>crops.some(c=>x>=c.x&&x<c.x+c.w&&y>=c.y&&y<c.y+c.h);
 assert.ok(covers(30,70),'known label must not suppress the rest of its image');
 assert.ok(covers(350,220),'clipped edge image remains covered');
 assert.deepEqual(crops,planImageCrops(regions,[],360,230),'known labels do not change source region census');
 assert.deepEqual(crops,planImageCrops(regions,detected,360,230),'repeated PDF image instruction does not duplicate work');
 for(const crop of crops){
  assert.ok(crop.zoom>1);
  assert.deepEqual(projectOcrRows([row('COIL',24,12,72,36)],crop)[0].bbox,{
    x0:crop.x+24/crop.zoom,y0:crop.y+12/crop.zoom,x1:crop.x+72/crop.zoom,y1:crop.y+36/crop.zoom
  });
 }
});
test('an oversized/full-page raster and more than twelve images are completely scheduled within bounded crop memory',()=>{
 const figures=Array.from({length:20},(_,i)=>({x:(i%5)*420+30,y:Math.floor(i/5)*420+30,w:90,h:70}));
 const regions=[...figures,{x:0,y:0,w:2199,h:2199}];
 const crops=planImageCrops(regions,[],2200,2200);
 assert.ok(crops.length>12&&crops.length<=50);
 for(const c of crops)assert.ok(Math.ceil(c.w*c.zoom)<=1440&&Math.ceil(c.h*c.zoom)<=1440);
 for(let y=0;y<2199;y+=71)for(let x=0;x<2199;x+=67){
  assert.ok(crops.some(c=>x>=c.x&&x<c.x+c.w&&y>=c.y&&y<c.y+c.h),'raster sample must be covered');
 }
 assert.ok(crops.some(c=>c.x+c.w>=2199&&c.y+c.h>=2199));
});
test('disjoint images across the page remain scheduled and invalid canvases fail closed',()=>{
 const regions=Array.from({length:20},(_,i)=>({x:(i%5)*430+50,y:Math.floor(i/5)*500+40,w:80,h:60}));
 const plan=planImageCrops(regions,[],2200,2200);
 assert.ok(plan.length>12&&plan.length<=50);
 for(const r of regions)for(let y=r.y;y<r.y+r.h;y+=7)for(let x=r.x;x<r.x+r.w;x+=7)assert.ok(plan.some(c=>x>=c.x&&y>=c.y&&x<c.x+c.w&&y<c.y+c.h));
 assert.throws(()=>planImageCrops(regions,[],2202,2200),RangeError);
 assert.deepEqual(planImageCrops([],[],2200,2200),[]);
});
test('a manageable wide source raster keeps complete caption context across cell seams',()=>{
 // Actual hosted regression geometry: 410pt image at 2.5x raster scale.
 const image={x:112.5,y:465,w:1025,h:185};
 const plan=planImageCrops([image],[{rect:{x:130,y:490,w:250,h:35}}],1250,900);
 assert.equal(plan.length,1);
 const [c]=plan;
 assert.ok(c.x<=image.x&&c.y<=image.y&&c.x+c.w>=image.x+image.w&&c.y+c.h>=image.y+image.h);
 assert.ok(c.zoom>1.18);
});
import {planImageCrops,planSuspectCrops,projectOcrRows} from '../src/ocr-coverage.mjs';

test('a second faint label in an already recognized image gets a bounded retry crop',()=>{
 const settings={imageRegions:[{x:20,y:10,w:200,h:170}],textRegions:[{x:30,y:135,w:95,h:14}]};
 const s=imageTextCandidates([
  row('CHAMBER',32,30,103,45), row('EXHAUST VALVE',36,100,112,112,48),
  row('PDF HEADER',30,135,110,147,41), row('A DATE MARK',280,100,380,115,40),
 ],settings);
 assert.deepEqual(s.labels.map(x=>x.text),['CHAMBER']);
 const plans=planSuspectCrops(s.suspects,s.labels,320,220);
 assert.equal(plans.length,1);
 assert.deepEqual([plans[0].x,plans[0].y,plans[0].w,plans[0].h],[27,94,94,24]);
 assert.ok(plans[0].zoom>=2);
});
