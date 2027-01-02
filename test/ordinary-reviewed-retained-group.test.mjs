import test from 'node:test';import assert from 'node:assert/strict';
import {readOrdinaryReviewedRetainedGroupClaims} from '../src/ordinary-reviewed-retained-group.mjs';
import packs from '../src/public-draft-result-pack.json' with {type:'json'};
import {parseGlossary,glossarySeed} from '../src/core.mjs';
const cases=[['mit-lam-rainbow',1,[[10,11],[25,26]]],['uic-kla-p7',4,[[3,4]]]];
test('whole exact adjacent source review yields only real group, never isolated fragment or competing installed claim',()=>{
 for(const [id,page,ordinals] of cases){
  const p=packs.find(x=>x.id===id),raw=p.body[page-1],section={p:page,units:raw.lines.map(orig=>({orig,text:orig}))},sections=Array.from({length:p.pages},(_,i)=>i+1===page?section:{p:i+1}),doc={fileDigest:p.rawSHA,sections},body={...raw,result:raw.result.slice(),unresolved:raw.unresolved.slice()},terms=parseGlossary(glossarySeed);for(const a of ordinals)body.unresolved[a[0]]=true;
  const args={doc,section,body,terms,current:()=>true};
  const groups=readOrdinaryReviewedRetainedGroupClaims(args);assert.deepEqual(groups.map(g=>g.ordinals),ordinals);assert.ok(groups.every(g=>g.current()&&g.sourceOnly===true&&g.paintAuthority===false));
  assert.equal(readOrdinaryReviewedRetainedGroupClaims({...args,installedGroups:[{ordinals:ordinals[0]}]}).some(q=>q.ordinals[0]===ordinals[0][0]),false);
  const previous=section.units[ordinals[0][0]-1];previous.orig=previous.text='unrelated previous';assert.equal(groups[0].current(),false);assert.equal(readOrdinaryReviewedRetainedGroupClaims(args).some(q=>q.ordinals[0]===ordinals[0][0]),false);
 }
});
import {projectRequiredTerminology} from '../src/required-chamber-terminology.mjs';
import {printedNumericInvariant} from '../src/printed-literal-policy.mjs';
test('actual LAM 9600 final spare parts wipe retains the one material-action relation and printed model/SKU order',()=>{
 const row=packs.find(x=>x.id==='foamtec-32').body[5],source=row.lines[5],old=row.result[5],terms=parseGlossary(glossarySeed),target=projectRequiredTerminology(source,old,terms,{retainHeldReading:true});
 assert.notEqual(target,old);assert.match(target,/LAM 9600 金屬蝕刻腔室的備用零件，用額外以\s*異丙醇（IPA）\s*沾濕的 HT5790S MiraWIPES® 高纖無塵布擦拭乾淨/u);assert.equal(printedNumericInvariant(source,target).exact,true);
 assert.equal(projectRequiredTerminology(source+' while dry',old,terms),old.replace(' IPA ',' 異丙醇（IPA） '));
});

test('existing exact reconstructed native whole groups include actual Fo10 two-member final wipe without approving either fragment alone',()=>{
 const p=packs.find(x=>x.id==='foamtec-10'),page=7,raw=p.body[page-1],section={p:page,units:raw.lines.map(orig=>({orig,text:orig}))},sections=Array.from({length:p.pages},(_,i)=>i+1===page?section:{p:i+1}),doc={fileDigest:p.rawSHA,sections},body={...raw,result:raw.result.slice(),unresolved:raw.unresolved.slice()},terms=parseGlossary(glossarySeed),args={doc,section,body,terms,current:()=>true};
 const group=readOrdinaryReviewedRetainedGroupClaims(args).find(g=>JSON.stringify(g.ordinals)==='[6,7]');assert.ok(group?.current());assert.equal(group.source.join(' '),raw.lines[6]+' '+raw.lines[7]);assert.match(group.targetLines.join(''),/重點清潔未使用 UltraSOLV® 泡棉擦拭片/u);assert.equal(group.paintAuthority,false);
 assert.equal(readOrdinaryReviewedRetainedGroupClaims({...args,installedGroups:[{ordinals:[7]}]}).length,0);
 section.units[7].orig=section.units[7].text='Wrong fragment';assert.equal(group.current(),false);
});

