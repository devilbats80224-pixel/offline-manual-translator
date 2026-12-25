import assert from 'node:assert/strict';
import {test} from 'node:test';
import {createHash} from 'node:crypto';
import {renderText} from '../src/core.mjs';
import {verifiedFinalWipeAction} from '../src/wipe-action-roles.mjs';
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
