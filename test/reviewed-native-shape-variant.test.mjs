import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import pack from '../src/reviewed-complete-native-source-groups.json' with {type:'json'};
import {selectReviewedNativeShapeVariant,selectReviewedActiveTargetVariant,publicReconstructedBodyPages} from '../src/public-reconstructed-body-reading.mjs';
const H=x=>createHash('sha256').update(x).digest('hex');
test('exact current reviewed shapes keep prior source records and independently select whole native owners',()=>{
 const oldExpected=['35fb6a48a3412816365ba59d78537eade60e1575115f0dba7256eed5fad8d44a','d61709a9f9e5fa53270198b740289308e2227fa5fe0789b9c16fd5fcb5084d78','2acee82e98cbcd9be3598201313684fb86344c5c7183a239c358aa6111ee897c','b63590537364c13987a6c9f2650a1addf58bedacbe4a77afe676d3a5868db431','e97472ef79257b6bbe68e86f6047f32de9efa4ec81c86c617c6c7368e83e9509'];
 // MIT/TEL append one independently re-proved owner each; recover the
 // original property order only to compare the old bytes exactly. All
 // historical groups and source page/edition/raw/font metadata stay fixed.
 const priorShape=({edition,page,pageCount,rotation,rawCount,rawSHA,nativeSHA,fontPartitionSHA,groups},n)=>({edition,page,pageCount,rotation,rawCount,rawSHA,nativeSHA,fontPartitionSHA,groups:groups.slice(0,n)});
 // Historical catalogue integrity is a subset check, not a maximum size
 // or a condition that a newly reviewed translation must match old wording.
 const historicalPages=pack.pages.filter(p=>!(p.edition==='9c0cd91bef50a834fa9d6a4d501840527ef10d81ce1041571d9ec88535e9c784'&&p.page===6)).map(p=>p.edition==='00f31ba740ad48291f44630b04535e649f3be106ac801ed7151176736abeb042'&&p.page===6?{...p,groups:p.groups.filter(g=>g.sourceSHA!=='465c20450a8c89963b4e1fe31596bd59ad583b3196414c5ddcca8989d7457fdf')}:p);
 const oldVariants=pack.sourceShapeVariants.slice(0,5).map((v,i)=>i===0?priorShape(v,3):i===1?priorShape(v,1):v);
 assert.deepEqual(oldVariants.map(v=>H(JSON.stringify(v))),oldExpected);
 const expected=['a1cefdaed61d4f20d56dd0536b65db4e512c0831657b7525da9768197c78a877','49c74cd54948565ef4f226f6c6ef8eed3e56c18b05cacf22687d03f6ea24afce',...oldExpected.slice(2),'faaa29cafe62b74c27f91790ae81f18a5909d383910a6a5093e7d038316cb89b','635e4f589f98b0da33571d35877799e9f57c287750d63029e7d610381528c489','3583342a3dd9f2a0f6032e2a2327dbbc927a6f317e1e82aa76eba349a847ff59','c012fbd922f7c79f9958a05f8181d0a25ebf9b3f039c3dedbd8cadbc80a75b40','b9185d60a9c940d7c0e01ad6ed21147cf05a096295bef5564b3e0902423b256d','3ecde0d9709f32d78476e3b1a6bf942dd1dd7ff98d50baf32dd85d4049752c1a','028214fb3f817f48853afe014d3b59bcdf49b9fa396bfa190dd932bdcce962fa'];
 assert.equal(H(JSON.stringify(historicalPages)),'a2974f7c2bb0a626c7b2a2830376a4aac2023d1ef007e57180e41530fb254019');
 assert.equal(H(JSON.stringify(pack.sourceShapeVariants[0].groups[3])),'4dd85e21011f3918749db66ddb0cf52873541acdc0313ad085d43596ebe2f920');
 assert.equal(H(JSON.stringify(pack.sourceShapeVariants[1].groups[1])),'f0c386b5061a8a621b8b2173b70c8328e7af686c5d9e3c4b3faa2804b99bd369');
 assert.deepEqual(pack.sourceShapeVariants.slice(5).map(v=>v.groups.map(g=>g.rows.map(r=>r.index))),[[[7,8],[6]],[[4,5]],[[13]],[[1],[7]],[[19]],[[13]],[[13],[2]]]);
 // Independently proved actual OXS source grouping moves the old exact
 // numbered safety and objective owners without rewriting historical pins.
 const oxs=pack.sourceShapeVariants.find(v=>v.edition==='d206f100d3cb7a3fb0a4dcc83fff9445fd30f68af1dc46c418e5686e5506d3fb'&&v.nativeSHA==='140fee49ebe6380e5f82f83d76bdacd737d00c412513505a2817a0b248c33b18');assert.ok(oxs);
 assert.deepEqual(oxs.groups.map(g=>g.sourceSHA),['602224bb3ad3da3059da504199150de7d14a1fce668a5963c33a36f9d5adff5f','577d94a67555031872a6f513ca57f473c21d03f7cfc9bf464c573c91baf4490d']);
 assert.deepEqual(oxs.groups.map(g=>g.rows[0].ownerSHA),['3e3acccdd33466794466fe1ceaa9698934c95321e8c8c49587d08134e0addf0d','961f51d666756de485ec7c528ad24d86b469a54ae311ed78b096b080be939798']);
 assert.equal(historicalPages.length,95);assert.equal(H(JSON.stringify(historicalPages.slice(0,87))),'0c7c4272eef20ba70b7b6fe49ebb53495fe936a08cb970de67e203e2745bc8a0');assert.equal(H(JSON.stringify(oldVariants.slice(0,4))),'41c1b0aee89064d028a46ee6a5f8e5998cb17234a9988821b5aa174af03e50c5');assert.equal(H(JSON.stringify(historicalPages.slice(0,77))),'e0b77fc2a141506f52fedbe72970db885a7698e2dcbccf8a37a72b5a1299a317');assert.equal(H(JSON.stringify(historicalPages.slice(0,67))),'93b2b492771808cbc2573fe8708e69f67ca53a3228dd00326466377a58a1b466');
 assert.deepEqual(historicalPages.slice(67,74).map(p=>H(JSON.stringify(p))),['67094865df6eef414452519a79e1fd76b9eadec9de0b9e4c8df1dcd1598cb0ab','bcda55b1a8ac0802430e6a18f17f23be1fefec13e501d03b0c42afe3e0ea8164','395c2a2e728940da15410b10984339dc08ca5bc629f8185d415e3ae337827628','f6878db10c0eb1e9d6d5e714e59c171cfaeef0be3a6c668a748134265a8e69e4','ccef8580bc3e05cafbc1be0660a5029cbf2dd8435e0ca800ec4a93ba11560930','e5512b95990be783e3812e540c3ea4b50020a23d4aab599ca460b5e08582bc9d','2726b42d7ff795e37a38cffbfeb8f30c9ad2eb289efd9c4c3362c3f88f131681']);
 assert.deepEqual(historicalPages.slice(74,77).map(p=>H(JSON.stringify(p))),["6b688883ab09acea6df3a49fd3b730bb110cd03eaa67ba3e4c58caef1da57994","5940cb0f1e193aa9a156ceb226f730b21469af67922f1f9a8d71718d4cfc5355","baab7def4eda54b39bcd81b915daf25145c884fe9513ddce4518438b98d0ae99"]);
 assert.deepEqual(historicalPages.slice(77,87).map(p=>H(JSON.stringify(p))),["b79354db33fe9b1887ab63f7536b43c18c3af0b8a6b9e86f2cccca1eff8e1093","788ff12a74d94c1f9f48a988cb89aab95327440ee4d996f023412d04b134a4c3","3a92fbd5ce6a0af383c1b6d800c5df447ba65e1ae1daafe424acc9ddf192969b","964f670231fd78997304aab20b86f16c708347d729d595bbcf96d1a96bbaed18","9a17f3cc2ea8281ea3cafbf7d39a170d90a53c6eb9b444950f11de800281eafd","bfed403fe36c9687c0a5117ac830fcaac67d3404208380002eb81e30e396c847","bfdecf0c8c8653a0cc7b1500503b7284359c427a4ee5bf0f28e4a9b815580a29","5283df61e3e6e4c1b02ee31aca2c82b8f718e2cfc4f9b36de7a793cf19c84715","4fb92a1e985d302213e0dcb4cbad428b1c439f3f66f0a4f2fc9b29ae63e8c9ea","6d3d91cea85344005d06c67a3ff7527d7388c8ae13350b5fc2808a5683c64a4c"]);
 assert.deepEqual(historicalPages.slice(87,88).map(v=>H(JSON.stringify(v))),['b7ddac61fb7ac20385fcb083530750f05d705d4fd167583d88f9e0f9028fa7d7']);
 assert.equal(H(JSON.stringify(historicalPages.slice(0,88))),'9558ad1689c7d0ff26eede42a35097426a30bb14de64e053ea35a2f97b49d6c8');
 assert.deepEqual(historicalPages.slice(88,89).map(v=>H(JSON.stringify(v))),['809a4825507d964f8e03c6982f8f31691349fecd096145a5f679bf063af5ce4e']);
 assert.equal(H(JSON.stringify(historicalPages.slice(0,89))),'de41265e2337e25565638e4f0bc184a358562ef8e10cbf069554241dc959431d');
 assert.deepEqual(historicalPages.slice(89,91).map(v=>H(JSON.stringify(v))),["380522c05ec3c2e2d4f0714df7b7b41b8e985d4d3e486c06a71c0c72b670c7b2","da7a5836ebff342bbfc987de6558f2ace4602d75e650d897278af089e84c0938"]);
 assert.equal(H(JSON.stringify(historicalPages.slice(0,91))),"f237ad1a8a6892530bda162fa57e8543adaa6bf183d155c5cf339f9ab2878b45");
 assert.deepEqual(historicalPages.slice(91).map(p=>H(JSON.stringify(p))),["608ab49367a7d00ec74e2abafea16762e96cc25514a22cd0a6e56b583c18f3c9","8ccce2c7c599b19cf0efcafed59899195ad8eb3404c0966c0c04bd87f8f4b197","015349255e145d717a7b4607c2b499a24a2f1bc8e60773dd9d4b370e6e361466","ccb57c8b9bc1136ccb220dd6eabb6d6509b901650fef7394e286bb8b82c0e460"]);
 assert.deepEqual(pack.sourceShapeVariants.map(v=>H(JSON.stringify(v))),expected);
 for(const variant of pack.sourceShapeVariants){
  const prior=pack.pages.find(p=>p.edition===variant.edition&&p.page===variant.page);
  assert.ok(prior);
  const shape={rawSHA:variant.rawSHA,nativeSHA:variant.nativeSHA,fontPartitionSHA:variant.fontPartitionSHA};
  assert.equal(selectReviewedNativeShapeVariant(prior,pack.sourceShapeVariants,shape),variant);
  assert.equal(selectReviewedNativeShapeVariant(prior,pack.sourceShapeVariants,{...shape,nativeSHA:prior.nativeSHA}),null);
  for(const key of Object.keys(shape))assert.equal(selectReviewedNativeShapeVariant(prior,pack.sourceShapeVariants,{...shape,[key]:'0'.repeat(64)}),null);
  assert.equal(selectReviewedNativeShapeVariant(prior,[variant,{...variant}],shape),null);
  assert.equal(selectReviewedNativeShapeVariant(prior,[{...variant,edition:'0'.repeat(64)}],shape),null);
  assert.equal(selectReviewedNativeShapeVariant(prior,[{...variant,pageCount:prior.pageCount+1}],shape),null);
  assert.equal(publicReconstructedBodyPages.filter(p=>p.edition===prior.edition&&p.page===prior.page).length,1);
  assert.equal(prior.groups.some(g=>variant.groups.includes(g)),false);
  for(const g of variant.groups){assert.equal(H(g.target),g.targetSHA);assert.ok(g.rows.every(r=>Object.keys(r).sort().join(',')==='index,ownerSHA,sourceSHA'));assert.match(g.target,/\p{Script=Han}/u);}
 }
 const prior=pack.pages.find(p=>p.edition===pack.sourceShapeVariants[0].edition&&p.page===1);
 assert.equal(H(JSON.stringify(prior)),'3111c52ae286a76c7eee84445152a32d85f4041c649a211c9e99c8a18589d09b');
 assert.equal(prior.groups.length,6);
 assert.deepEqual(pack.sourceShapeVariants[0].groups.map(g=>g.sourceSHA),['383cd47b7ac3315b0c9c6f4a038bff06db0c822a90bb267e0c414b5d22eaa6ce','d380956cde11929fe27068acd4a6c6e2ea8cb6978955df93071526bcfe3abf7b','a8bb4d9f62ebeac2723666e1e275a41b028944700db5c872b4f6dab18b49fa60','c37c5ca6854757fc1f05d22880d01275e4130b2757f13f976615b5ff9d40d03a']);
});
import {readFile} from 'node:fs/promises';
import {compileSourceExtraction} from './source-extraction-closure.mjs';
import {recordNativeItemOwnership,nativeLineSourceProjection,nativeItemOwnershipForPage} from '../src/native-item-ownership.mjs';

