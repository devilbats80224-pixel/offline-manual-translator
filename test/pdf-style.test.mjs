import test from 'node:test';
import assert from 'node:assert/strict';
import {pdfInk, pdfFontTraits, pdfEmphasisPlan} from '../src/pdf-style.mjs';
const pack=arr=>new Uint8ClampedArray(arr.flatMap(rgb=>[...rgb,255]));
test('blue ink remains blue over its original yellow backing',()=>{
 const yellow=[255,240,27],blue=[0,95,175];
 const before=pack([yellow,blue,blue,[30,111,157],yellow,yellow]);
 const textFree=pack(Array(6).fill(yellow));
 assert.equal(pdfInk(before,textFree),'rgb(0, 95, 175)');
 assert.deepEqual([...textFree], [...pack(Array(6).fill(yellow))]);
});
test('cannot flatten two equally strong text colors or infer text when nothing was seen',()=>{
 const white=[255,255,255],blue=[0,95,175],red=[198,0,13];
 assert.equal(pdfInk(pack([white,blue,blue,red,red]),pack(Array(5).fill(white))),null);
 assert.equal(pdfInk(pack([white,white]),pack([white,white])),null);
});
test('explicit font appearance keeps bold and italic separately',()=>{
 assert.deepEqual(pdfFontTraits({name:'Arial-BoldItalicMT'}),{bold:true,italic:true});
 assert.deepEqual(pdfFontTraits({name:'Humanist-Oblique'}),{bold:false,italic:true});
});

test('known emphasis follows the corresponding translated words, not their old horizontal position',async()=>{
 const {pdfEmphasisPlan}=await import('../src/pdf-style.mjs');
 const normal={bold:false,italic:false}, bold={bold:true,italic:false};
 const a=pdfEmphasisPlan([{text:'Using proper procedures and ',...normal},{text:'safety guidelines',...bold},{text:' prepare the tool',...normal}],'依正確程序及安全規範，備妥機台。');
 assert.equal(a.base.bold,false);
 assert.deepEqual(a.spans,[{target:'安全規範',bold:true,italic:false}]);
 assert.equal(pdfEmphasisPlan([{text:'Before work ',...normal},{text:'unknown emphasis',...bold}],'作業前確認。'),null);
});

test('figure prefixes and equipment part IDs keep their emphasis without making the whole translated line bold',async()=>{
 const {pdfEmphasisPlan}=await import('../src/pdf-style.mjs');
 const norm={bold:false,italic:false};
 const a=pdfEmphasisPlan([{text:'Fig 1 & 2:',bold:true},{text:' Removing the heater lift ring',...norm}],'圖 1、2：拆下除氣加熱器的升降環。');
 assert.equal(a?.base.bold,false);
 assert.deepEqual(a?.spans,[{target:'圖 1、2：',bold:true,italic:false}]);
 const b=pdfEmphasisPlan([{text:'Use the cleaning supply ',...norm},{text:'HT9423',bold:true}],'使用 HT9423 防護墊。');
 assert.equal(b?.spans[0]?.target,'HT9423');
 assert.equal(pdfEmphasisPlan([{text:'Use the cleaning supply ',...norm},{text:'HT9423',bold:true}],'使用 HT9424 防護墊。'),null);
});

test('an emphasized phrase can split across original lines and a figure range keeps its bounds',async()=>{
 const {pdfEmphasisPlan}=await import('../src/pdf-style.mjs');
 const a=pdfEmphasisPlan([{text:'Clean the chamber walls in ',bold:false},{text:'UPPER',bold:true},{text:'REGION',bold:true},{text:' only with suitable tools.',bold:false}],'只用適用工具清潔腔壁上半部。');
 assert.deepEqual(a?.spans,[{target:'上半部',bold:true,italic:false}]);
 const b=pdfEmphasisPlan([{text:'Fig 55 - 58',bold:true},{text:' Removing deposition on the test surface',bold:false}],'圖 55～58：清除測試表面的沉積物。');
 assert.deepEqual(b?.spans,[{target:'圖 55～58：',bold:true,italic:false}]);
});

test('an ordinary caption body stays ordinary even when the two emphasized phrases take more characters',async()=>{
 const {pdfEmphasisPlan}=await import('../src/pdf-style.mjs');
 const a=pdfEmphasisPlan([{text:'Fig 46 & 47',bold:true},{text:'Insert',bold:false},{text:'BEFORE & AFTER',bold:true}],'圖 46、47：嵌件清潔前後對照。');
 assert.equal(a?.base.bold,false);
 assert.deepEqual(a?.spans.map(s=>s.target),['圖 46、47：','前後對照']);
});

test('mixed color follows an exact complete part ID including a split suffix',async()=>{
 const {pdfEmphasisPlan}=await import('../src/pdf-style.mjs');
 const ink='rgb(0, 0, 0)',blue='rgb(0, 98, 145)';
 const runs=[{text:'Use the abrasive belt ',ink},{text:'HT4536DW',ink:blue},{text:'-1',ink:blue},{text:' on the cleaning tool.',ink}];
 const p=pdfEmphasisPlan(runs,'用清潔工具搭配 HT4536DW-1 研磨帶。');
 assert.equal(p?.base.ink,ink);
 assert.deepEqual(p?.spans,[{target:'HT4536DW-1',bold:false,italic:false,ink:blue}]);
 assert.equal(pdfEmphasisPlan(runs,'使用 HT4536DW-2 或 HT4536DW。'),null);
 assert.equal(pdfEmphasisPlan(runs,'換下 HT4536DW-1，擦拭 HT4536DW-1。'),null);
});

