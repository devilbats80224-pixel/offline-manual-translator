import test from 'node:test';import assert from 'node:assert/strict';
import catalog from '../src/public-reconstructed-body-catalog.json' with {type:'json'};
import {publicReconstructedBodyPages,preparePublicReconstructedBodyReading,readPublicReconstructedBodyReading} from '../src/public-reconstructed-body-reading.mjs';
test('only exact source-only group metadata, no full source text, no authority or inferred painting',async()=>{
 assert.equal(publicReconstructedBodyPages.length,23);assert.equal(catalog.reduce((n,g)=>n+g.affected.length,0),44);assert.equal(catalog.reduce((n,g)=>n+g.members.length,0),39);
 for(const g of catalog){assert.ok(Object.isFrozen(g));assert.match(g.rawSHA,/^[a-f0-9]{64}$/);assert.match(g.nativeSHA,/^[a-f0-9]{64}$/);
  for(const x of g.members){assert.equal(Object.hasOwn(x,'source'),false);assert.match(x.sourceSHA,/^[a-f0-9]{64}$/);if(x.slices)assert.ok(x.slices.every(([i,k,n])=>x.indices.includes(i)&&k>=0&&n>0));}
 }
 const atomic=catalog.find(g=>g.members.some(m=>m.nativeIndices));
 assert.ok(atomic);assert.equal(atomic.members.length,1);assert.equal(atomic.affected.length,3);
 assert.deepEqual(atomic.members[0].nativeIndices,atomic.affected.map(r=>r.index));
 assert.equal(atomic.members[0].sourceSHA,'61bb1bffde83ddbc7f4fb47f9454fa002b26f827a5c458801153514469447bb2');
 assert.equal(atomic.members[0].targetSHA,'7f36a6dcaacc8a291669d5c65ee0e416f38e673fea0909a6e13a355d3f2ccec9');
 assert.doesNotMatch(atomic.members[0].target,/金屬拉鏈/u);
 assert.equal(readPublicReconstructedBodyReading({}),null);
 let calls=0;const section={get p(){calls++;return 1;}};
 assert.equal(await preparePublicReconstructedBodyReading({source:new Uint8Array([1]),edition:catalog[0].edition,pageCount:catalog[0].pageCount,raw:{items:[]},section}),null);
 assert.equal(calls,0);
});

test('actual app reading-only adapter keeps canonical rows, vetoes stale companion and correction, no stored authority',async()=>{
 const {readFile}=await import('node:fs/promises'),{createHash}=await import('node:crypto'),{guardDomainSenseDraft}=await import('../src/domain-candidate-admission.mjs');
 const app=await readFile(new URL('../src/app.mjs',import.meta.url),'utf8');
 const a=app.indexOf('async function reconstructedBodySection('),b=app.indexOf('function card(',a);assert.ok(a>0&&b>a);
 const body={label:'PDF 第 1 頁',lines:['Settings','List'],result:['設定','清單']},native={label:body.label,units:body.lines.map(text=>({text}))};
 const proof={readings:[{source:'Settings',target:'設定'},{source:'List',target:null,index:1,retainTargetSHA:createHash('sha256').update('清單').digest('hex')}],affectedRows:[{index:0}]};
 const job={doc:{fileDigest:'a'.repeat(64),sections:[native],publicReconstructedBodyReadingAt:()=>proof},sections:[body]};
 let revision=0,overridden=false;
 const bindings={coverageRevision:()=>[revision],termsFor:()=>new Map(),memoryScopeFor:()=> 'litho',fileCorrectionScope:()=> 'litho:document-'+'a'.repeat(64),scopeFor:()=> 'litho',
  sourceConflictFor:()=>false,findScopedCorrection:()=>overridden?'other':null,corrections:[],guardDomainSenseDraft,readPublicReconstructedPrimaryGroups:()=>null,readPublicPrimaryBodyReading:()=>null};
 const run=new Function(...Object.keys(bindings),app.slice(a,b)+'return reconstructedBodySection;')(...Object.values(bindings));
 const before=JSON.stringify(body),result=await run(job,body);assert.ok(result);assert.equal(result.current(),true);assert.deepEqual(result.section.result,['設定','清單']);assert.equal(JSON.stringify(body),before);
 revision++;assert.equal(result.current(),false);
 let pending=run(job,body);body.result[1]='錯誤';assert.equal(await pending,null);body.result[1]='清單';
 overridden=true;assert.equal(await run(job,body),null);overridden=false;
 body.lines[0]='Foreign';assert.equal(await run(job,body),null);body.lines[0]='Settings';
 assert.equal((await run(job,body)).current(),true);
});