test('actual Fo33 split captions use the complete figure meaning once despite each old fragment appearing translated',()=>{
 const p=packs.find(x=>x.id==='foamtec-33'),page=5,raw=p.body[page-1],section={p:page,units:raw.lines.map(orig=>({orig,text:orig}))},doc={fileDigest:p.rawSHA,sections:Array.from({length:p.pages},(_,i)=>i+1===page?section:{p:i+1})},body={...raw,result:raw.result.slice(),unresolved:raw.unresolved.slice()},terms=parseGlossary(glossarySeed),args={doc,section,body,terms,current:()=>true};
 const groups=readOrdinaryReviewedRetainedGroupClaims(args);assert.deepEqual(groups.map(g=>g.ordinals),[[10,11],[13,14,15]]);
 assert.match(groups[0].targetLines[0],/去離子水.*沾濕|沾濕.*去離子水/u);
 assert.equal((groups[0].targetLines[0].match(/水/gu)??[]).length,1);
 assert.match(groups[1].targetLines[0],/FT831.*裝上.*280Grit.*Diamond ScrubTIP®/u);
 for(const g of groups)assert.equal(printedNumericInvariant(g.source.join(' '),g.targetLines[0]).exact,true);
 body.result[10]='使用者已校正';assert.equal(groups[0].current(),false);assert.equal(readOrdinaryReviewedRetainedGroupClaims(args).some(g=>g.ordinals[0]===10),false);
 section.units[15].orig=section.units[15].text='detached';assert.equal(groups[1].current(),false);
});

test('actual complete-source clauses cannot be falsely complete merely because every split row has a nonempty translation',()=>{
 const examples=[
  ['foamtec-05',1,[4,5],['消除使用 Scotch-Brite™* 研磨布與陶瓷刮刀從','CMP 設備'],/去除 CMP 設備上的鎢／氧化物研磨液所衍生的問題/u],
  ['foamtec-03',1,[17,18,19],['使用豐美國際，耗時 1-2 小時','高','精密預防保養技術'],/高精密度預防保養（PM）技術/u],
  ['tel-lithius-pm',8,[11,12,13],['將顯影模組恢復至正常運作狀態，並重複','步驟','1 – 9，以處理其餘顯影模組。'],/重複\s*步驟\s*1\s*–\s*9/u]
 ];
 for(const [id,page,ordinals,observed,meaning] of examples){
  const p=packs.find(x=>x.id===id),r=p.body[page-1],section={p:page,units:r.lines.map(orig=>({orig,text:orig}))},doc={fileDigest:p.rawSHA,sections:Array.from({length:p.pages},(_,i)=>i+1===page?section:{p:i+1})},body={...r,result:r.result.slice(),unresolved:r.unresolved.map(()=>false)},terms=parseGlossary(glossarySeed);
  ordinals.forEach((n,i)=>body.result[n]=observed[i]);
  const args={doc,section,body,terms,current:()=>true};
  const g=readOrdinaryReviewedRetainedGroupClaims(args).find(g=>JSON.stringify(g.ordinals)===JSON.stringify(ordinals));
  assert.ok(g?.current(),id);assert.equal(g.requiredWholeReading,true);assert.match(g.targetLines.join(''),meaning);assert.equal(g.paintAuthority,false);
  body.result[ordinals[0]]='使用者自訂內容';assert.equal(g.current(),false);assert.equal(readOrdinaryReviewedRetainedGroupClaims(args).some(g=>g.ordinals[0]===ordinals[0]),false);
 }
});

