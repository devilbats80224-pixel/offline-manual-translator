import test from 'node:test';
import assert from 'node:assert/strict';
import pack from '../src/public-technical-phrase-pack.json' with {type:'json'};
import {hasPublicTechnicalPhrasePage,preparePublicTechnicalPhrasePage,publicTechnicalPhraseReading,publicTechnicalPhraseForSource,publicTechnicalPhraseStats,completePublicProcedureCandidate} from '../src/public-technical-phrases.mjs';
test('public exact technical pack has no raw source, owner, or private memory fields and no duplicate positions',()=>{
 const seen=new Set(),editions=new Set();
 for(const g of pack){
  assert.deepEqual(Object.keys(g).sort(),['edition','group','page','pageCount','pageSHA','rotation','rows',...(g.raisedDegree===true?['raisedDegree']:[]),...(g.completeProcedure===true?['completeProcedure']:[])].sort());
  editions.add(g.edition);
  assert.match(g.edition,/^[a-f0-9]{64}$/);assert.match(g.pageSHA,/^[a-f0-9]{64}$/);
  assert.ok(Object.isFrozen(g)&&Object.isFrozen(g.rows));
  assert.equal(hasPublicTechnicalPhrasePage(g.edition,g.page),true);
  for(const r of g.rows){
   assert.deepEqual(Object.keys(r).sort(),['index','sourceSHA','target','targetSHA',...(r.nativeOwner?['nativeOwner']:[])].sort());
   assert.ok(Object.isFrozen(r)&&(/\p{Script=Han}/u.test(r.target)||g.raisedDegree===true&&['°','C。'].includes(r.target)));
   const k=[g.edition,g.page,r.index].join(':');assert.equal(seen.has(k),false);seen.add(k);
  }
 }
 assert.deepEqual(publicTechnicalPhraseStats,{editions:editions.size,groups:pack.length,positions:seen.size});
});
test('unknown edition, fabricated native source, wrong page, sparse and copied tokens cannot activate a public phrase',async()=>{
 const first=pack[0],section={p:first.page,view:{rotation:0},units:[{text:'invented label',orig:'invented label',boxes:[{x:10,y:10,w:10,h:10}]}]};
 const doc={fileDigest:first.edition,sections:Array.from({length:first.pageCount},()=>({}))};doc.sections[first.page-1]=section;
 assert.equal(await preparePublicTechnicalPhrasePage(doc,section),null);
 assert.equal(await preparePublicTechnicalPhrasePage({...doc,fileDigest:'0'.repeat(64)},section),null);
 assert.equal(await preparePublicTechnicalPhrasePage(doc,{...section,p:999}),null);
 let called=0;Object.defineProperty(section.units,0,{get(){called++;return null;}});assert.equal(await preparePublicTechnicalPhrasePage(doc,section),null);assert.equal(called,0);
 assert.equal(publicTechnicalPhraseReading(Object.freeze({}),{}),null);
 assert.equal(publicTechnicalPhraseForSource(Object.freeze({}),'invented label'),null);
});
test('exact reviewed consumable targets retain the approved technical material names',()=>{
 const expected=[
  ['foamtec-22-source-order-1-17',16,['MiraSWABS® 超細纖維無塵清潔棉棒']],
  ['foamtec-23-source-order-1-18',17,['800D 清潔研磨墊（ScrubPAD）']],
  ['foamtec-12-current-qa-5-13',12,['360 Diamond Grit ScrubBELT™ 鑽石研磨帶','FTPEN-1 腔室細部清潔工具（ScrubWRIGHT™ 研磨筆）']],
  ['foamtec-12-current-qa-5-15',14,['ScrubBELT™ 清潔研磨帶']],
  ['foamtec-12-current-qa-6-11',10,['ScrubPAD 清潔研磨墊']],
  ['foamtec-09-current-qa-3-9',8,['UltraSOLV® 無塵泡棉清潔棉棒']],
  ['foamtec-35-current-qa-3-8',7,['ScrubPADS 清潔研磨墊','HT4580D ScrubPAD 清潔研磨墊','280 Grit 鑽石研磨墊']],
 ];
 for(const [id,index,terms] of expected){
  const group=pack.find(g=>g.group===id),target=group?.rows.find(r=>r.index===index)?.target;
  assert.ok(target);
  for(const term of terms)assert.ok(target.includes(term),id+' requires approved material term');
 }
});

