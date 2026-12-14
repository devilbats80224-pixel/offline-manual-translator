import test from 'node:test';
import assert from 'node:assert/strict';
import {renderText,verifySavedProcedure,preserveInstruction} from '../src/core.mjs';
import {publicReviewedPdf} from '../src/public-reviewed-identification.mjs';
import {cassetteFeedProcedureContext} from '../src/procedure-zh.mjs';
const edition=publicReviewedPdf.find(x=>x.id==='mit-lam-rainbow');
const fixture=(...rows)=>[{units:rows.map(text=>({text}))}];
const flow=fixture(
 'The single-wafer processor is used in automatic mode with cassette-to-cassette transfer.',
 'The picker withdraws the sample wafer from the input cassette.',
 'Press the STOP button after the first wafer begins loading.',
);
const normal='The FEED HOLD command only prevents additional wafers from the input cassette from entering the tool for processing.';
const typo=normal.replace('cassette from','cassette form').replace('FEED HOLD','STOP');
const deliver=async(source,context)=>renderText(source,new Map(),async()=>null,{cassetteFeedContext:context});

test('a corroborated cassette feed procedure preserves control label, only, source and destination',async()=>{
 const ctx=cassetteFeedProcedureContext(flow);
 assert.equal(preserveInstruction(normal),true);
 assert.equal(await verifySavedProcedure(typo,'STOP 指令只會阻止後續晶圓從進料晶圓匣送入設備處理。',new Map()),false);
 const got=await deliver(normal,ctx);
 assert.equal(got.verifiedProcedure,true);
 assert.equal(got.text,'FEED HOLD 指令只會阻止後續晶圓從進料晶圓匣送入設備處理。');
 assert.equal(await verifySavedProcedure(normal,got.text,new Map(),{cassetteFeedContext:ctx}),true);
 for(const other of [
   normal.replace('from the input cassette','into the input cassette'),
   normal.replace('command only prevents','automatically stops'),
   normal.replace('command','manual switch'),
   normal.replace('FEED HOLD','EMERGENCY STOP'),
   normal.replace('only prevents','prevents'),
   normal.replace('for processing.','for processing and shuts down the chamber.'),
   normal.replace('additional wafers','the current wafer'),
   normal.replace('input cassette','exit cassette'),
 ])assert.notEqual((await deliver(other,ctx)).verifiedProcedure,true,other);
 assert.notEqual((await deliver(normal,null)).verifiedProcedure,true);
});
test('an apparent printed transposition is accepted only with the verified edition plus another corroborating instruction',async()=>{
 const matched=cassetteFeedProcedureContext(flow,edition);
 const printed=await deliver(typo,matched);
 assert.equal(printed.verifiedProcedure,true);
 assert.equal(printed.issue,'corroborated-printed-form-for-from');
 assert.equal(printed.text,'STOP 指令只會阻止後續晶圓從進料晶圓匣送入設備處理。');
 for(const ctx of [
  cassetteFeedProcedureContext(flow),
  cassetteFeedProcedureContext(flow,{...edition,key:'other'}),
  cassetteFeedProcedureContext(fixture(...flow[0].units.slice(0,2).map(x=>x.text)),edition),
 ])assert.notEqual((await deliver(typo,ctx)).verifiedProcedure,true);
});

test('the named control keeps its measured emphasis in a wrapped translated command-limit explanation',async()=>{
 const {pdfEmphasisPlan}=await import('../src/pdf-style.mjs');
 const ordinary={bold:false,italic:false,ink:'rgb(0, 0, 0)'},heavy={...ordinary,bold:true};
 const runs=[{text:'The',...ordinary},{text:'FEED HOLD',...heavy},{text:'command only prevents additional wafers',...ordinary},{text:'from proceeding into the process tool.',...ordinary}];
 const en=runs.map(r=>r.text).join(' ');
 const zh='FEED HOLD 指令只會阻止後續晶圓進入製程設備。';
 assert.deepEqual(pdfEmphasisPlan(runs,zh,{source:en}),{base:ordinary,spans:[{target:'FEED HOLD',...heavy}]});
 for(const invalid of [zh.replace('FEED HOLD','STOP'),zh+' FEED HOLD',zh.replace('只會阻止','會切斷')])
  assert.equal(pdfEmphasisPlan(runs,invalid,{source:en}),null);
});
