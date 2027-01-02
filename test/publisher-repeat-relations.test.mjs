import {projectRequiredTerminology} from '../src/required-chamber-terminology.mjs';
import test from 'node:test';import assert from 'node:assert/strict';import {readPublisherRepeatRelation} from '../src/publisher-repeat-relations.mjs';import {renderText,verifySavedProcedure} from '../src/core.mjs';import {printedNumericInvariant} from '../src/printed-literal-policy.mjs';import {translationIssues} from '../src/translation-quality.mjs';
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

test('complete repeated abrasion and chamber operation keep all numbers in original occurrence order and printed products',async()=>{
 const source='After completely scrubbing entire front side of the graphite electrode with the 140 Grit Diamond ScrubPAD, using the same technique described above, repeat steps 2 – 6 using the 280 Grit Diamond ScrubPAD';
 const target=(await renderText(source,new Map(),no,{maintenanceContext:true})).text;
 assert.ok(printedNumericInvariant(source,target).exact);
 assert.match(target,/140 Grit 鑽石研磨墊（Diamond ScrubPAD）.*石墨電極.*完全刷洗.*步驟 2 – 6.*280 Grit 鑽石研磨墊（Diamond ScrubPAD）/u);
 const repeat='Continue to repeat this SCRUB – WIPE – RINSE procedure outlined in steps 2 through 5 for the remainder of the LAM 4520 Oxide ETCH Chamber';
 const q=await renderText(repeat,new Map(),no,{nativePageLines:['Step 1:',repeat,'Step 2:'],maintenanceContext:true});
 assert.ok(printedNumericInvariant(repeat,q.text).exact);
 assert.match(q.text,/步驟 2 至 5.*LAM 4520 氧化物蝕刻腔體/u,'historical deterministic reading is not rewritten');
 const current=projectRequiredTerminology(repeat,q.text,new Map());assert.match(current,/步驟 2 至 5.*LAM 4520 氧化物蝕刻腔室/u);assert.ok(printedNumericInvariant(repeat,current).exact);
});