test('real all-resolved compact BODY omits unresolved; complete whole source group still required, and malformed present states refuse',()=>{
 for(const [id,page,ids,targets] of [
  ['foamtec-05',1,[4,5],['消除使用 Scotch-Brite™* 研磨布與陶瓷刮刀從','CMP 設備']],
  ['foamtec-03',1,[17,18,19],['使用豐美國際，耗時 1-2 小時','高','精密預防保養技術']],
  ['foamtec-33',5,[13,14,15],['圖 16 與 17：FT831 手柄搭配 280Grit','鑽石研磨頭（Diamond ScrubTIP®）','附加']],
  ['tel-lithius-pm',8,[11,12,13],['將顯影模組恢復至正常運作狀態，並重複','步驟','1 – 9，以處理其餘顯影模組。']]
 ]){
  const p=packs.find(x=>x.id===id),r=p.body[page-1],section={p:page,units:r.lines.map(orig=>({orig,text:orig}))},doc={fileDigest:p.rawSHA,sections:Array.from({length:p.pages},(_,i)=>i+1===page?section:{p:i+1})},body={label:r.label,lines:r.lines.slice(),result:r.result.slice(),review:false,caution:false},terms=parseGlossary(glossarySeed);ids.forEach((n,i)=>body.result[n]=targets[i]);
  const args={doc,section,body,terms,current:()=>true},has=()=>readOrdinaryReviewedRetainedGroupClaims(args).find(g=>g.ordinals.join()===ids.join());
  const g=has();assert.ok(g?.current(),id);assert.equal(g.requiredWholeReading,true);
  // A newly introduced malformed descriptor cannot use compact all-false.
  Object.defineProperty(body,'unresolved',{value:undefined,writable:true,configurable:true});assert.equal(g.current(),false);assert.equal(has(),undefined);
  delete body.unresolved;Object.defineProperty(body,'unresolved',{get(){assert.fail('must not invoke accessor')},configurable:true});assert.equal(has(),undefined);
  delete body.unresolved;Object.setPrototypeOf(body,{unresolved:[]});assert.equal(has(),undefined);Object.setPrototypeOf(body,Object.prototype);
  body.unresolved=body.lines.map(()=>false);const valid=has();assert.ok(valid?.current());body.unresolved[ids[0]]=undefined;assert.equal(valid.current(),false);assert.equal(has(),undefined);
 }
});

test('actual split final warning, caption and procedure lines remain one complete reviewed source owner, not a tiny detached last word',()=>{
 for(const [id,page,ids,targets,meaning] of [
  ['foamtec-31',3,[14,15],['務必確實執行這項重要步驟，以達到最佳機台復機效率與效能。反覆擦拭蝕刻腔室內所有受 PM 影響區域，直到所有 MIRAWIPES® 高纖無塵布都不再去除任何','沉積物。'],/不再去除任何沉積物/u],
  ['foamtec-32',4,[14,15],['圖 5：卸除研磨墊上沾附的殘留物','至 UltraSOLV® 無塵清潔海綿上。'],/圖 5：.*UltraSOLV® 無塵清潔海綿/u],
  ['foamtec-20',6,[6,7],['由於 QUANTUM–X™ 製程腔室對微粒非常敏感，務必','完整遵循 Foamtec International 最終擦拭程序，以最大化機台復機效益。'],/務必\s*完整遵循.*復機效益/u],
  ['foamtec-10',7,[6,7],['整根陶瓷減速柱使用 UltraSOLV® 泡棉擦拭片擦拭後，以 異丙醇（IPA） 沾濕 HT5790S MiraWIPES® 高纖無塵布，對整根減速柱進行徹底且有效的最終擦拭，著重於未使用 UltraSOLV® 泡棉','擦拭布擦拭的金屬區域。'],/重點清潔未使用 UltraSOLV®.*金屬區域/u]
 ]){
 const p=packs.find(x=>x.id===id),r=p.body[page-1],section={p:page,units:r.lines.map(orig=>({orig,text:orig}))},doc={fileDigest:p.rawSHA,sections:Array.from({length:p.pages},(_,i)=>i+1===page?section:{p:i+1})},body={label:r.label,lines:r.lines.slice(),result:r.result.slice(),review:false,caution:false},terms=parseGlossary(glossarySeed);ids.forEach((n,i)=>body.result[n]=targets[i]);
 const args={doc,section,body,terms,current:()=>true},find=()=>readOrdinaryReviewedRetainedGroupClaims(args).find(g=>g.ordinals.join()===ids.join()),g=find();assert.ok(g?.current(),id);assert.equal(g.requiredWholeReading,true);assert.match(g.targetLines.join(''),meaning);assert.equal(g.paintAuthority,false);
 body.result[ids.at(-1)]='使用者已改寫';assert.equal(g.current(),false);assert.equal(find(),undefined);
 }
});

