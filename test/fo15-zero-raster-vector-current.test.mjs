import test from 'node:test';
import assert from 'node:assert/strict';
import {OPS} from 'pdfjs-dist/legacy/build/pdf.mjs';
import packs from '../src/public-draft-result-pack.json' with {type:'json'};
import retained from '../src/foamtec-15-original-native-graphic-evidence.json' with {type:'json'};
import fixtures from './fo15-zero-raster-vector-source-fixture.json' with {type:'json'};
import {sourceGraphicInventory,readZeroRasterVectorFingerprint} from '../src/source-graphic-inventory.mjs';
import {boundedSourceSHA256 as hash} from '../src/bounded-source-sha.mjs';
import {readReviewedZeroRasterVectorDisposition,clearReviewedZeroRasterVectorImageReview} from '../src/current-zero-raster-vector-reading.mjs';
import {readFreshReviewedGraphicSource} from '../src/fresh-reviewed-graphic-source.mjs';
const p=packs.find(x=>x.id==='foamtec-15');
const inv=(f,raster=[],annotationCount=0)=>sourceGraphicInventory({fnArray:f.paths.map(()=>OPS.constructPath),argsArray:f.paths.map(q=>[q.paint,q.coords.map(x=>Float32Array.from(x)),Float32Array.from(q.bounds)])},OPS,raster,[],annotationCount,{items:f.items,viewBox:f.viewBox,rotation:f.rotation});
test('Fo15 exact current three page zero raster source proof prevents repeated OCR of native printed text',()=>{
 for(const f of fixtures){
  const page=f.page,e=retained[page-1],native=structuredClone(p.nativeSkeleton[page-1]),sections=Array.from({length:p.pages},()=>({}));sections[page-1]=native;
  const source=inv(f);let current=source,doc={fileDigest:p.rawSHA,sections,graphicInventoryAt:i=>i===page?current:null};
  assert.equal(hash(JSON.stringify(native.units.map(u=>u.orig))),e.nativeSourceSHA);
  assert.equal(readZeroRasterVectorFingerprint(source).pathCount,e.paths.length);
  assert.ok(e.paths.every(q=>q.type==='f'&&q.segments.length===1&&q.segments[0]==='re'&&q.extent[3]-q.extent[1]<2));
  const proof=readReviewedZeroRasterVectorDisposition(doc,page,{bytes:p.rawBytes});
  assert.ok(proof?.current(),'exact existing original geometry and native roster should admit source-only proof');
  assert.equal(proof.paintAuthority,false);assert.equal(proof.saveAuthority,false);
  const fresh=readFreshReviewedGraphicSource({doc,page,bytes:p.rawBytes,current:()=>true,overridden:()=>false});
  assert.ok(fresh?.current(),'current source can omit redundant graphic OCR before any image is read');
  assert.equal(fresh.section.imageReview.images,0);assert.equal(fresh.section.imageReview.labels,0);assert.equal(fresh.section.imageReview.graphicSourceUnknown,0);
  const observed={...fresh.section,lines:['Actual independent graphic text'],result:['實際獨立圖中文字'],unresolved:[false],imageReview:{...fresh.section.imageReview,labels:1}};
  assert.equal(clearReviewedZeroRasterVectorImageReview(observed,proof),null,'never overwrite actual observed graphic claims');
  assert.equal(readReviewedZeroRasterVectorDisposition({...doc,fileDigest:'0'.repeat(64)},page,{bytes:p.rawBytes}),null);
  const altered=structuredClone(f);altered.paths[0].bounds[0]+=1;
  for(const foreign of [inv(altered),inv(f,[[0,0,10,10]]),inv(f,[],1)]){
   assert.equal(readReviewedZeroRasterVectorDisposition({...doc,graphicInventoryAt:()=>foreign},page,{bytes:p.rawBytes}),null);
  }
  current={...source};assert.equal(proof.current(),false);assert.equal(fresh.current(),false);
 }
});