test('colors only the verified part prefix when the printed suffix has base ink',async()=>{
 const {pdfEmphasisPlan}=await import('../src/pdf-style.mjs');
 const ink='rgb(0, 0, 0)',blue='rgb(0, 98, 145)';
 const runs=[{text:'Inspect the cover near ',ink},{text:'AZ',ink:blue},{text:'-78901',ink},{text:' before use.',ink}];
 const p=pdfEmphasisPlan(runs,'使用前檢查 AZ-78901 附近的外蓋。');
 assert.deepEqual(p?.spans,[{target:'AZ',bold:false,italic:false,ink:blue}]);
 for(const changed of ['AZ-78902','AZ-78901-2','AZ-78901 或 AZ-12'])assert.equal(pdfEmphasisPlan(runs,'檢查 '+changed+' 附近的外蓋。'),null);
});

test('approved recovery, interval and critical-step phrases retain their emphasis in natural Traditional Chinese',()=>{
 const runs=[{text:'Details ',bold:false},{text:'INTERVAL',bold:true},{text:' and full maintenance ',bold:false},{text:'CRITICAL STEP',bold:true}];
 const plan=pdfEmphasisPlan(runs,'週期與保養流程中關鍵的步驟');
 assert.deepEqual(plan?.spans.map(x=>x.target),['週期','關鍵的步驟']);
});

test('a translated prefix may leave one exact trailing link and its clickable region untouched',async()=>{
 const {pdfTrailingLinkPlan}=await import('../src/pdf-style.mjs');
 const url='https://example.invalid/learn/';
 const runs=[{text:'Watch the video at',x:40,w:95},{text:url,x:141,w:155}];
 assert.deepEqual(pdfTrailingLinkPlan(runs,'觀看操作示範：'+url),{prefix:'觀看操作示範：',x:40,w:95});
 assert.equal(pdfTrailingLinkPlan(runs,'網址 '+url+' 可以觀看影片。'),null);
 assert.equal(pdfTrailingLinkPlan(runs,'觀看另一部：'+url+'other'),null);
 assert.equal(pdfTrailingLinkPlan([{...runs[0],w:104},runs[1]],'觀看：'+url),null);
 assert.equal(pdfTrailingLinkPlan(runs,'另有 '+url+'，觀看：'+url),null);
});

test('adjacent numbered consumables stay separate, but a wrapped name can complete its own row', async () => {
 const {canJoinPdfSupplyRows=()=>true}=await import('../src/pdf-grouping.mjs');
 const first={text:'• (1) HT9423 CushionPAD 24” X 24”'};
 const second={text:'• (2) HT4536D-10-1 360 Grit Diamond ScrubPAD'};
 assert.equal(canJoinPdfSupplyRows(first,second),false,'A part number and the next blue identifier must not reflow into the same row');
 assert.equal(canJoinPdfSupplyRows({...first,text:'• (1) HT9423 CushionPAD'}, {text:'24” X 24”'}),true);
});

test('a split catalog identifier retains the blue prefix and translates the adjacent product text independently',()=>{
 const ink='rgb(0, 0, 0)', blue='rgb(0, 98, 145)';
 const runs=[{text:'(1)',ink},{text:'FTPEN',ink:blue},{text:'-1 ScrubWRIGHT PEN',ink}];
 assert.deepEqual(pdfEmphasisPlan(runs,'• (1) FTPEN-1 腔室細部清潔研磨筆。')?.spans.map(s=>s.target),['FTPEN']);
 assert.equal(pdfEmphasisPlan(runs,'FTPEN-12 研磨筆'),null);
});

test('only a horizontal colored path at the source baseline belongs to its text',async()=>{
 const {attachedVectorMarks=()=>({})}=await import('../src/pdf-style.mjs');
 const line={x:45,y:100,w:160,h:12};
 const good={box:[45,97.8,205,98.7],ink:'#0070c0'};
 const rule={box:[15,97.8,340,98.7],ink:'#0070c0'};
 const unrelated={box:[45,92.8,205,93.7],ink:'#0070c0'};
 const yellow={box:[83,97.7,205,111],ink:'#ffff00'};
 assert.deepEqual(attachedVectorMarks([good,rule,unrelated,yellow],line,true),{underlines:[good],highlights:[yellow]});
 assert.deepEqual(attachedVectorMarks([rule,unrelated,yellow],line,false),{underlines:[],highlights:[]});
});