test('restored page whose exact group becomes stale reverts only its old native placement and displayed target',async()=>{
 const {readFile}=await import('node:fs/promises'),app=await readFile(new URL('../src/app.mjs',import.meta.url),'utf8');
 const restoreStart=app.indexOf('const publicCurrent=publicPending.every('),restoreEnd=app.indexOf('    }\n    // An approved reading',restoreStart);
 const start=app.indexOf('const publicCurrent=publicPending.every(',restoreEnd),end=app.indexOf('if(addedIncomplete)j.incomplete=',start);
 assert.ok(start>0&&end>start);
 const actual=app.slice(start,end);
 const source={text:'Settings',tr:'設定',put(v){this.tr=v;}},disjoint={text:'Clean area',tr:'清潔區域',put(v){this.tr=v;}};
 const reading={text:'設定'},revisedResults=['設定','清潔區域'],revisedUnresolved=[false,false],publicPending=[{u:source,k:0,reading}];
 const bindings={publicPending,publicTechnical:{},publicTechnicalPhraseReading:()=>null,guardDomainSenseDraft:(_,d)=>d,revisedResults,revisedUnresolved,stagedPuts:[],signal:{aborted:false},partial:{current:()=>true},stageSafety:()=>false,reviewedMemory:{current:()=>true},footerCurrent:[],storedChecked:false};
 const receipt=[{lines:[source.text,disjoint.text],result:['設定','清潔區域'],review:false}],j={publicResultRevision:'old'};
 const restoredIndependent=new WeakMap(),sourcePage={units:[source,disjoint]};j.doc={fileDigest:'a'.repeat(64),sections:[sourcePage],renderComparison(){}};
 const {restoreRetainedDraftAlignmentPage}=await import('../src/retained-reading-alignment.mjs');
 const restored=new Function('receipt','i','j','publicPending','publicTechnical','publicTechnicalPhraseReading','guardDomainSenseDraft','preserveInstruction','keepOriginal','restoredIndependent','sourcePage','fullSopOffline','reviewedDoc','restoreRetainedDraftAlignmentPage','let provePublicResult=true;const storedChecked=false,originalReceipt=receipt[i],restoredRow={...originalReceipt,result:[...originalReceipt.result]},stagedMemory=true,stagedPuts=[],put=(u,text)=>stagedPuts.push(()=>u.put(text)),reviewedMemory={current:()=>true,actions:new Map()},builtin=new Map(),publicPendingUnits=new Set(publicPending.map(x=>x.u)),restoreFooterUnits=new Set(),restoreFooterDrafts=[],restoreLabelCurrent=[],restoreSplitUnits=new Set(),restoreSplitReadings=[],receiptCurrent=()=>receipt[i]===originalReceipt;'+app.slice(restoreStart,restoreEnd)+'return provePublicResult;');
 let kept=0;assert.equal(restored(receipt,0,j,publicPending,{},()=>null,(_,d)=>d,()=>false,()=>kept++,restoredIndependent,sourcePage,false,j.doc,restoreRetainedDraftAlignmentPage),null);
 assert.deepEqual(receipt[0].result,['Settings','清潔區域']);assert.deepEqual(receipt[0].unresolved,[true,false]);assert.equal(source.tr,null);assert.equal(disjoint.tr,'清潔區域');assert.equal(j.incomplete,1);assert.equal(kept,1);assert.equal(j.publicResultRevision,undefined);assert.deepEqual([...restoredIndependent.get(receipt[0])],[source]);
 source.tr='設定';
 const run=new Function(...Object.keys(bindings),'let foreignHomeReview=false,addedIncomplete=0,keptOriginal=0;'+actual+'return {foreignHomeReview,addedIncomplete,keptOriginal};');
 assert.deepEqual(run(...Object.values(bindings)),{foreignHomeReview:true,addedIncomplete:1,keptOriginal:1});
 assert.deepEqual(revisedResults,['Settings','清潔區域']);assert.deepEqual(revisedUnresolved,[true,false]);assert.equal(source.tr,null);assert.equal(disjoint.tr,'清潔區域');
});

