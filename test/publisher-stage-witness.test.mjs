import test from 'node:test';
import assert from 'node:assert/strict';
import {publisherDomWitness,publisherLayoutWitness} from './publisher-stage-witness.mjs';

test('publisher stage report keeps only target page states, never text or reason',()=>{
 const target={sourceKey:'• (2) AA300-8 sample part (5pc)',strongKeys:['AA300-8','(5pc)']};
 const records=[
  {page:1,source:target.sourceKey,state:'style-unresolved',reason:'private diagnostic'},
  {page:1,source:target.sourceKey,state:'internal-only',reason:'private diagnostic'},
  {page:2,source:target.sourceKey,state:'adjusted'},
  {page:1,source:'Different part',state:'overflow'},
 ];
 assert.deepEqual(publisherLayoutWitness(records,1,[target]),[['style-unresolved']]);
 assert.deepEqual(publisherLayoutWitness([{...records[0],source:' (2)AA300-8 not exact (5pc)'}],1,[target]),[['style-unresolved']]);
 assert.equal(publisherLayoutWitness({records},1,[target]),null);
});

test('reading witness distinguishes unchanged native line, translated match and image waiting without returning raw prose',async()=>{
 const contents=['• (2) AA300-8 sample part (5pc)','• (2) AA300-8 sample part (5pc)'];
 const ids={progress:{value:8,max:8,dataset:{prefetchedImage:'3',ocrLanes:'1',ocrPhase0:'["image-crop",10,3,4,2,0]',ocrPhase1:'["private-unknown",0,0,0,0]'}},'ocr-progress':{value:3,max:8},'ocr-progress-row':{hidden:false},
  go:{disabled:true},stop:{disabled:false},save:{disabled:true},status:{dataset:{}},
  'pdf-compare-stage':{dataset:{ready:'true',imagesReady:'false'}}};
 const previous=globalThis.document;
 globalThis.document={getElementById:k=>ids[k],querySelector:()=>({dataset:{stage:'pending',reviewedPackCheck:'miss'}}),
  querySelectorAll:()=>[{querySelector:selector=>({textContent:contents[selector.includes('source')?0:1]})}]};
 try{
  const opts={pageNumber:1,targets:[{sourceKey:contents[0],strongKeys:['AA300-8','(5pc)'],
   translatedTokens:['公用耗材','AA300-8','(5pc)']}]};
  const before=await publisherDomWitness(opts);
  assert.equal(before.rows[0].sourceMatches,1);assert.equal(before.rows[0].inReading,false);
  assert.equal(before.rows[0].readingOriginalUnchanged,true);assert.equal(before.imageEmitted,3);
  assert.deepEqual([before.imageScanned,before.imageTranslated,before.imagePrefetched,before.ocrLanes],[3,1,3,1]);
  assert.deepEqual(before.imageProducer?.map(({stage,page,crop,total,pixelCount})=>[stage,page,crop,total,pixelCount]),[['image-crop',10,3,4,2]]);
  assert.equal(before.imageProducer[0].lane,0);
  assert.ok(Number.isSafeInteger(before.imageProducer[0].ageMs));
  assert.doesNotMatch(JSON.stringify(before),/private-unknown/);
  assert.equal(before.canSave,false);assert.equal(before.previewImagesReady,false);
  contents[1]='• (2) AA300-8 公用耗材 (5pc)';
  ids.progress.dataset.prefetchedImage='private raw string';
  const after=await publisherDomWitness(opts);
  assert.equal(after.imagePrefetched,null);
  assert.doesNotMatch(JSON.stringify(after),/private raw string/);
  assert.equal(after.rows[0].inReading,true);
  assert.equal(after.rows[0].sourceHash,before.rows[0].sourceHash);
  assert.doesNotMatch(JSON.stringify(after),/AA300-8|sample part|公用耗材/u);
 }finally{globalThis.document=previous;}
});