test('a numbered consumable identifies the exact anchored code without painting the quantity or code',async()=>{
 const {pdfSupplyAnchor=()=>null}=await import('../src/pdf-style.mjs');
 const a=[{text:'(1)',x:45,w:12},{text:'HT9423',x:61,w:34},{text:'CushionPAD',x:99,w:62}];
 const b=[{text:'(1)',x:45,w:12},{text:'FTPEN',x:61,w:30},{text:'-1 ScrubWRIGHT PEN',x:91,w:110}];
 assert.deepEqual(pdfSupplyAnchor(a,'• (1) HT9423 CushionPAD','• (1) HT9423 泡棉防護墊'),{code:'HT9423',prefix:'• (1) HT9423',description:'泡棉防護墊',wholeRun:true,run:2});
 assert.deepEqual(pdfSupplyAnchor(b,'• (1) FTPEN-1 ScrubWRIGHT PEN','• (1) FTPEN-1 腔室細部清潔研磨筆'),{code:'FTPEN-1',prefix:'• (1) FTPEN-1',description:'腔室細部清潔研磨筆',wholeRun:false,run:2,suffix:'-1'});
 assert.equal(pdfSupplyAnchor(b,'• (1) FTPEN-1 ScrubWRIGHT PEN','• (1) FTPEN-2 腔室細部清潔研磨筆'),null);
});

test('an inline underline belongs only to its exact SKU and never to the translated word at the old x',async()=>{
 const {pdfInlineSkuMarks=()=>[]}=await import('../src/pdf-style.mjs');
 const a={box:[206.5,260.7,247.9,261.5],ink:'#0070c0'}, rule={box:[126,260.7,558,261.5],ink:'#0070c0'};
 const runs=[{text:'Rinse out the',x:126,w:75},{text:'HT4754',x:206.5,w:41.4}];
 assert.deepEqual(pdfInlineSkuMarks([a,rule],runs,{y:262.5,h:11},'用去離子水沖洗 HT4754 海綿。'),[{code:'HT4754',mark:a,baseY:262.5}]);
 assert.deepEqual(pdfInlineSkuMarks([a],runs,{y:262.5,h:11},'用去離子水沖洗 HT47541 海綿。'),[]);
 assert.deepEqual(pdfInlineSkuMarks([a],runs,{y:262.5,h:11},'用去離子水沖洗 HT4754 或 HT4754 海綿。'),[]);
});

test('joins only the actual hanging continuation of a numbered PDF step',async()=>{
 const {isPdfNumberedContinuation=()=>false}=await import('../src/pdf-grouping.mjs');
 const prior={text:'6.3.2 Put the sample on the chuck. See',x:72,y:411,w:255,h:12,styleRuns:[
  {text:'6.3.2',x:72,w:24,fontName:'f1'},{text:'Put the sample on the chuck. See',x:112,w:206,fontName:'f1'}
 ]};
 const ref={text:'Figure 1, Sample Loading.',x:112,y:397,w:126,h:12,styleRuns:[{text:'Figure 1, Sample Loading.',x:112,w:126,fontName:'f1'}]};
 assert.equal(isPdfNumberedContinuation(prior,ref),true);
 assert.equal(isPdfNumberedContinuation(prior,{...ref,styleRuns:[{...ref.styleRuns[0],fontName:'figure-link'}]}),true);
 assert.equal(isPdfNumberedContinuation(prior,{...ref,x:406,y:311}),false);
 assert.equal(isPdfNumberedContinuation(prior,{...ref,text:'6.3.3 Press the button.'}),false);
 assert.equal(isPdfNumberedContinuation({...prior,text:'6.3.5 Wait for the yellow bar at the',styleRuns:[{...prior.styleRuns[0],text:'6.3.5'},prior.styleRuns[1]]}, {...ref,text:'bottom of the screen to disappear.'}),true);
 assert.equal(isPdfNumberedContinuation({...prior,text:'6.3.2 Always tighten the knob.'}, {...ref,text:'bottom of the screen to disappear.'}),false);
});

test('joins an exact unfinished restriction across the wrap without treating a new warning as continuation',async()=>{
 const {isPdfRestrictionContinuation=()=>false}=await import('../src/pdf-grouping.mjs');
 const first={text:'NOTE: Only flat wafers and flat glass are',x:130,y:472,w:194,h:12,styleRuns:[{fontName:'f3'}]};
 const next={text:'allowed. You may not use dishes or other holders on',x:79,y:458,w:240,h:12,styleRuns:[{fontName:'f3'}]};
 assert.equal(isPdfRestrictionContinuation(first,next),true);
 assert.equal(isPdfRestrictionContinuation(first,{...next,text:'not allowed for this test.'}),false);
 assert.equal(isPdfRestrictionContinuation(first,{...next,x:270}),false);
 assert.equal(isPdfRestrictionContinuation(first,{...next,y:416}),false);
 assert.equal(isPdfRestrictionContinuation(first,{...next,styleRuns:[{fontName:'f9'}]}),false);
});