test('role-v8 contextual technical groups preserve reviewed temperature glyphs, prose and excluded edition hold',async()=>{
 const groups=pack.filter(g=>g.group.includes('-role-v8-'));
 const {createHash}=await import('node:crypto');const H=v=>createHash('sha256').update(JSON.stringify(v)).digest('hex');
 assert.equal(H(groups),'790a887acfb10bcdaf74e2e8a9b6c8a44546287b566edc2effb2c1430edb5578'); // exact current Fo13 Step and two Fo20 approved native source targets
 const historical=structuredClone(groups),corrected=historical.find(g=>g.group==='foamtec-13-role-v8-4-12').rows[0];
 assert.equal(corrected.target,'清潔出口時，重複步驟 5 與步驟 6 的相同操作。');corrected.target='清潔出口時，重複 Step 5 與 Step 6 的相同操作。';corrected.targetSHA='77a9b943aaf75d997c94fcf5c3a8924c2b86a33b0f6bd3c81fae98b62ed8a94d';
 const fo20=historical.find(g=>g.group==='foamtec-20-role-v8-6-7').rows;
 assert.equal(fo20[0].target,'由於 QUANTUM–X™ 製程腔室對微粒非常敏感，務必完整遵循豐美國際的最終擦拭程序，');
 assert.equal(fo20[1].target,'以最大化機台復機效益。');
 fo20[0].target='由於 QUANTUM–X™ 製程腔室對微粒非常敏感，務必';fo20[0].targetSHA=createHash('sha256').update(fo20[0].target).digest('hex');
 fo20[1].target='完整遵循 Foamtec International 最終擦拭程序，以最大化機台復機效益。';fo20[1].targetSHA=createHash('sha256').update(fo20[1].target).digest('hex');
 const priorCanonicalGroups={"asml-cornell-stepper-training-role-v8-9-2":["ASML 步進式曝光機的對位系統與 GCA 設備有所不同。其中一項差異是使用者不必將晶圓標記納入圖案設計。ASML 可在使用者指定的位置印製 PM Marks。優點是設計時需要考慮的事項較少，且可獨立於任何圖案或晶圓版圖參數選擇標記位置。PM 標記的蝕刻深度很重要，應盡可能接近 120nm 深度（或","120 的奇數倍），因為系統採用相位對比偵測。注意，部分透明圖層標記可能產生問題，請諮詢微影工作人員。"],"foamtec-16-role-v8-6-6":["由於 QUANTUM® X 製程腔室對微粒非常敏感，務必","完整遵循 Foamtec International 最終擦拭程序，以最大化機台復機效益。"]};
 for(const [id,targets] of Object.entries(priorCanonicalGroups)){const rows=historical.find(g=>g.group===id).rows;for(const [i,target] of targets.entries()){rows[i].target=target;rows[i].targetSHA=createHash('sha256').update(target).digest('hex');}}
 assert.equal(H(historical),'2485837cd3d4faaab5cfe727dbc05a5f5922a1a714802a5e918e753da81e1349'); // all other source/target groups byte-identical
 assert.equal(groups.some(g=>g.group==='foamtec-21-role-v8-8-10'),false);
 const approvedCaptions=[["foamtec-21-reviewed-caption-8-10-11","b6a892a22efd0892084f45f1182eb7c975498a184656891b88e607a846811783"],["foamtec-20-reviewed-caption-5-13-15","5f7c84a959891adec4cee0536badba5f2012d6395b6a8c169806a07a91acd0d9"]];
 for(const [id,sha] of approvedCaptions){const g=pack.find(v=>v.group===id);assert.ok(g);assert.equal(H(g),sha);}
 assert.equal(groups.length,33-1);assert.equal(groups.reduce((n,g)=>n+g.rows.length,0),54-1);
 const degree=groups.filter(g=>g.raisedDegree===true);
 assert.equal(degree.length,4);
 for(const id of ['foamtec-31','foamtec-32','foamtec-34']){
  const g=degree.find(g=>g.group===id+'-role-v8-2-9');
  assert.deepEqual(g.rows.map(r=>r.index),[8,9,10,11,12]);
  assert.equal(g.rows.map(r=>r.target).join(''),'將蝕刻腔室加熱器設定降至 35°C 至 40°C。');
  assert.equal(g.rows[1].sourceSHA,g.rows[3].sourceSHA);
 }
 const teos=degree.find(g=>g.group==='amat-p5000-rit-teos-role-v8-4-9');
 assert.deepEqual(teos.rows.map(r=>r.index),[8,9,10]);
 assert.equal(teos.rows.map(r=>r.target).join(''),'6.4.1 確認熱箱溫度為 55°C。');
 const foam14=groups.find(g=>g.group==='foamtec-14-role-v8-4-7');
 assert.deepEqual(foam14.rows.map(r=>r.index),[6,7,8]);
 assert.ok(foam14.rows[1].target.includes('不會滴入腔室'));
 assert.equal(groups.some(g=>g.group==='foamtec-16-role-v8-5-6'),false);
 assert.ok(groups.find(g=>g.group==='foamtec-20-role-v8-5-7').rows.length===2);
 const held=new Set(['foamtec-30-role-v8-2-8','foamtec-13-role-v8-2-13']);
 assert.equal(groups.some(g=>held.has(g.group)),false);
});

