import test from 'node:test';
import assert from 'node:assert/strict';
import {registerHooks} from 'node:module';
import {readFileSync} from 'node:fs';
import {PDFDocument,PDFName,StandardFonts} from 'pdf-lib';
import {parseGlossary,glossarySeed,renderText} from '../src/core.mjs';

const hook=registerHooks({load(url,context,next){
 if(!url.endsWith('.wasm'))return next(url,context);
 return {shortCircuit:true,format:'module',source:'export default Uint8Array.from(Buffer.from('+JSON.stringify(readFileSync(new URL(url)).toString('base64'))+',"base64"));'};
}});
const {openLayout}=await import('../src/layout.mjs');
hook.deregister();

async function oldGlyphPdf(){
 const d=await PDFDocument.create(),page=d.addPage([612,792]);
 const text=await d.embedFont(StandardFonts.Helvetica),bullet=await d.embedFont(StandardFonts.TimesRoman);
 const cmap=['/CIDInit /ProcSet findresource begin','12 dict begin','begincmap',
   '/CIDSystemInfo << /Registry (Adobe) /Ordering (UCS) /Supplement 0 >> def',
   '/CMapName /LegacyListBullet def','/CMapType 2 def',
   '1 begincodespacerange','<00> <FF>','endcodespacerange','1 beginbfchar',
   '<95> <0083>','endbfchar','endcmap','CMapName currentdict /CMap defineresource pop','end','end'].join('\n');
 const write=(value,x,y,font=text)=>page.drawText(value,{font,size:12,x,y});
 const rows=['(8) ZZ4790-5 UltraSOLV® Wipers (40 Wipers)',
   '(2) ZZ4540A-10 or ZZ4580D-10 400 Grit UltraSOLV® ScrubPAD',
   '(1) ZZ4754 UltraSOLV® Sponge','(2) ZZ174813PD ScrubTIP®','(1) ZZ173280 ScrubTIP®',
   '(2) ZZ179060 ScrubTIP®'];
 write('Consumables:',64,710);
 for(const [i,t] of rows.entries()){const y=688-i*17;write('•',64,y,bullet);write(t,73,y);}
 write('Neighbor (9) stays in its own column.',355,688);
 write('Reference text follows the supplies.',64,563);
 const raw=await PDFDocument.load(await d.save());
 raw.context.lookup(bullet.ref).set(PDFName.of('ToUnicode'),raw.context.register(raw.context.flateStream(cmap)));
 return {file:new File([await raw.save()],'synthetic-legacy-counted.pdf'),rows};
}

test('legacy PDF bullet physical lines each own their quantity, alternatives and description',async()=>{
 const {file,rows}=await oldGlyphPdf(),d=await openLayout(file);
 try{
  const original=d.sections[0].units;
  const physical=original.filter(u=>u.orig.startsWith('\u0083'));
  assert.equal(physical.length,6,JSON.stringify(original.map(u=>u.orig)));
  assert.deepEqual(physical.map(u=>u.orig.slice(1).trim()),rows);
  assert.ok(physical.every(x=>x.boxes.length===1));
  assert.equal(new Set(physical.map(u=>u.boxes[0].y)).size,6);
  assert.ok(original.some(u=>u.orig.startsWith('Neighbor (9)')));
  assert.ok(original.some(u=>u.orig==='Reference text follows the supplies.'));
  const terms=parseGlossary(glossarySeed);
  const out=[];
  for(const u of physical)out.push(await renderText(u.orig,terms,()=>assert.fail('typed BOM used inference')));
  assert.equal(out[0].text,'• (8) ZZ4790-5 UltraSOLV® 無塵泡棉擦拭片 (40 片)');
  assert.equal(out[1].text,'• (2) ZZ4540A-10 或 ZZ4580D-10 400 Grit UltraSOLV® ScrubPAD 研磨墊');
  assert.equal(out[2].text,'• (1) ZZ4754 UltraSOLV® 無塵清潔海綿');
  assert.equal(out[3].text,'• (2) ZZ174813PD ScrubTIP® 研磨頭');
 }finally{await d.closeComparison();}
});