test('stepper control wrap keeps the complete command and prohibition in the same numbered step',async()=>{
 const {isPdfNumberedContinuation}=await import('../src/pdf-grouping.mjs');
 const top=(text)=>({text,x:122,y:191,w:447,h:12,styleRuns:[
   {text:'6.1.3',x:122,w:24,fontName:'plain'},{text:'Make sure',x:158,w:160,fontName:'plain'},
   {text:'0 Exit',x:473,w:30,fontName:'bold'}
 ]});
 const next={text:'from the Main Menu.',x:158,y:177,w:115,h:12,styleRuns:[{fontName:'plain'}]};
 assert.ok(isPdfNumberedContinuation(top('6.1.3 Make sure that the computer is on the Main Menu, if not select 0 Exit. Do not exit'),next));
 assert.equal(isPdfNumberedContinuation(top('6.1.3 You may exit'),next),false);
 assert.equal(isPdfNumberedContinuation(top('6.1.3 Do not exit'),{...next,x:210}),false);
 assert.ok(isPdfNumberedContinuation(top('6.1.3 In the service chase behind the tool, make sure the ASML N2 is on and the ASML'),{...next,text:'vacuum pump is on.'}));
});

test('source font roles map by the exact page run, not PDF.js font-number order',async()=>{
 const {indexPdfPageFonts}=await import('../src/pdf-preview-fonts.mjs');
 const row=(str,x,y,width,fontName)=>({str,transform:[1,0,0,1,x,y],width,fontName});
 const index=indexPdfPageFonts([
   row('Caption',25,280,45,'g_d6_f2'),
   row('Caption',25,200,45,'g_d6_f7'),
   row('Ambiguous',25,150,40,'g_d6_f8'),
   row('Ambiguous',25,150,40,'g_d6_f9'),
 ]);
 assert.equal(index({text:'Caption',x:25,y:280,w:45,fontName:'g_d1_f7'}),'g_d6_f2');
 assert.equal(index({text:'Caption',x:25,y:200,w:45,fontName:'g_d1_f6'}),'g_d6_f7');
 assert.equal(index({text:'Ambiguous',x:25,y:150,w:40,fontName:'g_d1_f8'}),null);
 assert.equal(index({text:'Caption',x:25,y:199,w:45,fontName:'g_d1_f2'}),null);
});

test('a black field underline follows its translated text but a separator does not',async()=>{
 const {attachedVectorMarks}=await import('../src/pdf-style.mjs');
 const line={x:67.393,y:386.489,w:211.967,h:12};
 const exact={box:[67.643,383.662,274.727,384.862],ink:'#000000'};
 const separator={box:[45,383.662,557,384.862],ink:'#000000'};
 const displaced={...exact,box:[67.643,377,274.727,378.2]};
 assert.deepEqual(attachedVectorMarks([separator,displaced,exact],line,false).underlines,[exact]);
 assert.deepEqual(attachedVectorMarks([exact,{...exact}],line,false).underlines,[]);
});

test('a gauge-clipped black cover heading underline fits and a kit ID keeps its independently measured blue line',async()=>{
 const {attachedVectorMarks,pdfKitSkuPlan}=await import('../src/pdf-style.mjs');
 const heading={x:66,y:199.14,w:153.16692,h:10.98},close={box:[66,197.28,215.28,198.36],ink:'#000000'};
 assert.deepEqual(attachedVectorMarks([close],heading,false).underlines,[close]);
 assert.deepEqual(attachedVectorMarks([{...close,box:[66,198.45,215.28,199.13]}],heading,false).underlines,[]);
 const line={x:66.129,w:157.36,y:172.723,h:10.98};
 const blue={box:[137.83,170.146,223.246,171.226],ink:'#0070c0'};
 const en='PM Kit P/N: HT4500-DGAS4',zh='料號：HT4500-DGAS4';
 assert.equal(pdfKitSkuPlan([blue],line,en,zh)?.code,'HT4500-DGAS4');
 assert.equal(pdfKitSkuPlan([blue],line,en,'料號：HT4500-CHANGED'),null);
 assert.equal(pdfKitSkuPlan([blue,blue],line,en,zh),null);
 assert.equal(pdfKitSkuPlan([{...blue,box:[130,169,270,170]}],line,en,zh),null);
});

test('a merged PDF text run can recover a SKU underline only from a proven detached glyph operation',async()=>{
 const {pdfVectorMarks,pdfInlineSkuMarks}=await import('../src/pdf-style.mjs');
 const O={fill:1,constructPath:2,showText:3,endText:4,beginText:5,setTextMatrix:6,setFillRGBColor:7};
 const l=130,r=171,b=316,t=316.75,y=318;
 const rectangle=[0,l,b,1,r,b,1,r,t,1,l,t,4];
 const code='ZX6721';
 const ops={fnArray:[O.setFillRGBColor,O.showText,O.endText,O.constructPath,O.beginText,O.setTextMatrix],
  argsArray:[['#0070c0'],[[...code].map(unicode=>({unicode}))],null,[O.fill,[rectangle],[l,b,r,t]],null,[[12,0,0,12,r,y]]]};
 const run={text:'Use '+code+' and clean water.',x:60,w:240};
 const translation='用 '+code+' 和清水擦拭。';
 const marks=pdfVectorMarks(ops,O);
 assert.equal(marks[0].boundSku?.code,code);
 assert.equal(pdfInlineSkuMarks(marks,[run],{y,h:12},translation)[0]?.provenCombined,true);
 for(const i of [1,5]){
  const mutated={...ops,argsArray:ops.argsArray.map((a,n)=>n!==i?a:i===1?[[{unicode:'other'}]]:[[12,0,0,12,r+9,y]])};
  assert.equal(pdfInlineSkuMarks(pdfVectorMarks(mutated,O),[run],{y,h:12},translation).length,0);
 }
 assert.equal(pdfInlineSkuMarks(marks,[run,run],{y,h:12},translation).length,0);
 assert.equal(pdfInlineSkuMarks(marks,[run],{y,h:12},'用 '+code+' 或 '+code+'。').length,0);
});