test('exact approved KLA whole cursor sentence and Fo32 caption remain current despite unrelated learned source row',()=>{
 for(const [id,page,ids,changed] of [['kla-arizona-p15',5,[17,18],null],['kla-tencor-utah',4,[17,18],null],['foamtec-32',4,[14,15],[17,'Diamond ScrubPAD & UltraSOLV® Sponge ONLY products used for scrub portion of PM. Note time: 10:06']]]){
  const p=packs.find(x=>x.id===id),r=p.body[page-1],body={label:r.label,lines:r.lines.slice(),result:r.result.slice(),review:false,caution:false};
  if(changed){body.lines[changed[0]]=changed[1];body.result[changed[0]]='PM 刷洗階段僅使用鑽石研磨墊（Diamond ScrubPAD）與 UltraSOLV® 無塵清潔海綿。請注意所需時間：10:06';}
  const section={p:page,units:body.lines.map(orig=>({orig,text:orig}))},doc={fileDigest:p.rawSHA,sections:Array.from({length:p.pages},(_,i)=>i+1===page?section:{p:i+1})},terms=parseGlossary(glossarySeed),args={doc,section,body,terms,current:()=>true};
  const g=readOrdinaryReviewedRetainedGroupClaims(args).find(g=>g.ordinals.join()===ids.join());assert.ok(g?.current(),id);
  if(id.startsWith('kla-'))assert.equal(g.targetLines.join(''),'7.2.5 進行平均量測時，可將每條游標線拆分為兩條，分別量測每組兩條游標線之間的平均高度。');
  else assert.match(g.targetLines.join(''),/圖 5：.*UltraSOLV® 無塵清潔海綿/u);
  assert.equal(g.requiredWholeReading,true);
  const neighbor=ids.at(-1)+1;body.lines[neighbor]+=' wrong';section.units[neighbor].orig=section.units[neighbor].text=body.lines[neighbor];
  assert.equal(g.current(),false);assert.equal(readOrdinaryReviewedRetainedGroupClaims(args).some(q=>q.ordinals.join()===ids.join()),false);
 }
});

test('whole Fo25 warning uses unique approved complete known meaning rather than tangled independent fragments',()=>{
 const p=packs.find(x=>x.id==='foamtec-25'),page=7,raw=p.body[page-1],section={p:page,units:raw.lines.map(orig=>({orig,text:orig}))},doc={fileDigest:p.rawSHA,sections:Array.from({length:p.pages},(_,i)=>i+1===page?section:{p:i+1})},body={label:raw.label,lines:raw.lines.slice(),result:raw.result.slice(),review:false,caution:false},terms=parseGlossary(glossarySeed),args={doc,section,body,terms,current:()=>true};
 const g=readOrdinaryReviewedRetainedGroupClaims(args).find(g=>g.ordinals.join()==='12,13,14');assert.ok(g?.current());assert.equal(g.requiredWholeReading,true);assert.equal(g.targetLines.join(''),'用 MiraWIPES® 高纖無塵布與 MiraSWABS® 清潔棒擦拭，是減少缺陷、改善復機的關鍵步驟。');
 body.result[13]='使用者更正';assert.equal(g.current(),false);assert.equal(readOrdinaryReviewedRetainedGroupClaims(args).length,0);
});