test('actual private reconstructed source reader chooses old or current independently, and rejects duplicate, foreign, and observed drift',async()=>{
 const sourceURL=new URL('../src/public-reconstructed-body-reading.mjs',import.meta.url),code=await readFile(sourceURL,'utf8');
 const compile=await compileSourceExtraction({sourceURL,source:code,body:code.replace(/^import .*;$/gmu,'').replace(/^export /gmu,''),mockImports:['catalog','reviewedComplete'],
  suffix:'return {snapshot,reviewedFontNames,fontPartitionSHA,reviewedOwnerSHA,preparePublicReconstructedBodyReading,readPublicReconstructedBodyReading};'});
 const source=new Uint8Array([16,38,5,42]),edition=H(source),texts=['Header row','Clean the component.','Inspect the component.','Other','note.'];
 const raw={items:texts.map((str,i)=>({str,dir:'ltr',transform:[10,0,0,10,20,100-i*16],width:60,height:10,hasEOL:true,fontName:'f'}))};
 const view={width:220,height:140,rotation:0,transform:[1,0,0,-1,0,140],viewBox:[0,0,220,140],convertToPdfPoint:(x,y)=>[x,140-y]};
 function section(group){
  const boxes=raw.items.map(r=>({...nativeLineSourceProjection([r]),noOverlay:false}));
  const units=group.map(ids=>{const selected=ids.map(i=>boxes[i]),text=selected.map(b=>b.text).join(' ');return {text,orig:text,boxes:selected,tr:null};});
  const s={p:1,label:'PDF 第 1 頁',view:{...view},units};recordNativeItemOwnership(raw,s,new Map(boxes.map((b,i)=>[b,[i]])));return s;
 }
 const oldSection=section([[0],[1],[2],[3],[4]]),currentSection=section([[0],[1],[2],[3,4]]),basis=compile({catalog:[],reviewedComplete:{ownerProofVersion:2,pages:[]}});
 function pin(s,indices,target){
  const snap=basis.snapshot(raw,s),names=basis.reviewedFontNames(snap),owner=nativeItemOwnershipForPage(s);
  assert.ok(owner);const rows=indices.map(index=>({index,sourceSHA:H(s.units[index].text),ownerSHA:basis.reviewedOwnerSHA(owner.rows[index],snap,names)}));assert.ok(rows.every(r=>r.ownerSHA));
  return {edition,page:1,pageCount:1,rotation:0,rawCount:raw.items.length,rawSHA:H(snap.rawShape),nativeSHA:H(snap.nativeShape),fontPartitionSHA:basis.fontPartitionSHA(names),groups:[{rows,sourceSHA:H(indices.map(i=>s.units[i].text).join(' ')),targetSHA:H(target),target,previousSHA:H(s.units[indices[0]-1].text),nextSHA:H(s.units[indices.at(-1)+1].text)}]};
 }
 const old=pin(oldSection,[1],'清潔零組件。'),variant=pin(currentSection,[1,2],'清潔零組件。檢查零組件。');
 assert.equal(old.rawSHA,variant.rawSHA);assert.notEqual(old.nativeSHA,variant.nativeSHA);
 const run=(variants)=>compile({catalog:[],reviewedComplete:{ownerProofVersion:2,pages:[structuredClone(old)],sourceShapeVariants:structuredClone(variants)}});
 const exact=run([variant]),input=s=>({source,edition,pageCount:1,raw,section:s,sections:[s]});
 const a=await exact.preparePublicReconstructedBodyReading(input(oldSection));assert.ok(a);
 assert.deepEqual(exact.readPublicReconstructedBodyReading(a).readings.map(r=>r.target),['清潔零組件。']);
 const b=await exact.preparePublicReconstructedBodyReading(input(currentSection));assert.ok(b);
 assert.deepEqual(exact.readPublicReconstructedBodyReading(b).readings.map(r=>r.target),['清潔零組件。檢查零組件。']);
 assert.equal(exact.readPublicReconstructedBodyReading(b).paintAuthority,false);
 const duplicate=run([variant,variant]);assert.equal(await duplicate.preparePublicReconstructedBodyReading(input(currentSection)),null);
 assert.ok(await duplicate.preparePublicReconstructedBodyReading(input(oldSection)));
 assert.equal(await exact.preparePublicReconstructedBodyReading({...input(currentSection),source:Uint8Array.of(9)}),null);
 const box=currentSection.units[1].boxes[0],x=box.x;box.x+=1;assert.equal(exact.readPublicReconstructedBodyReading(b),null);box.x=x;
 assert.equal(exact.readPublicReconstructedBodyReading(b),null,'observed drift remains revoked, no ABA');
});