test('a proven underline does not move under a clickable rectangle covering its glyphs',async()=>{
 const {pdfSkuMarkOverlapsAnnotation}=await import('../src/pdf-style.mjs');
 const item={mark:{box:[130,316,171,316.75]},baseY:318,provenCombined:true};
 assert.equal(pdfSkuMarkOverlapsAnnotation(item,[137,318,166,327],12),true);
 assert.equal(pdfSkuMarkOverlapsAnnotation(item,[172,318,191,327],12),false);
 assert.equal(pdfSkuMarkOverlapsAnnotation(item,[137,331,166,337],12),false);
 assert.equal(pdfSkuMarkOverlapsAnnotation({...item,provenCombined:false},[137,318,166,327],12),false);
});

test('blue multi-line maintenance warning preserves the emphasized Chinese critical step',()=>{
 const blue='rgb(46, 116, 181)';
 const plan=pdfEmphasisPlan([
  {text:'The operator compares the two results and considers this the most',ink:blue},
  {text:'CRITICAL STEP',bold:true,ink:blue},
  {text:'for maintenance.',ink:blue}
 ],'操作員比較兩組結果，認為這是保養最關鍵的一步。');
 assert.equal(plan?.base.ink,blue);
 assert.deepEqual(plan.spans,[{target:'關鍵的一步',bold:true,italic:false,ink:blue}]);
});

test('separate the kit identifier row from the first listed consumable; preserve a spaced kit ID',async()=>{
 const {canJoinPdfSupplyRows}=await import('../src/pdf-grouping.mjs');
 const {pdfKitSkuPlan}=await import('../src/pdf-style.mjs');
 const kit='PM Kit P/N: HT4500 – AMTDPS2';
 assert.equal(canJoinPdfSupplyRows({text:kit},{text:'• (2) HT4754 UltraSOLV® Sponge'}),false);
 const line={x:66.129,w:157.36,y:172.723,h:10.98};
 const rule={box:[137.83,170.146,223.246,171.226],ink:'#0070c0'};
 assert.equal(pdfKitSkuPlan([rule],line,kit,'料號：HT4500 – AMTDPS2')?.code,'HT4500 – AMTDPS2');
 assert.equal(pdfKitSkuPlan([rule],line,kit,'料號：HT4500-AMTDPS2'),null,'the printed spacing and dash are not substitutes');
});

test('detach an exact SKU rule across only a neutral text reset, not unrelated paint',async()=>{
 const {pdfVectorMarks}=await import('../src/pdf-style.mjs');
 const O={fill:1,constructPath:2,showText:3,endText:4,beginText:5,setTextMatrix:6,setFillRGBColor:7,setCharSpacing:8};
 const l=130,r=171,b=316,t=316.75,y=318;
 const argsArray=[['#0070c0'],[[...'HT4754'].map(unicode=>({unicode}))],null,[O.fill,[[0,l,b,1,r,b,1,r,t,1,l,t,4]],[l,b,r,t]],null,['#000000'],[0],[[12,0,0,12,r,y]]];
 const fnArray=[7,3,4,2,5,7,8,6];
 assert.equal(pdfVectorMarks({fnArray,argsArray},O)[0].boundSku?.code,'HT4754');
 for(const [i,replacement] of [[5,['#aa4100']],[6,[.25]],[7,[[12,0,0,12,r+6,y]]]]){
  const changed=argsArray.map((a,n)=>i===n?replacement:a);
  assert.equal(pdfVectorMarks({fnArray,argsArray:changed},O)[0].boundSku,undefined);
 }
});

test('old SKU knockout only permits a changed mark over proven opaque white',async()=>{
 const {isOpaqueWhiteMarkKnockout}=await import('../src/pdf-style.mjs');
 const before=new Uint8ClampedArray([5,14,120,255,255,255,255,255]);
 const white=new Uint8ClampedArray(8).fill(255);
 assert.ok(isOpaqueWhiteMarkKnockout(before,white));
 assert.equal(isOpaqueWhiteMarkKnockout(white,white),false);
 const tinted=white.slice();tinted[0]=253;
 assert.equal(isOpaqueWhiteMarkKnockout(before,tinted),false);
 const transparent=white.slice();transparent[3]=0;
 assert.equal(isOpaqueWhiteMarkKnockout(before,transparent),false);
});

