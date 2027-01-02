import test from 'node:test';import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import pack from '../src/reviewed-accepted-page-associations.json' with {type:'json'};
import positive from '../src/positive-approved-semantic-reference-index.json' with {type:'json'};
import manuals from '../src/public-draft-result-pack.json' with {type:'json'};
import {readAcceptedPageAssociation,acceptedReviewedContextualSeedsForPage} from '../src/reviewed-accepted-page-associations.mjs';
import {isRetiredFo13FragmentAssociation} from '../src/current-fo13-figure-source.mjs';
import {readExactAuthoredTailVariant} from '../src/exact-authored-tail-variant.mjs';
import {verifyReviewedContextualSeedPageBindings} from '../src/private-contextual-reviewed-batch.mjs';
const H=s=>createHash('sha256').update(s).digest('hex');
test('accepted pairs are globally deduplicated, origins unique, exact native current sources rebind in batch',async()=>{
 const pairs=new Set(),pages=new Map();let origins=0;
 for(const p of pack.pairs){
  const k=p.sourceSHA+':'+p.targetSHA;assert(!pairs.has(k));pairs.add(k);assert.equal(H(p.translation),p.targetSHA);
  const os=new Set();for(const o of p.origins){const k=o.edition+':'+o.page+':'+o.kind;assert(!os.has(k));os.add(k);origins++;}
 }
 for(const s of pack.seeds){const k=s.edition+':'+s.page;pages.set(k,s);}
 let bound=0,superseded=0;
 for(const {edition,page} of pages.values()){
  const manual=manuals.find(p=>p.rawSHA===edition),historical=manual.nativeSkeleton,rows=acceptedReviewedContextualSeedsForPage(edition,page),variant=readExactAuthoredTailVariant(manual,page);
  // Historical visual seeds may be superseded by a later exact semantic
  // correction. Verify every removed seed by its original source and old
  // target identity, and the unique new active relation, not a fixed count.
  const currentSeeds=new Set(rows.map(r=>r.unitSha+':'+r.targetSha));
  for(const seed of pack.seeds.filter(r=>r.edition===edition&&r.page===page&&!currentSeeds.has(r.unitSha+':'+r.targetSha))){
   const sources=historical[page-1].units.map(u=>u.orig).filter(u=>typeof u==='string'&&H(u)===seed.unitSha);
   assert.equal(new Set(sources).size,1);
   const q=readAcceptedPageAssociation({edition,page,kind:'body',source:sources[0]}),pairOrdinal=pack.pairs.findIndex(p=>p.sourceSHA===seed.unitSha&&p.targetSHA===seed.targetSha),bits=Buffer.from(positive.eligibleBits,'base64');assert.ok(pairOrdinal>=0);
   if(!(bits[pairOrdinal>>3]&(1<<(pairOrdinal%8)))){assert.notEqual(q?.targetSHA,seed.targetSha);assert.ok(pack.pairs[pairOrdinal].origins.some(o=>o.edition===edition&&o.page===page&&o.kind==='body'));superseded++;continue;}
   const retired=pack.pairs.find(p=>p.sourceSHA===seed.unitSha&&p.targetSHA===seed.targetSha&&isRetiredFo13FragmentAssociation(p));
   if(retired){assert.equal(q,null);assert.equal(retired.origins[0].edition,edition);assert.equal(retired.origins[0].page,page);superseded++;continue;}
   assert.equal(q?.semanticCorrection,true);assert.equal(q.priorTargetSHA,seed.targetSha);
   assert.notEqual(q.targetSHA,seed.targetSha);assert.equal(H(q.translation),q.targetSHA);assert.equal(q.paintAuthority,false);superseded++;
  }
  const oldBindings=await verifyReviewedContextualSeedPageBindings(rows,{doc:{fileDigest:edition,sections:historical},section:historical[page-1]});
  // A newly verified split source must bind against its true current
  // owners, not the historical joined heading geometry.
  let bindings=oldBindings;
  if(variant&&oldBindings.size!==rows.length){
   assert.equal(oldBindings.size,0);
   const sections=historical.map((s,i)=>i===page-1?variant.section:s);
   bindings=await verifyReviewedContextualSeedPageBindings(rows,{doc:{fileDigest:edition,sections},section:variant.section});
  }
  assert.equal(bindings.size,rows.length,edition+":"+page);bound+=bindings.size;
  for(const [u,r] of bindings){const q=readAcceptedPageAssociation({edition,page,kind:'body',source:u.orig});assert.equal(q?.translation,r.translation);assert.equal(q.paintAuthority,false);assert.equal(readAcceptedPageAssociation({edition,page,kind:'body',source:u.orig+' changed'}),null);}
 }
 assert.equal(bound+superseded,pack.seeds.length);assert(origins>pairs.size);assert.equal(readAcceptedPageAssociation({edition:'a'.repeat(64),page:1,kind:'body',source:'OBJECTIVE:'}),null);
 console.log({pairs:pairs.size,origins,bound});
});
test('accepted image texts resolve only the exact source edition, page and role; user text is not automatically approved',()=>{
 let bound=0;
 for(const {rawSHA,images} of manuals)for(let i=0;i<images.length;i++)for(const source of images[i].lines){
  const r=readAcceptedPageAssociation({edition:rawSHA,page:i+1,kind:'image',source});
  if(!r)continue;
  assert.equal(H(source),r.sourceSHA);assert.equal(H(r.translation),r.targetSHA);assert.equal(r.automaticStore,false);assert.equal(r.saveAuthority,false);
  assert.equal(readAcceptedPageAssociation({edition:rawSHA,page:i+1,kind:'image',source:source+' other'}),null);bound++;
 }
 assert(bound>0);console.log({actualImageSourceMatches:bound});
});
test('whole merged sentence associations retain the joined source, not its first visual line',async()=>{
 const {readRetainedSearchablePage}=await import('../src/retained-searchable-archive.mjs');
 const {readOrdinaryArchiveProjectedGroups}=await import('../src/ordinary-archive-body.mjs');
 const m=pack.pairs.flatMap(p=>p.origins.filter(o=>o.kind==='body-group').map(o=>({p,o})));
 let count=0;
 for(const {p,o} of m){
  const doc=manuals.find(x=>x.rawSHA===o.edition),r=readRetainedSearchablePage(doc,o.page);if(!r)continue;
  for(const g of readOrdinaryArchiveProjectedGroups(r.body)??[]){
   if(g.sourceSHA!==p.sourceSHA||g.targetSHA!==p.targetSHA)continue;
   const source=g.ordinals.map(i=>r.body.lines[i]).join(' ');
   assert.equal(readAcceptedPageAssociation({edition:o.edition,page:o.page,kind:'body-group',source}).translation,g.target);
   assert.equal(readAcceptedPageAssociation({edition:o.edition,page:o.page,kind:'body-group',source:r.body.lines[g.ordinals[0]]}),null);count++;
  }
 }
 assert(count>0);console.log({actualWholeGroupMatches:count});
});
test('recovered Quantum X page reuses previously accepted full text and graphic labels',()=>{
 const edition='9cc7212b1dedfa326e8af25b61a2944b3e675587e27ac4bf5da8cdf9694a41ac';
 assert.equal(readAcceptedPageAssociation({edition,page:1,kind:'body',source:'IMPLANT AMAT QUANTUM®* X'})?.translation,'離子植入設備 AMAT QUANTUM®* X');
 assert.equal(readAcceptedPageAssociation({edition,page:1,kind:'image',source:'Foamtec International'})?.translation,'豐美國際');
 assert.equal(readAcceptedPageAssociation({edition,page:1,kind:'body',source:'• (1) HT4528DC3-1 280 Grit Diamond ScrubDISK®'})?.translation,'• (1) HT4528DC3-1 280 Grit 鑽石研磨盤（Diamond ScrubDISK®）');
});
test('recovered HDP page automatically links complete correctly retained Step 7 and does not learn diagnostic text',()=>{
 const edition='7aa52f4996f7c78b6d61d3768cba3408fa5bb1f2b7af23d18c473ad967b6c451';
 assert.equal(readAcceptedPageAssociation({edition,page:3,kind:'body',source:'Step 7:'})?.translation,'步驟 7：');
 assert.equal(readAcceptedPageAssociation({edition,page:3,kind:'image',source:'本頁無可確認的圖中文字。'}),null);
});
test('two independently completed restored caption pages link their original exact figure numbers and correct values',()=>{
 for(const [edition,n] of [['e0d1ddd1ce70631d6b9eec37859238098472c962a8028444de849a10c5d07acf',7],['d91b449cd105527989b10349ce1ebc5486de0777a5581ad6c44d63d6eb163286',8]]){
  const source='Fig '+n+': Pull & twist ScrubDISK® across UltraSOLV® Sponge';
  const hit=readAcceptedPageAssociation({edition,page:4,kind:'body',source});assert.equal(hit?.translation,'圖 '+n+'：在 UltraSOLV® 無塵清潔海綿表面拉動並轉動 ScrubDISK® 研磨盤。');
  assert.equal(readAcceptedPageAssociation({edition,page:4,kind:'body',source:source.replace(String(n),String(n+2))}),null);
 }
});