import retainedDrafts from '../src/public-draft-result-pack.json' with {type:'json'};
test('five exact current singleton source owners use new terminology target while historical pins stay intact',()=>{
 const all=[...pack.pages,...pack.sourceShapeVariants],variants=pack.activeTargetVariants;
 assert.deepEqual(variants.map(v=>v.targetSHA.slice(0,8)),['3b5f863f','8a6d38be','b73a7670','3fa96b75','c18c66c3']);
 for(const v of variants){
  const pin=all.find(p=>p.edition===v.edition&&p.page===v.page&&p.nativeSHA===v.nativeSHA),group=pin?.groups.find(g=>g.rows[0].index===v.ordinal&&g.sourceSHA===v.sourceSHA);
  const section=retainedDrafts.find(p=>p.rawSHA===v.edition).nativeSkeleton[v.page-1],source=section.units[v.ordinal].orig;
  assert.equal(H(source),v.sourceSHA);assert.equal(H(group.target),v.historicalTargetSHA);assert.equal(group.targetSHA,v.historicalTargetSHA);assert.notEqual(v.targetSHA,v.historicalTargetSHA);
  const active=selectReviewedActiveTargetVariant(pin,group,source);assert.deepEqual(active,{text:v.target,sha:v.targetSHA,historicalTargetSHA:v.historicalTargetSHA});assert.equal(H(active.text),active.sha);
  for(const key of ['rawSHA','fontPartitionSHA','sourceSHA','ownerSHA','historicalTargetSHA','targetSHA'])assert.equal(selectReviewedActiveTargetVariant(pin,group,source,[{...v,[key]:'0'.repeat(64)}]),null);
  assert.equal(selectReviewedActiveTargetVariant(pin,group,source+'?',variants),null);
  assert.equal(selectReviewedActiveTargetVariant(pin,group,source,[v,v]),null);
  assert.equal(selectReviewedActiveTargetVariant(pin,group,source,[{...v,target:'錯誤'}]),null);
 }
});

