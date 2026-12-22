import {test} from 'node:test';
import assert from 'node:assert/strict';
import {PDFDocument,StandardFonts} from 'pdf-lib';
import {registerHooks} from 'node:module';
import {readFileSync} from 'node:fs';
const hooks=registerHooks({load(url,context,next){
 if(url.endsWith('.wasm')&&url.includes('/pdfjs-dist/wasm/'))
  return {shortCircuit:true,format:'module',source:'export default Uint8Array.from(Buffer.from('+JSON.stringify(readFileSync(new URL(url)).toString('base64'))+',"base64"))'};
 return next(url,context);
}});
const {openLayout}=await import('../src/layout.mjs');
hooks.deregister();
import {verifiedRecoveryForPdfUnit} from '../src/native-unnumbered-recovery.mjs';

const parts=['Follow appropriate','tool recovery','guidelines as specified by LAM Research Corporation'];
const source=parts.join(' ');
async function make(option){
 const d=await PDFDocument.create(),p=d.addPage([612,792]),font=await d.embedFont(StandardFonts.Helvetica),bold=await d.embedFont(StandardFonts.HelveticaBold);
 const add=(s,x,y,size=12,f=font)=>p.drawText(s,{x,y,size,font:f});
 add('Step 14:',53,637);
 add('Clean the previous section.',115,608);
 add(option==='wrong-heading'?'TOOL STATUS:':'TOOL RECOVERY:',53,566,14,bold);
 if(option==='numbered')add('Step 15:',20,536);
 let x=89;
 for(const [i,t] of parts.entries()){
  const f=i===1?bold:font;
  add(t,x,option==='wrap'&&i===1?520:536,12,f);
  x+=f.widthOfTextAtSize(t,12)+4;
 }
 if(option==='column')add('Neighboring data',526,536,8);
 if(option==='graphics')p.drawRectangle({x:90,y:535,width:15,height:10});
 const bytes=await d.save();
 return openLayout({name:'synthetic-recovery.pdf',size:bytes.length,arrayBuffer:async()=>bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength)},
  undefined,{identify:true});
}
test('ordinary PDF layout binds exact unnumbered recovery, not copies or the previous step',async()=>{
 const d=await make(),s=d.sections[0],u=s.units.find(x=>x.text===source);
 assert.ok(u);
 const draft=verifiedRecoveryForPdfUnit(s,u,d.fileDigest);
 assert.equal(draft?.text,'請依照 LAM Research Corporation 所列的正確設備復機指引操作。');
 assert.equal(draft?.verifiedProcedure,true);
 assert.equal(verifiedRecoveryForPdfUnit({...s},u,d.fileDigest),null);
 assert.equal(verifiedRecoveryForPdfUnit(s,{...u},d.fileDigest),null);
 assert.equal(verifiedRecoveryForPdfUnit(s,u,'a'.repeat(64)),null);
 assert.equal(JSON.stringify(s).includes('headingIndex'),false);
});
test('ordinary layout does not promote unrelated, wrapped, numbered or conflicting rows',async()=>{
 for(const option of ['wrong-heading','wrap','numbered','column','graphics']){
  const d=await make(option),s=d.sections[0];
  assert.equal(s.units.some(u=>verifiedRecoveryForPdfUnit(s,u,d.fileDigest)),false,option);
 }
});
