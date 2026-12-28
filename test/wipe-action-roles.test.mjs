import assert from 'node:assert/strict';
import {test} from 'node:test';
import {createHash} from 'node:crypto';
import {renderText} from '../src/core.mjs';
import {verifiedFinalWipeAction,resolveCompleteChamberWipePair} from '../src/wipe-action-roles.mjs';
const page=['The process chamber needs a final wipe using an IPA-saturated MiraWIPE®.'];
test('source-grounded final wipe preserves all targets, literal brand and liquid, freshness, and numbering',async()=>{
 const a='3) Ensure you wipe all pump ports, slit valves, and O-ring surfaces.';
 const b='4. Wipe the upper reflector plate with a freshly IPA-saturated MiraWIPE®.';
 const expected='3) 務必擦拭所有泵浦孔、狹縫閥和 O 型環表面。 4. 用剛沾透 IPA 的 MiraWIPE® 高纖無塵布擦拭上方反射板。';
 const no=()=>assert.fail('closed verified maintenance action must not invoke model');
 const r=await renderText(a+' '+b,new Map(),no,{nativePageLines:page,maintenanceContext:true});
 assert.equal(r.text,expected);assert.equal(r.verifiedProcedure,true);
});
test('do not infer a missing target, negate action, substitute liquid/tool, reorder or infer equipment',()=>{
 const a='Ensure you wipe all pump ports, slit valves, and O-ring surfaces.';
 const b='Wipe the upper reflector plate with a freshly IPA-saturated MiraWIPE®.';
 for(const text of [a.replace('all','some'),a.replace('wipe','do not wipe'),a.replace('slit valves, and ',''),b.replace('freshly','lightly'),b.replace('IPA','DI water'),b.replace('MiraWIPE®','MiraSWAB®'),b.replace('upper','lower'),'3) '+b+' 4. '+a,'3) '+a+' 5. '+b])
  assert.equal(verifiedFinalWipeAction(text,page),null);
 assert.equal(verifiedFinalWipeAction(b,['There is an IPA-saturated MiraWIPE® for a final wipe.']),null);
});
test('post-scrub wet-clean suggestion stays a suggestion, conditions stay upstream, tools remain alternatives',async()=>{
 const text='Then it is recommended to immediately wipe the just scrubbed areas with the back of the ScrubPAD® or an UltraSOLV® HT4790 Wiper, so as to prevent re-adhesion to the chamber.';
 const context=['Vacuum chamber wet clean','Use the ScrubPAD to clean the chamber surfaces. Since the chamber is typically cleaned at 60','o','C,',text];
 const r=await renderText(text,new Map(),()=>assert.fail('approved role uses no model'),{nativePageLines:context,maintenanceContext:true});
 assert.equal(r.text,'因此建議立即用 ScrubPAD® 的背面或 UltraSOLV® HT4790 擦拭片，擦拭剛刷洗過的區域，以免殘留物重新附著在 Chamber 上。');
 for(const source of [text.replace('or an','and an'),text.replace('immediately','after waiting'),text.replace('back','front'),text.replace('HT4790','HT4791'),text.replace('prevent','permit'),text.replace('just','not yet')]){
  const r=await renderText(source,new Map(),async()=> '不明',{nativePageLines:[...context.slice(0,-1),source]});
  assert.notEqual(r.text, '因此建議立即用 ScrubPAD® 的背面或 UltraSOLV® HT4790 擦拭片，擦拭剛刷洗過的區域，以免殘留物重新附著在 Chamber 上。');
 }
});