test('repeated exact part marks retain source ink only when every occurrence is independently matched',()=>{
 const normal={ink:'rgb(0, 0, 0)'},blue={ink:'rgb(0, 98, 145)'};
 const runs=[
  {text:'Remove ',...normal},{text:'BK410Z',...blue},{text:'-1 polishing belt from ',...normal},
  {text:'PEN-29',...blue},{text:' and use ',...normal},{text:'PEN-29',...blue},
  {text:' to guide the pad.',...normal},
 ];
 const tr='把 BK410Z-1 研磨帶從 PEN-29 拆下，再用 PEN-29 帶動研磨墊。';
 const plan=pdfEmphasisPlan(runs,tr);
 assert.equal(plan?.base.ink,normal.ink);
 assert.deepEqual(plan?.spans.map(x=>[x.target,x.ink]),[['BK410Z',blue.ink],['PEN-29',blue.ink]]);
 assert.equal(pdfEmphasisPlan(runs,tr.replace('再用 PEN-29','再用替代工具')),null);
 assert.equal(pdfEmphasisPlan(runs,tr+' PEN-29'),null);
 assert.equal(pdfEmphasisPlan(runs,tr+' PEN-29-2'),null);
 assert.equal(pdfEmphasisPlan(runs.map((r,i)=>i===5?{...r,...normal}:r),tr),null);
 assert.equal(pdfEmphasisPlan(runs.map((r,i)=>i===3?{...r,ink:'rgb(100, 0, 0)'}:r),tr),null);
 assert.equal(pdfEmphasisPlan(runs.map((r,i)=>i===6?{...r,text:' to guide the pad on PEN-29.'}:r),tr),null);
});

test('an exact repeated styled code moves all bounded underline instances or none',async()=>{
 const {pdfRepeatedSkuDecoration}=await import('../src/pdf-style.mjs');
 const ink='rgb(0, 102, 192)', y=95,h=12, b=y-1.70,t=y-.92;
 const runs=[{text:'BK410Z',x:42,w:47,y,h},{text:'PEN-29',x:140,w:45,y,h},{text:'PEN-29',x:250,w:45,y,h}];
 const marks=runs.map(r=>({ink:'#0066c0',box:[r.x,b,r.x+r.w,t]}));
 const spans=[{target:'BK410Z',ink},{target:'PEN-29',ink}];
 const tr='拆下 BK410Z-1 時握穩 PEN-29，再用 PEN-29 擦拭。';
 const plan=pdfRepeatedSkuDecoration(marks,runs,tr,spans);
 assert.deepEqual(plan?.map(m=>m.code),['BK410Z','PEN-29','PEN-29']);
 assert.equal(pdfRepeatedSkuDecoration(marks.slice(0,2),runs,tr,spans),null);
 assert.equal(pdfRepeatedSkuDecoration([...marks,{...marks[0]}],runs,tr,spans),null);
 assert.equal(pdfRepeatedSkuDecoration(marks.map((m,i)=>i===2?{...m,box:[251,b,280,t]}:m),runs,tr,spans),null);
 assert.deepEqual(pdfRepeatedSkuDecoration([],runs,tr,spans),[]);
});

test('supply caption keeps isolated ALL emphasis on its exact verified translated scope',()=>{
 const normal={bold:false,italic:false},strong={bold:true,italic:false};
 const source='Fig 76b: HT9873S MiraWIPE™ performing final wipe on all chamber parts';
 const translation='圖 76b：用 HT9873S MiraWIPE™ 高纖無塵布最後擦拭一遍 Chamber 的所有零件。';
 const runs=[{text:'Fig 76b:',...strong},{text:'HT9873S MiraWIPE',...normal},
  {text:'performing final wipe on',...normal},{text:'all',...strong},{text:'chamber parts',...normal}];
 assert.deepEqual(pdfEmphasisPlan(runs,translation,{source})?.spans.map(s=>s.target),['圖 76b：','所有']);
 assert.equal(pdfEmphasisPlan(runs,translation.replace('所有','部分'),{source}),null);
 assert.equal(pdfEmphasisPlan(runs,translation,{source:source.replace('all','most')}),null);
});

test('native caption proves mixed colon, SKU and vendor with exact operator geometry',async()=>{
 const {pdfCaptionSkuDialect}=await import('../src/pdf-style.mjs');
 const sequence=['beginText','setFont','setTextMatrix','setCharSpacing','setWordSpacing','showText','setFillRGBColor','setLeadingMoveText','setCharSpacing','showText','endText','constructPath','beginText','setTextMatrix','setFillRGBColor','setCharSpacing','setWordSpacing','showText'];
 const ops=Object.fromEntries([...new Set(sequence)].map((s,i)=>[s,i+1]));
 const glyph=s=>[...s].map(unicode=>({unicode,width:500}));
 const list={fnArray:sequence.map(k=>ops[k]),argsArray:[[],['font',1],[[10,0,0,10,140,200]],[0],[0],[glyph(': ')],['#0070c0'],[.8,0],[-.0019],[glyph('HT9874S')],[],[],[],[[10,0,0,10,190,200]],['#000000'],[0],[0],[glyph(' Foamtec ')]]};
 const mark={box:[148,198.5,190,199.1],pathIndex:11,ink:'#0070c0',boundSku:{code:'HT9874S',baseY:200}};
 const candidate={code:'HT9874S',baseY:200,provenCombined:true,mark};
 const run={text:': HT9874S Foamtec',x:140,w:76};
 const source='Fig 77b: HT9874S Foamtec International MiraWIPE™ with IPA';
 const translation='圖 77b：搭配 IPA 使用的 HT9874S Foamtec International MiraWIPE™ 高纖無塵布。';
 assert.deepEqual(pdfCaptionSkuDialect(list,ops,run,candidate,source,translation),{start:148,end:190,code:'HT9874S',tail:'Foamtec'});
 for(const [index,value] of [[5,[glyph('X ')]],[6,['#ff00ff']],[7,[1,0]],[9,[glyph('HT9875S')]],[13,[[10,0,0,10,191,200]]],[14,['#112233']],[17,[glyph(' Other ')]]]){
  const mutated={...list,argsArray:list.argsArray.slice()};mutated.argsArray[index]=value;
  assert.equal(pdfCaptionSkuDialect(mutated,ops,run,candidate,source,translation),null);
 }
 assert.equal(pdfCaptionSkuDialect(list,ops,run,candidate,source,translation.replace('HT9874S','HT9875S')),null);
 assert.equal(pdfCaptionSkuDialect(list,ops,run,candidate,source.replace('with IPA','with DI'),translation),null);
});

