import assert from 'node:assert/strict';
import test from 'node:test';
import {readRepeatCache,writeRepeatCache,packRepeat,inflateRepeat} from '../src/repeat-cache.mjs';
const sections=[{label:'PDF 第 1 頁',units:[{text:'Use the original unique wording.'}]}];
const body=[{label:'PDF 第 1 頁',lines:['Use the original unique wording.'],result:['請採用原先措辭。'],caution:false,review:true,unresolved:[true]}];
const images=[{label:'PDF 第 1 頁 · 圖片辨識待校（1 段）',lines:['ABC-123'],result:['ABC-123'],caution:false,review:true}];
test('repeat results omit document bytes and body source, preserve draft and OCR state',()=>{
 const saved=packRepeat(body,images);
 const serialized=writeRepeatCache('', 'a'.repeat(64),saved);
 assert.doesNotMatch(serialized,/original unique wording/);
 const previous=readRepeatCache(serialized,'a'.repeat(64));
 const receipt=inflateRepeat(previous,sections);
 assert.deepEqual(receipt,{body,images});
 assert.equal(readRepeatCache(serialized,'b'.repeat(64)),null);
 assert.equal(inflateRepeat(previous,[{...sections[0],units:[]}]),null);
});
test('capacity is bounded and invalid envelopes never block a fresh run',()=>{
 let raw='';
 for(const key of ['a','b','c','d'])raw=writeRepeatCache(raw,key.repeat(64),packRepeat(body,images));
 assert.equal(readRepeatCache(raw,'a'.repeat(64)),null);
 assert.equal(readRepeatCache('{"unrelated":true}', 'd'.repeat(64)),null);
 assert.ok(readRepeatCache(raw,'b'.repeat(64)));
});

test('same-file reuse keeps approved local region notes without changing older result data',()=>{
 const repairs=[{page:1,box:{x:.1,y:.2,w:.3,h:.4},source:'Diagram warning',translation:'圖示警告'}];
 const value=packRepeat(body,images,repairs);
 assert.deepEqual(inflateRepeat(value,sections),{body,images,repairs});
 assert.equal(inflateRepeat({...value,repairs:[{...repairs[0],page:2}]},sections),null);
 assert.deepEqual(inflateRepeat(packRepeat(body,images),sections),{body,images});
});

test('cache compatibility tracks semantics and applicable inputs, and migrates only the audited exact Endura file',async()=>{
 const {repeatKeyCandidates,legacyRepeatRevisions}=await import('../src/repeat-cache.mjs');
 const audit='bff1e8332c9d8b8d0adb7d3edeb743a56c362498d70a094d9d7c8c846f9b6b67';
 const recipe='8'.repeat(64), args={recipe,fileDigest:audit,scope:'Endura',glossary:'verified',catalog:'[]',corrections:'[]',reviewed:'[]',sourceLayout:'pages',liteAgent:''};
 const x=await repeatKeyCandidates(args,{legacyRecipe:recipe});
 assert.equal(x.length,1+legacyRepeatRevisions.length);
 assert.equal(new Set(x).size,x.length);
 for(const k of ['scope','glossary','catalog','corrections','reviewed','sourceLayout','recipe','fileDigest'])
  assert.notEqual((await repeatKeyCandidates({...args,[k]:'other'}))[0],x[0],k);
 assert.equal((await repeatKeyCandidates({...args,fileDigest:'7'.repeat(64)},{legacyRecipe:recipe})).length,1);
 assert.equal((await repeatKeyCandidates(args,{legacyRecipe:'7'.repeat(64)})).length,1);
});

test('a complete local receipt can be found by proven same page content without duplicate entries',()=>{
 const strict='a'.repeat(64), visual='b'.repeat(64);
 const receipt=packRepeat(body,images);
 const saved=writeRepeatCache('',strict,receipt,{aliases:[visual]});
 assert.equal(JSON.parse(saved).rows.length,1);
 assert.deepEqual(readRepeatCache(saved,visual),receipt);
 assert.equal(readRepeatCache(saved,'c'.repeat(64)),null);
 assert.equal(readRepeatCache(saved,'unvalidated-alias'),null);
});

