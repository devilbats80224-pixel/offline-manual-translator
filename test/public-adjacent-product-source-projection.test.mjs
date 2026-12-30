import test from 'node:test';import assert from 'node:assert/strict';
import * as reading from '../src/public-embedded-image-draft-reading.mjs';
import * as visual from '../src/ordinary-adjacent-wordmark-visual.mjs';
import catalogue from '../src/public-embedded-image-draft-catalog.json' with {type:'json'};
import manifest from '../src/public-manual-source-manifest.json' with {type:'json'};
const fixture=()=>{const p=catalogue.pages.find(r=>r.id==='foamtec-02'&&r.page===1),m=manifest.rows.find(x=>x.sha256===p.edition),named=p.sourceOwners.map(o=>{const [w,h]=o.key.match(/rgba:(\d+)x(\d+):/u).slice(1).map(Number);return {operatorIndex:o.operatorIndex,width:w,height:h,anchor:o.box.slice()};}),raster=p.sourceOwners.map(o=>o.box.slice());return {doc:{fileDigest:p.edition,sections:Array.from({length:m.pages},(_,i)=>({p:i+1,view:{rotation:p.rotation}})),namedRasterOwnersAt:()=>named,rasterAt:()=>raster},page:1,bytes:m.bytes,section:structuredClone(p.section),current:()=>true,named,raster};};
test('complete actual photo title source and all retained unknown tiny labels survive independent same-owner safe caption projection',()=>{
 assert.equal(typeof reading.projectKnownAdjacentProductReading,'function');assert.equal(typeof visual.prepareOrdinaryAdjacentProductVisual,'function');
 const req=fixture(),q=reading.projectKnownAdjacentWordmarkReading(req),r=reading.projectKnownAdjacentProductReading({...req,section:q});
 assert.deepEqual(r.lines.slice(0,3),['MiraWIPE Wiper','UltraSOLV® Sponge','UltraSOLV ScrubPAD']);assert.deepEqual(r.result.slice(0,3),['MiraWIPE 高纖無塵布','UltraSOLV® 無塵清潔海綿','UltraSOLV ScrubPAD 研磨墊']);assert.deepEqual(r.lines.slice(3),q.lines.slice(3));assert.deepEqual(r.result.slice(3),q.result.slice(3));assert.deepEqual(r.unresolved,q.unresolved);assert.equal(r.imageReview.uncertain,2);assert.equal(r.imageReview.untranslated,2);assert.equal(r.imageReview.graphicSourceUnknown,q.imageReview.graphicSourceUnknown);assert.equal(q.lines[0],'MiraWIPE');
});
test('no loose source text match, edited target, uncertain source change, forged geometry or stale prior can mint group',()=>{
 assert.equal(typeof reading.projectKnownAdjacentProductReading,'function');
 for(const mutate of [q=>q.bytes++,q=>q.doc.fileDigest='a'.repeat(64),q=>q.current=()=>false,q=>q.named[0].operatorIndex++,q=>q.raster[0][0]++,q=>q.section.result[0]='我的自訂譯名',q=>q.section.unresolved[0]=true,q=>q.section.lines[0]='MiraWIPE Swab',q=>q.section.labelBoxes=[{i:0}]]){
  const req=fixture();mutate(req);assert.equal(reading.projectKnownAdjacentProductReading(req),req.section);
 }
});

test('actual source route projects product after verified wordmark and checks current reading before protected adjacent paint',async()=>{
 const {readFile}=await import('node:fs/promises');const app=await readFile(new URL('../src/app.mjs',import.meta.url),'utf8'),layout=await readFile(new URL('../src/layout.mjs',import.meta.url),'utf8');
 assert.match(app,/const projected=projectKnownAdjacentWordmarkReading\(.*?\);\s*return projectKnownAdjacentProductReading\(/u);const at=layout.indexOf('const product=await prepareOrdinaryAdjacentProductVisual'),end=layout.indexOf('reviewed-adjacent-product-label',at),part=layout.slice(at,end);assert.ok(at>=0&&end>at);assert.match(part,/nativeRegion\.protectedPaint\.map/u);assert.match(part,/completeCurrentReading&&product\.commit\(\)&&product\.current\(\)/u);
});
