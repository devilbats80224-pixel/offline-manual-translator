import test from 'node:test';
import assert from 'node:assert/strict';
import {extractNativePdfPageText,readNativeRecoveredLegacyOwnerMap,readNativeAuthoredProseUnit} from '../src/native-page-text.mjs';
import {nativeOwnedLineIndicesForPage} from '../src/native-item-ownership.mjs';
const line=(str,x,y,w,font='caption',eol=true,h=10.02)=>({str,dir:'ltr',transform:[h,0,0,h,x,y],width:w,height:h,fontName:font,hasEOL:eol});
const page=async items=>(await extractNativePdfPageText({pg:{rotate:0},raw:{items},view:{rotation:0},p:1,OPS:{}})).section;
test('exact observed compact caption tails become one source-owned row without swallowing independent numeric labels',async()=>{
 // Two actual source editions had these adjacent coordinates/font identities;
 // surrounding test rows are independent controls, not a reconstructed PDF.
 const cases=[
  {heading:'LAM 9600 METAL ETCH WET-STRIP PM PROCEDURE (CONT’D):',prefix:'Fig 22a: Current fab wiper after completely wiping LAM',tail:'9600',x:50.399604,y:212.698872,width:25.46082,dy:12.060072,font:'g_d0_f15'},
  {heading:'WxP cleaning procedure',prefix:'Fig 4: Dampened UltraSOLV® Sponge wiping off deposition from WxP chamber',tail:'wall',x:73.61955,y:188.099808,width:19.661244,dy:12.120192,font:'g_d1_f11'}
 ];
 for(const c of cases){
  const raw={items:[line(c.heading,50,700,332,'heading'),line(c.prefix,c.x,c.y,151,c.font),line(c.tail,c.x,c.y-c.dy,c.width,c.font,false),line('Independent caption',420,253,80,'heading')]};
  const {section}=await extractNativePdfPageText({pg:{rotate:0},raw,view:{rotation:0},p:1,OPS:{}});
  const i=section.units.findIndex(u=>u.text===c.prefix+' '+c.tail);assert.ok(i>=0,c.prefix);
  assert.deepEqual(nativeOwnedLineIndicesForPage(section,i,raw),[[1],[2]]);
  assert.equal(readNativeAuthoredProseUnit(section,section.units[i]).current(),true);
  const legacy=readNativeRecoveredLegacyOwnerMap(raw,section);assert.ok(legacy.current());assert.equal(legacy.legacy.units[1].text,c.prefix);assert.equal(legacy.map([1]),null);
  assert.deepEqual(legacy.map([legacy.legacy.units.length-1]),[section.units.length-1]);
  for(const change of [r=>r[2].transform[4]+=20,r=>r[2].transform[5]-=20,r=>r[2].fontName='foreign',r=>r.splice(2,0,line('Other owner',420,253,60,'foreign')),r=>r[1].str='Standalone location '+c.prefix]){
   const r=structuredClone(raw.items);change(r);assert.equal((await page(r)).units.some(u=>u.text===c.prefix+' '+c.tail),false);
  }
  if(c.tail==='9600'){const r=structuredClone(raw.items);r[0].str='General equipment maintenance procedure';assert.equal((await page(r)).units.some(u=>u.text===c.prefix+' '+c.tail),false);}
 }
});

test('actual centered maintenance statement particle defects compound must stay one authored owner',async()=>{
 const prefix='THE USE OF HT5790S MIRAWIPES® DURING FINAL WIPE PORTION OF PROCEDURE IS A CRITICAL STEP TO EFFECTIVELY REMOVING PARTICLE',tail='DEFECTS';
 const items=[line(prefix,98.76089964,460.07959884,413.04749382,'g_d0_f7',true,11.2898),line(tail,280.08073254,447.83919768,50.50379132,'g_d0_f7',true,11.2898),line('Unrelated heading',54,300,80,'other')];
 assert.equal((await page(items)).units[0].text,prefix+' '+tail);
 for(const change of [r=>r[1].transform[4]+=25,r=>r[1].fontName='foreign',r=>r[0].str=r[0].str.replace('REMOVING','MEASURING'),r=>r[1].str='LEVELS']){
  const r=structuredClone(items);change(r);assert.equal((await page(r)).units[0].boxes.length,1);
 }
});