test('actual controlled-wipe queue fixture preserves printed 7. prefix in full target receipt',()=>{
 const source='7. Be sure to wipe every pump port, slit valve, and O-ring surface.';
 const heading='Process chamber – final wipe: IPA-saturated MiraWIPE®';
 const next='8) Use a freshly IPA-saturated MiraWIPE® to wipe the upper reflector plate.';
 const phrase='務必擦拭所有泵浦孔、狹縫閥和 O 型環表面。';
 const H=x=>createHash('sha256').update(x).digest('hex');
 // Exact fixed synthetic input from the actual packaged fixture; the
 // independent established authority returns its full numbered target.
 const result=verifiedFinalWipeAction(source,[heading,source,next]);
 assert.equal(result,'7. '+phrase);
 assert.equal(H(result),'87ed4ba9c970befd737e0553ad240aacfa813a36281d41fd466e3d4d2bfa1072');
 assert.equal(H(phrase),'cd6aa4d58df7276de4bcec4bdddd2c60aeca00049d6d94ec5426cf32a89ad423');
 assert.notEqual(H(result),H(phrase),'unnumbered receipt would drop original printed step number');
 assert.equal(verifiedFinalWipeAction(source,[source,next]),null);
});


test('complete native chamber clean recommendation and Celsius wipe condition preserve both whole meanings without old split or model',async()=>{
 // Synthetic product IDs/temperature deliberately differ from any retained
 // actual manual. The grammar binds what is explicitly printed.
 const first='The technician should mix and match the UltraSOLV® HT4123A-11 Diamond-based ScrubPAD with an UltraSOLV® HT4567B-12 SIC-based, slitted ScrubPAD to clean the lid, lip and walls of the chamber.';
 const second='Because the chamber is typically cleaned at 72.5°C, then it is recommended to immediately wipe the just scrubbed areas with the back of the ScrubPAD or an UltraSOLV® HT4812 Wiper, so as to prevent re-adhesion to the chamber.';
 const page=['Wet clean',first,second,'Next procedure'],terms=new Map([['chamber','腔室']]);
 const expected=['技術人員應搭配使用 UltraSOLV® HT4123A-11 鑽石研磨墊（ScrubPAD）與 UltraSOLV® HT4567B-12 碳化矽（SIC）開槽研磨墊（ScrubPAD），清潔腔室的蓋、唇緣及壁面。','由於腔室通常在 72.5°C 下清潔，因此建議立即使用 ScrubPAD 研磨墊的背面或 UltraSOLV® HT4812 無塵泡棉擦拭片，擦拭剛刷洗過的區域，以防止殘留物重新附著於腔室。'];
 for(const [i,source] of [first,second].entries()){
  assert.equal(resolveCompleteChamberWipePair(source,page,terms).text,expected[i]);
  const result=await renderText(source,terms,()=>assert.fail('complete source pair requires no model'),{nativePageLines:page,maintenanceContext:true});
  assert.equal(result.text,expected[i]);assert.equal(result.verifiedProcedure,true);
 }
 for(const altered of [first.replace('lid, lip and walls','walls'),first.replace('should','should not'),first.replace('slitted','solid'),first.replace('HT4567B-12','HT4123A-11')])
  assert.equal(resolveCompleteChamberWipePair(altered,[altered,second],terms),null);
 for(const altered of [second.replace('°C','°F'),second.replace('or an','and an'),second.replace('back of','front of'),second.replace('prevent','permit'),second.replace('immediately','later')])
  assert.equal(resolveCompleteChamberWipePair(altered,[first,altered],terms),null);
 for(const lines of [[second,first],[first,'Other operation',second],[first,second,first],[first,second,second],[first]])
  assert.equal(resolveCompleteChamberWipePair(first,lines,terms),null);
 const override=new Map(terms);Object.defineProperty(override,'userKeys',{value:new Set(['chamber'])});
 assert.equal(resolveCompleteChamberWipePair(first,page,override),null);
 assert.equal(resolveCompleteChamberWipePair(second,page,new Map([['chamber','Chamber']])),null);
 assert.equal(resolveCompleteChamberWipePair(first,page,new Map([['scrubpad','未知工具']])),null);
 const conflict=new Map(terms);Object.defineProperty(conflict,'conflicts',{value:new Set(['ht4812'])});
 assert.equal(resolveCompleteChamberWipePair(second,page,conflict),null);
});
