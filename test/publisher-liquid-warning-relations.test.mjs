import test from 'node:test';import assert from 'node:assert/strict';import {readPublisherLiquidWarningRelation} from '../src/publisher-liquid-warning-relations.mjs';import {readApprovedDomainRelation} from '../src/approved-domain-relations.mjs';import {renderText,verifySavedProcedure} from '../src/core.mjs';import {translationIssues} from '../src/translation-quality.mjs';import {createHash} from 'node:crypto';import {admitsDomainSentence} from '../src/domain-candidate-admission.mjs';import {printedNumericInvariant} from '../src/printed-literal-policy.mjs';
const no=()=>assert.fail('source warning tried model');
const warning='(WARNING: USE OF OXIDIZERS SUCH AS HYDROGEN PEROXIDE (H2O2) IN PARTS CLEANING WILL INCREASE THE RISK OF FIRES AND/OR THE RELEASE OF HAZARDOUS CHEMICAL FUMES, POTENTIALLY RESULTING IN PERSONAL INJURY AND PROPERTY DAMAGE!)';
test('approved familiar hydrogen peroxide wording, explicit risks and source typo bound only by actual nearby spelling',async()=>{const lines=['Old Procedure:','8 hours, H202, ScotchBrite™',', DI water 300+ wipes and IPA',warning];for(const s of [lines[1],warning]){const ctx={nativePageLines:lines,maintenanceContext:true};const r=await renderText(s,new Map(),no,ctx);assert.match(r.text,/雙氧水/u);assert.deepEqual(translationIssues(s,r.text,true),[]);assert.equal(await verifySavedProcedure(s,r.text,new Map(),ctx),true);}
 assert.match(readApprovedDomainRelation(lines[1],lines),/8 小時.*雙氧水（原文 H202）.*ScotchBrite™/u);assert.equal(readApprovedDomainRelation(lines[1],lines.slice(0,3)),null);assert.match(readApprovedDomainRelation(warning,lines),/雙氧水（H2O2）.*火災及／或.*有害化學煙霧.*人員受傷及財產損失/u);assert.equal(readPublisherLiquidWarningRelation(warning.replace('INCREASE','DECREASE'),{}),null);
 const full='8 hours, H202, ScotchBrite®, DI water 300+ wipes and IPA '+warning,ctx={nativePageLines:[full],maintenanceContext:true};const r=await renderText(full,new Map(),no,ctx);assert.match(r.text,/8 小時.*H202.*300\+ 片.*IPA.*H2O2/u);assert.deepEqual(translationIssues(full,r.text,true),[]);
});
test('split H2O2 warning preserves recommendation, fire and high-voltage risks',()=>{const source='USE OF H2O2 CAUSES A VARIETY OF ENVIRONMENTAL, HEALTH, AND SAFETY CONCERNS.',tail='CAN CAUSE PROLONGED PUMP DOWN TIMES AND HIGH VOLTAGE ARCING. BREATHING APPARATUS AND FULL ACID PPE IS RECOMMENDED WHILE SCRUBBING WITH H2O2. SCRUBBING PHOSPHORUS WHILE USING H2O2 INCREASES THE RISK OF FIRES AND/OR THE RELEASE OF HAZARDOUS CHEMICAL FUMES, POTENTIALLY RESULTING IN PERSONAL INJURY AND PROPERTY DAMAGE',lines=['DANGER:',source,tail];assert.match(readApprovedDomainRelation(source,lines),/雙氧水（H2O2）.*環境、健康及安全/u);const x=readApprovedDomainRelation(tail,lines);assert.match(x,/可能延長抽真空時間.*高壓電弧.*H2O2.*建議佩戴.*耐酸.*H2O2.*火災.*人員受傷及財產損失/u);assert.equal(readApprovedDomainRelation(tail,lines.slice(1)),null);assert.deepEqual(translationIssues(tail,x,true),[]);});
test('specific source wet cleaning conditions do not broaden fluid/shape/sequence',async()=>{const cases=[['If available, recommend using clean room tape to tape up ports around HDP dome and HDP nozzle to prevent DI water from accumulating in those areas (See Fig 2)',/如有.*建議.*HDP 圓頂及 HDP 噴嘴周圍的孔口.*去離子水.*積聚/u],['Lightly dampen the HT4580D-10-1 800 Grit Diamond ScrubPAD with IPA and scrub an approximate 9”x 9” area within the TxZ® Chamber (See Fig 2 & 3)',/IPA.*稍微沾濕.*HT4580D-10-1 800 Grit.*TxZ® 腔室.*9”x 9”/u],['Prior to closing chamber, use a clean MiraWIPE® dampen with IPA and perform a final, complete chamber wipe-down (Fig 33)',/關閉腔室前.*IPA.*MiraWIPE®.*完整擦拭.*圖 33/u]];for(const [s,expect] of cases){const ctx={nativePageLines:[s],maintenanceContext:true};const r=await renderText(s,new Map(),no,ctx);assert.match(r.text,expect);assert.deepEqual(translationIssues(s,r.text,true),[]);assert.equal(await verifySavedProcedure(s,r.text,new Map(),ctx),true);}assert.equal(readPublisherLiquidWarningRelation(cases[1][0].replace('IPA','DI water'),{}),null);});

