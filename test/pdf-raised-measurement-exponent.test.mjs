import test from 'node:test';import assert from 'node:assert/strict';
import {registerHooks} from 'node:module';import {readFileSync} from 'node:fs';import {PDFDocument,StandardFonts} from 'pdf-lib';
import {isPdfRaisedUnitExponent,pdfRaisedUnitExponentText} from '../src/pdf-grouping.mjs';import {printedMeasurementConflict} from '../src/operation-bindings.mjs';import {renderText,verifySavedProcedure} from '../src/core.mjs';
const hook=registerHooks({load(url,ctx,next){if(!url.endsWith('.wasm'))return next(url,ctx);return {format:'module',source:'export default Uint8Array.from(atob('+JSON.stringify(readFileSync(new URL(url)).toString('base64'))+'),c=>c.charCodeAt(0))',shortCircuit:true};}});const {openLayout}=await import('../src/layout.mjs');hook.deregister();
const row=(str,x,y,width,height)=>({str,transform:[height,0,0,height,x,y],width,height,dir:'ltr'});
test('actual observed source geometry owns only raised measurement exponent',()=>{
 const base=row('40mJ/cm',274.438234361,164.039934384,44.118156872,11.9999952),sup=row('2',318.59987256,168.59993256,4.012259895,8.039996784);
 assert.equal(pdfRaisedUnitExponentText(base,sup),'²');assert.equal(pdfRaisedUnitExponentText(base,{...sup,str:'3'}),'³');
 for(const bad of [row('2',318.6,164.04,4,8),row('2',325,168.6,4,8),row('4',318.6,168.6,4,8),row('2',318.6,168.6,4,12)])assert.equal(isPdfRaisedUnitExponent(base,bad),false);
 assert.equal(isPdfRaisedUnitExponent({...base,str:'tray cm'},sup),false);assert.equal(isPdfRaisedUnitExponent({...base,width:NaN},sup),false);
 const src='Minimum energy is 40mJ/cm².';
 assert.equal(printedMeasurementConflict(src,'最低能量為 40mJ/cm²。'),false);
 for(const bad of ['40mJ/cm','40mJ/cm³','40mJ/mm²','40mJ/cm2','41mJ/cm²'])assert.equal(printedMeasurementConflict(src,'最低能量為 '+bad+'。'),true);
});
test('synthetic PDF native source extraction retains exponent and ordinary reading without raster or model',async()=>{
 const doc=await PDFDocument.create(),p=doc.addPage([612,792]),f=await doc.embedFont(StandardFonts.Helvetica);
 p.drawText('6.4.8 Under Process Data you may adjust exposure energy, focus and tilt settings. The',{x:40,y:650,size:12,font:f});
 const line='minimum energy is 40mJ/cm',x=40,y=635,w=f.widthOfTextAtSize(line,12);p.drawText(line,{x,y,size:12,font:f});p.drawText('2',{x:x+w+.05,y:y+4.56,size:8.04,font:f});p.drawText('.',{x:x+w+.05+f.widthOfTextAtSize('2',8.04),y,size:12,font:f});
 const negative='Other measurement 40mJ/cm',v=f.widthOfTextAtSize(negative,12);p.drawText(negative,{x:40,y:590,size:12,font:f});p.drawText('2',{x:40+v+.05,y:590,size:8.04,font:f});
 const d=await openLayout(new File([await doc.save()],'synthetic-raised-dose.pdf'));
 try{const lines=d.sections[0].units.map(u=>u.text);const source=lines.find(x=>x.includes('40mJ/cm²'));assert.ok(source,JSON.stringify(lines));assert.ok(lines.some(x=>x.includes('Other measurement')&&!x.includes('²')));assert.match(source,/6\.4\.8.*40mJ\/cm²\.$/u);const ctx={maintenanceContext:true,nativePageLines:lines};const r=await renderText(source,new Map(),()=>assert.fail('unexpected model'),ctx);assert.match(r.text,/40mJ\/cm²/);assert.equal(await verifySavedProcedure(source,r.text,new Map(),ctx),true);assert.equal(await verifySavedProcedure(source,r.text.replace('cm²','cm'),new Map(),ctx),false);}
 finally{await d.closeComparison();}
});