test('only an exact native black ScrubTIP tail and raised mark may be isolated from a colored SKU',async()=>{
 const mod=await import('../src/pdf-style.mjs');
 const OPS=Object.fromEntries(['showText','endText','constructPath','beginText','setTextMatrix','setFillRGBColor','setCharSpacing','setWordSpacing'].map((k,i)=>[k,i+1]));
 const suffix=' ScrubTIP',at=[12,0,0,12,200,300];
 const neutralGlyph=s=>Array.from(s,unicode=>({unicode,width:500,isSpace:unicode===' '}));
 const glyphs=neutralGlyph(suffix),raised=[7.98,0,0,7.98,200+glyphs.length*6,305.5];
 const seq=['showText','endText','constructPath','beginText','setTextMatrix','setFillRGBColor','setCharSpacing','setWordSpacing','showText','setTextMatrix','setCharSpacing','setWordSpacing','showText'];
 const ops={fnArray:seq.map(k=>OPS[k]),argsArray:[[neutralGlyph('ZZ173280')],[],[],[],[at],['#000000'],[0],[0],[glyphs],[raised],[0],[0],[neutralGlyph('®')]]};
 const marks=[{box:[147,298.2,200,299],ink:'#0070c0',boundSku:{code:'ZZ173280',baseY:300},pathIndex:2}];
 const main={str:'(2) ZZ173280 ScrubTIP',transform:[12,0,0,12,124,300],width:raised[4]-124,height:12,fontName:'fake-font'};
 const sign={str:'®',transform:raised,width:7,height:7.98,fontName:'fake-font'};
 const source='\u0083 (2) ZZ173280 ScrubTIP®',zh='• (2) ZZ173280 ScrubTIP® 研磨頭',box={x:108,y:300,w:153,h:13.5};
 const font={isType3Font:false,vertical:false,fontMatrix:[.001,0,0,.001,0,0]};
 assert.equal(typeof mod.pdfNativeLegacyTipTail,'function');
 const call=(o=ops,m=marks,i=[main,sign],tr=zh)=>mod.pdfNativeLegacyTipTail(o,OPS,m,i,box,source,tr,font);
 const good=call();assert.deepEqual(good.operators,[8,12]);assert.ok(good.rect[0]>200);assert.equal(good.code,'ZZ173280');
 assert.equal(call(ops,marks,[main,sign,{...main,str:'Neighbor',transform:[12,0,0,12,229,300],width:18}]),null);
 assert.equal(call(ops,marks,[main,sign],zh.replace('(2)','(1)')),null);
 assert.equal(call({...ops,argsArray:ops.argsArray.map((r,i)=>i===5?['#0070c0']:r)}),null);
 assert.equal(call(ops,[...marks,...marks]),null);
 assert.equal(call(ops,marks,[main,{...sign,transform:[...raised.slice(0,4),raised[4]+1,raised[5]]}]),null);
});

test('legacy row parsing must not join unknown fragments or synthesize package arithmetic and alternatives',async()=>{
 const {readLegacyCountedBomRow,isNativeLegacyCountedBomBox}=await import('../src/pdf-legacy-counted-bom.mjs');
 const raw='\u0083 (2) ZZ4540A-10 or ZZ4580D-10 400 Grit UltraSOLV® ScrubPAD';
 const modeled={text:raw,x:100,y:220,h:13.5,w:355,styleRuns:[
  {text:'(2) ZZ4540A-10',x:118,y:220,w:108,fontName:'face'}, {text:'or ZZ4580D-10',x:226,y:220,w:120,fontName:'face'},
 ]};
 assert.equal(isNativeLegacyCountedBomBox(modeled),true);
 for(const item of [{...modeled,noOverlay:true},{...modeled,styleRuns:[]},{...modeled,styleRuns:[{...modeled.styleRuns[0],y:219}]},
  {...modeled,text:'Notes: '+raw},{...modeled,text:raw+' plus extra supplies'}])assert.equal(isNativeLegacyCountedBomBox(item),false);
 assert.equal(readLegacyCountedBomRow(raw.replace('ZZ4580D-10','ZZ4540A-10')),null);
 assert.equal(readLegacyCountedBomRow(raw.replace(' or ',' and ')),null);
 assert.equal(readLegacyCountedBomRow('\u0083 (8) ZZ4790-5 UltraSOLV® Wipers (40 Wipers)'),'• (8) ZZ4790-5 UltraSOLV® 無塵泡棉擦拭片 (40 片)');
 assert.equal(readLegacyCountedBomRow('\u0083 (8) ZZ4790-5 UltraSOLV® Sponge (40 Wipers)'),null);
 assert.equal(readLegacyCountedBomRow('\u0083 (8) ZZ4790-5 UltraSOLV® Wipers (40 Wipers) '+raw),null);
});