test('current accepted singleton reading supersedes old wording only for its exact proved source; identical reading is not a competing owner',async()=>{
 const {selectCurrentAcceptedSingletonTarget}=await import('../src/public-reconstructed-body-reading.mjs');
 const {nativeParagraphMemberEstablished,parseGlossary}=await import('../src/core.mjs');
 const {defaultTerms}=await import('../src/glossary.mjs');
 const expected=new Map([
 ['65322a76df5004967a941bf5362f2444033fb3d657ad9bcf695321ec32108a3e','53b534d3b266f99de4485951401b7491b4b83e634a53836ed80e5801a623d6e9'],
 ['86cfb2ded980afc5e8791a43de2703612706935d0741980b02b7ef4842578960','ddd8c5a009731a8a7a3c9e5f144d7ab4cb08ed6ff09eaec031e16ed21a85d107'],
 ['577d94a67555031872a6f513ca57f473c21d03f7cfc9bf464c573c91baf4490d','9b61c4c6b9903bfdf25f89f58f1aa17cf332aa033900bad2494332e9d27fe45a']
 ]),checked=new Set();
 for(const p of [...pack.pages,...pack.sourceShapeVariants]){
  const entry=retainedDrafts.find(x=>x.rawSHA===p.edition);if(!entry)continue;
  const sections=entry.nativeSkeleton,section=sections?.[p.page-1];
  if(!section)continue;
  for(const group of p.groups.filter(g=>g.singletonBeforeProvider&&expected.has(g.sourceSHA))){
   const unit=section.units.find(u=>H(u.orig)===group.sourceSHA);assert.ok(unit);
   const source=unit.orig,active=selectReviewedActiveTargetVariant(p,group,source);
   const current=selectCurrentAcceptedSingletonTarget(p,group,source,active);
   assert.equal(current.sha,expected.get(group.sourceSHA));assert.equal(H(current.text),current.sha);assert.equal(current.historicalTargetSHA,group.targetSHA);assert.match(current.evidenceSHA,/^[a-f0-9]{64}$/u);
   assert.equal(selectCurrentAcceptedSingletonTarget(p,group,source+'?',active),null);
   assert.equal(selectCurrentAcceptedSingletonTarget({...p,edition:'f'.repeat(64)},group,source,active),active);
   if(!checked.has(group.sourceSHA)){
    checked.add(group.sourceSHA);
    const doc={fileDigest:p.edition,sections,scannedPages:[],renderComparison(){}},context={nativeDocumentRef:doc,nativeSectionRef:section,nativePageUnits:section.units,nativePageView:section.view,nativePageRotation:section.view.rotation,nativePageLines:section.units.map(u=>u.orig),nativeDocumentLines:sections.flatMap(s=>s.units.map(u=>u.orig)),documentDigest:p.edition,sourcePage:p.page,documentScope:'fab:edition-local-'+p.edition,sourceOrdinal:section.units.indexOf(unit),maintenanceContext:true,documentMaintenanceContext:true};
    const terms=parseGlossary(defaultTerms('fab'));
    assert.equal(await nativeParagraphMemberEstablished(source,terms,context),true);
    for(const owner of ['reviewedSingletonTarget','equivalentPrimaryTarget']){
     assert.equal(await nativeParagraphMemberEstablished(source,terms,{...context,[owner]:current.text}),false);
     assert.equal(await nativeParagraphMemberEstablished(source,terms,{...context,[owner]:'不同的未核准譯文'}),true);
    }
   }
  }
 }
 assert.deepEqual([...checked].sort(),[...expected.keys()].sort());
});

