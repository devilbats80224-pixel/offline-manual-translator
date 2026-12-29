import {translationIssues} from '../src/translation-quality.mjs';
import test from 'node:test';import assert from 'node:assert/strict';
import {readPublisherPmSummaryRelation} from '../src/publisher-pm-summary-relations.mjs';
import {readApprovedDomainRelation} from '../src/approved-domain-relations.mjs';
import {renderText,verifySavedProcedure} from '../src/core.mjs';
const noModel=()=>assert.fail('approved source relation called model');
const objective='TO EFFECTIVELY PM THE AMAT DPS® CHAMBER IN A TIMELY MANNER, WHILE SHOWING A SIGNIFICANT REDUCTION IN COST/PM BY ELIMINATING THE NEED FOR OUTSOURCED PART';
const source=['VACUUM CHAMBER PM TECHNIQUE','AMAT DPS®* 200MM CHAMBER SCRUB','OBJECTIVE:',objective,'CLEANING VENDORS','Vacuum Chamber:','Vacuum Chamber Process Residue:','Vacuum Chamber Components:','AMAT METAL ETCH METAL ETCH DEPOSITION DPS® CHAMBER','Old Procedure:','PROBLEM: DPS CHAMBER SENT TO OFF SITE TO BE CLEANED BY OUTSOURCED PARTS CLEANING VENDOR','New Procedure:','SOLUTION: DPS CHAMBER EASILY CLEANED ON SITE BY CUSTOMER USING FOAMTEC INTERNATIONAL’S PM TECHNIQUE SAVING LARGE COSTS','Vacuum Chamber Products:'];
test('actual public DPS first five unresolved rows and adjacent objective continuation are exact source-bound Chinese',async()=>{
 const expected=[[1,/AMAT DPS®\* 200MM Chamber 刷洗保養/u],[3,/AMAT DPS® Chamber.*每次 PM 的成本.*外部零件$/u],[4,/^清潔廠商的需求。$/u],[8,/AMAT 金屬蝕刻　金屬蝕刻沉積物　DPS® Chamber/u],[10,/廠外.*外部零件清潔廠商/u],[12,/客戶.*FOAMTEC INTERNATIONAL.*PM.*現場.*DPS Chamber.*節省成本/u]];
 for(const [i,pattern] of expected){const t=source[i],context={nativePageLines:source,maintenanceContext:true},r=await renderText(t,new Map(),noModel,context);assert.match(r.text,pattern);assert.equal(r.verifiedProcedure,true);assert.ok(!r.untranslated);assert.equal(await verifySavedProcedure(t,r.text,new Map(),context),true);}
 assert.equal(readApprovedDomainRelation(objective,source.filter(x=>x!=='CLEANING VENDORS')),null);
 assert.equal(readApprovedDomainRelation(objective,source.map(x=>x==='Vacuum Chamber:'?'unrelated heading':x)),null);
 assert.equal(readApprovedDomainRelation('CLEANING VENDORS',source.filter(x=>x!==objective)),null);
 assert.equal(readApprovedDomainRelation(source[8],source.filter(x=>x!=='Vacuum Chamber Process Residue:')),null);
 assert.equal(readApprovedDomainRelation(source[10].replace('OFF SITE','ON SITE'),source),null);
 assert.equal(readApprovedDomainRelation(objective,[...source,objective]),null);
});
test('compatible PM objective roles require exact heading, equipment and complete or adjacent tail',async()=>{
 const full='TO EFFECTIVELY PM THE LAM 2300 METAL ETCH CHAMBER IN A TIMELY MANNER, WHILE IMPROVING TOOL RECOVERY AND PARTICLE PERFORMANCE';
 const lines=['OBJECTIVE:',full,'Vacuum Chamber:'];
 const r=await renderText(full,new Map(),noModel,{nativePageLines:lines});assert.match(r.text,/LAM 2300 金屬蝕刻 Chamber.*復機.*微粒表現/u);
 for(const bad of [full.replace('2300','9999'),full.replace('PARTICLE PERFORMANCE','PASSWORD RECOVERY'),full+' WITHOUT APPROVAL'])assert.equal(readPublisherPmSummaryRelation(bad,{prev:'OBJECTIVE:',next:'Vacuum Chamber:'}),null);
 assert.equal(readPublisherPmSummaryRelation(full,{prev:'SAFETY:',next:'Vacuum Chamber:'}),null);
 const first='TO EFFECTIVELY PM THE AMAT ENDURA® CVD / PVD LID IN A TIMELY MANNER, WHILE IMPROVING TOOL RECOVERY, PARTICLE PERFORMANCE, ELIMINATING',next='THE USE OF H2O2, AND REDUCING HAZARDOUS WASTE',pair=['OBJECTIVE:',first,next,'Vacuum Chamber:'];
 assert.match(readApprovedDomainRelation(first,pair),/AMAT ENDURA® CVD \/ PVD 上蓋.*免用$/u);
 assert.match(readApprovedDomainRelation(next,pair),/^H2O2（雙氧水）.*有害廢棄物/u);
 assert.equal(readApprovedDomainRelation(next,['OBJECTIVE:',first.replace('ELIMINATING','USING'),next,'Vacuum Chamber:']),null);
 for(const [machine,mark] of [['AMAT WXZ/WXP CHAMBER','AMAT WXZ/WXP Chamber'],['AMAT 5500 TXZ®','AMAT 5500 TXZ®'],['AMAT 5500 TxZ®','AMAT 5500 TxZ®']]){const row='TO EFFECTIVELY PM THE '+machine+' IN A TIMELY MANNER, WHILE IMPROVING TOOL RECOVERY AND PARTICLE PERFORMANCE';assert.ok(readPublisherPmSummaryRelation(row,{prev:'OBJECTIVE:',next:'Vacuum Chamber:'}).includes(mark));}
 const ordinal='TO EFFECTIVELY PM THE APPLIED MATERIALS®* ENDURA® PVD DEGAS CHAMBER 3RD GENERATION HEATER IN A TIMELY MANNER WHILE IMPROVING TOOL RECOVERY AND EXTENDING THE MEAN TIME BETWEEN CLEANS (MTBC)';assert.match(readPublisherPmSummaryRelation(ordinal,{prev:'OBJECTIVE:',next:'Vacuum Chamber:'}),/3RD 代加熱器/u);
});