test('native alternative must prove both prefix rules and only change the black connective and named tail',async()=>{
 const {pdfNativeLegacyAlternatePad}=await import('../src/pdf-style.mjs');
 const OPS=Object.fromEntries(['showText','endText','constructPath','beginText','setTextMatrix','setFillRGBColor','setCharSpacing','setWordSpacing'].map((k,i)=>[k,i+1]));
 const fnArray=[],argsArray=[];
 const put=(n,...a)=>{fnArray.push(OPS[n]);argsArray.push(a);};
 const S=(s)=>Array.from(s,unicode=>({unicode,width:unicode===' '?310:500,isSpace:unicode===' '}));
 const row=(x,code,tail)=>{
  put('showText',S(code));put('endText');
  const index=fnArray.length;
  put('constructPath');put('beginText');put('setTextMatrix',[12,0,0,12,x,250]);put('setFillRGBColor','#000000');
  put('setCharSpacing',0);put('setWordSpacing',0);put('showText',S(tail));
  return index;
 };
 const left=185,otherStart=left+5*6+3*3.72,otherEnd=otherStart+55,secondText='-10  400 Grit UltraSOLV';
 const firstIndex=row(left,'ZZ4540A','-10  or '),secondIndex=row(otherEnd,'ZZ4580D',secondText);
 const secondAdvance=S(secondText).reduce((x,g)=>x+g.width*12/1000,0),brandAt=otherEnd+secondAdvance,lastAt=brandAt+9.9;
 put('setTextMatrix',[7.98,0,0,7.98,brandAt,255.5]);put('setCharSpacing',0);put('setWordSpacing',0);put('showText',S('®'));
 put('setTextMatrix',[12,0,0,12,lastAt,250]);put('setCharSpacing',0);put('setWordSpacing',0);put('showText',S('ScrubPAD  '));
 const marks=[{box:[left-48,248, left,249],ink:'#0070c0',boundSku:{code:'ZZ4540A',baseY:250},pathIndex:firstIndex},
  {box:[otherStart,248,otherEnd,249],ink:'#0070c0',boundSku:{code:'ZZ4580D',baseY:250},pathIndex:secondIndex}];
 const src='\u0083 (2) ZZ4540A-10 or ZZ4580D-10 400 Grit UltraSOLV® ScrubPAD',zh='• (2) ZZ4540A-10 或 ZZ4580D-10 400 Grit UltraSOLV® ScrubPAD 研磨墊';
 const box={x:108,y:250,w:lastAt+48-108,h:13.5},font={vertical:false,isType3Font:false,fontMatrix:[.001,0,0,.001,0,0]};
 const probe=(operators={fnArray,argsArray},r=marks,srcOverride=src,target=zh)=>pdfNativeLegacyAlternatePad(operators,OPS,r,box,srcOverride,target,font);
 const plan=probe();
 assert.deepEqual(plan?.tiles.map(t=>t.paint),['或','研磨墊']);
 assert.ok(plan.tiles[0].rect[0]>left+18&&plan.tiles[0].rect[2]<otherStart);
 assert.ok(plan.tiles[1].rect[0]>otherEnd+90);
 assert.equal(probe({fnArray,argsArray:argsArray.map((r,i)=>i===firstIndex+6?[S('-11  or ')]:r)}),null);
 assert.equal(probe({fnArray,argsArray:argsArray.map((r,i)=>i===secondIndex+3?['#0070c0']:r)}),null);
 assert.equal(probe(undefined,[...marks,marks[1]]),null);
 assert.equal(probe(undefined,[marks[0],{...marks[1],box:[otherStart-3,248,otherEnd,249]}]),null);
 assert.equal(probe(undefined,marks,src,zh.replace('或','與')),null);
});