test('current approved complete Rainbow introduction preserves the one whole native source and its exact reviewed glossary context',async()=>{
 const {selectCurrentAcceptedWholeTarget,selectReviewedActiveTargetVariant}=await import('../src/public-reconstructed-body-reading.mjs');
 const p=pack.sourceShapeVariants.find(v=>v.edition==='27a4f231981ad978c7444bee3bb00f7639e58ea40c6e3ae715046323bec72b1b'),g=p.groups.find(g=>g.sourceSHA.startsWith('383cd47b7ac3'));const body=retainedDrafts.find(x=>x.rawSHA===p.edition).body[0],source=g.rows.map(r=>body.lines[r.index]).join(' '),old=selectReviewedActiveTargetVariant(p,g,source),current=selectCurrentAcceptedWholeTarget(p,g,source,old);
 assert.equal(old.sha,g.targetSHA);assert.equal(current.sha,'1dc13fb61dff2b7b3ecfad6ace47e2a0ef9a3fd5eb52293b6e552ff41177f44f');assert.equal(H(current.text),current.sha);assert.equal(current.historicalTargetSHA,old.sha);assert.match(current.text,/鋁矽合金/u);assert.equal(current.sourceGlossary.length,1);
 assert.equal(selectCurrentAcceptedWholeTarget({...p,nativeSHA:'a'.repeat(64)},g,source,old),null);assert.equal(selectCurrentAcceptedWholeTarget(p,g,source+'?',old),null);assert.equal(selectCurrentAcceptedWholeTarget(p,{...g,rows:g.rows.slice(0,1)},source,old),null);
});