test('partial page recall reuses unchanged page positions only, within the same reviewed context',async()=>{
 const {findRepeatPages}=await import('../src/repeat-cache.mjs');
 const keys=['a','b','c','d'].map(x=>x.repeat(64)),ctx='e'.repeat(64);
 const stored={scope:ctx,keys};
 let saved=writeRepeatCache('','1'.repeat(64),{body:[1,2,3,4],images:[]},{pageProof:stored});
 const changed=[...keys];changed[2]='f'.repeat(64);
 const hit=findRepeatPages(saved,{scope:ctx,keys:changed});
 assert.deepEqual(hit.match,[0,1,3]);
 assert.equal(findRepeatPages(saved,{scope:'0'.repeat(64),keys:changed}),null);
 assert.equal(findRepeatPages(saved,{scope:ctx,keys:[...keys].reverse()}),null);
});

test('page-local vector plan changes only the edited page, not the complete partial-repeat scope',async()=>{
 const {repeatPageProofs,findRepeatPages}=await import('../src/repeat-cache.mjs');
 const native=Array.from({length:4},(_,i)=>({p:i+1,label:'PDF 第 '+(i+1)+' 頁',view:{width:300,height:400,rotation:0,transform:[1,0,0,-1,0,400],viewBox:[0,0,300,400]},units:[{text:'Known '+i,orig:'Known '+i,x:10,y:20,w:80,h:10,styleRuns:[],noOverlay:false}]}));
 const pageKeys=['a','b','c','d'].map(x=>[300,400,0,x.repeat(64)]);
 const empty={vector:false,annotation:false,annotationCount:0,annotationUnknown:false,rasterCount:0,tiny:0,unboundRaster:false,needsQuickScan:false};
 const plans=native.map(()=>({inventory:empty,scanned:false}));
 const updated=plans.map((p,i)=>i===2?{...p,inventory:{...empty,vector:true,needsQuickScan:true}}:p);
 const edited=pageKeys.map((p,i)=>i===2?[...p.slice(0,3),'f'.repeat(64)]:p);
 const ctx=['recipe','fab','lexical-v1','no-file-correction',true];
 const oldProof=await repeatPageProofs(ctx,pageKeys,native,plans);
 const raw=writeRepeatCache('','1'.repeat(64),{body:[1,2,3,4],images:[]},{pageProof:oldProof});
 const current=await repeatPageProofs(ctx,edited,native,updated);
 assert.deepEqual(findRepeatPages(raw,current)?.match,[0,1,3]);
 // An annotation/graphic inventory change without visible-pixel change still
 // invalidates that page, not the source-wide translation scope.
 assert.deepEqual(findRepeatPages(raw,await repeatPageProofs(ctx,pageKeys,native,updated))?.match,[0,1,3]);
 for(const replacement of [['recipe','fab','lexical-v2','no-file-correction',true],['recipe','fab','lexical-v1','different-edition-correction',true],['recipe','fab','lexical-v1','no-file-correction',false]])
  assert.equal(findRepeatPages(raw,await repeatPageProofs(replacement,edited,native,updated)),null);
 for(const held of [undefined,{...empty,annotationUnknown:true,annotationCount:null,needsQuickScan:true},{...empty,unboundRaster:true,needsQuickScan:true}]){
  const uncertain=plans.map((p,i)=>i===2?{...p,inventory:held}:p);
  const heldProof=await repeatPageProofs(ctx,pageKeys,native,uncertain);
  assert.equal(heldProof?.keys[2],null,'unavailable/unknown source inventory cannot create a match key');
  const heldRaw=writeRepeatCache('','2'.repeat(64),{body:[1,2,3,4],images:[]},{pageProof:heldProof});
  assert.deepEqual(findRepeatPages(heldRaw,heldProof)?.match,[0,1,3],'unknown cannot match even against itself');
  assert.deepEqual(findRepeatPages(raw,heldProof)?.match,[0,1,3],'three exact known pages remain usable');
  assert.deepEqual(findRepeatPages(heldRaw,oldProof)?.match,[0,1,3],'old unknown cannot match current known inventory');
 }
 const twoHeld=plans.map((p,i)=>i<2?{...p,inventory:undefined}:p);
 assert.equal(findRepeatPages(raw,await repeatPageProofs(ctx,pageKeys,native,twoHeld)),null,'original 70%/minimum-two threshold remains');
 const changedSource=structuredClone(native);changedSource[0].units[0].text=changedSource[0].units[0].orig='Changed contextual source';
 const changedHit=findRepeatPages(raw,await repeatPageProofs(ctx,pageKeys,changedSource,plans));
 assert.deepEqual(changedHit?.match,[1,2,3]);
 assert.equal(changedHit.contextChanged,true);
 const shifted=structuredClone(native);shifted[0].units[0].x+=1;
 const shiftedHit=findRepeatPages(raw,await repeatPageProofs(ctx,pageKeys,shifted,plans));
 assert.deepEqual(shiftedHit?.match,[1,2,3]);assert.equal(shiftedHit.contextChanged,true);
});