test('verified compound wipe preserves entire-part and OEM safety typography without emphasis leakage',()=>{
 const source='Ensure to use additional MiraWIPES™ with IPA and WIPE DOWN ALL PARTS being placed back into LAM OXIDE ETCH Chamber. Using LAM’s safety guidelines and procedures bring LAM Oxide Etch Chamber back up to production';
 const translation='要裝回 LAM OXIDE ETCH Chamber 的零件，務必加用 MiraWIPES™ 高纖無塵布搭配 IPA，全部擦拭一遍。再依照 LAM 的安全規範和程序復機，使 LAM Oxide Etch Chamber 恢復生產。';
 const runs=[{text:'Ensure to use additional MiraWIPES with IPA and'}, {text:'WIPE DOWN ALL PARTS',bold:true},
  {text:'being placed back into LAM OXIDE ETCH Chamber. Using LAM’s'}, {text:'safety',bold:true},
  {text:'guidelines',bold:true},{text:'and procedures bring LAM Oxide Etch Chamber back up to production'}];
 assert.deepEqual(pdfEmphasisPlan(runs,translation,{source})?.spans.map(s=>s.target),['全部擦拭一遍','安全規範']);
 assert.equal(pdfEmphasisPlan(runs,translation.replace('全部','部分'),{source}),null);
 assert.equal(pdfEmphasisPlan(runs,translation,{source:source.replace('ALL PARTS','SOME PARTS')}),null);
});

test('wrapped heater caption independently owns with/colored SKU/Wipe ink, without altering its alcohol',async()=>{
 const {pdfCaptionSkuDialect}=await import('../src/pdf-style.mjs');
 const seq=['setLeadingMoveText','setCharSpacing','setWordSpacing','showText','setFillRGBColor','setLeadingMoveText','setCharSpacing','showText','endText','constructPath','beginText','setTextMatrix','setFillRGBColor','setCharSpacing','setWordSpacing','showText'];
 const ops=Object.fromEntries([...new Set(seq)].map((s,i)=>[s,i+1]));
 const glyph=s=>[...s].map(unicode=>({unicode,width:500}));
 const list={fnArray:seq.map(k=>ops[k]),argsArray:[[-4.2,-1.2],[0],[0],[glyph('with ')],['#0070c0'],[2.4,0],[-.0019],[glyph('HT9873S')],[],[],[],[[10,0,0,10,206,200]],['#000000'],[0],[0],[glyph(' MiraWIPE')]]};
 const mark={box:[164,198.5,206,199.1],pathIndex:9,ink:'#0070c0',boundSku:{code:'HT9873S',baseY:200}};
 const choice={code:'HT9873S',baseY:200,provenCombined:true,mark};
 const run={text:'with HT9873S MiraWIPE',x:140,w:110};
 const source='Fig 76b: Wiping heater plate with HT9873S MiraWIPE™ and alcohol';
 const translation='圖 76b：用 HT9873S MiraWIPE™ 高纖無塵布搭配酒精擦拭加熱板。';
 assert.deepEqual(pdfCaptionSkuDialect(list,ops,run,choice,source,translation),{start:164,end:206,code:'HT9873S',tail:'MiraWIPE',prefix:'with'});
 for(const s of [source.replace('alcohol','IPA'),source.replace('heater plate','VAT valve')])assert.equal(pdfCaptionSkuDialect(list,ops,run,choice,s,translation),null);
 const altered={...list,argsArray:list.argsArray.slice()};altered.argsArray[0]=[-4.2,0];
 assert.equal(pdfCaptionSkuDialect(altered,ops,run,choice,source,translation),null);
});