import localCatalogue from '../src/public-local-native-group-reading.json' with {type:'json'};
import {preferEquivalentCurrentWholeSourceGroup} from '../src/ordinary-complete-supplement-source.mjs';
test('only same exact live source and meaning suppress duplicate local catalogue; genuinely competing source overlaps stay held',()=>{
 const p=packs.find(x=>x.id==='tel-lithius-pm'),page=8,raw=p.body[page-1],section={p:page,units:raw.lines.map(orig=>({orig,text:orig}))},doc={fileDigest:p.rawSHA,sections:Array.from({length:p.pages},(_,i)=>i+1===page?section:{p:i+1})},body={label:raw.label,lines:raw.lines.slice(),result:raw.result.slice(),review:false,caution:false},terms=parseGlossary(glossarySeed);
 body.result[13]='1 – 9，以處理其餘顯影模組。';
 const reviewed=readOrdinaryReviewedRetainedGroupClaims({doc,section,body,terms,current:()=>true}).find(g=>g.ordinals.join()==='11,12,13'),local=localCatalogue.groups.find(g=>g.id==='tel-lithius-8-coherent-12');assert.ok(reviewed?.current()&&local);
 assert.deepEqual(preferEquivalentCurrentWholeSourceGroup([local,reviewed]),[reviewed]);
 const different={...local,targetLines:['錯誤不同的完整意思。']},partial={...local,ordinals:[11,12]};assert.deepEqual(preferEquivalentCurrentWholeSourceGroup([different,reviewed]),[different,reviewed]);assert.deepEqual(preferEquivalentCurrentWholeSourceGroup([partial,reviewed]),[partial,reviewed]);
 body.result[12]='使用者已更正';assert.equal(reviewed.current(),false);assert.deepEqual(preferEquivalentCurrentWholeSourceGroup([local,reviewed]),[local,reviewed]);
});

test('Fo30 actual detached caption continuations use complete original approved reading and refuse foreign, altered or competing owners',()=>{
 const p=packs.find(x=>x.id==='foamtec-30'),terms=parseGlossary(glossarySeed);
 for(const [page,expected] of [[3,[[[10,11],'圖 5：卸除研磨墊上沾附的殘留物 至 UltraSOLV® 無塵清潔海綿上。']]],[4,[[[11,12],'圖 7：已沾附沉積物的 UltraSOLV® 無塵清潔海綿。'],[[13,14],'圖 8：已卸除殘留物並沖洗乾淨的 UltraSOLV® 無塵清潔海綿。']]]]){
  const r=p.body[page-1],body={label:r.label,lines:r.lines.slice(),result:r.result.slice(),review:false,caution:false},section={p:page,units:body.lines.map(orig=>({orig,text:orig}))},doc={fileDigest:p.rawSHA,sections:Array.from({length:p.pages},(_,i)=>i+1===page?section:{p:i+1})},args={doc,section,body,terms,current:()=>true};
  const find=(ids,input=args)=>readOrdinaryReviewedRetainedGroupClaims(input).find(g=>g.ordinals.join()===ids.join());
  for(const [ids,target] of expected){const g=find(ids);assert.ok(g?.current(),`${page}:${ids}`);assert.equal(g.targetLines.join(''),target);assert.equal(g.requiredWholeReading,true);assert.equal(g.sourceOnly,true);assert.equal(g.paintAuthority,false);assert.equal(g.saveAuthority,false);
   assert.equal(find(ids,{...args,doc:{...doc,fileDigest:'f'.repeat(64)}}),undefined);assert.equal(find(ids,{...args,blocked:u=>u===section.units[ids[0]]}),undefined);assert.equal(find(ids,{...args,installedGroups:[{ordinals:ids}]}),undefined);
   const continuation=ids.at(-1),old=body.result[continuation];body.result[continuation]='使用者已改寫';assert.equal(g.current(),false);assert.equal(find(ids),undefined);body.result[continuation]=old;
   const neighbor=ids[0]-1,prev=body.lines[neighbor];body.lines[neighbor]=section.units[neighbor].orig=section.units[neighbor].text='unrelated';assert.equal(find(ids),undefined);body.lines[neighbor]=section.units[neighbor].orig=section.units[neighbor].text=prev;
  }
  if(page===4){const terminal=find([13,14]);assert.ok(terminal?.current());body.lines.push('another caption');body.result.push('其他圖說');section.units.push({orig:'another caption',text:'another caption'});assert.equal(terminal.current(),false);assert.equal(find([13,14]),undefined);}
 }
});