test('invented conditional tape cleanup and dry nitrogen variants preserve all source roles without model',async()=>{
 const tape=grade=>'You may need to use '+grade+' Grit Diamond ScrubPAD to remove excess clean-room tape from the edges of the process chamber.';
 for(const grade of [440,600]){
  const s=tape(grade),lines=['Step 42:',s],ctx={nativePageLines:lines,maintenanceContext:true};const r=await renderText(s,new Map(),no,ctx);
  assert.equal(r.text,'可能需要使用 '+grade+' Grit Diamond ScrubPAD 鑽石研磨墊，去除製程腔室邊緣多餘的無塵室膠帶。');
  assert.deepEqual(translationIssues(s,r.text,true),[]);assert.equal(await verifySavedProcedure(s,r.text,new Map(),ctx),true);
 }
 const gas='Using clean and dry N2,',action='Blow out moisture from the tight corners and the edges of the chamber.',lines=[gas,action],ctx={nativePageLines:lines,maintenanceContext:true};
 for(const [s,expected] of [[gas,'使用潔淨乾燥的 N2，'],[action,'吹除腔室狹窄角落及邊緣的水分。']]){
  const r=await renderText(s,new Map(),no,ctx);assert.equal(r.text,expected);assert.deepEqual(translationIssues(s,r.text,true),[]);assert.equal(await verifySavedProcedure(s,r.text,new Map(),ctx),true);
 }
 assert.equal(readApprovedDomainRelation(gas,[gas]),null);assert.equal(readApprovedDomainRelation(action,['Using clean and dry air,',action]),null);
 assert.equal(readApprovedDomainRelation(tape(440).replace('may need','must'),[tape(440)]),null);
 assert.match(readApprovedDomainRelation(gas+' '+action,[gas+' '+action]),/潔淨乾燥的 N2.*吹除.*水分/u);
 // Exact previously re-proved actual owners, derived from the existing
 // grammar variants; hashes protect source identity without new source data.
 const H=x=>createHash('sha256').update(x).digest('hex');
 const actualTape=tape(280).replace('You may','May').replace('remove excess','remove any excess').replace('clean-room','clean room').replace('the edges of the','edge of').replace(/\.$/u,'');
 const actualGas=gas.replace(' and',''),actualAction=action.replace('Blow','blow').replaceAll('the ','').replace(/\.$/u,'');
 assert.deepEqual([H(actualTape),H(actualGas),H(actualAction)],['0d396c7af9f60558a81162d51b662a8856b2b0719c2f39c9884eb14f86a828ee','1e935fc70a34e2b2080b6c461900c1b3040ab59044cfd60274f8fe44bc7d839e','0171336fb653b79600fc01a651f47b31591ec0428351c4fe7b6fe3bd7714e528']);
 const check=async(s,ls)=>{const ctx={nativePageLines:ls,maintenanceContext:true},r=await renderText(s,new Map(),no,ctx);assert.equal(r.verifiedProcedure,true);assert.equal(r.review,false);assert.ok(await verifySavedProcedure(s,r.text,new Map(),ctx));return r.text;};
 const x=await check(actualTape,[actualTape]),y=await check(actualGas,[actualGas,actualAction]),z=await check(actualAction,[actualGas,actualAction]);
 assert.ok(x.includes('製程腔室'));assert.ok(z.includes('腔室'));
 assert.ok(!/Chamber/iu.test(x+z));
 for(const [s,t] of [[actualTape,x],[actualGas+' '+actualAction,y+z]]){assert.ok(printedNumericInvariant(s,t).exact);assert.ok(admitsDomainSentence(s,t));assert.deepEqual(translationIssues(s,t,true),[]);}

});

