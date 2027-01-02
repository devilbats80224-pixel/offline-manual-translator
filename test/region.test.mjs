import test from 'node:test';
import assert from 'node:assert/strict';
import {boxFromPoints,repairNotes} from '../src/region-repair.mjs';
test('selection is normalized, handles reverse and off-page drags, rejects taps',()=>{
 const r={left:20,top:100,width:400,height:500};
 assert.deepEqual(boxFromPoints(r,[500,600],[120,200]),{x:.25,y:.2,w:.75,h:.8});
 assert.ok(boxFromPoints(r,[20,100],[21,101]));assert.equal(boxFromPoints(r,[20,100],[20,100]),null);
});
test('fixed snippets retain their page position and reject an out-of-page crop',()=>{
 const a={page:3,box:{x:.1,y:.2,w:.3,h:.4},source:'HEATER',translation:'加熱器'};
 assert.deepEqual(repairNotes([a]),[a]);
 assert.throws(()=>repairNotes([{...a,box:{x:.1,y:.2,w:.3,h:1}}]),/範圍/u);
 assert.throws(()=>repairNotes([{...a,page:0}]),/頁碼/u);
});

test('an edit replaces only the same highly overlapping crop on the same page',async()=>{
 const {rememberRepair}=await import('../src/region-repair.mjs');
 const a={page:2,box:{x:.1,y:.2,w:.15,h:.08},source:'HEATER',translation:'加熱器'};
 const b={...a,box:{...a.box,x:.52},source:'LOAD',translation:'裝載'};
 const c={...a,box:{...a.box,x:.106},translation:'除氣加熱器'};
 assert.deepEqual(rememberRepair([a,b],c,3),[c,b]);
 assert.deepEqual(rememberRepair([a,b],{...c,page:3},3),[a,b,{...c,page:3}]);
});

test('a crop binds through the viewport transform to a unique original raster and supersedes only its OCR label',async()=>{
 const {pdfRepairRegion,matchingOcrRepair}=await import('../src/region-repair.mjs');
 const view={width:1000,height:800,convertToPdfPoint:(x,y)=>[20+x/2,430-y/2]};
 const note={box:{x:.2,y:.3,w:.1,h:.05}};
 const a=[100,285,200,330],b=[300,285,400,330];
 const valid=pdfRepairRegion(note,view,[a,b]);
 assert.deepEqual(valid.sourceBox.map(x=>Math.round(x*1e6)/1e6),[120,290,170,310]);
 assert.deepEqual(valid.figure,a);
 assert.equal(matchingOcrRepair(valid,[130,294,168,308],a),true);
 assert.equal(matchingOcrRepair(valid,[131,295,166,305],b),false);
 assert.equal(matchingOcrRepair(valid,[130,312,169,325],a),false);
 assert.equal(pdfRepairRegion(note,view,[a,[110,280,190,320]]).figure,null);
});

test('actual manual patch route receives and returns all lines beyond old source and target truncation',async()=>{
 const {readFileSync}=await import('node:fs'),app=readFileSync(new URL('../src/app.mjs',import.meta.url),'utf8'),shell=readFileSync(new URL('../src/shell.html',import.meta.url),'utf8');
 const start=app.indexOf('async function renderPatch(source,j)'),end=app.indexOf('async function recognizeRegion(',start);assert.ok(start>=0&&end>start);
 const {actualMarianCapacityHold}=await import('../src/actual-model-capacity-source.mjs');
 const seen=[],renderPatch=new Function('actualMarianCapacityHold','termsFor','activeGlossary','modelInputForOwnedSource','sourceConflictFor','renderText','splitLong',app.slice(start,end)+'\nreturn renderPatch;')(actualMarianCapacityHold,()=>new Map(),()=>'',x=>[x],()=>false,async piece=>{seen.push(piece);return {text:'繁中 '+piece};},x=>[x]);
 const lines=Array.from({length:40},(_,i)=>'Read the entire original operation source line '+i+' with complete visible content.');
 const source=lines.join('\n');assert.ok(source.length>1400);
 const result=await renderPatch(source,{});assert.deepEqual(seen,lines);assert.equal(result.translation,lines.map(x=>'繁中 '+x).join('\n'));assert.ok(result.translation.length>2200);
 await assert.rejects(renderPatch(' \n ',{}),/沒有可翻譯文字/);
 assert.doesNotMatch(shell,/<textarea id="region-(?:source|translation)"[^>]*maxlength/u);
 assert.doesNotMatch(app,/r\.translation\.slice\(0,2200\)|\.join\('\\n'\)\.slice\(0,1400\)|jobs\.length>=LIMIT|entries\.length>LIMIT/u);
});

test('actual manual patch uses one complete source before true model capacity split and retains exact unresolved clause',async()=>{
 const {readFileSync}=await import('node:fs'),app=readFileSync(new URL('../src/app.mjs',import.meta.url),'utf8');
 const start=app.indexOf('async function renderPatch(source,j)'),end=app.indexOf('async function recognizeRegion(',start);assert.ok(start>=0&&end>start);
 const {actualMarianCapacityHold,recoverActualModelCapacity}=await import('../src/actual-model-capacity-source.mjs');
 const {modelInputForOwnedSource}=await import('../src/source-semantic-group.mjs');
 const {printedNumericInvariant}=await import('../src/printed-literal-policy.mjs');
 const {translationIssues:regionIssues}=await import('../src/translation-quality.mjs');
 const {admitsDomainSentence}=await import('../src/domain-candidate-admission.mjs');
 const {conditionScreen,exactBrandOrder}=await import('../src/whole-source-operational-screen.mjs');
 const {acceptsApprovedEtchText}=await import('../src/etch-equipment-terms.mjs');
 const {acceptsApprovedBrandText}=await import('../src/approved-consumable-brands.mjs');
 const calls=[],j={},source='Inspect the panel. Check the indicator.',hold={text:source,untranslated:true,issue:'marian-input-token-limit'};
 const run=new Function('termsFor','activeGlossary','modelInputForOwnedSource','sourceConflictFor','renderText','actualMarianCapacityHold','recoverActualModelCapacity','printedNumericInvariant','regionIssues','maintenanceContext','admitsDomainSentence','conditionScreen','exactBrandOrder','acceptsApprovedEtchText','acceptsApprovedBrandText','compareJob','cancelled',app.slice(start,end)+'\nreturn renderPatch;')(
  ()=>new Map(),()=>'',modelInputForOwnedSource,()=>false,async piece=>{calls.push(piece);return piece.trim()==='Inspect the panel.'?{text:'檢查面板。'}:hold;},actualMarianCapacityHold,recoverActualModelCapacity,printedNumericInvariant,regionIssues,()=>false,admitsDomainSentence,conditionScreen,exactBrandOrder,acceptsApprovedEtchText,acceptsApprovedBrandText,j,false);
 const out=await run(source,j);assert.deepEqual(calls,[source,'Inspect the panel. ','Check the indicator.']);assert.equal(out.translation,'檢查面板。 Check the indicator.');assert.equal(out.review,true);
});
