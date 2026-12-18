import assert from 'node:assert/strict';
import {test} from 'node:test';
import {renderText,resolveVerifiedWipeDraft,verifySavedProcedure} from '../src/core.mjs';

const page=['The process chamber needs a final wipe using an IPA-saturated MiraWIPE®.'];
const options={maintenanceContext:true,nativePageLines:page};
const a='7. Be sure to wipe every pump port, slit valve, and O-ring surface.';
const b='8) Use a freshly IPA-saturated MiraWIPE® to wipe the upper reflector plate.';
const source=a+' '+b;
const target='7. 務必擦拭所有泵浦孔、狹縫閥和 O 型環表面。 8) 用剛以 IPA 浸透的 MiraWIPE® 高纖無塵布擦拭上方反射板。';

test('the runtime resolves an alternate source form by approved roles before model and rechecks restored text',async()=>{
 const direct=resolveVerifiedWipeDraft(source,options);
 assert.deepEqual(direct?.relations,['final-wipe.all-targets','final-wipe.fresh-ipa-reflector']);
 const actual=await renderText(source,new Map(),()=>assert.fail('unexpected inference'),options);
 assert.equal(actual.text,target);
 assert.equal(actual.verifiedProcedure,true);
 assert.equal(await verifySavedProcedure(source,target,new Map(),options),true);
 assert.equal(await verifySavedProcedure(source,target,new Map(),{nativePageLines:[]}),false);
 for(const unknown of [source.replace('every','some'),source.replace('upper','lower'),source.replace('IPA-','DI-water-'),source.replace('8)','9)'),b+' '+a]){
  assert.equal(resolveVerifiedWipeDraft(unknown,options),null);
  assert.equal(await verifySavedProcedure(unknown,target,new Map(),options),false);
 }
});

test('post-scrub alternative syntax preserves risk, optionality, timing, and use of both either-or options',async()=>{
 const line='Then it is recommended to wipe the just scrubbed areas immediately with the back of the ScrubPAD® or an UltraSOLV® HT4790 Wiper, so as to prevent re-adhesion to the chamber.';
 const lines=['Vacuum chamber wet clean','Use the ScrubPAD to clean the chamber surfaces. Since the chamber is typically cleaned at 60','°C,',line];
 const result=await renderText(line,new Map(),()=>assert.fail('unexpected inference'),{nativePageLines:lines});
 assert.equal(result.text,'因此建議立即用 ScrubPAD® 的背面或 UltraSOLV® HT4790 擦拭片，擦拭剛刷洗過的區域，以免殘留物重新附著在 Chamber 上。');
 for(const changed of [line.replace('immediately','after a delay'),line.replace('or an','and an'),line.replace('back','front'),line.replace('prevent','enable')]){
  assert.equal(resolveVerifiedWipeDraft(changed,{nativePageLines:[...lines.slice(0,-1),changed]}),null);
 }
});
