import test from 'node:test';import assert from 'node:assert/strict';import {readPublisherRepeatRelation} from '../src/publisher-repeat-relations.mjs';import {renderText,verifySavedProcedure} from '../src/core.mjs';import {translationIssues} from '../src/translation-quality.mjs';
const no=()=>assert.fail('verified repeated procedure tried model');
test('repeat step roles retain actual grade, equipment, wetness and removal destination',async()=>{
 const cases=[
 ['Repeat steps 11 - 14, scrubbing the remaining areas of the DPS® Chamber, ensuring to rinse out UltraSOLV® Sponge and unload 800 Grit Diamond ScrubPAD as necessary',/11 - 14.*DPS® Chamber.*UltraSOLV® Sponge.*800 Grit.*ScrubPAD.*沉積物/u],
 ['Repeat steps 6 – 9, scrubbing the remaining areas of the Quantum–X™ process chamber as much as possible. Rinse out the UltraSOLV® Sponge and unload 280 Grit Diamond ScrubDISK® onto the UltraSOLV® Sponge as necessary',/6 – 9.*盡可能.*Quantum–X™.*280 Grit.*ScrubDISK®.*卸除至 UltraSOLV® Sponge/u],
 ['Continue to perform steps 5 thru 8 until the outer ring of the Heater has been completely scrubbed ensuring to rinse UltraSOLV® Sponge and unload 360 Diamond Grit ScrubPAD as necessary.',/5 至 8.*加熱器外環.*360 Diamond Grit ScrubPAD.*沉積物/u],
 ['Continue to repeat this SCRUB – WIPE – RINSE procedure outlined in steps 5 - 8 for the remainder of the Metal ETCH Chamber. The KEY POINT is to not let the wet deposition dry onto the chamber wall',/5 - 8.*刷洗、擦拭、沖洗.*不得讓濕潤的沉積物乾/u],
 ['Continue to repeat process throughout entire chamber, slit valves and turbo transition manifold until all deposition is removed. It is important to keep the ScrubPAD and chamber moist with DI water during clean',/所有沉積物都清除.*去離子水（DI water）.*保持.*濕潤/u],
 ];for(const [s,p] of cases){const ctx={nativePageLines:['Step 1:',s,'Step 9:'],maintenanceContext:true},r=await renderText(s,new Map(),no,ctx);assert.match(r.text,p);assert.deepEqual(translationIssues(s,r.text,true),[]);assert.equal(await verifySavedProcedure(s,r.text,new Map(),ctx),true);}
 assert.equal(readPublisherRepeatRelation(cases[0][0].replace('unload 800 Grit Diamond ScrubPAD','unload the wafer'),{}),null);
 assert.equal(readPublisherRepeatRelation(cases[3][0].replace('to not let','to let'),{}),null);
 assert.equal(readPublisherRepeatRelation(cases[4][0].replace('DI water','IPA'),{}),null);
 const fragment='Continue to repeat this SCRUB – WIPE – RINSE procedure outlined in steps 4 thru 7 for the remainder of the LAM 2300 Oxide ETCH parts (See Fig 14, 15';assert.match(readPublisherRepeatRelation(fragment,{next:'Step 9:'}),/圖 14、15/u);assert.equal(readPublisherRepeatRelation(fragment,{next:'16)'}),null);
});