test('RIT exact Run action and native continuation require one accepted whole reading',()=>{
 const p=packs.find(x=>x.id==='rit-asml'),page=7,raw=p.body[page-1],section={p:page,units:raw.lines.map(orig=>({orig,text:orig}))},doc={fileDigest:p.rawSHA,sections:Array.from({length:p.pages},(_,i)=>i+1===page?section:{p:i+1})},body={...raw,result:raw.result.slice(),unresolved:raw.unresolved?.slice()??raw.lines.map(()=>false)},terms=parseGlossary(glossarySeed),args={doc,section,body,terms,current:()=>true};
 const find=(a=args)=>readOrdinaryReviewedRetainedGroupClaims(a).find(g=>g.ordinals.join()==='7,8');
 const g=find();assert.ok(g?.current());assert.equal(g.targetLines[0],'6.4.10 Run（執行）按鈕會啟動批次。晶圓將自動裝載、對準、曝光及卸載。');assert.equal(g.requiredWholeReading,true);assert.equal(g.paintAuthority,false);assert.equal(g.saveAuthority,false);
 assert.equal(find({...args,blocked:u=>u===section.units[8]}),undefined);body.result[8]='使用者校正';assert.equal(g.current(),false);assert.equal(find(),undefined);
});

test('RIT exact current archive projection retains the complete native reading without accepting caller blank continuation',async()=>{
 const {readRecoveredReviewedPreviewPage}=await import('../src/recovered-reviewed-preview.mjs');
 const {readOrdinaryArchiveProjectedGroups,cloneCurrentOrdinaryArchiveProjection}=await import('../src/ordinary-archive-body.mjs');
 const p=packs.find(x=>x.id==='rit-asml'),page=7,archive=readRecoveredReviewedPreviewPage(p,page),body=cloneCurrentOrdinaryArchiveProjection(archive.body),section={p:page,units:body.lines.map(orig=>({orig,text:orig}))},doc={fileDigest:p.rawSHA,sections:Array.from({length:p.pages},(_,i)=>i+1===page?section:{p:i+1})},terms=parseGlossary(glossarySeed),args={doc,section,body,terms,current:()=>true},find=a=>readOrdinaryReviewedRetainedGroupClaims(a).find(g=>g.ordinals.join()==='7,8');
 assert.ok(readOrdinaryArchiveProjectedGroups(body)?.find(g=>g.ordinals.join()==='7,8'));const g=find(args);assert.ok(g?.current());assert.equal(g.priorTargets[1],'');assert.equal(g.targetLines[0],body.result[7]);
 assert.equal(find({...args,body:structuredClone(body)}),undefined);body.result[7]+='變更';assert.equal(g.current(),false);
});