test('real app partial-proof route keeps a vector edit local, but current source/options/corrections changes retire reuse',async()=>{
 const {readFile}=await import('node:fs/promises');
 const {repeatPageProofs,findRepeatPages}=await import('../src/repeat-cache.mjs');
 const {captureImageCoverageContext,pageSourceContextCurrent}=await import('../src/upload-coverage.mjs');
 const source=await readFile(new URL('../src/app.mjs',import.meta.url),'utf8');
 const start=source.indexOf('function partialRepeatContext(j)'),end=source.indexOf('const automaticImageReview=',start);
 assert.ok(start>=0&&end>start);
 const flags={public:false},corrections=[];
 const env={document:{querySelector:()=>({content:'recipe'})},memoryScopeFor:j=>'fab:document-'+j.doc.fileDigest,coverageRevision:j=>[j.doc.fileDigest,flags.public,JSON.stringify(corrections)],
  scopeFor:()=> 'fab',chamberScopeFor:()=>null,hasScopedCorrections:(rows,scope)=>rows.some(r=>r.scope===scope),corrections,activeGlossary:()=> 'glossary',
  catalogStamp:()=> '[]',serializeCorrections:JSON.stringify,scopedLexicalRevision:'lexical',__LITE__:false,verifiedPublicSource:()=>false,
  memoryOption:{checkbox:{checked:false}},$:id=>({checked:id==='public-auto'&&flags.public,hidden:true}),fullSopOffline:false,
  captureImageCoverageContext,pageSourceContextCurrent,exactPrivateSlotsFor:()=>false,repeatPageProofs};
 const {sameContextPageProofs,partialRepeatFence}=Function(...Object.keys(env),source.slice(start,end)+'return {sameContextPageProofs,partialRepeatFence};')(...Object.values(env));
 const empty={vector:false,annotation:false,annotationCount:0,annotationUnknown:false,rasterCount:0,tiny:0,unboundRaster:false,needsQuickScan:false};
 const make=(edition,graphic)=>({doc:{fileDigest:edition.repeat(64),hasEnglish:true,scanIllustrations(){},scannedPages:[],illustratedPages:graphic?[3]:[],
  sections:Array.from({length:4},(_,i)=>({p:i+1,label:'Page '+(i+1),units:[{text:'Body '+i,orig:'Body '+i,boxes:[]}]})),
  graphicInventoryAt:p=>graphic&&p===3?{...empty,vector:true,needsQuickScan:true}:empty},
  contentProof:Promise.resolve(['a','b',graphic?'e':'c','d'].map(x=>[300,400,0,x.repeat(64)]))});
 const seed=make('1',false),edited=make('2',true);
 const old=await sameContextPageProofs(seed);
 const raw=writeRepeatCache('','1'.repeat(64),{body:[1,2,3,4],images:[]},{pageProof:old});
 assert.deepEqual(findRepeatPages(raw,await sameContextPageProofs(edited))?.match,[0,1,3]);
 const live=partialRepeatFence(edited);assert.equal(live(),true);
 flags.public=true;assert.equal(live(),false);
 assert.equal(findRepeatPages(raw,await sameContextPageProofs(edited)),null);
 flags.public=false;
 corrections.push({scope:'fab:document-'+edited.doc.fileDigest});
 assert.equal(findRepeatPages(raw,await sameContextPageProofs(edited)),null);
 corrections.pop();
 let release;const delayed=make('3',true);delayed.contentProof=new Promise(r=>{release=r;});
 const pending=sameContextPageProofs(delayed);
 delayed.doc.sections[3].units[0].text='Changed';
 release(await edited.contentProof);
 assert.equal(await pending,null);
});