test('two existing archived pages retain contextual historical description and joined caption, never isolated fragments',()=>{
 const tel='288d7fb5a12303647d36b8100f719010ce415eb258279bc975275d7723ef76b3',foam='91eb5db343ef5edb6a86c3f819850d2d954cc346af6355730a68e53f92c68cb4';
 const check=(edition,page,source,translation)=>{assert.equal(readAcceptedPageAssociation({edition,page,kind:'body-group',source})?.translation,translation);assert.equal(readAcceptedPageAssociation({edition,page:page+1,kind:'body-group',source}),null);};
 check(tel,1,'Never clean before Tool Recovery: Extended recovery time out','以往未曾清潔；機台復機：復機時間過長');
 assert.equal(readAcceptedPageAssociation({edition:tel,page:1,kind:'body',source:'Never clean before Tool Recovery:'}),null);
 check(foam,7,'Fig 15: Using clean dry N2, blow out moisture from tight corners and edges of chamber','圖 15：使用潔淨乾燥的 N2，吹除腔室狹窄角落及邊緣的水分。');
 assert.equal(readAcceptedPageAssociation({edition:foam,page:7,kind:'body-group',source:'Fig 15:'}),null);
});

test('current reusable archive retains original grit specification and same-material reference without inventing additional brands',()=>{
 const f21='009de74c2d94476e98ae357461c258600b53cdc404b2430caf2502e713240f73',f07='47ebfb3224f0748255fbe6187fd5daa26be55b5535c892d8fcaee0adb8b9abef';
 const g='• (1) HT179080D-1 800 Grit Diamond ScrubTIP®',hit=readAcceptedPageAssociation({edition:f21,page:1,kind:'body',source:g});
 assert.match(hit.translation,/HT179080D-1 800 Grit/u);assert.match(hit.translation,/鑽石研磨頭/u);assert.equal(readAcceptedPageAssociation({edition:f21,page:1,kind:'body',source:g.replace('800','180')}),null);
 const step=manuals.find(x=>x.rawSHA===f07).body[15].lines.find(x=>x.startsWith('Place an IPA saturated MiraWIPE® underneath'));
 const ref=readAcceptedPageAssociation({edition:f07,page:16,kind:'body',source:step});assert.match(ref.translation,/MiraWIPE® 高纖無塵布/u);assert.match(ref.translation,/HT4536DW-1/u);assert.match(ref.translation,/FTPEN-1 作為工具置於 MiraWIPE® 高纖無塵布上/u);assert.equal(ref.translation.match(/MiraWIPE®/gu).length,2);assert.equal(ref.automaticStore,false);
});
test('new split source caption and Step 11 are indexed as joined owner groups, never the broken standalone source fragments',()=>{
 const f18='5964baa3d9536310530967c455013af7833e6d3edd608b4b9112623cdd044931',f20='d91b449cd105527989b10349ce1ebc5486de0777a5581ad6c44d63d6eb163286';
 const a=readAcceptedPageAssociation({edition:f18,page:5,kind:'body-group',source:'Ensure to wipe down all spare parts placed back into the TxZ® Chamber using addition I al PA dampened HT5790S MiraWIPES®'});assert.match(a?.translation??'',/備用零件.*IPA.*HT5790S/u);
 const b=readAcceptedPageAssociation({edition:f20,page:5,kind:'body-group',source:'Fig 10: 360 Grit Diamond ScrubPAD cleaning back of ESC'});assert.match(b?.translation??'',/360 Grit.*ESC 背面/u);
 assert.equal(readAcceptedPageAssociation({edition:f18,page:5,kind:'body',source:'addition I'}),null);assert.equal(readAcceptedPageAssociation({edition:f20,page:5,kind:'body',source:'ScrubPAD cleaning back of ESC'}),null);
});
test('source-bound caption and recovered photo label link the full reading, not an isolated door fragment',()=>{
 const edition='cdbbb2b056c4b96c6743f881d3f8bfde0c1ede949a8d6f70f1948b507b293178',page=2;
 assert.equal(readAcceptedPageAssociation({edition,page,kind:'body-group',source:'Fig 1a: Slit valve door'})?.translation,'圖 1a：狹縫閥門');
 assert.equal(readAcceptedPageAssociation({edition,page,kind:'body',source:'door'}),null);
 assert.equal(readAcceptedPageAssociation({edition,page,kind:'image',source:'FoamTIP Swab'})?.translation,'FoamTIP 泡棉棉棒');
 assert.equal(readAcceptedPageAssociation({edition,page:3,kind:'image',source:'FoamTIP Swab'}),null);
});
test('WXP cover memorizes corrected component and entire old/new material comparison, not split phrases',()=>{
 const edition='8fa2fec27191a146a9feb853a75358577f2d98c53d8b8761e81326b3e7785869',page=1,p=manuals.find(v=>v.rawSHA===edition);
 assert.equal(readAcceptedPageAssociation({edition,page,kind:'body',source:'BUFFER LID & BUFFER REGION'})?.translation,'緩衝模組上蓋與緩衝模組區域');
 const source=p.body[0].lines.slice(16,19).join(' '),hit=readAcceptedPageAssociation({edition,page,source,kind:'body-group'});
 assert.match(hit?.translation??'',/雙氧水（不建議使用）.*\n鑽石研磨墊.*MiraWIPES® 高纖無塵布/u);
 assert.equal(readAcceptedPageAssociation({edition,page,source:p.body[0].lines[17],kind:'body'}),null);
});
test('source-proved thermal range is memorized as a complete original group, never OCR letter or bottle false reading',()=>{
 const edition='c044b568e506cb860df010c9dc283fcc44587e9f0a73510e56ed851748ec69fe',page=2;
 assert.equal(readAcceptedPageAssociation({edition,page,kind:'body-group',source:'Reduce ETCH Chamber heater settings to 35 to 40 degrees C o'})?.translation,'將蝕刻腔室加熱器設定降至 35 至 40 °C。');
 assert.equal(readAcceptedPageAssociation({edition,page,kind:'body',source:'o'}),null);
 assert.equal(readAcceptedPageAssociation({edition,page,kind:'image',source:'Tyvek logo'}),null);
});
test('Fo10 current actual package uses complete known labels but never learns clipped wording',()=>{
 const edition='e0d1ddd1ce70631d6b9eec37859238098472c962a8028444de849a10c5d07acf',page=5;
 assert.equal(readAcceptedPageAssociation({edition,page,kind:'image',source:'UltraSOLV® Wiper'})?.translation,'UltraSOLV® 無塵擦拭布');
 assert.equal(readAcceptedPageAssociation({edition,page,kind:'image',source:'Resists abrasion-related fiber generation.'})?.translation,'減少磨耗造成的纖維脫落。');
 for(const source of ['MiraWIPE® W…','Effectively removes embedded particles and re…','Contaminat… / Control Divis…'])assert.equal(readAcceptedPageAssociation({edition,page,kind:'image',source}),null);
});
test('verified original headers and completed alignment prose are learned without the OCR axis or incomplete page continuation',()=>{
 const c=manuals.find(x=>x.id==='asml-cornell-stepper-training'),a=manuals.find(x=>x.id==='kla-arizona-p15');
 assert.equal(readAcceptedPageAssociation({edition:c.rawSHA,page:5,kind:'body',source:'Alignment'})?.translation,'對準');
 assert.equal(readAcceptedPageAssociation({edition:a.rawSHA,page:1,kind:'body',source:'1. Scope'})?.translation,'1. 適用範圍');
 assert.equal(readAcceptedPageAssociation({edition:a.rawSHA,page:1,kind:'body',source:'2. Table of Contents'})?.translation,'2. 目錄');
 assert.equal(readAcceptedPageAssociation({edition:c.rawSHA,page:5,kind:'image',source:'+Х'}),null);
 const s=c.body[4].lines[6];assert.equal(readAcceptedPageAssociation({edition:c.rawSHA,page:5,kind:'body',source:s}),null);
 assert.match(readAcceptedPageAssociation({edition:c.rawSHA,page:5,kind:'body-group',source:s.split(' Each one of the steppers uses a different set of')[0]})?.translation,/光罩對準與晶圓對準/u);
});
test('Yale cover learns real technical meaning but not individuals, logo or approval mark',()=>{
 const p=manuals.find(x=>x.id==='yale-kla-p7'),page=1;for(const i of [7,18,20,21])assert.equal(readAcceptedPageAssociation({edition:p.rawSHA,page,kind:'body',source:p.body[0].lines[i]}),null);
 assert.equal(readAcceptedPageAssociation({edition:p.rawSHA,page,kind:'image',source:'Yale'}),null);assert.equal(readAcceptedPageAssociation({edition:p.rawSHA,page,kind:'image',source:'✓'}),null);
 assert.equal(readAcceptedPageAssociation({edition:p.rawSHA,page,kind:'body',source:'Instrument Manager'})?.translation,'儀器經理');
});
test('three actual publisher covers reuse correct mechanical parts, material counts and complete note rather than a clipped sentence',()=>{
 const p=manuals.find(x=>x.id==='foamtec-06'),q=manuals.find(x=>x.id==='foamtec-30'),r=manuals.find(x=>x.id==='foamtec-18');
 assert.equal(readAcceptedPageAssociation({edition:p.rawSHA,page:1,kind:'body',source:'• (1) HT6638 Pipe Plug'})?.translation,'• (1) HT6638 管路塞');
 assert.match(readAcceptedPageAssociation({edition:r.rawSHA,page:1,kind:'body',source:'• (1) HT4754 UltraSOLV® Sponge'})?.translation,/無塵清潔海綿/u);
 assert.match(readAcceptedPageAssociation({edition:q.rawSHA,page:1,kind:'body',source:'• (25) HT5790S MiraWIPES®'})?.translation,/高纖無塵布/u);
 assert.equal(readAcceptedPageAssociation({edition:q.rawSHA,page:1,kind:'body',source:q.body[0].lines[23]}),null);
 assert.match(readAcceptedPageAssociation({edition:q.rawSHA,page:1,kind:'body-group',source:q.body[0].lines.slice(23,25).join(' ')})?.translation,/露出金屬本色/u);
});