test('RIT literal Run emphasis only maps actual exact minority source role to literal target',async()=>{
 const {exactLocalLiteralRolePlan}=await import('../src/ordinary-complete-supplement-source.mjs');
 const p=packs.find(x=>x.id==='rit-asml'),source=p.body[6].lines.slice(7,9).join(' '),target='6.4.10 Run（執行）按鈕會啟動批次。晶圓將自動裝載、對準、曝光及卸載。',a=source.indexOf('Run'),role=(text,bold=false)=>({text,bold,italic:false,ink:'#000000'}),roles=[role(source.slice(0,a)),role('Run',true),role(source.slice(a+3))];
 const plan=exactLocalLiteralRolePlan(source,target,roles);assert.equal(plan.styles.length,1);assert.equal(target.slice(plan.styles[0].start,plan.styles[0].end),'Run');assert.equal(plan.styles[0].bold,true);
 assert.equal(exactLocalLiteralRolePlan(source,target,[role(source,true)]),null);assert.equal(exactLocalLiteralRolePlan(source,target.replace('Run','Stop'),roles),null);assert.equal(exactLocalLiteralRolePlan(source,target,[roles[0],{...roles[1],ink:'#ff0000'},roles[2]]),null);assert.equal(exactLocalLiteralRolePlan(source,target,[roles[0],{...roles[1],text:'Stop'},roles[2]]),null);
});

test('RIT current authored outline neighbors preserve independent 6.4.11 and 6.6.2 complete readings; terminal 6.7.1 needs actual next owner',async()=>{
 const {readExactAuthoredTailVariant}=await import('../src/exact-authored-tail-variant.mjs');
 const {readAcceptedPageAssociation}=await import('../src/reviewed-accepted-page-associations.mjs');
 const p=packs.find(x=>x.id==='rit-asml'),page=7,variant=readExactAuthoredTailVariant(p,page),body=structuredClone(variant.body);
 // Exact actual 7fc current fragmented targets. No provider, source reread,
 // or claim of native authority. 16/17 remain independent primary.
 body.result[9]='6.4.11 若要對已塗佈光阻的測試晶圓進行不對準曝光，請選擇 F、E 或 M';
 body.result[10]='under Batch Type to enter a non-production mode. If you 不得 want any variation, set the increment to zero. Next select the Alignment Button and choose None for alignment. When you run the job, the 步進式曝光機 will expose a blank 晶圓 with no marks. This is useful to verify a 步進式曝光機 job or new 光罩 on test 晶圓.';
 body.result[18]='6.6.2 將光罩盒垂直提高 2 cm，讓前端向上傾斜，再';body.result[19]='以 45 度角移離步進式曝光機。務必托住光罩盒底部，避免光罩掉出。';
 body.result[26]='6.7.1 To remove all 晶圓 from the machine, select Batch Control from the Main';body.result[27]=p.body[6].result[27];body.unresolved[10]=body.unresolved[26]=true;
 const section={p:page,units:body.lines.map(orig=>({orig,text:orig}))},doc={fileDigest:p.rawSHA,sections:Array.from({length:p.pages},(_,i)=>i+1===page?section:{p:i+1})},terms=parseGlossary(glossarySeed),args={doc,section,body,terms,current:()=>true},find=(ids,a=args)=>readOrdinaryReviewedRetainedGroupClaims(a).find(g=>g.ordinals.join()===ids.join());
 for(const ids of [[9,10],[18,19]]){const g=find(ids);assert.ok(g?.current());const source=ids.map(n=>body.lines[n]).join(' '),approved=readAcceptedPageAssociation({edition:p.rawSHA,page,kind:'body-group',source});assert.equal(g.targetLines[0],approved.translation);assert.equal(g.paintAuthority,false);assert.equal(g.saveAuthority,false);}
 assert.equal(find([16,17]),undefined);assert.equal(find([26,27]),undefined,'missing authentic next-page first owner');
 doc.sections[7]=readExactAuthoredTailVariant(p,8).section;assert.equal(find([26,27]),undefined,'archive geometry alone does not create live native source owner');
 const g=find([9,10]);body.lines[11]=section.units[11].orig=section.units[11].text='Unloading Wafers';assert.equal(g.current(),false);assert.equal(find([9,10]),undefined);
 const n=find([18,19]);body.result[19]='以 90 度角移離';assert.equal(n.current(),false);assert.equal(find([18,19]),undefined);
});
