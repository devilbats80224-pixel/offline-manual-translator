import {test} from 'node:test';
import assert from 'node:assert/strict';
import {PDFDocument,StandardFonts,degrees} from 'pdf-lib';
import * as geometry from '../scripts/manual-corpus-rotated-source.mjs';
const expected=[48,164,102,179];
for(const [rot,raster,n] of [[90,[300,200],[.32,.57,.05,.27]],[270,[300,200],[.63,.16,.05,.27]]]){
 test('a generated '+rot+'° cropped PDF remaps a page-relative OCR box into native PDF space',async()=>{
  const pdf=await PDFDocument.create(),page=pdf.addPage([240,400]),font=await pdf.embedFont(StandardFonts.Helvetica);
  page.setCropBox(16,68,200,300);page.setRotation(degrees(rot));
  page.drawText('Known marker',{x:48,y:164,size:12,font});
  const bytes=await pdf.save(),loaded=await PDFDocument.load(bytes),p=loaded.getPage(0);
  const {x,y,width,height}=p.getCropBox(), bounds=[x,y,x+width,y+height],angle=p.getRotation().angle;
  assert.equal(angle,rot);
  const old=[x+n[0]*width,y+n[1]*height,x+(n[0]+n[2])*width,y+(n[1]+n[3])*height];
  assert.notDeepEqual(old.map(Math.round),expected,'old width/height-only mapping misplaces the crop');
  assert.deepEqual(geometry.rotatedObservationBox(bounds,angle,raster,n).map(Math.round),expected);
 });
}
test('reject malformed/out-of-range boxes and reject a raster with the unrotated aspect',()=>{
 const bounds=[16,68,216,368];
 for(const n of [[0,0,0,.2],[.9,.5,.3,.2],[-.01,0,.2,.2],[NaN,0,.2,.2]])
  assert.equal(geometry.rotatedObservationBox(bounds,90,[300,200],n),null);
 assert.equal(geometry.rotatedObservationBox(bounds,90,[200,300],[.1,.1,.3,.2]),null);
});
