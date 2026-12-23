import {resolveScopedLexicalTerms} from '../src/scoped-lexical-resolution.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {renderText,preserveInstruction} from '../src/core.mjs';
import {pdfEmphasisPlan} from '../src/pdf-style.mjs';
const label='Trace Display Options';
const approved=new Map([[label.toLowerCase(),'曲線顯示選項']]);
const terms=resolveScopedLexicalTerms({defaults:new Map(),current:approved,approvedCurrent:approved}).terms;
const source='6. Click on the “'+label+'” tab';
const target='6. 點選「曲線顯示選項（'+label+'）」頁籤。';
test('a named, known tab can be translated deterministically without bypassing operation safeguards',async()=>{
 assert.equal(preserveInstruction(source),true);
 const noModel=async()=>null;
 const translated=await renderText(source,terms,noModel);
 assert.equal(translated.verifiedProcedure,true);
 assert.equal(translated.text,target);
 for(const row of [
  [source,new Map()], [source+' and reset the controller.',terms],
  [source.replace('Click on the','Do not click on the'),terms],
  [source.replace(' tab',' button'),terms],
 ])assert.notEqual((await renderText(row[0],row[1],noModel)).verifiedProcedure,true);
});
test('an unambiguous bilingual UI label preserves its original blue and bold ink, not the surrounding instruction',()=>{
 const normal={bold:false,italic:false,ink:'rgb(0, 0, 0)'};
 const heavy={bold:true,italic:false,ink:'rgb(24, 112, 191)'};
 const runs=[{text:'6. Click on the “',...normal},{text:label,...heavy},{text:'” tab',...normal}];
 assert.deepEqual(pdfEmphasisPlan(runs,target,{singleLine:true}),{base:normal,spans:[{target:'曲線顯示選項（'+label+'）',...heavy}]});
 const withoutClosingQuote=[runs[0],runs[1],{text:'tab',...normal}];
 assert.deepEqual(pdfEmphasisPlan(withoutClosingQuote,target,{singleLine:true,source}),{base:normal,spans:[{target:'曲線顯示選項（'+label+'）',...heavy}]});
 assert.equal(pdfEmphasisPlan(runs,target.replace(label,'Other Options'),{singleLine:true}),null);
 assert.equal(pdfEmphasisPlan(runs,target+' 曲線顯示選項（'+label+'）',{singleLine:true}),null);
 assert.equal(pdfEmphasisPlan([{...runs[0],ink:heavy.ink,...heavy},runs[1],runs[2]],target,{singleLine:true}),null);
});
