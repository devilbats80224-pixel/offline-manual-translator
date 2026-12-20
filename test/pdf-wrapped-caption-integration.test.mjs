import assert from 'node:assert/strict';
import test from 'node:test';
import {PDFDocument,PDFName,PDFOperator,PDFArray,PDFRawStream,decodePDFRawStream,StandardFonts,beginText,endText,showText,
 setTextMatrix,setFontAndSize,moveText,rectangle,fill,setFillingRgbColor} from 'pdf-lib';
import {createCanvas} from '@napi-rs/canvas';
import {readFileSync,writeFileSync,mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {execFileSync} from 'node:child_process';
import {registerHooks} from 'node:module';

const hooks=registerHooks({load(url,c,next){
 if(url.includes('/pdfjs-dist/wasm/')&&url.endsWith('.wasm'))return {shortCircuit:true,format:'module',source:'export default Uint8Array.from(Buffer.from('+JSON.stringify(readFileSync(new URL(url)).toString('base64'))+',"base64"))'};
 return next(url,c);
}});
const {openLayout,pipePDF}=await import('../src/layout.mjs');
const {wrappedNativeCaptionDraft}=await import('../src/pdf-wrapped-native-caption.mjs');
const {pdfjs}=await import('../src/read.mjs');
hooks.deregister();

async function fixture(){
 const pdf=await PDFDocument.create(),page=pdf.addPage([575,480]);
 const regular=await pdf.embedFont(StandardFonts.Helvetica),strong=await pdf.embedFont(StandardFonts.HelveticaBold);
 const r=page.node.newFontDictionary('Reg',regular.ref),s=page.node.newFontDictionary('Bold',strong.ref);
 const begin=(name,id)=>PDFOperator.of('BDC',[PDFName.of(name),pdf.context.obj({MCID:id})]);
 const end=()=>PDFOperator.of('EMC',[]);
 const x=242,y=300,h=10,prefix='Fig 12b';
 const pw=strong.widthOfTextAtSize(prefix,h),bodyOffset=strong.widthOfTextAtSize('CLEANED',h)/h+.5;
 page.drawText('Fig 12a: DIRTY actuator piston',{font:regular,size:h,x:31,y});
 page.drawText('Following row',{font:regular,size:h,x:242,y:y-27});
 page.pushOperators(setFillingRgbColor(0,0,0),setFontAndSize(s,1),
  beginText(),begin('Span',1),setTextMatrix(h,0,0,h,x,y),showText(strong.encodeText(prefix)),end(),endText(),
  rectangle(x,y-1.68,pw,1),fill(),
  beginText(),begin('P',2),setTextMatrix(h,0,0,h,x+pw,y),
  showText(strong.encodeText(': ')),moveText(1.15,0),showText(strong.encodeText('CLEANED')),
  setFontAndSize(r,1),moveText(bodyOffset,0),showText(regular.encodeText(' actuator')),
  moveText(-(pw/h+1.15+bodyOffset),-1.2),showText(regular.encodeText('piston')),end(),endText());
 return pdf.save();
}
function browserCanvas(w,h){
 const c=createCanvas(w,h);
 c.toBlob=(callback)=>callback(new Blob([c.toBuffer('image/png')],{type:'image/png'}));
 return c;
}

// Independent acceptance oracle for the generated fixture only: remove the
// five known literal caption draws from a copy, leaving all geometry, styling,
// rules and the app export stamp unchanged. Both files must look identical in
// PDFKit; a sparse PDF.js footprint can leave mismatched native glyph edges.
async function pdfKitCaptionKnockout(actual){
 const d=await PDFDocument.load(actual),node=d.getPage(0).node;
 const contents=node.Contents();
 assert.ok(contents instanceof PDFArray);
 let removed=0;
 const glyphs=new Set(['Fig 12b',': ','CLEANED',' actuator','piston'].map(t=>Buffer.from(t,'ascii').toString('hex').toUpperCase()));
 for(let i=0;i<contents.size();i++){
  const stream=d.context.lookup(contents.get(i));
  if(!(stream instanceof PDFRawStream))continue;
  const before=Buffer.from(decodePDFRawStream(stream).decode()).toString('latin1');
  const after=before.replace(/<([0-9a-f]+)> Tj/giu,(op,hex)=>{
   if(!glyphs.has(hex.toUpperCase()))return op;
   removed++;return '<> Tj';
  });
  if(before!==after)contents.set(i,d.context.register(d.context.flateStream(Buffer.from(after,'latin1'))));
 }
 assert.equal(removed,5,'oracle only removes this fixture’s five literal caption glyph runs');
 const control=await d.save(),tmp=mkdtempSync(join(tmpdir(),'caption-pdfkit-'));
 try{
  const write=(name,data)=>{const file=join(tmp,name);writeFileSync(file,data);return file;};
  const a=write('app-export.pdf',Buffer.from(actual)),b=write('fixture-without-old-caption.pdf',control);
  const swift=write('compare.swift',`
import Foundation
import AppKit
import PDFKit
func pixels(_ path: String, _ scale: CGFloat) -> Data {
 let doc = PDFDocument(url: URL(fileURLWithPath:path))!
 let page = doc.page(at:0)!
 let bounds = page.bounds(for:.mediaBox)
 let w = Int(ceil(bounds.width*scale)), h = Int(ceil(bounds.height*scale))
 let c = CGContext(data:nil,width:w,height:h,bitsPerComponent:8,bytesPerRow:0,space:CGColorSpaceCreateDeviceRGB(),bitmapInfo:CGImageAlphaInfo.premultipliedLast.rawValue)!
 c.setFillColor(NSColor.white.cgColor)
 c.fill(CGRect(x:0,y:0,width:w,height:h))
 c.scaleBy(x:scale,y:scale)
 page.draw(with:.mediaBox,to:c)
 return Data(bytes:c.data!,count:c.bytesPerRow*h)
}
for scale: CGFloat in [1.25,2.75,3.0] {
 let a = pixels(CommandLine.arguments[1],scale), b = pixels(CommandLine.arguments[2],scale)
 let changed = zip(a,b).filter{$0 != $1}.count
 print(changed)
}
`);
  const changed=execFileSync('swift',[swift,a,b],{encoding:'utf8',timeout:30000}).trim().split('\n').map(Number);
  assert.deepEqual(changed,[0,0,0],'PDFKit must not show any of the five old native glyph runs at independent zooms');
 }finally{rmSync(tmp,{recursive:true,force:true});}
}
test('shared layout: only a proved wrapped source publishes two slots atomically in direct and export',async()=>{
 const bytes=await fixture();
 const saved={document:globalThis.document,window:globalThis.window};
 globalThis.document={createElement(tag){assert.equal(tag,'canvas');return browserCanvas(1,1);}};
 globalThis.window={document:globalThis.document,requestAnimationFrame:setImmediate,cancelAnimationFrame:clearImmediate};
 try{
  const d=await openLayout(new File([bytes],'synthetic-wrapped-caption.pdf'),null,{allowOcr:true});
  const units=d.sections[0].units,c=units.find(u=>u.verifiedWrappedCaption);
  assert.ok(c,'the native caption must be recovered by application extraction');
  assert.ok(units.some(u=>u.orig==='Fig 12a: DIRTY actuator piston'));
  assert.ok(units.some(u=>u.orig==='Following row'));
  const target=wrappedNativeCaptionDraft(c).text;
  assert.equal(target,'圖 12b：清潔後的致動器活塞');
  const surfaces=[browserCanvas(1,1),browserCanvas(1,1)];
  c.put(target.replace('12b','12c'));
  const rejected=await d.export([],[],1,surfaces);
  assert.ok(rejected.overflow.some(x=>x.source===c.orig));
  assert.ok(!rejected.nativeRegion.placements.some(x=>x.source===c.orig));
  c.put(target);
  const direct=await d.export([],[],1,surfaces);
  const placed=direct.nativeRegion.placements.find(x=>x.translation===target);
  assert.equal(placed?.boxes.length,2);
  const [a,b]=surfaces,original=a.getContext('2d').getImageData(0,0,a.width,a.height).data,painted=b.getContext('2d').getImageData(0,0,b.width,b.height).data;
  const changes=[0,0];let outside=0;
  for(let y=0;y<a.height;y++)for(let x=0;x<a.width;x++){
   const i=(y*a.width+x)*4;
   if([0,1,2,3].every(k=>original[i+k]===painted[i+k]))continue;
   const r=placed.boxes.findIndex(([l,t,r,b])=>x>=l-1&&y>=t-1&&x<r+1&&y<b+1);
   if(r<0)outside++;else changes[r]++;
  }
  assert.equal(outside,0);assert.ok(changes.every(n=>n>10));
  const output=await d.export();
  assert.ok(output.layout.some(x=>x.state==='verified-wrapped-native-figure-caption'&&x.translation===target));
  assert.ok(!output.overflow.some(x=>x.source===c.orig));
  const exportedBytes=await output.blob.arrayBuffer();
  if(process.platform==='darwin')await pdfKitCaptionKnockout(exportedBytes);
  const reopened=pdfjs.getDocument({...pipePDF(),data:new Uint8Array(exportedBytes)});
  try{
    const page=await (await reopened.promise).getPage(1),vp=page.getViewport({scale:1});
    const c=browserCanvas(vp.width,vp.height);
    await page.render({canvas:c,viewport:vp,background:'white'}).promise;
    const {items}=await page.getTextContent();
    assert.ok(items.some(r=>r.str==='Following row'));
    assert.ok(items.some(r=>r.str==='Fig 12a: DIRTY actuator piston'));
    const {fnArray}=await page.getOperatorList();
    assert.ok(fnArray.includes(pdfjs.OPS.paintImageXObject),'export contains the verified visible composite');
  }finally{await reopened.destroy();}
 }finally{Object.assign(globalThis,saved);}
});