test('timed DI figure preserves the paired figure and time-heading emphasis only for canonical reading',()=>{
 const source='Fig 76b: 400 Grit Diamond ScrubPAD™, sponge & 2.5 liters DI water Note Time:';
 const translation='圖 76b：400 Grit 鑽石研磨墊（Diamond ScrubPAD™）、海綿和去離子水（2.5 liters）。記下時間：';
 const runs=[{text:'Fig 76b:',bold:true},{text:'400 Grit Diamond'}, {text:'ScrubPAD, sponge & 2.5 liters'}, {text:'DI water'}, {text:'Note Time:',bold:true}];
 assert.deepEqual(pdfEmphasisPlan(runs,translation,{source})?.spans.map(x=>x.target),['圖 76b：','記下時間：']);
 assert.equal(pdfEmphasisPlan(runs,translation.replace('2.5 liters','3 liters'),{source}),null);
 assert.equal(pdfEmphasisPlan(runs,translation,{source:source.replace('DI water','IPA')}),null);
});

test('line-leading caption SKU binds to its same-caption prior line, not another note',async()=>{
 const {pdfCaptionSkuDialect}=await import('../src/pdf-style.mjs');
 const seq=['showText','setFillRGBColor','setLeadingMoveText','setCharSpacing','setWordSpacing','showText','endText','constructPath','beginText','setTextMatrix','setFillRGBColor','setCharSpacing','setWordSpacing','showText'];
 const ops=Object.fromEntries([...new Set(seq)].map((s,i)=>[s,i+1]));
 const glyph=s=>[...s].map(unicode=>({unicode,width:500}));
 const list={fnArray:seq.map(k=>ops[k]),argsArray:[[glyph('Applying alcohol to ')],['#0070c0'],[-4.2,-1.2],[0],[0],[glyph('HT9873S')],[],[],[],[[10,0,0,10,182,200]],['#000000'],[0],[0],[glyph(' MiraWIPE')]]};
 const mark={box:[140,198.5,182,199.1],pathIndex:7,ink:'#0070c0',boundSku:{code:'HT9873S',baseY:200}};
 const choice={code:'HT9873S',baseY:200,provenCombined:true,mark};
 const run={text:'HT9873S MiraWIPE',x:140,w:110};
 const prev={text:'Applying alcohol to',x:182,y:212,w:88,h:10};
 const source='Fig 76b: Applying alcohol to HT9873S MiraWIPE™';
 const translation='圖 76b：將酒精加到 HT9873S MiraWIPE™ 高纖無塵布上。';
 assert.deepEqual(pdfCaptionSkuDialect(list,ops,run,choice,source,translation,prev),{start:140,end:182,code:'HT9873S',tail:'MiraWIPE',leading:true});
 for(const p of [undefined,{...prev,y:210},{...prev,x:175},{...prev,text:'Applying IPA to'}])
  assert.equal(pdfCaptionSkuDialect(list,ops,run,choice,source,translation,p),null);
});

test('plain DI rinse instructions preserve emphasis on the isolated rinse action only in the exact reading',()=>{
 const normal={bold:false},bold={bold:true};
 const source='Unload UltraSOLV® as much as possible by placing it in container of DI water and RINSE-OUT thoroughly (See Fig 8 & 9)';
 const runs=[{text:'Unload UltraSOLV',...normal},{text:'as much as possible by placing it in container of DI water and',...normal},{text:'RINSE-OUT',...bold},{text:'thoroughly (See Fig 8 & 9)',...normal}];
 const text='將 UltraSOLV® 放入盛有去離子水的容器中徹底沖洗，盡量洗掉沉積物（見圖 8、9）。';
 assert.deepEqual(pdfEmphasisPlan(runs,text,{source})?.spans,[{target:'沖洗',bold:true,italic:false}]);
 for(const [en,zh,actual] of [[source.replace('DI water','IPA'),text,runs],
  [source,text.replace('8、9','8、10'),runs],
  [source,text,[...runs,{text:'RINSE-OUT',...bold}]],
  [source,text,runs.map(r=>r.bold?{...r,text:'RINSE-OUT thoroughly'}:r)]])
   assert.equal(pdfEmphasisPlan(actual,zh,{source:en}),null);
});

test('draft link search placement requires a changed real prefix and unchanged exact literal URL pixels',async()=>{
 const {pdfCurrentTrailingLinkDraftPlacement}=await import('../src/pdf-style.mjs'),url='https://example.invalid/learn/',runs=[{text:'Watch the video at',x:40,w:95},{text:url,x:141,w:155}],prefixBox=[0,0,3,2],urlBox=[5,0,10,2];
 const beforePrefix=new Uint8ClampedArray(24).fill(255),afterPrefix=beforePrefix.slice(),beforeUrl=new Uint8ClampedArray(40).fill(255),afterUrl=beforeUrl.slice();afterPrefix[0]=10;
 const args={runs,source:'Watch the video at '+url,target:'觀看操作示範：'+url,prefixBox,urlBox,beforePrefix,afterPrefix,beforeUrl,afterUrl};
 assert.deepEqual(pdfCurrentTrailingLinkDraftPlacement(args),[prefixBox,urlBox]);
 assert.equal(pdfCurrentTrailingLinkDraftPlacement({...args,source:'Different'+url}),null);
 assert.equal(pdfCurrentTrailingLinkDraftPlacement({...args,afterPrefix:beforePrefix}),null);
 afterUrl[0]=10;assert.equal(pdfCurrentTrailingLinkDraftPlacement(args),null);
});
