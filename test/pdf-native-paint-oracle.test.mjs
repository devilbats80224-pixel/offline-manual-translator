import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {PDFDocument,rgb} from 'pdf-lib';
import {reopenPdfInkPlanes} from '../src/pdf-native-paint-oracle.mjs';
import {proveIndependentNativeInkGroup} from '../src/pdf-native-owned-group.mjs';

const sha=x=>createHash('sha256').update(x).digest('hex');
const requiredScales=[1,1.8,2.7,4,5],sourceRect=[9,9,22,17];
async function make(kind,moveNeighbor=false){
 const pdf=await PDFDocument.create(),p=pdf.addPage([50,38]);
 pdf.setTitle(kind);
 if(kind==='source'||kind==='owned')p.drawRectangle({x:10,y:10,width:10,height:5,color:rgb(0,0,.8)});
 if(kind!=='owned')p.drawRectangle({x:moveNeighbor?31:30,y:23,width:9,height:5,color:rgb(0,0,0)});
 return pdf.save({useObjectStreams:false});
}
test('separately reopened, independently prepared four PDF rasters agree at every required scale',async t=>{
 let c;try{c=await import('@napi-rs/canvas');}catch{t.skip('PDF.js installed without the optional native test canvas');return;}
 const {getDocument}=await import('pdfjs-dist/legacy/build/pdf.mjs');
 const [source,owned,omitted,retained]=await Promise.all(['source','owned','omitted','retained'].map(k=>make(k)));
 const active=new Set();
 function open(data){
  const task=getDocument({data});active.add(task);
  return {promise:task.promise,async destroy(){active.delete(task);return task.destroy();}};
 }
 const input={source,owned,omitted,retained,binding:{sourceSha:sha(source),draftSha:sha(omitted),pageNumber:1},
  sourceRect,requiredScales,open,createCanvas:c.createCanvas};
 const approved=[];
 for await(const layer of reopenPdfInkPlanes(input))approved.push(proveIndependentNativeInkGroup(layer));
 assert.equal(approved.length,5);
 assert.ok(approved.every(p=>p?.changed>0&&p.retained>0));
 assert.equal(active.size,0);
 const wrong=await make('false-omitted',true);
 for await(const _ of reopenPdfInkPlanes({...input,omitted:wrong,binding:{...input.binding,draftSha:sha(wrong)}}))
  assert.fail('shifted foreign ink in the independently reopened omission must fail before supplying a proof layer');
 assert.equal(active.size,0);
 for await(const _ of reopenPdfInkPlanes({...input,owned:retained}))assert.fail('duplicate reference files may not be substituted');
 assert.equal(active.size,0);
});