test('native evidence rejects numeric and material-ID prefixes and wrong units',async()=>{
 const {matchPublisherLiteral,publisherBoxTextEvidence}=await import('./publisher-stage-witness.mjs');
 assert.equal(matchPublisherLiteral('1280 GRIT HT4513-1','280','source-grade'),false);
 assert.equal(matchPublisherLiteral('1280 GRIT HT4513-1','HT4513'),false);
 assert.equal(matchPublisherLiteral('280 GRIT HT4513-1','280','source-grade'),true);
 assert.equal(matchPublisherLiteral('280 GRIT HT4513','HT4513'),true);
 assert.equal(matchPublisherLiteral('280 mm','280','source-grade'),false);
 assert.equal(matchPublisherLiteral('1280 號','280','target-grade'),false);
 assert.equal(matchPublisherLiteral('11 公升','1','target-liters'),false);
 assert.equal(matchPublisherLiteral('24”','4”'),false);
 assert.equal(matchPublisherLiteral('(10pcs)','(10pc)'),false);
 assert.equal(matchPublisherLiteral('(2) (10pc)','(10pc)'),true);
 const expected={terms:['清潔棒'],tokens:['HT4513','280','1','(2)'],roles:[null,'grade','liters',null],english:['Dampened','DI water']};
 const source='(2) Dampened HT4513 280 Grit 1-liter DI water';
 const pass='(2) 清潔棒 HT4513 280 Grit 1 公升';
 assert.equal(matchPublisherLiteral('280 號','280','target-grade'),false);
 assert.deepEqual(publisherBoxTextEvidence(source,pass,expected),{withoutEnglish:true,approved:true,literals:true});
 assert.equal(publisherBoxTextEvidence(source,pass+' DI water',expected).withoutEnglish,false);
 assert.equal(publisherBoxTextEvidence(source,pass.replace('HT4513','HT4513-1'),expected).literals,false);
 const {publisherScopedPDFText}=await import('./publisher-stage-witness.mjs');
 const requested=[.1,.2,.5,.4], neighbor=[.5,.2,.9,.4];
 const page={items:[{x:.2,y:.3,text:pass},{x:.6,y:.3,text:source}]};
 assert.equal(publisherBoxTextEvidence(source,publisherScopedPDFText(page,requested),expected).withoutEnglish,true);
 assert.equal(publisherScopedPDFText(page,neighbor),source,'identical original phrase remains searchable in its separate neighboring box');
 assert.equal(publisherBoxTextEvidence(source,publisherScopedPDFText(page,[.1,.2,.9,.4]),expected).withoutEnglish,false);
 assert.equal(publisherBoxTextEvidence('MiraWIPE® Wipers','高纖無塵布 MiraWIPE® Wipers',
  {terms:['高纖無塵布'],tokens:[],english:['MiraWIPE Wipers']}).withoutEnglish,false);
});

test('damp pad requires the printed whole grade and brand, not the untranslated phrase',async()=>{
 const {publisherBoxTextEvidence}=await import('./publisher-stage-witness.mjs');
 const rule={terms:['沾濕','鑽石研磨墊'],tokens:['720','Diamond ScrubPAD'],roles:['grit'],english:['Dampened']};
 const source='Fig 27: Dampened 720 Grit Diamond ScrubPAD';
 const target='圖 27：已沾濕的 720 Grit 鑽石研磨墊（Diamond ScrubPAD）。';
 assert.deepEqual(publisherBoxTextEvidence(source,target,rule),{withoutEnglish:true,approved:true,literals:true});
 for(const s of [target.replace('720 Grit','720 號'),target.replace('720','1720'),target.replace('Grit','GritX'),target.replace('Diamond ',''),target.replace('ScrubPAD','ScrubPAD2')]){
  assert.equal(publisherBoxTextEvidence(source,s,rule).literals,false);
 }
 assert.equal(publisherBoxTextEvidence(source,target+' '+source,rule).withoutEnglish,false);
});

