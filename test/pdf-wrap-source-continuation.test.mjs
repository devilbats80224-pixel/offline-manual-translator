import {test} from 'node:test';
import assert from 'node:assert/strict';
import {PDFDocument, StandardFonts} from 'pdf-lib';
import {registerHooks} from 'node:module';
import {readFileSync} from 'node:fs';
const hooks=registerHooks({load(url,context,next){
 if(url.endsWith('.wasm')&&url.includes('/pdfjs-dist/wasm/')){
  return {shortCircuit:true,format:'module',source:'export default Uint8Array.from(Buffer.from('+JSON.stringify(readFileSync(new URL(url)).toString('base64'))+',"base64"))'};
 }
 return next(url,context);
}});
const {openLayout}=await import('../src/layout.mjs');
hooks.deregister();

const x=72, y=682, dy=15.9;
async function extract(lines){
 const pdf=await PDFDocument.create(), page=pdf.addPage([630,760]);
 const font=await pdf.embedFont(StandardFonts.Helvetica);
 for(const [i,entry] of lines.entries()){
  const [text,dx=0,size=12]=typeof entry==='string'?[entry]:entry;
  page.drawText(text,{x:x+dx,y:y-i*dy,size,font});
 }
 const bytes=await pdf.save();
 const model=await openLayout(new File([bytes],'synthetic-source-lines.pdf'));
 return model.sections[0].units;
}
const sentence=(begin,end,units)=>units.find(u=>u.text.includes(begin)&&u.text.endsWith(end));

test('a grammatical continuation after the normal six-box limit is read in one unit',async()=>{
 const lines=[
  'This paragraph describes an independent mock equipment control process',
  'and identifies the operator interface checkpoints during maintenance',
  'using verified measurements and preserving the original tool state',
  'while the operator confirms that work can proceed without interruption',
  'after the agreed preliminary actions and equipment checks are complete',
  'and records basic operating observations for the current run. It is recommended that',
  'transparent mode be enabled only while a test layer is above 2 um.',
 ];
 const units=await extract(lines), joined=sentence(lines[0],'above 2 um.',units);
 assert.ok(joined,JSON.stringify(units.map(u=>({t:u.text,boxes:u.boxes.map(b=>[b.x,b.y,b.w,b.h])}))));
 assert.equal(joined.boxes.length,7);
 assert.deepEqual(joined.boxes.map(b=>b.y),lines.map((_,i)=>y-i*dy));
 assert.equal(units.length,1);
});

test('a short terminal noun belongs with the physically adjacent open determiner',async()=>{
 const before='Keep the calibrated tip near the bench and put the cover behind the';
 const units=await extract([before,'fold.']);
 assert.deepEqual(units.map(u=>u.text),[before+' fold.']);
 assert.equal(units[0].boxes.length,2);
});

test('an indented wrap stays in its numbered instruction, retaining bound and unit',async()=>{
 const before='1. Once the scan recipe and position have been set, verify that the scan';
 const after="path won't pass over any vertical steps higher than 440 um.";
 const units=await extract([before,[after,18,11.6]]);
 assert.deepEqual(units.map(u=>u.text),[before+' '+after]);
 assert.deepEqual(units[0].boxes.map(b=>b.x),[72,90]);
});

test('do not regroup a section boundary, new list item or other column',async()=>{
 const units=await extract(['Keep the following tools near the','NOTE: Verify labels first.', 'A second list needs the', ['independent entry.',150], 'Choose only the', '2. Begin setup.']);
 assert.equal(units.length,6);
 assert.ok(units.every(u=>u.boxes.length===1));
});

test('a centered purpose paragraph carries the governing elimination verb to its narrower reagent continuation',async()=>{
 const pdf=await PDFDocument.create(), page=pdf.addPage([640,760]);
 const font=await pdf.embedFont(StandardFonts.Helvetica);
 const lines=[
   'To effectively PM the AMAT ENDURA® CVD / PVD Lid in a timely manner,',
   'while improving particle performance and eliminating',
   'the use of H2O2.',
 ];
 for(const [i,text] of lines.entries())page.drawText(text,{x:320-font.widthOfTextAtSize(text,12)/2,y:680-14*i,size:12,font});
 const model=await openLayout(new File([await pdf.save()],'synthetic-purpose.pdf'));
 assert.ok(model.sections[0].units.some(u=>/eliminating the use of H2O2\./u.test(u.text)&&u.boxes.length>=2));
});

test('a centered chemical-use continuation is not inferred across columns or intervening headings',async()=>{
 const before='The change improves cleaning throughput while eliminating';
 const tail='The use of H2O2 will be recorded.';
 const units=await extract([before,[tail,300],'The setup reduces processing delay while eliminating','CAUTION: Verify available materials.']);
 assert.equal(units.length,4);
});

test('the narrow exception cannot join a reagent line that extends into a right-hand column',async()=>{
 const {isPdfEliminationContinuation}=await import('../src/pdf-grouping.mjs');
 const box=(text,x,y,w)=>({text,x,y,w,h:12,styleRuns:[{fontName:'body'}]});
 const initial=box('While improving particle performance and eliminating',84,415,426);
 const tail='The use of H2O2, and reducing the amount of waste generated during operation.';
 assert.equal(isPdfEliminationContinuation(initial,box(tail,84,402,540)),false);
 assert.equal(isPdfEliminationContinuation(initial,box(tail,82,402,429)),true);
 assert.equal(isPdfEliminationContinuation(initial,box(tail,148,402,298)),true);
});

test('the generic paragraph fallback also leaves a cross-column reagent line separate',async()=>{
 const pdf=await PDFDocument.create(), page=pdf.addPage([900,760]);
 const font=await pdf.embedFont(StandardFonts.Helvetica);
 const first='While improving particle performance and eliminating';
 const tail='The use of H2O2, and reducing the amount of waste generated during operation.';
 page.drawText(first,{x:80,y:680,size:12,font});
 page.drawText(tail,{x:80,y:666,size:12,font});
 const model=await openLayout(new File([await pdf.save()],'synthetic-column-boundary.pdf'));
 assert.deepEqual(model.sections[0].units.map(u=>u.text),[first,tail]);
});

test('a parts table without bullet glyphs keeps each printed quantity and identifier in its own source row',async()=>{
 const entries=[
  '(1) PK310-R Diamond ScrubPAD, 420 Grit',
  '(2) BL415-3 Diamond ScrubBELT, 560 Grit',
  '(1) PEN-27 ScrubWRIGHT pen',
  '(1) US203-L UltraSOLV Sponge',
  '(3) WP171-A MiraWIPES (12 MiraWIPES)',
  '(1) AN-ZX22 Documentation Application Note',
 ];
 const units=await extract(entries);
 assert.deepEqual(units.map(({text,boxes})=>[text,boxes.length]),entries.map(text=>[text,1]));
});

test('a wrapped description stays with its own part row while the next numbered SKU remains separate',async()=>{
 const entries=['(1) PK310-R Fresh protective polishing pads with','a protective envelope for individual storage','(2) BL415-3 Replacement abrasive consumable'];
 const units=await extract(entries);
 assert.deepEqual(units.map(({text,boxes})=>[text,boxes.length]),[[entries[0]+' '+entries[1],2],[entries[2],1]]);
 const plain=await extract(['Open the maintenance panel and inspect the','approved indications before continuing to the next step']);
 assert.equal(plain.length,1);
});
