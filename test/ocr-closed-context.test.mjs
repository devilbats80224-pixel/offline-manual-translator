import {sealImmediateGraphicReading,readImmediateGraphicReading} from '../src/upload-coverage.mjs';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {prepareOwnedOcrContextReadings} from '../src/ocr-closed-context.mjs';
const figure=[0,0,600,500];
const rows=(texts)=>texts.map((text,i)=>({text,kind:'label',confidence:95,rect:{x:20,y:30+i*15,w:450,h:12},box:[20,400-i*15,470,412-i*15],figure:[...figure]}));
test('closed same-image objective and whole final-wipe grammar produce Chinese for every member before inference',()=>{
 const objective=rows(['TO PM THE AMAT EXAMPLE 123 CHAMBER IN AN EFFECTIVE AND TIMELY MANNER, WHILE','IMPROVING PARTICLE PERFORMANCE, TOOL RECOVERY AND MAXIMIZE TOOL UPTIME']);
 const result=prepareOwnedOcrContextReadings(objective,{current:()=>true});
 assert.equal(result.size,2);
 assert.match(result.get(objective[0]).text,/AMAT EXAMPLE 123 Chamber/u);
 assert.match(result.get(objective[1]).text,/復機效率/u);
 const final=rows(['THE USE OF HT5790S MiraWIPES® DURING FINAL WIPE PORTION OF','PROCEDURE IS A CRITICAL STEP TO EFFECTIVELY REMOVING','PARTICLE DEFECTS FROM LAM 1234 METAL ETCH']);
 const q=prepareOwnedOcrContextReadings(final,{current:()=>true});
 assert.equal(q.size,3);
 assert.match(q.get(final[0]).text,/HT5790S MiraWIPES®.*高纖無塵布/u);
 assert.match(q.get(final[2]).text,/LAM 1234.*粒子缺陷/u);
});
test('deny ambiguous adjacency, other figure/column, corrupted source, override, stale and changed numeric scope',()=>{
 const pair=()=>rows(['TO PM THE AMAT DEMO 45 CHAMBER IN AN EFFECTIVE AND TIMELY MANNER, WHILE','IMPROVING PARTICLE PERFORMANCE, TOOL RECOVERY AND MAXIMIZE TOOL UPTIME']);
 for(const mutate of [
  q=>{q[1].figure=[0,0,500,500]},
  q=>{q[1].rect.x=370},
  q=>{q[1].rect.y=100},
  q=>{q[1].text='IMPROVING � PARTICLE PERFORMANCE, TOOL RECOVERY AND MAXIMIZE TOOL UPTIME'},
  q=>{q[1].readingOnly=true},
  q=>{q[1].confidence=65},
  q=>{q.push({...q[1],rect:{...q[1].rect}})},
  q=>{q[1].text+=' IN ONLY 3 MINUTES'}
 ]){const q=pair();mutate(q);assert.equal(prepareOwnedOcrContextReadings(q,{current:()=>true}).size,0);}
 const q=pair();assert.equal(prepareOwnedOcrContextReadings(q,{current:()=>true,overridden:x=>x===q[1]}).size,0);
 let live=true;const map=prepareOwnedOcrContextReadings(q,{current:()=>live});live=false;assert.equal(map.get(q[0]).current(),false);
});