test('publisher Save refusal reports the exact closed stage and bounded page work without private text',async()=>{
 const {publisherSaveStageWitness}=await import('./publisher-stage-witness.mjs');
 const previous=globalThis.document;
 const save={disabled:true,dataset:{exportStage:'native-export-entered',exportFailure:'stale',
  visualDraftPageTiming:JSON.stringify([{page:4,phase:'compose-start',elapsed:1000,source:'private text'},{page:5,phase:'layout-stage',stage:'ui-layout-compose-start',elapsed:1200},{page:6,phase:'adaptive-stage',stage:'ordinary-fast-source-ready',elapsed:1300},{page:6,phase:'adaptive-stage',stage:'local-multiline-target-fit-plan-held',elapsed:1301,source:'private text'},{page:6,phase:'adaptive-stage',stage:'local-multiline-target-fit-private-held',elapsed:1302},{page:7,phase:'private raw stage',elapsed:1400},{page:401,phase:'compose-end',elapsed:1500}])}};
 globalThis.document={getElementById:()=>save};
 try{
  assert.deepEqual(publisherSaveStageWitness(),{available:true,disabled:true,stage:'native-export-entered',failure:'stale',timing:[{page:4,phase:'compose-start',elapsed:1000},{page:5,phase:'layout-stage',stage:'ui-layout-compose-start',elapsed:1200},{page:6,phase:'adaptive-stage',stage:'ordinary-fast-source-ready',elapsed:1300},{page:6,phase:'adaptive-stage',stage:'local-multiline-target-fit-plan-held',elapsed:1301}]});
  save.dataset.exportStage='private raw stage';save.dataset.exportFailure='private raw failure';
  assert.equal(publisherSaveStageWitness().stage,null);assert.equal(publisherSaveStageWitness().failure,null);
  assert.doesNotMatch(JSON.stringify(publisherSaveStageWitness()),/private/);
 }finally{globalThis.document=previous;}
});

test('independent native publisher reading follows exact current hashed owner across moved and wrapped target lines',async()=>{
 const {findPublisherNativeReading,publisherBoxTextEvidence}=await import('./publisher-stage-witness.mjs'),{createHash}=await import('node:crypto');
 const hash=s=>createHash('sha256').update(s).digest('hex'),compact=s=>s.replace(/\s/gu,'').normalize('NFC');
 const old='MiraWIPE Wipers HT5790S-5 (5pc)',target='高纖無塵布 HT5790S-5 (5pc)',source=[{text:old,box:[.05,.1,.4,.12]}],saved=[{text:'高纖無塵布',box:[.5,.55,.65,.58]},{text:'HT5790S-5 (5pc)',box:[.5,.59,.75,.62]}];
 const a=findPublisherNativeReading(source,hash(compact(old)),compact(old).length,hash),b=findPublisherNativeReading(saved,hash(compact(target)),compact(target).length,hash);
 assert.equal(a.length,1);assert.equal(b.length,1);assert.deepEqual(b[0].box,[.5,.55,.75,.62]);
 assert.deepEqual(publisherBoxTextEvidence(a[0].text,b[0].text,{terms:['高纖無塵布'],tokens:['HT5790S-5','(5pc)'],english:['MiraWIPE Wipers']}),{withoutEnglish:true,approved:true,literals:true});
 assert.equal(findPublisherNativeReading(saved,hash(compact(old)),compact(old).length,hash).length,0);
 assert.equal(findPublisherNativeReading([...saved,...saved],hash(compact(target)),compact(target).length,hash).length,2);
 assert.equal(findPublisherNativeReading([{...saved[0],box:[.5,.55,1.1,.58]},saved[1]],hash(compact(target)),compact(target).length,hash).length,0);
 assert.equal(findPublisherNativeReading(saved.slice(0,1),hash(compact(target)),compact(target).length,hash).length,0);
});
