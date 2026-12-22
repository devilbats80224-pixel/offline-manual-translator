import test from 'node:test';
import assert from 'node:assert/strict';
import {renderText,parseGlossary,glossarySeed} from '../src/core.mjs';
import {readComparisonFigureCaption} from '../src/supply-labels.mjs';

const terms=parseGlossary(glossarySeed);
const body='Particles picked up using HT5790S MiraWIPES® after completely wiping with current fab wiper';
test('caption describes particles observed after a completed standard wipe, not a new instruction or percentage',async()=>{
 for(const [figure,source,zh] of [
  ['6b',body,'廠內原有的擦拭布擦完後，再用 HT5790S MiraWIPES® 高纖無塵布擦下的微粒。'],
  ['14b',body.replace('HT5790S MiraWIPES®','HT8792C-5 MiraWIPE™'),'廠內原有的擦拭布擦完後，再用 HT8792C-5 MiraWIPE™ 高纖無塵布擦下的微粒。'],
 ]){
   const r=await renderText('Fig '+figure+': '+source,terms,()=>assert.fail('exact programmatic caption tried inference'));
   assert.equal(r.text,'圖 '+figure+'：'+zh);
   assert.equal(r.review,false);
 }
 for(const wrong of [body.replace('after completely','before completely'),body.replace('completely wiping','lightly wiping'),body+' and removing 100% residue',body.replace('MiraWIPES®','MiraSWAB®'),body+' using IPA','Use HT5790S MiraWIPES® after wiping.'])
  assert.equal(readComparisonFigureCaption(wrong),null);
});

test('native caption tails retain the original figure heading, SKU glyph, and neighboring black operators',async()=>{
 const {planParticleCaptionNativeSku}=await import('../src/pdf-particle-caption.mjs');
 const names=['showText','setFillRGBColor','setCharSpacing','setWordSpacing','moveText','endText','constructPath','beginText','setTextMatrix'];
 const OPS=Object.fromEntries(names.map((x,i)=>[x,i+1])),fnArray=[],argsArray=[];
 const op=(key,...members)=>{fnArray.push(OPS[key]);argsArray.push(members);};
 const show=text=>op('showText',Array.from(text,unicode=>({unicode})));
 show('Fig 6b:');show('Particles picked');show('up using ');
 op('setFillRGBColor','#0070c0');op('setCharSpacing',0);op('setWordSpacing',0);op('moveText',4.65,0);const skuIndex=fnArray.length;show('HT5790S');
 op('endText');const markIndex=fnArray.length;op('constructPath');op('beginText');op('setFillRGBColor','#000000');op('setCharSpacing',0);op('setTextMatrix',[10,0,0,10,192,648]);show(' ');
 show('MiraWIPES');show('®');show('after');show('completely wiping with');show('current fab wiper');show('Neighboring surface label');
 const src='Fig 6b: '+body,zh='圖 6b：廠內原有的擦拭布擦完後，再用 HT5790S MiraWIPES® 高纖無塵布擦下的微粒。';
 const h=10,boxes=[
  {x:100,y:660,h,w:108,text:'Fig 6b: Particles picked',styleRuns:[{text:'Fig 6b:',x:100,y:660,w:36},{text:'Particles picked',x:140,y:660,w:68}]},
  {x:100,y:648,h,w:92,text:'up using HT5790S'},
  {x:100,y:636,h,w:95,text:'MiraWIPES® after'},
  {x:100,y:624,h,w:105,text:'completely wiping with'},
  {x:100,y:612,h,w:92,text:'current fab wiper'},
 ];
 const mark={box:[146.5,646.5,192,647.1],ink:'#0070c0',pathIndex:markIndex};
 const probe=(native={fnArray,argsArray},marks=[mark],rows=boxes,target=zh)=>planParticleCaptionNativeSku(native,OPS,marks,rows,src,target);
 const p=probe();
 assert.equal(p?.layout,'line-end-sku');
 assert.equal(p.skuOperator,skuIndex);assert.ok(!p.blackOperators.includes(skuIndex));
 assert.ok(!p.blackOperators.includes(0));assert.ok(!p.blackOperators.includes(fnArray.length-1));
 assert.ok(p.tiles[0].rect[0]>136);
 assert.ok(p.tiles[1].rect[2]<mark.box[0]);
 assert.equal(probe(undefined,[mark,mark]),null);
 assert.equal(probe(undefined,undefined,boxes.map((b,i)=>i===1?{...b,x:b.x+4}:b)),null);
 assert.equal(probe(undefined,undefined,undefined,zh.replace('HT5790S','HT5790S-2')),null);
 assert.equal(probe({fnArray,argsArray:argsArray.map((a,i)=>i===skuIndex?[Array.from('HT5790Q',unicode=>({unicode}))]:a)}),null);
 assert.equal(probe({fnArray,argsArray:argsArray.map((a,i)=>i===fnArray.length-2?[Array.from('current fab wiper has improved',unicode=>({unicode}))]:a)}),null);
 const text=t=>[Array.from(t,unicode=>({unicode}))];
 const split=['current','fab wi','p','er'];
 const chunked={fnArray:[...fnArray.slice(0,-2),...Array(split.length).fill(OPS.showText),fnArray.at(-1)],
   argsArray:[...argsArray.slice(0,-2),...split.map(text),argsArray.at(-1)]};
 assert.equal(probe(chunked)?.blackOperators.length,p.blackOperators.length+3);
 const mismatched={...chunked,argsArray:chunked.argsArray.map((row,i)=>i===chunked.argsArray.length-2?text('es'):row)};
 assert.equal(probe(mismatched),null);

});