test('split fresh-wipe and final IPA wipe grammars preserve entire printed condition and all three original lines',()=>{
 const a=rows(['Step 31: Replace MiraWIPE® with a fresh MiraWIPE® as necessary, and continue wiping','hot plate until MiraWIPE® is no longer able to remove visible film']);
 const r=prepareOwnedOcrContextReadings(a,{current:()=>true});
 assert.equal(r.size,2);assert.match(r.get(a[0]).text,/31.*視需要.*高纖無塵布/u);assert.match(r.get(a[1]).text,/加熱板.*直到.*不再能去除可見薄膜/u);
 const b=rows(['Step 30: Dampen the HT5790S MiraWIPES® with IPA and perform a THOROUGH AND','EFFECTIVE FINAL WIPE-DOWN of the entire buffer lid assembly – including','quartz windows, slots and all vacuum sealing surfaces']);
 const q=prepareOwnedOcrContextReadings(b,{current:()=>true});assert.equal(q.size,3);assert.match(q.get(b[0]).text,/30.*IPA.*HT5790S/u);assert.match(q.get(b[1]).text,/Buffer.*上蓋/u);assert.match(q.get(b[2]).text,/石英.*狹槽.*真空密封/u);
 const c=rows(['Step 31: Replace MiraWIPE® with a fresh MiraWIPE® as necessary, and continue wiping','hot plate until MiraWIPE® is no longer able to remove visible film or after 4 seconds']);
 assert.equal(prepareOwnedOcrContextReadings(c,{current:()=>true}).size,0);
});
test('split sponge cleaning and printed figure references retain the exact action and units',()=>{
 const a=rows(['Step 41: Wipe the chamber periodically with the UltraSOLV® Sponge during the scrub','process. When the sponge becomes loaded up with process residue wring it out in','the DI water (See Fig 15 & 16)']);
 const r=prepareOwnedOcrContextReadings(a,{current:()=>true});assert.equal(r.size,3);
 assert.match(r.get(a[0]).text,/41.*UltraSOLV® Sponge.*Chamber/u);
 assert.match(r.get(a[2]).text,/去離子水.*圖 15 與 16/u);
 const v=rows(['Step 40: Using same technique, wipe the inside of the isolation valve with the HT4754','UltraSOLV® Sponge']);
 assert.equal(prepareOwnedOcrContextReadings(v,{current:()=>true}).size,2);
 const cut=rows(['Step 40: Using same technique, wipe the inside of the isolation valve with the HT4754','UltraSOLV® Sponge and IPA']);
 assert.equal(prepareOwnedOcrContextReadings(cut,{current:()=>true}).size,0);
});


test('actual page dispatch admits a separate owned closed OCR reading, not a protected or unknown owner',async()=>{
 const {readFile}=await import('node:fs/promises'),{bulkImageClaimsAt,graphicSourceUnknownAt,disjointBulkClosedOcrOwner}=await import('../src/public-technical-image-bulk.mjs'),{publicImageReadingCatalog}=await import('../src/public-technical-image-reading-catalog.mjs'),{stickyHeldConfirmationCurrent}=await import('../src/ocr-coverage.mjs');
 const claim=publicImageReadingCatalog.find(c=>c.document==='foamtec-33'&&c.page===12);assert.ok(claim);assert.equal(graphicSourceUnknownAt(claim.edition,claim.page),0);assert.ok(bulkImageClaimsAt(claim.edition,claim.page,claim.rotation).length);
 const source=await readFile(new URL('../src/app.mjs',import.meta.url),'utf8'),start=source.indexOf('        const closedOcrBaseAllowed='),end=source.indexOf('        let alternateAccepted=',start);assert.ok(start>0&&end>start);
 const dispatch=new Function('bindings','const {__LITE__,reviewedNativeOcrPage,j,index,publicImageRecovery,bulkRecovery,graphicSourceUnknownAt,isPublicTechnicalImagePage,stickyHeldConfirmationCurrent,alternateSourceCurrent,bulkLive,bulkClaimOverride,terms,disjointBulkClosedOcrOwner,coverageDoc,readNativeOcrLineDuplicate,hasNativeLayeredTitleSource,reviewedMemoryOverridePresent,activePrivateEntriesFor,memoryScopeFor,fileCorrectionScope,scopeFor,prepareOwnedOcrContextReadings,data}=bindings;'+source.slice(start,end)+'return closedOcrReadings;');
 let live=true,override=false,duplicate=false,title=false,unknown=0;const p=claim.page,e=claim.edition,doc={fileDigest:e,sections:[...Array(p-1),{view:{rotation:claim.rotation}}]},j={doc};
 const candidate=()=>rows(['TO PM THE AMAT EXAMPLE 123 CHAMBER IN AN EFFECTIVE AND TIMELY MANNER, WHILE','IMPROVING PARTICLE PERFORMANCE, TOOL RECOVERY AND MAXIMIZE TOOL UPTIME']).map(x=>({...x,figure:[0,0,600,450]}));
 const run=(labels,extra={})=>dispatch({__LITE__:false,reviewedNativeOcrPage:()=>false,j,index:p,publicImageRecovery:null,bulkRecovery:{},graphicSourceUnknownAt:()=>unknown,isPublicTechnicalImagePage:()=>false,stickyHeldConfirmationCurrent,alternateSourceCurrent:()=>live,bulkLive:()=>live,bulkClaimOverride:()=>override,terms:new Map(),disjointBulkClosedOcrOwner,coverageDoc:doc,readNativeOcrLineDuplicate:()=>duplicate,hasNativeLayeredTitleSource:()=>title,reviewedMemoryOverridePresent:()=>false,activePrivateEntriesFor:()=>[],memoryScopeFor:()=>'',fileCorrectionScope:()=>'',scopeFor:()=>'',prepareOwnedOcrContextReadings,data:{labels},...extra});
 const a=candidate(),result=run(a);assert.equal(result.size,2);assert.match(result.get(a[0]).text,/AMAT EXAMPLE 123 Chamber/u);assert.match(result.get(a[1]).text,/復機效率/u);assert.equal(result.get(a[0]).paintAuthority,false);assert.equal(result.get(a[0]).automaticStore,false);
 live=false;assert.equal(result.get(a[0]).current(),false);live=true;assert.equal(result.get(a[0]).current(),false);
 for(const mutate of [x=>x.forEach(r=>{r.figure=claim.anchor.slice();r.box=claim.anchor.slice()}),x=>x[0].readingOnly=true]){const q=candidate();mutate(q);assert.equal(run(q).size,0);}
 for(const set of [()=>override=true,()=>duplicate=true,()=>title=true,()=>unknown=1]){set();assert.equal(run(candidate()).size,0);override=duplicate=title=false;unknown=0;}
 assert.equal(run(candidate(),{publicImageRecovery:{}}).size,0);assert.equal(run(candidate(),{isPublicTechnicalImagePage:()=>true}).size,0);assert.equal(run(candidate(),{reviewedNativeOcrPage:()=>true}).size,0);
 assert.equal(run(candidate(),{terms:Object.assign(new Map(),{userKeys:new Set(['AMAT'])})}).size,0);
});