test('complete procedure invariant rejects invented grit, duplicate magnitudes, changed part and missing end condition',()=>{
 const source='Use HT4580D-10-1 800 Grit Diamond ScrubPAD® until no residue is visible.';
 const target='使用 HT4580D-10-1 800 Grit 鑽石研磨墊（Diamond ScrubPAD®），直到看不見殘留物。';
 assert.equal(completePublicProcedureCandidate(source,target),true);
 for(const bad of [target.replace('800 Grit','800 Grit 800 Grit'),target+' 180 Grit',target.replace('800 Grit','280 Grit'),target.replace('HT4580D-10-1','HT4580D-10-2'),target.replace('直到看不見殘留物。','清潔殘留物。'),target.replace('看不見','看得見'),target.replace('800 Grit','800 mm')])assert.equal(completePublicProcedureCandidate(source,bad),false);
 assert.equal(completePublicProcedureCandidate('Use HT4580D-10-1 Diamond ScrubPAD®.', '使用 HT4580D-10-1 800 Grit 鑽石研磨墊（Diamond ScrubPAD®）。'),false);
 const ordered='Use HT4580D-10-1 then HT4754.';
 assert.equal(completePublicProcedureCandidate(ordered,'先使用 HT4580D-10-1，再使用 HT4754。'),true);
 assert.equal(completePublicProcedureCandidate(ordered,'先使用 HT4754，再使用 HT4580D-10-1。'),false);
 assert.equal(completePublicProcedureCandidate('The 800 Grit pad may not remove all residue.','800 Grit 研磨墊可能無法去除全部殘留物。'),true);
 assert.equal(completePublicProcedureCandidate('The 800 Grit pad may not remove all residue.','800 Grit 研磨墊可能去除全部殘留物。'),false);
 assert.equal(completePublicProcedureCandidate('Apply only light pressure.','僅施以輕微壓力。'),true);
 assert.equal(completePublicProcedureCandidate('Apply only light pressure.','施以重壓。'),false);
 assert.equal(pack.filter(g=>g.completeProcedure).reduce((sum,g)=>sum+g.rows.length,0),15);
});

