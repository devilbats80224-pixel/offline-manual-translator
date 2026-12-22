import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {PDFDocument,StandardFonts} from 'pdf-lib';
import {getDocument,OPS} from 'pdfjs-dist/legacy/build/pdf.mjs';
import {attestPdfJsSplitRow} from '../src/native-split-row-pdfjs-adapter.mjs';

const expectedHeading='TOOL RECOVERY:';
const spans=['Follow applicable','tool recovery','instructions from the manufacturer.'];
const expectedRow=spans.join(' ');
const open=(data)=>getDocument({data,disableFontFace:true,isEvalSupported:false,useWorkerFetch:false});
const digest=b=>createHash('sha256').update(b).digest('hex');
async function make(option){
 const d=await PDFDocument.create(),p=d.addPage([612,792]),font=await d.embedFont(StandardFonts.Helvetica), bold=await d.embedFont(StandardFonts.HelveticaBold);
 const draw=(t,x,y,size=12)=>p.drawText(t,{x,y,size,font});
 draw('Prior numbered block',120,610);
 draw(expectedHeading,53,566,14);
 let x=89;
 for(const [i,t] of spans.entries()){
  const partFont=i===1?bold:font;
  p.drawText(t,{x,y:option==='wrap'&&i===1?520:536,size:12,font:partFont});
  x+=partFont.widthOfTextAtSize(t,12)+4;
 }
 if(option==='column')draw('Adjacent content',460,536);
 if(option==='graphics')p.drawRectangle({x:100,y:532,width:20,height:12});
 return d.save();
}
test('real generated PDF.js row admits one complete same-page witness only',async()=>{
 const source=await make(),sourceSha=digest(source);
 const r=await attestPdfJsSplitRow({source,sourceSha,pageNumber:1,expectedHeading,expectedRow,open,OPS});
 assert.equal(r?.source,expectedRow);
 assert.equal(r?.sourceSha,sourceSha);
 assert.equal(r?.page,1);
 assert.equal(r?.promotion,false);
});
test('real generated PDFs reject wrapped or competing layout, graphics and mismatched identity',async()=>{
 for(const option of ['wrap','column','graphics']){
  const source=await make(option);
  assert.equal(await attestPdfJsSplitRow({source,sourceSha:digest(source),pageNumber:1,expectedHeading,expectedRow,open,OPS}),null,option);
 }
 const source=await make();
 const common={source,sourceSha:digest(source),pageNumber:1,expectedHeading,expectedRow,open,OPS};
 assert.equal(await attestPdfJsSplitRow({...common,sourceSha:'a'.repeat(64)}),null);
 assert.equal(await attestPdfJsSplitRow({...common,pageNumber:2}),null);
 assert.equal(await attestPdfJsSplitRow({...common,signal:AbortSignal.abort()}),null);
});
test('abort after opening stops the actual PDF.js task and finalizes exactly once',async()=>{
 const source=await make(),controller=new AbortController();
 let closes=0;
 const r=await attestPdfJsSplitRow({source,sourceSha:digest(source),pageNumber:1,expectedHeading,expectedRow,
  OPS,signal:controller.signal,open(data){
   const real=open(data);
   return {promise:real.promise.then(d=>({numPages:d.numPages,async getPage(n){
    const page=await d.getPage(n);controller.abort();return page;
   }})),destroy(){closes++;return real.destroy();}};
  }});
 assert.equal(r,null);
 assert.equal(closes,1);
});