test('actual ordinary closed-group commit retains its exact private guard across ready-page staging',async()=>{
 const {createOrderedImageCommitBuffer}=await import('../src/image-prefetch.mjs');
 const {readFile}=await import('node:fs/promises');
 const source=await readFile(new URL('../src/app.mjs',import.meta.url),'utf8');
 const start=source.indexOf('const closedOcr=closedOcrReadings.get(x);'),end=source.indexOf('if(!__LITE__&&x.sourceGroupedObservation',start);
 assert.ok(start>0&&end>start);
 // This partial source fixture lacks an authenticated PDF page; the real immediate receipt must refuse authority.
 const run=new Function('labels','closedOcrReadings','closedOcrBulkCurrent','sealImmediateGraphicReading','readImmediateGraphicReading','const closedOcrGuards=[],observations=[],lines=[],result=[],unresolved=[],focus=false,syntheticPublic=false,data={labels},index=1,coverageDoc=null,coverageContext=null,ocrContext=null;let unplaced=0;'+source.slice(source.indexOf('const figureCompared=new Map();'),source.indexOf('const figurePrepared=new Map();',source.indexOf('const figureCompared=new Map();')))+'for(const x of labels){'+source.slice(start,end)+'}return closedOcrGuards;');
 for(const reason of ['held-source','override','current']){
  const labels=rows(['TO PM THE AMAT EXAMPLE 123 CHAMBER IN AN EFFECTIVE AND TIMELY MANNER, WHILE','IMPROVING PARTICLE PERFORMANCE, TOOL RECOVERY AND MAXIMIZE TOOL UPTIME']);
  let overridden=false;
  const map=prepareOwnedOcrContextReadings(labels,{current:()=>true,overridden:()=>overridden});
  assert.equal(map.size,2);
  const guards=run(labels,map,null,sealImmediateGraphicReading,readImmediateGraphicReading);assert.equal(guards.length,2);
  const committed=[];const staged=createOrderedImageCommitBuffer({next:()=>committed.length+1,commit:p=>committed.push(p)});
  staged.store(2,{},null,()=>guards.every(current=>current()));
  if(reason==='held-source')labels[1].bulkImageSourceHeld=true;
  if(reason==='override')overridden=true;
  if(reason==='current'){staged.store(1,{},null,()=>true);assert.deepEqual(committed,[1,2]);}
  else{assert.throws(()=>staged.store(1,{},null,()=>true),/來源已變動/);assert.deepEqual(committed,[1]);}
 }
});
