import test from 'node:test';import assert from 'node:assert/strict';import {readPublisherStructuralRelation} from '../src/publisher-structural-relations.mjs';import {readApprovedDomainRelation} from '../src/approved-domain-relations.mjs';import {renderText,verifySavedProcedure} from '../src/core.mjs';import {translationIssues} from '../src/translation-quality.mjs';
const no=()=>assert.fail('bound title tried model');
test('section headings preserve literal machine model/casing and DI-only cleaning',async()=>{const cases=[
 ['www.foamtecintlwcc.com AMAT 5500 TXZ®* CHAMBER PM PROCEDURE (CONT’D):',/www\.foamtecintlwcc\.com AMAT 5500 TXZ®\* 腔室保養程序（續）/u],
 ['METAL ETCH CHAMBER, VAT VALVE, CHAMBER LID AND CHAMBER PARTS',/金屬蝕刻腔室.*VAT 閥.*腔室上蓋.*腔室零件/u],
 ['TEL Lithius Clean Track – DEVELOPER PM:',/TEL Lithius Clean Track.*顯影機保養/u],
 ['TEL Lithius Cleantrack BakeOven Stack PM uses MiraWIPE lightly dampened with DI Water only. Please view video link on how to properly lightly dampen 25pk MiraWIPE with DI Water.',/烘箱堆疊模組保養只使用去離子水稍微沾濕.*25pk MiraWIPE/u],
 ];for(const [s,expect] of cases){const ctx={nativePageLines:['Step 1:',s,'Step 2:'],maintenanceContext:true};const r=await renderText(s,new Map(),no,ctx);assert.match(r.text,expect);assert.deepEqual(translationIssues(s,r.text,true),[]);assert.equal(await verifySavedProcedure(s,r.text,new Map(),ctx),true);}
 assert.equal(readPublisherStructuralRelation(cases[3][0].replace('DI Water only','IPA only'),{}),null);
 assert.equal(readPublisherStructuralRelation('Metal Etch Chamber – Pre-Clean',{}),null);assert.equal(readApprovedDomainRelation('Metal Etch Chamber – Pre-Clean',['Metal Etch Chamber – Pre-Clean','Metal Etch Chamber – Post-Clean']),'金屬蝕刻腔室－清潔前');
});
test('split objective and KLA instrument limits bind full adjacent source, no lost dimensions',async()=>{const title='TO EFFECTIVELY REMOVE POLYMER ON ESC AND OXIDE RESIDUES ON CHAMBER WALL IN A TIMELY MANNER WHILE MINIMIZING PARTICLE ISSUES AND IMPROVING TOOL',r=['OBJECTIVE:',title,'PERFORMANCE','Vacuum Chamber:'];assert.match(readApprovedDomainRelation(title,r),/提升機台$/u);assert.equal(readApprovedDomainRelation('PERFORMANCE',r),'效能。');assert.equal(readApprovedDomainRelation(title,r.slice(0,3)),null);
 const source='Standard operating procedure for the KLA P-7 Contact Profiler. The KLA P-7 is a stylus contact profiler capable of measuring up to 150 mm scan lengths and sub- 10 nm step heights. The stylus has a 2 μm tip radius and 60° bevel. This system is ideal for measuring thin film step heights, surface roughness, and etch depths. It is not ideal for exceptionally soft substrates (as the stylus may damage the sample), step heights over 440 μm (as this will damage the stylus), and step',tail='heights where the feature width is smaller than 2 μm (as the stylus will not fit into the feature).',lines=['Purpose',source,tail,'Scope'];const ctx={nativePageLines:lines,maintenanceContext:true};for(const s of [source,tail]){const x=await renderText(s,new Map(),no,ctx);assert.deepEqual(translationIssues(s,x.text,true),[]);assert.equal(await verifySavedProcedure(s,x.text,new Map(),ctx),true);}assert.match(readApprovedDomainRelation(source,lines),/150 mm.*低於 10 nm.*2 μm.*60°.*不建議用於極軟基材.*超過 440 μm.*損壞探針/u);assert.match(readApprovedDomainRelation(tail,lines),/小於 2 μm.*無法進入/u);assert.equal(readApprovedDomainRelation(source,lines.slice(0,3)),null);
});


test('maintenance method benefits heading depends on adjacent equipment and operational outcome, never employee welfare',async()=>{
 const source='BENEFITS:',lines=['Old Procedure:','New Procedure:','Use 280 Grit Diamond ScrubPAD and DI water',source,'Reduce by-products and particles','Improve tool recovery'];
 const ctx={maintenanceContext:true,nativePageLines:lines},out=await renderText(source,new Map([['benefits','福利']]),no,ctx);assert.equal(out.text,'優點：');assert.equal(await verifySavedProcedure(source,out.text,new Map(),ctx),true);
 for(const invalid of [[source],['New Procedure:','Payroll enrollment',source,'Improve employee compensation','Reduce tax'],['New Procedure:','ScrubPAD DI water',source,'Employee vacation allowance'],[...lines,source]])assert.equal(readApprovedDomainRelation(source,invalid),null);
 assert.equal(await verifySavedProcedure(source,'福利：',new Map(),ctx),false);
 // fromPage alone does not identify a local maintenance role. Mixed HR and
 // technical content, and generic fallback, may legitimately say welfare.
 const mixed=['New Procedure:','Payroll enrollment',source,'Improve employee compensation','Reduce tax','Chamber maintenance'];
 assert.equal(readApprovedDomainRelation(source,mixed),null);
 assert.deepEqual(translationIssues(source,'福利：',true),[]);assert.deepEqual(translationIssues(source,'福利：',false),[]);
});