test('actual supplemental card obeys existing reading-side selector without replacing native body',async()=>{
 const {readFile}=await import('node:fs/promises');
 const app=await readFile(new URL('../src/app.mjs',import.meta.url),'utf8');
 const shell=await readFile(new URL('../src/shell.html',import.meta.url),'utf8');
 const a=app.indexOf('  if(j)void reconstructedBodySection(j,s).then('),b=app.indexOf('  const liveTerms=',a);
 assert.ok(a>0&&b>a);
 const job={},section={},added=[],el={isConnected:true,append:x=>added.push(x)};
 const document={createElement:tag=>({tag,dataset:{},children:[],append(...xs){this.children.push(...xs);}})};
 const run=new Function('j','s','current','el','document','reconstructedBodySection',app.slice(a,b));
 run(job,section,job,el,document,async()=>({current:()=>true,section:{label:'review',result:['設定'],lines:['Settings']}}));
 await Promise.resolve();
 assert.equal(added.length,1);
 const [title,target,source]=added[0].children;
 assert.equal(title.textContent,'review');assert.equal(target.textContent,'設定');assert.equal(source.textContent,'Settings');
 assert.equal(target.dataset.side,'translation');assert.equal(source.dataset.side,'source');
 assert.match(shell,/#reading-pane\[data-side="translation"\] pre\[data-side="source"\],#reading-pane\[data-side="source"\] pre\[data-side="translation"\]\{display:none\}/u);
});

test('actual reconstructed reading download opens the existing collapsed disclosure before clicking',async()=>{
 const {readFile}=await import('node:fs/promises');
 const browser=await readFile(new URL('./public-technical-phrase-browser.mjs',import.meta.url),'utf8');
 const shell=await readFile(new URL('../src/shell.html',import.meta.url),'utf8');
 assert.match(shell,/<details id="result-more" class="secondary-tools">/u);
 const a=browser.indexOf('async function verifyReconstructedDownload('),b=browser.indexOf('async function openWorkspaceTools(',a);assert.ok(a>0&&b>a);
 let open=false,disclosures=0,downloads=0;
 const more={getAttribute:async()=>open?'':null,locator:selector=>{assert.equal(selector,'summary');return {click:async()=>{open=true;disclosures++;}};}};
 const view={locator:selector=>selector==='#result-more'?more:selector==='#reading'?{isVisible:async()=>open,isEnabled:async()=>true}:assert.fail(selector)};
 const downloaded=async(_,v,id)=>{assert.equal(v,view);assert.equal(id,'#reading');assert.ok(open,'download must not click hidden control');downloads++;return Buffer.from('PDF 第 1 頁 · 核對來源閱讀（原圖未覆蓋）設定');};
 const run=new Function('isReconstructed','downloaded','reconstructed','need','escapeHTML',browser.slice(a,b)+'return verifyReconstructedDownload;')(true,downloaded,[{page:1,members:[{target:'設定'}]}],assert.ok,x=>x);
 await run({},view);await run({},view);
 assert.equal(disclosures,1);assert.equal(downloads,2);
});


test('four exact complete BOM readings retain quantities, SKU order, original units and no new authority',async()=>{
 const {createHash}=await import('node:crypto'),hash=s=>createHash('sha256').update(s).digest('hex'),numeric=s=>s.normalize('NFKC').match(/[-+−]?\d+(?:[.,]\d+)*/gu)??[];
 const recipes=[
  ['055856c92056b76851d49f2ca0d54e52104967bdfb3f41f4062098bb4cd91e39',[17,18,19,20,21,22],[
   ['7e3b22236c34db3d1d3b36febc67cedab3d62a47643045596c451de0f9152658','b34e359f14c579c3b118bfaff63e1fda60d8743831a312474638b6a47e1f4e83',['1','4536','-10']],
   ['d8e04b06341afe8e3d02403a5ed90bd4908045f005c73f8a2edcd6d1af779dc1','1a21fd00c88ab9b7414a314218141adf7e4ace40fa8334479c9432e2fe2324f3',['1','4540','-10']]]],
  ['da6e0490784f56777ec6ae6275dee72acaa074d0554eeaffaf82fa67a25bb680',[22,23],[['ab2c7afc6116ae407ff2ad43899fd60a529717ebed75cde86da6cc53c8e3138b','ef0ebd3655c32f9367bd3c00b3ada871a9ecbb5ed07559c8d9553531d0475d34',['1','4513','-10','1350','1','4512','1200']]]],
  ['74e5101041acbe79c79ffbb571f20b04756fec4f42e5b6223520d47c49321e03',[13],[['11cbd63957afd6af053a163fb4ac65381ec966b492d3b78f03ccb8522fc3f6c3','1d0c3387573b099eea7b9d894b9a868efbf22c52df37ff4bc73b5cffc913586c',['2','5790','100','100','2','4580','-10','-1','800','1','-1','1','4580','-1','800','1','4754','1','5291','-5','5']]]]
 ];
 for(const [edition,affected,expected] of recipes){
  const g=catalog.find(x=>x.edition===edition&&x.page===1);assert.ok(g);assert.deepEqual(g.affected.map(r=>r.index),affected);assert.equal(g.members.length,expected.length);
  for(let i=0;i<expected.length;i++){
   const [sourceSHA,targetSHA,tokens]=expected[i],m=g.members[i];assert.equal(m.sourceSHA,sourceSHA);assert.equal(m.targetSHA,targetSHA);assert.equal(hash(m.target),targetSHA);
   assert.deepEqual(numeric(m.target),tokens);assert.equal(Object.isFrozen(m),true);assert.throws(()=>{m.target+=' 999';},TypeError);
   assert.equal(Object.hasOwn(m,'source'),false);
  }
 }
 assert.equal(catalog.some(g=>g.edition==='d206f100d3cb7a3fb0a4dcc83fff9445fd30f68af1dc46c418e5686e5506d3fb'&&g.members.some(m=>m.sourceSHA==='11cbd63957afd6af053a163fb4ac65381ec966b492d3b78f03ccb8522fc3f6c3')),false,'APPNOTE BOM may not become SOP authority');
});

test('canonical primary rows keep original pixels and report explicit unplaced only for translated rows',async()=>{
 const {readFile}=await import('node:fs/promises');
 const src=await readFile(new URL('../src/layout.mjs',import.meta.url),'utf8');
 const a=src.indexOf('          const primaryReading=readPublicPrimaryBodyReading(t);'),b=src.indexOf('          if(!t.tr||t.tr===t.orig)continue;',a);
 assert.ok(a>0&&b>a);
 const rows=[{orig:'part',boxes:[{}]},{orig:'HT4536DS-10',boxes:[{}]},{orig:'other',boxes:[{}]}],overflow=[],layout=[],paint=[];
 const marks=new Map([[rows[0],{text:'料件',literal:false}],[rows[1],{text:'HT4536DS-10',literal:true}]]);
 const run=new Function('rows','overflow','layout','readPublicPrimaryBodyReading','paint','displayRows','const s={p:1};for(const t of rows){'+src.slice(a,b)+'paint.push(t.orig);}');
 run(rows,overflow,layout,t=>marks.get(t),paint,[]);
 assert.deepEqual(paint,['other']);assert.equal(layout.length,1);assert.equal(overflow[0],layout[0]);assert.equal(layout[0].state,'unsupported-layout');assert.equal(layout[0].translation,'料件');
});