test('changed-document partial pages rerender only current deterministic source readings and keep bare IDs held',async()=>{
 const {repeatPageProofs,findRepeatPages,revalidateChangedRepeatBody}=await import('../src/repeat-cache.mjs');
 const {parseGlossary,preserveInstruction,verifySavedProcedure}=await import('../src/core.mjs');
 const {defaultTerms}=await import('../src/glossary.mjs');
 const terms=parseGlossary(defaultTerms('fab'));
 const axis='4.3.7 Select Home all Robot Axes and confirm. Keep clear of wafer handler as it moves.';
 const foreign='4.3.7 選取所有機器人軸歸原點（Home all Robot Axes）並確認。晶圓搬送機構移動時，請遠離。';
 const stale='4.3.7 選擇「Home all Robot Axes」（所有機器人軸歸原點）並確認。晶圓搬送機構移動時，請保持距離。';
 const page1=['LAM 2300 EXELAN GRAPHITE ELECTRODE PM PROCEDURE:','Vacuum chamber door cleaning procedure:',axis,axis];
 const make=lines=>lines.map((rows,i)=>({p:i+1,label:'PDF 第 '+(i+1)+' 頁',units:rows.map(text=>({text,orig:text,boxes:[]}))}));
 const source=make([page1,['Rinse the shield with UPW.'],['AB-12345'],['Rinse the shield with DI water.']]);
 const original=source.map((s,i)=>({label:s.label,lines:s.units.map(u=>u.text),result:[['Lam 2300 Exelan 石墨電極保養流程：','真空腔室門的清潔步驟：',stale,stale],['用超純水沖洗遮罩。'],['AB-12345'],['用去離子水沖洗遮罩。']][i],unresolved:s.units.map(()=>false)}));
 const plan=()=>source.map(()=>({inventory:'ocr-disabled',scanned:false}));
 const pixels=['a','b','c','d'].map(x=>[300,400,0,x.repeat(64)]);
 const oldProof=await repeatPageProofs(['same global lexical'],pixels,source,plan());
 const raw=writeRepeatCache('','1'.repeat(64),{body:original,images:[]},{pageProof:oldProof});
 for(const changedPage of [2,3]){
  const edited=make(source.map(s=>s.units.map(u=>u.text)));
  if(changedPage===2)edited[2].units.push({text:'CD-67890',orig:'CD-67890',boxes:[]});
  else edited[3].units[0].text=edited[3].units[0].orig='Rinse the shield with UPW.';
  const revisedPixels=pixels.map((v,i)=>i===changedPage?[...v.slice(0,3),'e'.repeat(64)]:v);
  const currentProof=await repeatPageProofs(['same global lexical'],revisedPixels,edited,plan());
  const near=findRepeatPages(raw,currentProof);
  assert.equal(near?.contextChanged,true);
  assert.deepEqual(near.match,[0,1,2,3].filter(i=>i!==changedPage));
  for(const i of near.match){
   const native=edited[i],lines=native.units.map(u=>u.text);
   const context={nativePageLines:lines,nativeDocumentLines:page1,documentScope:null,documentMaintenanceContext:true,maintenanceContext:true,sourcePage:i+1};
   const hit=await revalidateChangedRepeatBody({section:native,cached:original[i],terms,context,current:()=>true,hasConflict:()=>false});
   assert.ok(hit,'each of the three known unchanged pages must independently revalidate');
   if(i===0){
    assert.deepEqual(hit.result.slice(2),[foreign,foreign]);assert.equal(hit.review,true);
    assert.equal(preserveInstruction(axis),true);
    assert.equal(await verifySavedProcedure(axis,foreign,terms,context),false,'foreign axis is a reading hold, not paint permission');
   }else if(i===2){assert.deepEqual(hit.result,['AB-12345']);assert.deepEqual(hit.unresolved,[true]);}
  }
 }
 const s=source[3],ctx={nativePageLines:s.units.map(u=>u.text),maintenanceContext:true,documentMaintenanceContext:true};
 const args={section:s,cached:original[3],terms,context:ctx,current:()=>true,hasConflict:()=>false};
 assert.equal(await revalidateChangedRepeatBody({...args,cached:{...original[3],result:['用超純水沖洗遮罩。']}}),null,'wrong chemistry is not borrowed');
 assert.equal(await revalidateChangedRepeatBody({...args,hasConflict:()=>true}),null);
 let live=true;const deferred=revalidateChangedRepeatBody({...args,current:()=>live});live=false;
 assert.equal(await deferred,null,'must observe current source after awaited verification');
 const unknown=make([['Read an unrelated item which has not been reviewed.']])[0];
 assert.equal(await revalidateChangedRepeatBody({...args,section:unknown,cached:{label:unknown.label,lines:[unknown.units[0].text],result:[unknown.units[0].text]}}),null,'generic unchanged English is not an identifier exception');
});