test('legacy blue count, SKU, underline and Grit stay as native glyphs when only descriptors can be isolated',async()=>{
 const {pdfNativeLegacyDescriptiveTail,hasNativeLegacySkuInk}=await import('../src/pdf-style.mjs');
 const OPS=Object.fromEntries(['showText','endText','constructPath','beginText','setTextMatrix','setFillRGBColor','setCharSpacing','setWordSpacing'].map((k,i)=>[k,i+1]));
 const put=(n,...a)=>{fnArray.push(OPS[n]);argsArray.push(a);};
 const S=s=>Array.from(s,unicode=>({unicode,width:unicode===' '?310:500,isSpace:unicode===' '}));
 const span=s=>S(s).reduce((z,g)=>z+g.width*12/1000,0);
 const font={vertical:false,isType3Font:false,fontMatrix:[.001,0,0,.001,0,0]};
 let fnArray,argsArray;
 for(const old of [true,false]){
  fnArray=[];argsArray=[];
  const tail=' Wipers (40 Wipers)',start=190,mid=start+span('-5 UltraSOLV'),end=mid+9.9;
  put('showText',S('ZZ4790'));put('endText');const i=fnArray.length;put('constructPath');put('beginText');
  if(!old)put('setTextMatrix',[12,0,0,12,start,220]);
  put('setFillRGBColor','#000000');put('setCharSpacing',0);put('setWordSpacing',0);
  if(old)put('setTextMatrix',[12,0,0,12,start,220]);
  put('showText',S('-5 UltraSOLV'));
  if(!old)put('setTextMatrix',[7.98,0,0,7.98,mid,225.5]);
  put('setCharSpacing',0);put('setWordSpacing',0);
  if(old)put('setTextMatrix',[7.98,0,0,7.98,mid,225.5]);
  put('showText',S('®'));
  if(!old)put('setTextMatrix',[12,0,0,12,end,220]);
  put('setCharSpacing',0);put('setWordSpacing',0);
  if(old)put('setTextMatrix',[12,0,0,12,end,220]);
  put('showText',S(tail));
  const marks=[{box:[146,218,190,219],ink:'#0070c0',pathIndex:i}],box={x:108,y:220,w:end+span(tail)-108,h:13.5};
  const source='\u0083 (8) ZZ4790-5 UltraSOLV® Wipers (40 Wipers)',zh='• (8) ZZ4790-5 UltraSOLV® 無塵泡棉擦拭片 (40 片)';
  assert.equal(hasNativeLegacySkuInk(marks,box,source),true);
  const plan=(values=argsArray,m=marks,txt=zh)=>pdfNativeLegacyDescriptiveTail({fnArray,argsArray:values},OPS,m,box,source,txt,font);
  const result=plan();
  assert.deepEqual(result?.tiles.map(t=>t.paint),['擦拭片','片']);
  assert.ok(result.tiles[0].rect[0]>mid+5);
  const packageNumberAt=end+span(' Wipers (40');
  assert.ok(result.tiles[1].rect[0]>packageNumberAt);
  assert.equal(plan(argsArray,marks,zh.replace('40','320')),null);
  assert.equal(plan(argsArray,marks,zh.replace('(8)','(4)')),null);
  assert.equal(plan(argsArray,[{...marks[0],box:[146,240,190,241]}]),null);
  assert.equal(plan(argsArray.map((x,k)=>k===i+6?[S('-9 UltraSOLV')]:x)),null);
 }
});
