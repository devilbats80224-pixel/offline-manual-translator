import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {makeWorkspace,readWorkspace,readReceipt} from '../src/workspace.mjs';
import {readPublicImageOcrObservations} from '../src/public-image-ocr-observations.mjs';
const raw=readFileSync(new URL('../src/app.mjs',import.meta.url),'utf8');
const start=raw.indexOf('const lines=[],result=[],unresolved=[],hints=[],labelBoxes=[],draftPreviewLabels=[]');
const init=raw.slice(start,raw.indexOf('\n',start));
const preparedStart=raw.indexOf('const takeFigurePrepared=',start);
assert.ok(preparedStart>start);
const prepared=raw.slice(preparedStart,raw.indexOf('\n',preparedStart));
const branchStart=raw.indexOf('if(x.lowConfidenceSourceObservation===true){',start);
const branchEnd=raw.indexOf('if(!publicImageRecovery&&!bulkRecovery',branchStart);
const heldStart=raw.indexOf('if(x.bulkImageSourceHeld===true){',branchEnd);
const held=raw.slice(heldStart,raw.indexOf('\n',heldStart));
const summaryStart=raw.indexOf("const label='PDF 第 '+index",heldStart);
const summaryEnd=raw.indexOf('requireConfirmation();',summaryStart);
assert.ok(start>=0&&branchStart>start&&branchEnd>branchStart&&heldStart>branchEnd&&summaryStart>heldStart&&summaryEnd>summaryStart);
const AsyncFunction=Object.getPrototypeOf(async function(){}).constructor;
const produce=new AsyncFunction('data','renderText','alternateSourceCurrent',`
 const index=1,coverageDoc={sections:[]},terms=[],halt={},coverageContext={},requireConfirmation=()=>{},requestMeta=()=>null,translateOnDemand=()=>{throw Error('no provider')},figureNumericDraftCurrent=(_,d)=>d,guardDomainSenseDraft=(_,d)=>d,printedNumericInvariant=()=>({exact:true}),publicImageRecovery=null,bulkRecovery=null,graphicSourceUnknownAt=()=>0,j={doc:{fileDigest:'synthetic'}},noConfirmedImageText='empty';
 ${init}
 const observeGraphic=(_x,r)=>observations.push(r);
 const figurePrepared=new Map();
 ${prepared}
 for(const x of data.labels){${raw.slice(branchStart,branchEnd)}${held}throw Error('unexpected route');}
 ${raw.slice(summaryStart,summaryEnd)}
 return {section,observations};
`);
const row=text=>({text,lowConfidenceSourceObservation:true});
const layoutSource=readFileSync(new URL('../src/layout.mjs',import.meta.url),'utf8');
const vectorStart=layoutSource.indexOf('const vectorLabels=vector.labels.map(');
const vectorEnd=layoutSource.indexOf('\n',vectorStart);
assert.ok(vectorStart>0&&vectorEnd>vectorStart);
const vectorize=new Function('vector',layoutSource.slice(vectorStart,vectorEnd)+'return vectorLabels;');
const file=new File(['synthetic bytes'],'fixture.pdf',{type:'application/pdf'});
const snapshot=async section=>(await readWorkspace(await makeWorkspace([{file,sections:[],imageSections:[section]}],'','auto'))).jobs[0].imageSections[0];
const heldDraft=source=>({text:source,untranslated:true});
test('actual unchanged low-confidence raster observation roundtrips rather than double-counting untranslated',async()=>{
 const data={labels:[row('Unreadable label')],rejected:{lowConfidence:1},imageCount:1};
 const {section,observations}=await produce(data,heldDraft,()=>true);
 const opened=await snapshot(section);
 assert.deepEqual(readPublicImageOcrObservations(opened),[0]);assert.equal(opened.imageReview.uncertain,1);assert.equal(opened.imageReview.untranslated,0);assert.equal(opened.unresolved[0],true);assert.deepEqual(observations.map(x=>[x.ownerBound,x.placement]),[[false,'reading-only']]);
 const bad={...opened,imageReview:{...opened.imageReview,untranslated:1}};
 assert.throws(()=>readReceipt([bad]),/未確認圖字辨識觀察/);
});
test('vector-only low-confidence rows plus true untranslated and distinct source-held group remain disjoint',async()=>{
 const data={labels:[row('Uncertain label'),...vectorize({labels:[row('Draft label'),row('Vector uncertain')]}),{text:'Untranslated confirmed role',bulkImageSourceHeld:true},{text:'Separate uncertain group',bulkImageSourceHeld:true,bulkImageObservationHeld:true}],rejected:{lowConfidence:3,unverified:1},imageCount:2};
 const draft=source=>source==='Draft label'?{text:'暫存譯文'}:heldDraft(source);
 const {section}=await produce(data,draft,()=>true),opened=await snapshot(section);
 assert.deepEqual(opened.publicImageOcrObservations,[0,2,4]);assert.equal(opened.imageReview.uncertain,7);assert.equal(opened.imageReview.untranslated,1);assert.deepEqual(opened.unresolved.slice(0,5),[true,true,true,true,true]);assert.equal(opened.result[1],'暫存譯文');assert.equal(opened.labelBoxes,undefined);
});
test('after asynchronous draft, changed source cannot write a snapshot observation',async()=>{
 const data={labels:[row('Original label')],rejected:{lowConfidence:1},imageCount:1};
 await assert.rejects(produce(data,async source=>{data.labels[0]=row('Replacement label');return heldDraft(source)},()=>true),/來源已變動/);
 const vectorData={labels:vectorize({labels:[row('Original vector')]}),rejected:{lowConfidence:0},imageCount:1};
 await assert.rejects(produce(vectorData,async source=>{delete vectorData.labels[0].lowConfidenceVectorObservation;return heldDraft(source)},()=>true),/來源已變動/);
});