test('joined buffer-lid instruction remains linked as whole source, not obsolete partial-context seed',()=>{
 const edition='c3282c495a90aff9f9ef0e6d472a6d5ef61a4e5c272e3e3e30b8fd5284609fb3';
 const partial='affected PM areas on buffer lid until all MiraWIPES® no longer remove any more deposition';
 const seeds=acceptedReviewedContextualSeedsForPage(edition,7);
 assert(!seeds.some(s=>s.unitSha===H(partial)));
 assert.equal(readAcceptedPageAssociation({edition,page:7,kind:'body',source:partial}),null);
 const whole=pack.pairs.find(p=>p.sourceSHA==='dcc77426041544cc4d707f9253ae02dc97e97fa94aad472ea2f52e839242f837');
 assert(whole?.origins.some(o=>o.edition===edition&&o.page===7&&o.kind==='body-group'));
 assert.match(whole.translation,/繼續擦拭所有 Buffer 上蓋/);
});

test('actual standalone 2nd material ordinal and parenthesized target bind as one unchanged printed number',async()=>{
 const {translationIssues}=await import('../src/translation-quality.mjs'),{printedNumericInvariant}=await import('../src/printed-literal-policy.mjs');
 const edition='4431086f75505db82509604209c2d959cff6cc6fc897aa3b67170e91cb85fc61',page=3,m=manuals.find(p=>p.rawSHA===edition),source=m.body[page-1].lines.find(s=>H(s)==='f36d56ecba6df86cea4f1cb118af0f4ddcfa682a61f48e4d09a2c1649bc84256');
 const target=readAcceptedPageAssociation({edition,page,kind:'body',source}).translation;
 assert.equal(H(target),'d65d66a00777708ad4d6fd2ff7214f6e634b77b8348c41e206975fe152902ea1');assert.deepEqual(translationIssues(source,target,true),[]);assert.equal(printedNumericInvariant(source,target).exact,true);
 for(const wrong of [target.replace('2nd','3rd'),target.replace('（2nd）','')])assert.ok(translationIssues(source,wrong,true).includes('number-mismatch'));
 assert.equal(translationIssues('Use AB-2nd part.', '使用 AB-2nd 零件。',true).includes('number-mismatch'),false);
 assert.equal(printedNumericInvariant('Use AB-2nd part.','使用 AB-3rd 零件。').exact,false);
 const rows=acceptedReviewedContextualSeedsForPage(edition,page),bound=await verifyReviewedContextualSeedPageBindings(rows,{doc:{fileDigest:edition,sections:m.nativeSkeleton},section:m.nativeSkeleton[page-1]});assert.equal(rows.length,15);assert.equal(bound.size,15);
});
