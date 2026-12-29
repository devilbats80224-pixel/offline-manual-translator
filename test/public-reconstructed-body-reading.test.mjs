import test from 'node:test';import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';import {createHash} from 'node:crypto';
import catalog from '../src/public-reconstructed-body-catalog.json' with {type:'json'};
import {publicReconstructedBodyPages,preparePublicReconstructedBodyReading,readPublicReconstructedBodyReading} from '../src/public-reconstructed-body-reading.mjs';
test('only exact source-only group metadata, no full source text, no authority or inferred painting',async()=>{
 assert.equal(publicReconstructedBodyPages.length,43);assert.equal(catalog.reduce((n,g)=>n+g.affected.length,0),109);assert.equal(catalog.reduce((n,g)=>n+g.members.length,0),77);
 for(const g of catalog){assert.ok(Object.isFrozen(g));assert.match(g.rawSHA,/^[a-f0-9]{64}$/);assert.match(g.nativeSHA,/^[a-f0-9]{64}$/);
  for(const x of g.members){assert.equal(Object.hasOwn(x,'source'),false);assert.match(x.sourceSHA,/^[a-f0-9]{64}$/);if(x.slices)assert.ok(x.slices.every(([i,k,n])=>x.indices.includes(i)&&k>=0&&n>0));}
 }
 const atomic=catalog.find(g=>g.edition==='c044b568e506cb860df010c9dc283fcc44587e9f0a73510e56ed851748ec69fe'&&g.page===5);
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
 assert.match(shell,/<details[^>]*id="document-actions"/u);
 const a=browser.indexOf('async function verifyReconstructedDownload('),b=browser.indexOf('async function openWorkspaceTools(',a);assert.ok(a>0&&b>a);
 let open=false,disclosures=0,downloads=0;
 const more={getAttribute:async name=>{assert.equal(name,'open');return open?'':null;},locator:selector=>{assert.equal(selector,':scope > summary');return {click:async()=>{open=true;disclosures++;}};}};
 const {createHash}=await import('node:crypto'),H=x=>createHash('sha256').update(x).digest('hex');
 const {reconstructedReadingRoles,collectReconstructedExportSections,verifyReconstructedPrimaryRows,verifyReconstructedSupplementalRows}=await import('./public-reconstructed-reading-roles.mjs');
 const primary={index:0,sourceSHA:H('Primary source'),targetSHA:H('主要譯文')},supplemental={sourceSHA:H('Supplemental source'),targetSHA:H('補充譯文')};
 const roles=reconstructedReadingRoles([{page:1,members:[primary,supplemental],primaryGroups:[{member:0,rows:[primary]}]}]);
 const sections=[{label:'PDF 第 1 頁',source:'Primary source',target:'主要譯文'},{label:'PDF 第 1 頁 · 核對來源閱讀（原圖未覆蓋）',source:'Supplemental source',target:'補充譯文'}];
 const renderMarkup=rows=>rows.map(r=>'<section><h2>'+r.label+'</h2><pre>'+r.target+'</pre><details><pre>'+r.source+'</pre></details></section>').join('');
 let exported=sections;
 const view={locator:selector=>selector==='#document-actions'?more:selector==='#reading'?{isVisible:async()=>open,isEnabled:async()=>true}:assert.fail(selector),
  evaluate:async(fn,markup)=>{
   // Synthetic parser fixture for the actual extracted browser callback,
   // not a claim about live rendering. Preserve every role and row.
   assert.equal(markup,renderMarkup(exported));
   class DOMParser{parseFromString(input,mime){assert.equal(input,markup);assert.equal(mime,'text/html');return {querySelectorAll:selector=>{
    assert.equal(selector,'section');return exported.map(r=>({querySelector:key=>({textContent:({'h2':r.label,':scope > details > pre':r.source,':scope > pre':r.target})[key]})}));
   }};}}
   return new Function('DOMParser','markup','return ('+fn.toString()+')(markup);')(DOMParser,markup);
  }};
 const downloaded=async(_,v,id)=>{assert.equal(v,view);assert.equal(id,'#reading');assert.ok(open,'download must not click hidden control');downloads++;return Buffer.from(renderMarkup(exported));};
 const run=new Function('isReconstructed','downloaded','reconstructedRoles','need','row','collectReconstructedExportSections','verifyReconstructedPrimaryRows','verifyReconstructedSupplementalRows',browser.slice(a,b)+'return verifyReconstructedDownload;')(true,downloaded,roles,assert.ok,{pages:1},collectReconstructedExportSections,verifyReconstructedPrimaryRows,verifyReconstructedSupplementalRows);
 await run({},view);await run({},view);
 assert.equal(disclosures,1);assert.equal(downloads,2);
 exported=[sections[0],sections[0],sections[1]];await assert.rejects(()=>run({},view),/duplicate reading download body page/);
 exported=[sections[1]];await assert.rejects(()=>run({},view),/reading download body page count/);
 exported=[sections[0]];await assert.rejects(()=>run({},view),/exact source-only card count/);
 assert.equal(disclosures,1);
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

test('TEL Unity exact reviewed continuation is one primary group, no source or target substitution',async()=>{
 const {createHash}=await import('node:crypto'),hash=x=>createHash('sha256').update(x).digest('hex');
 const g=catalog.find(x=>x.edition==='5f4259f3ac252a76195ab765034c46370c07c71a645c0828a7129cd0d799f630'&&x.page===3);
 assert.deepEqual(g.affected.map(r=>r.index),[8,9]);assert.deepEqual(g.members[0].nativeIndices,[8,9]);assert.equal(g.members.length,1);assert.equal(g.primaryGroups.length,1);
 const group=g.primaryGroups[0];assert.equal(group.member,0);assert.deepEqual(group.joiners,[' ']);
 assert.deepEqual(group.rows.map(r=>[r.index,r.sourceSHA,r.targetSHA,r.literal]),[[8,"d080ced82041394967022a549967fa1b67e8744d429bcf5baa4f8f6d2a266131","00ff4e9264ab5e617ea1b48577393b905b9e11249ca3c2237c1547b2edd82457",false],[9,"89dea49f1315c3216e88be30ea202ac0841e96bc37a62b0af0fa85ae98a34622","9895052d3438de7c2c3f4eed2af52b0c228ef94af201f7a358d3d39f27d5dfd3",false]]);
 assert.equal(group.rows.map(r=>r.target).join(' '),g.members[0].target);assert.equal(hash(g.members[0].target),'98fe3c00447f08b4db64a4bf653cbc14f98d1e94d0086005ed97e6622a24a337');assert.equal(g.members[0].sourceSHA,'0d039d81aab54b52b07e3bab57cbe229c2741da92dfe24f749978e3f2dcf0bd6');for(const r of group.rows)assert.equal(hash(r.target),r.targetSHA);
});

test('nine independently reviewed TEL Lithius mixed-prose singleton members retain exact primary source and target identity',async()=>{
 const {createHash}=await import('node:crypto'),hash=x=>createHash('sha256').update(x).digest('hex');
 const entries=catalog.filter(g=>g.edition==='1e08aa896827a0c5a06e2613b4bb6e219e44bd714dcf86987429a4cc84d64122');
 assert.deepEqual(entries.flatMap(g=>g.members.map(m=>[g.page,m.index,m.sourceSHA,m.targetSHA])),[[1,24,"143a7ddebb0e73f890a2dcc0a9faa621ef60076e962bca1c16e4c086d91256db","ea9203076466701a7c12f179d9b1e9b32dcc75d4d6f4d59a9bf662735b439fa6"],[2,3,"bf149f31ec6999a227d4d9adc2da3fbd87bebe82e9f96afca7a5d7d95f997c3b","a3580854ce1410afb8f8afdd74b2467ab390434e44caa84f3fefc2101e467ee9"],[3,3,"a2b9c05328618bc53cf85d326b7f2bb249bb63c293a603c67d0b4c94a648f592","84a687e703eeca2123ce6b0ee2f76e4b23f41e84d0fbccde910b694624644c0a"],[9,5,"dcc8d6fd2e497d623ea3a215a2d89a402c3a007e82e8e9f018042bc6d1dad4dc","50cb79605fe17000b25c688b437033f9cebac0e785537a68a79ab8a230c4a36d"],[12,11,"ae162b23e77316f69990d0ef96beee71b8ee819884943df8f5890a75e8545c9e","ac96565809213ab74a4da31172d1938058b29b7876087472b110a22179a41d4e"],[13,7,"b3e5bd5f4a41e7646ed8e6626ddd90c34dc28b318361f701ed8782c96f386b89","4cdc1a053e50681546adc9f22cbb687103cfa7f7966750073e3072f5f6376316"],[15,9,"f5c4f6d9f72500f9814f25fd8608cf650384736120166dd0617c2c4813874618","23ec3718bec0faa0c4425de18d39b622e8f4507c1573b0c43db1acefb9141070"],[16,12,"799e9712432c20af7fcf04dbda82a38e6fe1672709a2683c2f9c3a68cbe92c22","a808226e9a3038a33e33ed34c6caf612693aecdf04155db41af9cc723c06b912"],[16,8,"8c75f43d18b5c9e075ad35f7d51c7efffdad98ff541579358006a28e53098593","8afc76cd81d7a522ade891ab57f61f8726f795a209569c85e17304cf20614287"]]);
 for(const g of entries){assert.deepEqual(g.affected,g.members.map(m=>({index:m.index,sourceSHA:m.sourceSHA})));assert.deepEqual(g.primaryGroups,g.members.map((m,member)=>({member,rows:[{...m,literal:false}],joiners:[]})));
  for(const m of g.members){assert.equal(hash(m.target),m.targetSHA);assert.equal(Object.hasOwn(m,'source'),false);}
 }
});

test('explicit grouped source-only partitions bind disjoint complete native clauses, never primary or overlapped rows',async()=>{
 const H=x=>createHash('sha256').update(x).digest('hex'),source=new Uint8Array([4,5,6]),edition=H(source);
 const labels=['Source first','Source second','Retained legacy','Next first','Next second','Unrelated'];
 const raw={items:labels.map((str,i)=>({str,dir:'ltr',transform:[10,0,0,10,20,100-i*12],width:70,height:10,hasEOL:true}))};
 const section={p:1,view:{rotation:0},units:labels.map((text,i)=>({text,orig:text,boxes:[{x:20,y:100-i*12,w:70,h:10}]}))};
 const hashes=section.units.map(u=>H(u.text)),targetA='第一組完整閱讀',targetB='第二組完整閱讀';
 const g={edition,pageCount:1,page:1,rotation:0,rawCount:raw.items.length,rawSHA:H(JSON.stringify(raw.items.map(x=>[x.str,x.dir,x.transform,x.width,x.height,x.hasEOL]))),
  nativeSHA:H(JSON.stringify([1,0,section.units.map(x=>[x.text,x.orig,x.boxes.map(b=>[b.x,b.y,b.w,b.h,false])])])),
  affected:[0,1,3,4].map(index=>({index,sourceSHA:hashes[index]})),nativeGroups:true,
  members:[{nativeIndices:[0,1],sourceSHA:H(labels.slice(0,2).join(' ')),targetSHA:H(targetA),target:targetA},
  {index:2,sourceSHA:hashes[2],targetSHA:null,retainTargetSHA:H('既有閱讀')},
  {nativeIndices:[3,4],sourceSHA:H(labels.slice(3,5).join(' ')),targetSHA:H(targetB),target:targetB}]};
 const code=(await readFile(new URL('../src/public-reconstructed-body-reading.mjs',import.meta.url),'utf8')).replace(/^import catalog .*;$/mu,'').replace(/export /gu,'');
 const api=entry=>new Function('catalog',code+';return {preparePublicReconstructedBodyReading,readPublicReconstructedBodyReading,readPublicReconstructedPrimaryGroups};')([entry]);
 const args={source,edition,pageCount:1,raw,section,sections:[section]};
 const live=api(structuredClone(g)),token=await live.preparePublicReconstructedBodyReading(args),proof=live.readPublicReconstructedBodyReading(token);
 assert.ok(proof);assert.equal(proof.readings.length,3);assert.equal(proof.affected,4);assert.equal(proof.paintAuthority,false);assert.equal(proof.ownerApproved,false);assert.equal(proof.automaticStore,false);
 assert.deepEqual(proof.readings.map(r=>r.targetSHA),[H(targetA),null,H(targetB)]);assert.equal(live.readPublicReconstructedPrimaryGroups(proof,{edition,section,sections:args.sections}),null);
 const bad=[
  q=>q.members[2].nativeIndices=[1,2],q=>q.members[2].nativeIndices=[3,3],q=>q.members[2].nativeIndices=[4,3],
  q=>q.members[2].nativeIndices=[3,5],q=>q.members[2].nativeIndices=[3],q=>q.affected.pop(),
  q=>q.affected.push({index:5,sourceSHA:hashes[5]}),q=>q.affected.splice(2,0,{index:2,sourceSHA:hashes[2]}),
  q=>q.affected[2]=q.affected[1],q=>q.members.reverse(),q=>q.members[2].sourceSHA=hashes[3],
  q=>q.members[2].target+='x',q=>q.members[1].index=1,q=>q.members[1].retainTargetSHA=undefined,
  q=>q.primaryGroups=[],q=>q.nativeGroups=false,q=>q.members[0].index=0,q=>q.members[2].indices=[3,4],
 ];
 for(const [i,mutate] of bad.entries()){const altered=structuredClone(g);mutate(altered);assert.equal(await api(altered).preparePublicReconstructedBodyReading(args),null,'partition mutation '+i);}
 section.units[4].boxes[0].x+=.001;assert.equal(live.readPublicReconstructedBodyReading(token),null);assert.equal(await live.preparePublicReconstructedBodyReading(args),null);
});

test('Cornell exact previously held groups preserve source-only role and all-or-none atomic membership',async()=>{
 const locators=(await import('./cornell-held20-source-locators.json',{with:{type:'json'}})).default;
 const entries=catalog.filter(g=>g.edition===locators.edition);
 assert.equal(entries.length,8);assert.equal(entries.reduce((n,g)=>n+g.members.length,0),16);assert.equal(entries.reduce((n,g)=>n+g.affected.length,0),20);
 for(const p of locators.pages){const g=entries.find(g=>g.page===p.page);assert.ok(g.nativeGroups&&!Object.hasOwn(g,'primaryGroups'));
  assert.equal(g.rawSHA,p.rawSHA);assert.equal(g.nativeSHA,p.nativeSHA);
  assert.deepEqual(g.members.map(m=>[m.sourceSHA,m.targetSHA,m.nativeIndices??[m.index]]),p.members.map(m=>[m.sourceSHA,m.joinedCandidateTargetSHA,m.rows.map(r=>r.index)]));
  assert.deepEqual(g.affected,p.members.flatMap(m=>m.rows.map(({index,sourceSHA})=>({index,sourceSHA}))));
 }
 assert.equal(entries.some(g=>g.page===2||g.page===3||g.page===8),false);
});