test('live technical source proof rechecks exact references and fields without rebuilding the complete page snapshot',async()=>{
 const fs=await import('node:fs/promises'),src=await fs.readFile(new URL('../src/public-technical-phrases.mjs',import.meta.url),'utf8');
 const pre=src.slice(src.indexOf('const hex='),src.indexOf('// Only the independently'));
 const start=src.indexOf('function pageSnapshot('),end=src.indexOf('// Revalidate the complete earlier',start);
 const probe=new Function(pre+src.slice(start,end).replace('function pageSnapshot(doc,section){','function pageSnapshot(doc,section){calls++;')+'let calls=0;return {pageSnapshot,live,count:()=>calls};')();
 const box={x:23,y:42,w:90,h:11},u={text:'Measured source',orig:'Measured source',boxes:[box]},section={p:1,view:{rotation:0},units:[u]},doc={fileDigest:'a'.repeat(64),sections:[section]};
 const state=probe.pageSnapshot(doc,section);assert.ok(state);assert.ok(Object.isFrozen(state.snapshot)&&Object.isFrozen(state.snapshot[0])&&Object.isFrozen(state.snapshot[0].boxes)&&Object.isFrozen(state.snapshot[0].boxes[0]));
 assert.equal(probe.live(state),true);assert.equal(probe.live(state),true);
 assert.equal(probe.count(),1,'repeat source proof must not reconstruct complete detached page');
 for(const [apply,restore] of [
  [()=>{box.x+=1},()=>{box.x-=1}],
  [()=>{box.noOverlay=true},()=>{delete box.noOverlay}],
  [()=>{u.boxes[0]={...box}},()=>{u.boxes[0]=box}],
  [()=>{section.units[0]={...u}},()=>{section.units[0]=u}],
  [()=>{doc.sections=[section]},()=>{doc.sections=state.sections}],
  [()=>{section.view={rotation:0}},()=>{section.view=state.view}],
  [()=>{Object.defineProperty(box,'x',{get:()=>23,configurable:true})},()=>{Object.defineProperty(box,'x',{value:23,writable:true,enumerable:true,configurable:true})}],
  [()=>{u.orig='Foreign source'},()=>{u.orig=u.text}]
 ]){apply();assert.equal(probe.live(state),false);restore();assert.equal(probe.live(state),true);}
});

test('complete source and exact native pin rosters are not rejected by arbitrary counts',async()=>{
 const {readFile}=await import('node:fs/promises'),{contextualPageDigest}=await import('../src/private-contextual-reviewed-batch.mjs');
 const src=await readFile(new URL('../src/public-technical-phrases.mjs',import.meta.url),'utf8');
 const pre=src.slice(src.indexOf('const hex='),src.indexOf('// Only the independently'));
 const pin=src.slice(src.indexOf('function ownerPin('),src.indexOf('const normalizedWords='));
 const snapshot=src.slice(src.indexOf('function pageSnapshot('),src.indexOf('// Revalidate the complete earlier'));
 const probe=new Function(pre+pin+snapshot+'return {dense,ownerPin,pageSnapshot,live};')();
 const section={p:401,view:{rotation:0},units:Array.from({length:1501},(_,i)=>({text:'Source '+i,orig:'Source '+i,boxes:Array.from({length:i===1500?21:1},(_,j)=>({x:j*10,y:i*2,w:8,h:1}))}))};
 const doc={fileDigest:'a'.repeat(64),sections:Array.from({length:401},()=>({}))};doc.sections[400]=section;
 const state=probe.pageSnapshot(doc,section);assert.ok(state,'actual dense 401 page / 1501 row / 21 box source shape');
 assert.equal(probe.live(state),true);
 const digest=await contextualPageDigest({p:state.p,view:{rotation:0},units:state.snapshot});assert.match(digest,/^[a-f0-9]{64}$/);assert.equal(await contextualPageDigest(section),digest);
 const pinData={geometrySHA:'a'.repeat(64),indices:Array.from({length:33},(_,i)=>i),terms:Array.from({length:33},(_,i)=>['term'+i,'詞'+i])};
 assert.equal(probe.ownerPin(pinData),true);
 for(const bad of [{...pinData,indices:[0,0]},{...pinData,terms:[['key','值','extra']]},{...pinData,terms:[['key','值'],['key','異']]}])assert.equal(probe.ownerPin(bad),false);
 assert.equal(probe.dense(Array.from({length:31},()=>null)),true);
 let accessed=0;Object.defineProperty(section.units,1500,{get(){accessed++;return null;},configurable:true});assert.equal(probe.live(state),false);assert.equal(accessed,0);assert.equal(probe.pageSnapshot(doc,section),null);
 const original=state.rows[1500];Object.defineProperty(section.units,1500,{value:original,writable:true,enumerable:true,configurable:true});
 original.boxes[20].x+=1;assert.equal(probe.live(state),false);assert.notEqual(await contextualPageDigest(section),digest);
 original.boxes[20].x-=1;assert.equal(probe.live(state),true);
 delete doc.sections[399];assert.equal(probe.live(state),false);assert.equal(probe.pageSnapshot(doc,section),null);
});