test('printed generation role preserves exact ordinal and quality gate catches changed generation',async()=>{
 const source='TO EFFECTIVELY PM THE APPLIED MATERIALS®* ENDURA® PVD DEGAS CHAMBER 1ST GENERATION HEATER IN A TIMELY AND EFFECTIVE MANNER WHILE IMPROVING TOOL RECOVERY AND EXTENDING THE MEAN TIME BETWEEN CLEANS (MTBC)';
 const ctx={nativePageLines:['OBJECTIVE:',source,'VACUUM CHAMBER:'],maintenanceContext:true};
 const r=await renderText(source,new Map(),noModel,ctx);
 assert.match(r.text,/1ST 代加熱器/u);assert.deepEqual(translationIssues(source,r.text,true),[]);
 assert.ok(translationIssues(source,r.text.replace('1ST','3RD'),true).includes('number-mismatch'));
 assert.equal(await verifySavedProcedure(source,r.text,new Map(),ctx),true);
});

test('shared reusable PM evaluation recommendation preserves contextual role, exact range and nonmandatory wording',async()=>{
 const prev='NOTE: INITIAL CLEAN MAY REQUIRE THE USE OF ADDITIONAL PRODUCTS TO EFFECTIVELY CLEAN CHAMBER BACK TO BARE METAL';
 const make=(range='2-3')=>'RECOMMEND: PERFORM A ROUND OF '+range+' PM’S ON SAME TOOL TO ESTABLISH SUFFICIENT DATA FOR EVALUATION';
 const target=range=>'建議：在同一台機台上執行一輪 '+range+' 次 PM，以建立足夠的評估資料。';
 for(const [range,note] of [['2-3',prev],['2-3',prev+'.'],['4–5',prev]]){
  const source=make(range),ctx={nativePageLines:[note,source],maintenanceContext:true};let calls=0;
  const r=await renderText(source,new Map(),()=>{calls++;throw Error('provider disabled')},ctx);
  assert.equal(calls,0);assert.equal(r.text,target(range));assert.equal(r.verifiedProcedure,true);assert.deepEqual(translationIssues(source,r.text,true),[]);
  assert.equal(await verifySavedProcedure(source,r.text,new Map(),ctx),true);
  assert.ok(translationIssues(source,r.text.replace(range,'9-10'),true).includes('number-mismatch'));
 }
 const source=make();
 for(const lines of [[],[source],[prev,source,source],[prev.replace('CHAMBER','OFFICE'),source],[source,prev],[prev,'unrelated content',source]])assert.equal(readApprovedDomainRelation(source,lines),null);
 for(const wrong of [source.replace('RECOMMEND','REQUIRE'),source.replace('SAME TOOL','OTHER TOOL'),source.replace('PM’S','PM HOURS'),source.replace('2-3','3-2'),source.replace('2-3','0-3'),source.replace('2-3','2-2'),source+' BEFORE LOCKOUT'])assert.equal(readApprovedDomainRelation(wrong,[prev,wrong]),null);
 assert.equal(readApprovedDomainRelation('ENTIRETY TO MAXIMIZE TOOL RECOVERY BENEFITS',[source,'ENTIRETY TO MAXIMIZE TOOL RECOVERY BENEFITS']),null);
});