test('native physical fixture independently binds the three superseded target pins to their exact accepted current source',async()=>{
 const {reviewedSingletonPhysicalFixtures}=await import('./native-reviewed-singleton-physical-source-fixture.mjs');
 const {selectCurrentAcceptedSingletonTarget,selectReviewedActiveTargetVariant}=await import('../src/public-reconstructed-body-reading.mjs');
 const cases=[
 ['foamtec-15',1,2,'65322a76df5004967a941bf5362f2444033fb3d657ad9bcf695321ec32108a3e','53b534d3b266f99de4485951401b7491b4b83e634a53836ed80e5801a623d6e9'],
 ['foamtec-15',2,19,'86cfb2ded980afc5e8791a43de2703612706935d0741980b02b7ef4842578960','ddd8c5a009731a8a7a3c9e5f144d7ab4cb08ed6ff09eaec031e16ed21a85d107'],
 ['tel-oxs-sop',1,2,'577d94a67555031872a6f513ca57f473c21d03f7cfc9bf464c573c91baf4490d','9b61c4c6b9903bfdf25f89f58f1aa17cf332aa033900bad2494332e9d27fe45a']
 ];
 for(const [id,page,index,sourceSHA,targetSHA] of cases){
  const entry=retainedDrafts.find(x=>x.id===id),section=entry.nativeSkeleton[page-1],unit=section.units.find(u=>H(u.orig)===sourceSHA);assert.ok(unit);
  const source=unit.orig,pins=[...pack.pages,...pack.sourceShapeVariants].filter(p=>p.edition===entry.rawSHA&&p.page===page),groups=pins.flatMap(p=>p.groups.filter(g=>g.singletonBeforeProvider&&g.sourceSHA===sourceSHA).map(g=>({p,g})));assert.ok(groups.length>0);
  for(const {p,g} of groups){
   const active=selectReviewedActiveTargetVariant(p,g,source),current=selectCurrentAcceptedSingletonTarget(p,g,source,active);
   assert.equal(current.sha,targetSHA);assert.equal(H(current.text),targetSHA);assert.equal(current.historicalTargetSHA,g.targetSHA);
   assert.equal(selectCurrentAcceptedSingletonTarget(p,g,source+' extra',active),null);
  }
  const physical=reviewedSingletonPhysicalFixtures.find(e=>e.id===id&&e.page===page&&e.index===index);assert.equal(physical.target,targetSHA.slice(0,8));assert.equal(physical.sourceSHA,sourceSHA);assert.equal(physical.currentTargetSHA,targetSHA);
 }
});
