import test from 'node:test';import assert from 'node:assert/strict';
import {candidateInterleavedSupplyReads,recoverInterleavedSupplyReads} from '../src/pdf-interleaved-supply-rows.mjs';
import {nativeRepeatedBomGlyphs} from '../src/pdf-interleaved-bom.mjs';
const run=(str,x,y,width,height=12,fontName='f')=>({str,transform:[height,0,0,height,x,y],width,height,fontName});
function row(y,id='HT1234'){
 const runs=[run('•',10,y,4,12,'bullet'),run('(1',25,y,10),run('1) '+id,30,y,55),run('UltraSOLV',88,y,48),run('®',136,y+5,7,8),run('Sponge',146,y,36)];
 return {runs,witnesses:[{font:'f',char:'1',x:30,y,size:12,width:5,operatorIndices:[y,y+1]}]};
}
const interleave=(a,b)=>a.runs.flatMap((v,i)=>[v,b.runs[i]]);
test('actual A/B/A/B and repeated native glyph evidence are required for each source row; separated columns are not swallowed',()=>{
 const a=row(100),b=row(86),stream=interleave(a,b),w=[...a.witnesses,...b.witnesses];
 const out=recoverInterleavedSupplyReads(stream,w);assert.equal(out.length,2);assert.equal(out[0].text,'• (1) HT1234 UltraSOLV® Sponge');assert.equal(out[0].kind,'source-only-supply');
 assert.equal(recoverInterleavedSupplyReads([...a.runs,...b.runs],w).length,0,'independent non-interleaved rows do not need reconstruction');
 assert.equal(recoverInterleavedSupplyReads(stream,w.slice(0,1)).length,0,'no inferred duplicate for second row');
 assert.equal(recoverInterleavedSupplyReads([...stream,run('Unrelated adjacent column',250,100,130)],w).length,2);
 assert.equal(recoverInterleavedSupplyReads([...stream,run('Near foreign column',185,100,100)],w).length,0,'near foreign column must not be absorbed into source grammar');
 assert.equal(candidateInterleavedSupplyReads([...a.runs,run('™',136,105,7,8)],a.witnesses).length,0,'distinct coincident trademark makes ownership uncertain');
});
test('hyphen duplicate is an opt-in witness for exact printed SKU, old graded proof unchanged',()=>{
 const ops={setFont:1,setTextMatrix:2,showText:3};const argsArray=[['f',1],[[12,0,0,12,90,100]],[[{unicode:'-',width:400}]],[[12,0,0,12,90.04,100]],[[{unicode:'-',width:400}]]];
 const op={fnArray:[1,2,3,2,3],argsArray};assert.deepEqual(nativeRepeatedBomGlyphs(op,ops),[]);const proof=nativeRepeatedBomGlyphs(op,ops,{allowHyphen:true});assert.equal(proof.length,1);assert.equal(proof[0].char,'-');assert.deepEqual(proof[0].operatorIndices,[2,4]);
});

test('source-recovered counted consumables are complete deterministic Chinese and exact saved reading',async()=>{
 const {renderText,verifySavedProcedure}=await import('../src/core.mjs');const {translationIssues}=await import('../src/translation-quality.mjs');
 const rows=[['• (1) HT4754 UltraSOLV® Sponge',/HT4754 UltraSOLV® 無塵清潔海綿/],['• (1) FT901 ErgoSCRUB® w/hook',/FT901 ErgoSCRUB®.*掛鉤/],['• (1) HT1790-5 UltraSOLV® Foam Swab',/HT1790-5 UltraSOLV® 無塵泡棉棉棒/],['• (5) HT4790-5 UltraSOLV® Foam Wipers',/HT4790-5 UltraSOLV® 無塵泡棉擦拭布/],['• (1) HT5790S-25 MiraWIPES®',/HT5790S-25 MiraWIPES® 高纖無塵布/]];
 for(const [source,p]of rows){const ctx={maintenanceContext:true,nativePageLines:rows.map(x=>x[0])},r=await renderText(source,new Map(),()=>assert.fail('unexpected model'),ctx);assert.match(r.text,p);assert.deepEqual(translationIssues(source,r.text,true),[]);assert.equal(await verifySavedProcedure(source,r.text,new Map(),ctx),true);}
});


test('real PDF intake recovers only physically witnessed supplies and preserves source-only paint hold',async()=>{
 const {registerHooks}=await import('node:module');
 const {readFileSync}=await import('node:fs');
 const hooks=registerHooks({load(url,context,next){
  if(url.endsWith('.wasm')&&url.includes('/pdfjs-dist/wasm/'))return {shortCircuit:true,format:'module',source:'export default Uint8Array.from(Buffer.from('+JSON.stringify(readFileSync(new URL(url)).toString('base64'))+',"base64"))'};
  return next(url,context);
 }});
 const {openLayout}=await import('../src/layout.mjs');hooks.deregister();
 const {PDFDocument,StandardFonts}=await import('pdf-lib');
 async function fixture(missing){
  const d=await PDFDocument.create(),page=d.addPage([612,792]),font=await d.embedFont(StandardFonts.Helvetica),size=12,w=s=>font.widthOfTextAtSize(s,size);
  const draw=(text,x,y)=>page.drawText(text,{font,size,x,y});
  const rows=[{y:560,qty:'1',id:'HT1234'},{y:545,qty:'5',id:'HT5678'}];
  for(const r of rows){draw('•',50,r.y);draw('(',70,r.y);draw(r.qty,70+w('('),r.y);}
  for(const [i,r] of rows.entries())draw(r.qty+') '+r.id,70+w('(')+(missing&&i===1?1.3:0),r.y);
  for(const r of rows)draw('UltraSOLV',70+w('('+r.qty+') '+r.id+' '),r.y);
  for(const r of rows){const x=70+w('('+r.qty+') '+r.id+' UltraSOLV');page.drawText('®',{font,size:8,x,y:r.y+5});draw('Sponge',x+font.widthOfTextAtSize('®',8)+3,r.y);}
  draw('Independent adjacent note',450,560);
  return new File([await d.save()],'synthetic-supply.pdf');
 }
 const d=await openLayout(await fixture(false));const rows=d.sections[0].units.filter(u=>u.boxes.some(b=>b.recoveredSupply));
 assert.deepEqual(rows.map(u=>u.text),['• (1) HT1234 UltraSOLV® Sponge','• (5) HT5678 UltraSOLV® Sponge']);
 assert.equal(new Set(rows.flatMap(u=>u.boxes[0].proof.sourceItemIndices)).size,rows.reduce((n,u)=>n+u.boxes[0].proof.sourceItemIndices.length,0));
 assert.ok(rows.every(u=>u.boxes.length===1&&u.boxes[0].noOverlay&&!u.boxes[0].recoveredBom));
 assert.ok(d.sections[0].units.some(u=>u.text.includes('Independent adjacent note')));
 const held=await openLayout(await fixture(true));assert.ok(held.sections[0].units.every(u=>u.boxes.every(b=>!b.recoveredSupply)));
});
