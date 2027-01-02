import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {renderText,verifySavedProcedure} from '../src/core.mjs';

const newManual=[
 ['Place a hazardous waste bag beside the chamber so the HT4754 UltraSOLV® sponge and Diamond ScrubPAD can be rinsed with DI water.',
  /危害廢棄物袋.*腔室旁.*去離子水.*HT4754.*鑽石研磨墊/u],
 ['Insert the HT1732 UltraSOLV® swab into the center hole of the Degas Heater Assembly to keep moisture out of the heater (See Fig 9).',
  /HT1732.*拭子.*除氣加熱器總成.*中央孔.*避免水分.*圖 9/u],
 ['Using DI water, lightly dampen UltraSOLV® sponge and HT4536D 360 grit diamond ScrubPAD. Ensure items are only lightly dampened and not dripping with DI water (See Fig 6).',
  /去離子水.*海綿.*HT4536D.*360 Grit 鑽石研磨墊.*不可滴水.*圖 6/u],
];
test('reviewed maintenance wording transfers to a new manual without a model call',async()=>{
 const terms=new Map();
 for(const [s,wanted] of newManual){
  let called=0;const p=await renderText(s,terms,async()=>{called++;return s;},{maintenanceContext:true});
  assert.equal(called,0,s);
  assert.equal(p.verifiedProcedure,true,s);
  assert.match(p.text,wanted);
  assert.ok(await verifySavedProcedure(s,p.text,terms,{maintenanceContext:true}));
 }
});
test('do not silently reuse a procedure after a critical value, chemical or condition changes',async()=>{
 for(const s of [newManual[0][0].replace('DI water','IPA'),newManual[1][0].replace('HT1732','HT1750'),newManual[2][0].replace('360','600'),newManual[2][0].replace('and not dripping','and dripping')]){
  const p=await renderText(s,new Map(),async()=>s,{maintenanceContext:true});
  assert.notEqual(p.verifiedProcedure,true,s);
 }
});
test('translation starts from verified wording; does not boot the model until new text needs it',()=>{
 const app=readFileSync(new URL('../src/app.mjs',import.meta.url),'utf8');
 const importBlock=app.split('async function addFiles')[1].split('async function runBatch')[0];
 assert.doesNotMatch(importBlock,/await prepareEngine\(/);
 assert.match(app,/const partDraft=await renderText\(part,terms,async\(x,reason\)=>\{const raw=await translateDraft\(x,lane,requestMeta\('body',renderContext,u,reason\)\);if\(x===source&&reason==='primary'&&typeof raw==='string'\)localPrimaryReading=raw;localModelObserved=true;if\(j.doc.renderComparison\|\|x!==part\)return raw;/);
 assert.match(app,/for\(const part of parts\)pieces\.push\(await renderPart\(part\)\)/);
 assert.match(app,/if\(ownerModelBatch&&\[\x27body\x27,\x27body-conflict\x27\]\.includes\(provenance\?\.area\)&&provenance.source&&typeof provenance.source===\x27object\x27&&provenance.context&&typeof provenance.context===\x27object\x27\)return ownerModelBatch.request\(text,provenance\);\s*return translateOnDemand\(text,signal,provenance\);/);
 assert.match(app,/const work=async\(\{index,u\},lane\)=>\{const plan=plans\[index\],page=first\+index\+1,ordinal=plan\.units\.indexOf\(u\);let stage='owner-resolve';try\{updateBodyProgress\(stage,page,ordinal\);const draft=await plan\.resolveDraft\(u,lane\);stage='owner-style';const styled=plan\.prepareOfficeStyle\?await plan\.prepareOfficeStyle\(draft,lane\):draft;stage='owner-compare';updateBodyProgress\(stage,page,ordinal\);return await plan\.completeIndependentOwner\(styled\);\}catch\(error\)\{if\(!signal\.aborted&&!cancelled\)recordOrdinaryBodyFailure\(j,\{stage,page,ordinal,error,expectedDoc:bodyAttemptDoc\}\);throw error;\}\};[\s\S]*?runOrderedMozillaOwners\(input,work,\{signal,width:ownerWindow,controller:ownerScheduler,costOf:\(\{u\}\)=>mozillaOwnerWorkCost\(u\.text\),activeBytes:activePageReservation\}\)[\s\S]*?else result=await runOrderedInference\(input,work,\{width:independentOwnerWidth\(\),signal\}\)/);
 assert.match(app,/verifiedPageDraft\(evidence,liveRevision/);
 assert.match(app,/保留英文，尚未校對/);
});

test('verified corpus terms follow equipment and exact SKU instead of spilling into other manuals',async()=>{
 const {reviewedCorpusTerms}=await import('../src/verified-corpus-terms.mjs');
 const docs=(...names)=>[{units:names.map(text=>({text}))}];
 const correctly=reviewedCorpusTerms(docs('AMAT 5500 TxZ Chamber PM','heater well'));
 assert.equal(correctly.get('heater well'),'加熱器凹槽');
 const outside=reviewedCorpusTerms(docs('AMAT Endura Degas Chamber PM','heater well'));
 assert.equal(outside.has('heater well'),false);
 const lam=reviewedCorpusTerms(docs('LAM 4520 Oxide Etch','Foamtec'));
 assert.match(lam.get('ht4580dw-5'),/研磨帶/u);
 assert.equal(lam.has('ht4580dw'),false);
 assert.equal(reviewedCorpusTerms(docs('LAM 4520XLE Oxide Etch','Foamtec')).has('ht4580dw-5'),false);
 assert.equal(reviewedCorpusTerms(docs('KLA Tencor P-7 Profiler')).get('stylus'),'觸針');
 assert.equal(reviewedCorpusTerms(docs('ASML Stepper 3 Operating Procedures')).get('barc'),'底部抗反射塗層');
 assert.equal(reviewedCorpusTerms(docs('ASML PAS5500 Operating Procedures')).get('barc'),'底部抗反射塗層');
 assert.equal(reviewedCorpusTerms(docs('TEL UNITY 2 DRM Chamber')).get('ceramic focus ring'),'陶瓷聚焦環');
});

test('reference-only models, different wafer sizes and suffixes do not import scoped supplies',async()=>{
 const {reviewedCorpusTerms}=await import('../src/verified-corpus-terms.mjs');
 const doc=(...units)=>[{units:units.map(text=>({text}))}];
 assert.equal(reviewedCorpusTerms(doc('AMAT P5000 Chamber PM','Related equipment only: LAM 4520')).size,0);
 assert.equal(reviewedCorpusTerms(doc('300 MM AMAT HDP Chamber PM')).size,0);
 assert.equal(reviewedCorpusTerms(doc('LAM 4520-XLE Oxide Etch Chamber')).size,0);
 assert.ok(reviewedCorpusTerms(doc('AMAT 200MM HDP Chamber PM')).has('ht4536d-10-1'));
 assert.ok(reviewedCorpusTerms(doc('AMAT 5500 TxZ Chamber PM')).has('heater well'));
});

test('remaining reviewed records attach exact scoped vocabulary without borrowing another model or part suffix',async()=>{
 const {reviewedCorpusTerms,verifiedCorpusTermCount}=await import('../src/verified-corpus-terms.mjs');
 const doc=(...units)=>[{units:units.map(text=>({text}))}];
 const degas=reviewedCorpusTerms(doc('AMAT ENDURA®* PVD DEGAS CHAMBER'));
 assert.equal(degas.get('degas heater lift ring'),'除氣加熱器升降環');
 assert.equal(degas.get('ht1732'),'UltraSOLV® 清潔拭子');
 assert.equal(degas.get('ht1732-50'),undefined);
 assert.equal(reviewedCorpusTerms(doc('AMAT ENDURA PVD Preclean Chamber')).size,0);
 const amat=reviewedCorpusTerms(doc('AMAT P5000 CVD CHAMBER'));
 assert.notEqual(amat.get('ht4536d-10'),amat.get('ht4536ds-10'),'Separate exact IDs must never substitute for one another');
 assert.equal(amat.get('ht4540s-10'),'400 Grit 開槽式碳化矽研磨墊');
 const tel=reviewedCorpusTerms(doc('TEL OXS ETCH'));
 assert.equal(tel.get('ht5723b-1'),'MiraWIPE® 大型無塵擦拭布','Do not choose a size when the source gives conflicting dimensions');
 assert.equal(tel.get('ht5291k-5'),'黑色 PolyCHECK® 檢查用擦拭布');
 assert.equal(tel.get('ht4580dw-1'),'800 Grit 鑽石研磨帶');
 assert.equal(reviewedCorpusTerms(doc('TEL OXS','AMAT P5000 CVD')).size,0);
 const lam=reviewedCorpusTerms(doc('Lam Rainbow 9600 Metal Etch System'));
 assert.equal(lam.get('exit load lock'),'出口裝載室');
 assert.equal(lam.get('ht4528d-10-1'),undefined,'MIT operator vocabulary cannot bring in another vendor PM kit');
 assert.equal(verifiedCorpusTermCount,271);
});

test('embedded part names do not attach to a prefix of another part number',async()=>{
 const {tokens}=await import('../src/core.mjs');
 const found=tokens('Use HT1732-50 with HT1732 and HT4536D-10-1.',new Map([['ht1732','拭子'],['ht4536d-10','360 號研磨墊']]));
 assert.deepEqual(found.map(x=>x.value),['HT1732-50','拭子（HT1732）','HT4536D-10-1']);
});

test('exact scoped labels from the added manuals render without a model',async()=>{
 const {reviewedCorpusTerms}=await import('../src/verified-corpus-terms.mjs');
 const {renderText}=await import('../src/core.mjs');
 const fixtures=[
  ['AMAT ENDURA®* PVD DEGAS CHAMBER','Degas Heater Lift Ring',/除氣加熱器.*升降環/u],
  ['AMAT P5000 CVD CHAMBER','HT4540S-10',/400 Grit 開槽式碳化矽研磨墊/u],
  ['TEL OXS ETCH','HT5291K-5',/黑色 PolyCHECK® 檢查用擦拭布/u],
  ['Lam Rainbow 9600 Metal Etch System','Exit Load Lock',/出口裝載室/u]
 ];
 for(const [head,source,expected] of fixtures){
   const terms=reviewedCorpusTerms([{units:[{text:head}]}]);
   const r=await renderText(source,terms,()=>{throw Error('exact known label tried to load a model: '+source);});
   assert.match(r.text,expected);
 }
});

test('AMAT PVD TxZ keeps ultrapure-water wipes separate from 5500 TxZ and IPA-based kits',async()=>{
 const {reviewedCorpusTerms}=await import('../src/verified-corpus-terms.mjs');
 const {renderText}=await import('../src/core.mjs');
 const doc=(...units)=>[{units:units.map(text=>({text}))}];
 const scope=reviewedCorpusTerms(doc('Maintenance Cleaning Procedure for AMAT PVD TxZ Chamber'));
 const result=await renderText('HT5790S-EHS',scope,()=>assert.fail('known exact TxZ part was sent to the model'));
 assert.match(result.text,/預浸超純水/u);
 assert.doesNotMatch(result.text,/異丙醇|IPA/u);
 assert.equal(scope.get('ht4580dc3-1'),'800 Grit 鑽石研磨盤');
 assert.equal(scope.get('ht4580dw-1'),'800 Grit 鑽石研磨帶');
 assert.equal(scope.has('ht5790s100'),false);
 assert.equal(reviewedCorpusTerms(doc('AMAT 5500 TxZ Chamber PM')).has('ht5790s-ehs'),false);
 assert.equal(reviewedCorpusTerms(doc('Related equipment only: AMAT PVD TxZ')).size,0);
 assert.equal(reviewedCorpusTerms(doc('AMAT PVD TxZ2 Chamber')).size,0);
 assert.equal(reviewedCorpusTerms(doc('AMAT 5500 TxZ Chamber','AMAT PVD TxZ Chamber')).size,0);
});

test('reviewed Profilm3D UI labels require Penn MET-05 and this source revision',async()=>{
 const {reviewedCorpusTerms}=await import('../src/verified-corpus-terms.mjs');
 const pdf=(title='Filmetrics Profilm3D White Light Interferometer',id='(MET-05)',revision='Version 1.0.0, Updated 4/19/2023',size=10)=>Array.from({length:size},(_,i)=>({units:(i===0?[title,id,revision]:i===1?['Filmetrics Profilm3D','Procedure Overview']:[]).map(text=>({text}))}));
 const terms=reviewedCorpusTerms(pdf());
 assert.equal(terms.size,19);
 assert.equal(terms.get('scan top'),'掃描上限');
 assert.equal(terms.get('load/unload'),'裝載／卸載');
 assert.equal(terms.get('step-height result:'),'階差高度量測結果：');
 assert.equal(terms.has('level'),false,'Do not override a general word with one software command');
 for(const d of [pdf('See also Filmetrics Profilm3D White Light Interferometer'),pdf(undefined,'(MET-06)'),pdf(undefined,undefined,'Version 1.0.1, Updated 4/19/2023'),pdf(undefined,undefined,undefined,9),pdf('KLA Tencor P-7 Stylus Profilometer SOP')]){
  assert.equal(reviewedCorpusTerms(d).has('scan top'),false);
 }
});

test('the Lam graphite electrode vocabulary is gated by the actual split heading and following-page scope',async()=>{
 const {reviewedCorpusTerms}=await import('../src/verified-corpus-terms.mjs');
 const create=(component='OXIDE ETCH GRAPHITE ELECTRODE',next='LAM 2300 EXELAN GRAPHITE ELECTRODE PM PROCEDURE:',title='LAM 2300 EXELAN FLEX',size=5)=>Array.from({length:size},(_,i)=>({units:(i===0?[title,component,'AFTER SCOTCHBRITE']:i===1?[next]:[]).map(text=>({text}))}));
 const hits=reviewedCorpusTerms(create());
 assert.equal(hits.size,6);
 assert.equal(hits.get('lam 2300 exelan flex'),'LAM 2300 EXELAN FLEX');
 assert.equal(hits.get('graphite electrode'),'石墨電極');
 assert.equal(hits.get('after scotchbrite'),'用 Scotch-Brite 清潔後');
 assert.equal(hits.get('after diamond scrubpad'),'用鑽石研磨墊（Diamond ScrubPAD）清潔後');
 for(const doc of [
  create('OXIDE ETCH HOT PLATE','LAM 2300 EXELAN FLEX OXIDE ETCH HOT PLATE PM PROCEDURE:'),
  create(undefined,undefined,'LAM 2300 EXELAN FLEX2'),
  create(undefined,undefined,undefined,6),
  create(undefined,'see also LAM 2300 EXELAN GRAPHITE ELECTRODE PM PROCEDURE:'),
 ]){
  assert.equal(reviewedCorpusTerms(doc).has('after scotchbrite'),false);
 }
});

test('5500 TxZ reuses exact reviewed maintenance nouns without changing a solvent or tool choice',async()=>{
 const {reviewedCorpusTerms}=await import('../src/verified-corpus-terms.mjs');
 const {prepareVerifiedPublicExcerpt}=await import('../src/verified-public-query.mjs');
 const digest='5964baa3d9536310530967c455013af7833e6d3edd608b4b9112623cdd044931';
 const text='Inspect the view port and sealing surfaces.';
 const doc=Array.from({length:5},(_,i)=>({units:[{text:i?'Vacuum chamber: AMAT':'AMAT 5500 TxZ Chamber'},{text}]}));
 const found=reviewedCorpusTerms(doc,digest);
 assert.equal(found.get('view port'),'觀察窗');
 assert.equal(found.get('final wipe'),'最後擦拭');
 assert.equal(found.get('sealing surfaces'),'密封面');
 assert.equal(found.get('edges of chamber seal'),'腔室密封邊緣');
 assert.equal(found.get('pump port'),'抽氣口');
 assert.equal(found.has('ht179080'),false);
 assert.equal(found.has('ht179080d'),false);
 const privateLookalike=reviewedCorpusTerms(doc,'1'.repeat(64));
 assert.equal(privateLookalike.has('final wipe'),false);
 assert.equal(privateLookalike.has('sealing surfaces'),false);
 assert.equal(prepareVerifiedPublicExcerpt({documentDigest:'1'.repeat(64),sections:doc,page:3,text}),null);
 assert.ok(prepareVerifiedPublicExcerpt({documentDigest:digest,sections:doc,page:3,text}));
});

test('actual fresh-scope PDF headings use exact current equipment identity before model, not a prose or foreign scope guess',async()=>{
 const {PDFDocument,StandardFonts}=await import('pdf-lib');
 const {getDocument,OPS,VerbosityLevel}=await import('pdfjs-dist/legacy/build/pdf.mjs');
 const {createHash}=await import('node:crypto');
 const {extractNativePdfPageText}=await import('../src/native-page-text.mjs');
 const {bindNativeItemOwnershipDocument}=await import('../src/native-item-ownership.mjs');
 const {reviewedCorpusTerms}=await import('../src/verified-corpus-terms.mjs');
 const {resolveScopedLexicalTerms}=await import('../src/scoped-lexical-resolution.mjs');
 const {parseGlossary}=await import('../src/core.mjs');
 const {defaultTerms}=await import('../src/glossary.mjs');
 const {maintenanceContext}=await import('../src/translation-quality.mjs');
 const {printedLiteralPolicy}=await import('../src/printed-literal-policy.mjs');
 const {pageCoverage,uploadCoverage,screenReading,ordinaryStoredQualityNeedsCheck}=await import('../src/upload-coverage.mjs');
 async function actual(lines){
  const pdf=await PDFDocument.create(),font=await pdf.embedFont(StandardFonts.Helvetica),p=pdf.addPage([520,360]);lines.forEach((line,i)=>p.drawText(line,{x:40,y:315-i*38,size:13,font}));
  const bytes=await pdf.save(),digest=createHash('sha256').update(bytes).digest('hex'),task=getDocument({data:new Uint8Array(bytes),isEvalSupported:false,disableFontFace:true,useSystemFonts:false,verbosity:VerbosityLevel.ERRORS});
  try{const d=await task.promise,pg=await d.getPage(1),raw=await pg.getTextContent(),{section}=await extractNativePdfPageText({pg,raw,view:pg.getViewport({scale:1}),p:1,OPS});
   const doc={fileDigest:digest,sections:[section],renderComparison:true};doc.nativeSourceItemAt=bindNativeItemOwnershipDocument(doc.sections,digest);
   const defaults=parseGlossary(defaultTerms('fab')),reviewed=reviewedCorpusTerms(doc.sections,digest),res=resolveScopedLexicalTerms({defaults,current:defaults,catalogue:new Map(),reviewed});
   const nativePageLines=section.units.map(u=>u.text);assert.deepEqual(nativePageLines,lines);
   const context={documentDigest:digest,sourcePage:1,nativeDocumentRef:doc,nativeSectionRef:section,nativePageUnits:section.units,nativePageLines,nativeDocumentLines:nativePageLines,maintenanceContext:maintenanceContext(nativePageLines)};
   return {doc,context,terms:res.terms,defaults,reviewed};
  }finally{await task.destroy();}
 }
 const cases=[
  [['AMAT P5000 CVD CHAMBER','HT4536D-10','HT4536DS-10','HT4540S-10'],null],
  [['TEL OXS ETCH','HT5723B-1','HT5291K-5'],'TEL OXS 蝕刻'],
  [['Lam Rainbow 9600 Metal Etch System','Exit Load Lock'],'Lam Rainbow 9600 金屬蝕刻系統'],
  [['AMAT PVD TxZ Chamber','HT5790S-EHS','HT4580DC3-1'],'AMAT PVD TxZ Chamber']
 ];
 for(const [lines,expected] of cases){
  const x=await actual(lines);assert.ok(x.reviewed.size>0);let calls=0;
  for(const [i,source] of lines.entries()){
   const result=await renderText(source,x.terms,async()=>{calls++;return null;},x.context);
   assert.equal(calls,0,'every known fresh-scope title and existing SKU must stay off model');
   assert.equal(result.untranslated!==true,true);if(i===0&&expected!==null){assert.equal(result.text,expected);assert.equal(result.verifiedProcedure,false);}
  }
  if(expected===lines[0]){assert.equal(printedLiteralPolicy(lines[0],x.context).role,'verified-scope-equipment-title');assert.equal(printedLiteralPolicy(lines[0]).approved,false);}
 }
 for(const lines of [
  ['TEL OXS ETCH before inspection','HT5723B-1'],
  ['TEL OXS ETCH','AMAT PVD TxZ Chamber'],
  ['TEL OXS ETCH','TEL OXS ETCH','HT5723B-1'],
  ['Lam Rainbow 9601 Metal Etch System','Exit Load Lock'],
  ['AMAT PVD TxZ2 Chamber','HT5790S-EHS']
 ]){
  const x=await actual(lines);let calls=0;await renderText(lines[0],x.terms,async()=>{calls++;return null;},x.context);assert.ok(calls>0,'foreign/conflicting/duplicate title must not gain new reviewed source route');
 }
 const x=await actual(cases[1][0]);const changed=new Map(x.defaults);changed.set('etch','自訂蝕刻術語');const custom=resolveScopedLexicalTerms({defaults:x.defaults,current:changed,catalogue:new Map(),reviewed:x.reviewed}).terms;
 let calls=0;await renderText(cases[1][0][0],custom,async()=>{calls++;return null;},x.context);assert.ok(calls>0);
 calls=0;await renderText(cases[1][0][0],x.terms,async()=>{calls++;return null;},{...x.context,documentDigest:'0'.repeat(64)});assert.ok(calls>0);
 // Actual complete native PDF body and its unchanged known literal target.
 // Coverage must use exactly that source occurrence, not an apparent
 // English label or a caller's shape-only matching target.
 const literal=await actual(cases[3][0]),source=cases[3][0][0],lines=literal.context.nativePageLines;
 const result=[source,...await Promise.all(lines.slice(1).map(v=>renderText(v,literal.terms,()=>{throw Error('existing known SKU cannot infer');},literal.context).then(r=>r.text)))];
 const body={lines:lines.slice(),result,unresolved:lines.map(()=>false)};
 assert.equal(pageCoverage(literal.doc,0,body).rows[0].state,'exact-printed-literal');
 const audit=uploadCoverage(literal.doc,[body],[]);assert.equal(audit.counts['exact-printed-literal'],1);assert.equal(audit.counts['unchanged-needs-role-review']??0,0);assert.equal(audit.semanticAccepted,false);assert.equal(audit.visualAccepted,false);
 assert.equal(screenReading(source,source,{...literal.context,sourceOrdinal:1}).state,'unchanged-needs-role-review');
 assert.equal(screenReading(source,'AMAT PVD TxZ 腔室',literal.context).state,'quality-screen');
 assert.equal(screenReading(source,source,{...literal.context,nativeDocumentRef:null}).state,'unchanged-needs-role-review');
 assert.equal(pageCoverage({...literal.doc,nativeSourceItemAt:null},0,body).rows[0].state,'unchanged-needs-role-review');
 assert.equal(pageCoverage({...literal.doc,fileDigest:'0'.repeat(64)},0,body).rows[0].state,'unchanged-needs-role-review');
 assert.equal(pageCoverage(literal.doc,0,{...body,lines:[lines[1],...lines.slice(1)]}).rows[0].state,'source-unknown');
 const stored={maintenance:literal.context.maintenanceContext,scopedEquipmentTitleContext:{...literal.context,sourceOrdinal:0},scopedEquipmentTitleTerms:literal.terms};
 assert.equal(ordinaryStoredQualityNeedsCheck(source,source,stored),false);
 assert.equal(ordinaryStoredQualityNeedsCheck(source,source,{maintenance:stored.maintenance}),true);
 assert.equal(ordinaryStoredQualityNeedsCheck(source,source,{...stored,scopedEquipmentTitleContext:{...stored.scopedEquipmentTitleContext,sourceOrdinal:1}}),true);
 const newTerms=new Map(literal.defaults);newTerms.set('chamber','自訂機台詞');
 const customLiteral=resolveScopedLexicalTerms({defaults:literal.defaults,current:newTerms,catalogue:new Map(),reviewed:literal.reviewed}).terms;
 assert.equal(ordinaryStoredQualityNeedsCheck(source,source,{...stored,scopedEquipmentTitleTerms:customLiteral}),true);
 // Execute the exact three application restore/partial predicates, not a
 // second imitation of their option wiring. The old app's maintenance-only
 // call is recognized by the extractor but cannot pass the bound title.
 const app=readFileSync(new URL('../src/app.mjs',import.meta.url),'utf8');
 const seam=[...app.matchAll(/ordinaryStoredQualityNeedsCheck\(u\.text,(?:originalReceipt\.result\[k\]|target|result),\{maintenance:(?:restoredContext|partialContext)\.maintenanceContext(?:,scopedEquipmentTitleContext:\{\.\.\.(?:restoredContext|partialContext),sourceOrdinal:k\},scopedEquipmentTitleTerms:(?:restoreTerms|terms))?\}\)/gu)];
 assert.equal(seam.length,3);
 for(const [expression] of seam){
  const check=new Function('ordinaryStoredQualityNeedsCheck','u','k','originalReceipt','target','result','restoredContext','partialContext','restoreTerms','terms','return '+expression+';');
  const run=(k,ctx,terms)=>check(ordinaryStoredQualityNeedsCheck,literal.doc.sections[0].units[0],k,{result:[source,source]},source,source,ctx,ctx,terms,terms);
  assert.equal(run(0,literal.context,literal.terms),false);
  assert.equal(run(1,literal.context,literal.terms),true);
  assert.equal(run(0,{...literal.context,nativeDocumentRef:null},literal.terms),true);
  assert.equal(run(0,literal.context,customLiteral),true);
 }
 const box=literal.doc.sections[0].units[0].boxes[0],x0=box.x;box.x+=.01;
 try{assert.notEqual(pageCoverage(literal.doc,0,body).rows[0].state,'exact-printed-literal');assert.equal(ordinaryStoredQualityNeedsCheck(source,source,stored),true);}finally{box.x=x0;}
 assert.ok(literal.doc.sections[0].units.every(u=>u.tr===null));
});
