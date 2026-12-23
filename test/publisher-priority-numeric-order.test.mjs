import test from 'node:test';import assert from 'node:assert/strict';import {renderText,verifySavedProcedure} from '../src/core.mjs';
const no=()=>assert.fail('approved exact source relationship used model');
const cases=[
 ['Continue to repeat this SCRUB – WIPE – RINSE procedure outlined in steps 4 thru 7 for the remainder of the LAM 2300 Oxide ETCH parts (See Fig 14, 15','Step 8:','Step 9:',/4 至 7.*LAM 2300 氧化物蝕刻零件.*圖 14、15/u],
 ['Continue to repeat this SCRUB – WIPE – RINSE procedure outlined in steps 4 through 6 for the remainder of the LAM 4520 Oxide ETCH Chamber','Step 7:','Step 8:',/4 至 6.*LAM 4520 氧化物蝕刻腔室/u],
 ['This important step must be effectively followed in order to achieve the maximum efficiency of tool recovery and performance. Continue to wipe-down all of the effected PM areas within the ETCH Chamber repeatedly until all MiraWIPES® no longer remove any more deposition. Ensure to wipe down all spare parts, including quartz pieces, ceramic rings and chamber shields that are placed back into the LAM 9600 Metal ETCH Chamber using additional IPA dampened HT5790S MiraWIPES®','IMPORTANT:','Fig 9a: Current fab wiper after completely wiping LAM 9600',/蝕刻腔室.*直到.*不再去除沉積物.*LAM 9600 金屬蝕刻腔室.*腔室遮罩.*另外使用.*IPA.*HT5790S MiraWIPES®/u],
 ['Ensure to wipe down all spare parts placed back into the LAM 9600 Metal ETCH chamber using additional IPA dampened HT5790S MiraWIPES®','Step 12:',null,/LAM 9600 金屬蝕刻腔室.*備用零件.*另外使用.*IPA.*HT5790S MiraWIPES®/u],
];
const numeric=s=>s.match(/\d+(?:[.,]\d+)*/gu)??[];
test('all four reviewed publisher source relations preserve source numeric order, exact compounds and fresh/saved shared route',async()=>{
 for(const [s,previous,next,expected] of cases){const ctx={maintenanceContext:true,nativePageLines:[previous,s,...(next?[next]:[])]};const r=await renderText(s,new Map(),no,ctx);assert.match(r.text,expected);assert.deepEqual(numeric(r.text),numeric(s));assert.equal(await verifySavedProcedure(s,r.text,new Map(),ctx),true);}
});