test('printed ScotchBrite warning scope reconciles exact reviewed literal and continuation without changing generic spelling',async()=>{
 const {acceptsApprovedBrandText}=await import('../src/approved-consumable-brands.mjs');
 const {captureImageCoverageContext}=await import('../src/upload-coverage.mjs');
 const {sealTranslationAssociationPage,readTranslationAssociationEvidence,currentContextualLearningRows}=await import('../src/translation-time-association.mjs');
 const first='8 hours, H202, ScotchBrite™',tail=', DI water 300+ wipes and IPA',lines=['Old Procedure:',first,tail,warning],expected='8 小時、雙氧水（原文 H202）、ScotchBrite™',rest='、去離子水、300+ 片擦拭布及 IPA',ctx={nativePageLines:lines,sourceOrdinal:1,maintenanceContext:true};
 assert.equal(readApprovedDomainRelation(first,lines),expected);assert.equal(readApprovedDomainRelation(tail,lines),rest);
 assert.equal(acceptsApprovedBrandText(first,expected),false,'generic normalization remains strict without page-bound relation');
 assert.equal(acceptsApprovedBrandText(first,expected,ctx),true);assert.equal(admitsDomainSentence(first,expected,ctx),true);
 for(const wrong of [expected.replace('ScotchBrite™','Scotch-Brite™'),expected.replace('H202','H2O2'),expected.replace('8','9'),expected.replace('™','®')])assert.equal(acceptsApprovedBrandText(first,wrong,ctx),false);
 for(const foreign of [lines.slice(0,3),[...lines,first],['Old Procedure:',first,'Foreign',warning]])assert.equal(acceptsApprovedBrandText(first,expected,{nativePageLines:foreign,sourceOrdinal:1}),false);
 assert.equal(acceptsApprovedBrandText(first,expected,{...ctx,sourceOrdinal:0}),false);
 assert.equal(readApprovedDomainRelation(tail,[first,tail,'Foreign warning']),null);assert.equal(readApprovedDomainRelation(tail,['Foreign source',tail,warning]),null);
 assert.ok(printedNumericInvariant(first,expected).exact&&printedNumericInvariant(tail,rest).exact);
 const r=await renderText(tail,new Map(),no,{...ctx,sourceOrdinal:2});assert.equal(r.text,rest);assert.equal(r.verifiedProcedure,true);assert.ok(await verifySavedProcedure(tail,rest,new Map(),ctx));
 const targets=[lines[0],expected,rest,readApprovedDomainRelation(warning,lines)],units=lines.map((text,i)=>({text,orig:text,boxes:[{x:1,y:20*i,w:30,h:10}]})),section={p:1,units},doc={fileDigest:'a'.repeat(64),sections:[section]},entry={lines,result:targets},rev=['terms'],token=captureImageCoverageContext(doc,1,rev),rows=units.map((unit,i)=>Object.freeze({unit,source:lines[i],target:targets[i],disposition:i?'verified-current-relation':'source-only'}));
 assert.equal(await sealTranslationAssociationPage({doc,section,entry,rows,token,revision:rev,readRevision:()=>rev,current:()=>true,verify:(s,t,i)=>verifySavedProcedure(s,t,new Map(),{...ctx,sourceOrdinal:i})}),true);
 const ev=readTranslationAssociationEvidence(doc,[entry]);assert.equal(ev[0].rows[1].state,'verified-current-relation');assert.equal(ev[0].rows[2].state,'verified-current-relation');assert.equal(ev[0].automaticStore,false);assert.equal(ev[0].paintAuthority,false);
});
