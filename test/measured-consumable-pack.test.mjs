import test from 'node:test';
import assert from 'node:assert/strict';
import {readMeasuredConsumablePack} from '../src/measured-consumable-pack.mjs';
import {readApprovedDomainRelation,refreshApprovedDomainReading} from '../src/approved-domain-relations.mjs';
import {readSupplyLabel} from '../src/supply-labels.mjs';
import {scopedNativeApprovedReading,readScopedNativePlan} from '../src/pdf-native-scoped-literals.mjs';
import {planScopedSavePages} from '../src/pdf-native-scoped-layout.mjs';
import {renderText,verifySavedProcedure,parseGlossary} from '../src/core.mjs';
import {defaultTerms} from '../src/glossary.mjs';
const rows=[['• (2) HT5790S-5 MiraWIPE® Wipers (10pc)','• (2) HT5790S-5 高纖無塵布（MiraWIPE®） (10pc)'],['• (2) HT1501FC-5 MiraSWAB® Swabs (10pc)','• (2) HT1501FC-5 超細纖維無塵清潔棉棒（MiraSWAB®） (10pc)']];
test('actual DPS material rows agree on one typed body/cache/native canonical role with exact count, SKU and package',async()=>{
 const terms=parseGlossary(defaultTerms('fab')),options={maintenanceContext:true,nativePageLines:rows.map(r=>r[0])};
 const units=[];
 for(const [i,[source,target]] of rows.entries()){
  assert.equal(readMeasuredConsumablePack(source),target);assert.equal(readSupplyLabel(source),target);assert.equal(readApprovedDomainRelation(source,options.nativePageLines),target);
  const r=await renderText(source,terms,()=>assert.fail('measured role is verified directly'),options);assert.equal(r.text,target);
  assert.equal(await verifySavedProcedure(source,target,terms,options),true);
  assert.equal(refreshApprovedDomainReading(source,'stale old display ordering',options.nativePageLines),target);
  const plan=readScopedNativePlan({kind:'material',source,localized:r.text});assert.ok(plan);assert.equal(plan.literals.count,'(2)');assert.equal(plan.literals.pack,'(10pc)');assert.match(plan.literals.sku,/^HT/);
  const compact=scopedNativeApprovedReading(source,{compact:true});assert.ok(compact);assert.match(compact.target,/高纖無塵布|超細纖維無塵清潔棉棒/u);
  units.push({orig:source,tr:r.text,boxes:[{x:20,y:50+i*20,w:300,h:12}]});
 }
 const diagnostics={approved:0,matched:0},plans=planScopedSavePages([{p:1,view:{rotation:0,viewBox:[0,0,440,260]},units}],diagnostics);
 assert.equal(diagnostics.approved,2);assert.equal(diagnostics.matched,2);assert.equal(plans.length,1);assert.equal(plans[0].rows.length,2);
});
test('shared measured pack grammar retains fractional inch and rejects mismatched family, package or extra role',()=>{
 const source='• (3) HT1511FC-5 4” MiraSWAB® Swabs (10pc)';const r=readMeasuredConsumablePack(source);
 assert.equal(r,'• (3) HT1511FC-5 4” 超細纖維無塵清潔棉棒（MiraSWAB®） (10pc)');
 assert.ok(readScopedNativePlan({kind:'material',source,localized:r}));
 for(const wrong of [source.replace('4”','5”'),source.replace('Swabs','Wipers'),source+' with unrelated tool',source.replace('MiraSWAB','MiraWIPE')]){
  if(wrong.includes('5”'))assert.equal(readScopedNativePlan({kind:'material',source,localized:readMeasuredConsumablePack(wrong)}),null);
  else assert.equal(readMeasuredConsumablePack(wrong),null);
 }
});

test('complete unbulleted multiplied wipe BOM preserves printed quantity, SKU, brand and ordered dimensions',async()=>{
 const terms=parseGlossary(defaultTerms('fab')), rows=[
  ['3x HT9999X-7 Large MiraWIPE® Wiper (12”x24”)','3x HT9999X-7 大型 MiraWIPE® 高纖無塵布 (12”x24”)'],
  ['9X FT1234-2 Large MiraWIPE™ Wiper (8″X11″)','9X FT1234-2 大型 MiraWIPE™ 高纖無塵布 (8″X11″)'],
  ['1× PT7856-3 Large MiraWIPE® Wiper (2"x9")','1× PT7856-3 大型 MiraWIPE® 高纖無塵布 (2"x9")'],
 ];
 for(const [source,target] of rows){
  const opts={maintenanceContext:true,nativePageLines:[source]};
  assert.equal(readApprovedDomainRelation(source,opts.nativePageLines),target);
  const actual=await renderText(source,terms,()=>assert.fail('closed printed BOM reached model'),opts);
  assert.equal(actual.text,target);assert.equal(actual.verifiedProcedure,true);
  assert.equal(await verifySavedProcedure(source,target,terms,opts),true);
  assert.equal(readScopedNativePlan({kind:'material',source,localized:target}),null);
  assert.equal(scopedNativeApprovedReading(source),null);
 }
 const s=rows[0][0];
 for(const source of [s.replace('3x','0x'),s.replace('3x','3'),s.replace('Large','Small'),s.replace('Wiper','Sponge'),s.replace('MiraWIPE®','MiraSWAB®'),s.replace('HT9999X-7','untyped'),s.replace('12”x24”','12mmx24mm'),s.replace('12”x24”','0”x24”'),s+' if available','Do not use '+s,s.replace('Wiper','Wiper or Sponge'),s.replace('MiraWIPE®','MiraWIPE®/300')]){
  assert.equal(readApprovedDomainRelation(source,[source]),null,source);
 }
 const bullet='• 3x HT9999X-7 Large MiraWIPE® Wiper (12”x24”)';
 assert.equal(readApprovedDomainRelation(bullet,[bullet]),'• 3x HT9999X-7 MiraWIPE® 大尺寸高纖無塵布 (12”x24”)');
});

test('whole bullet measured large-wiper role agrees with canonical renderer and rejects changed printed identity',async()=>{
 const {miraWipeMaterialRoleConflict,acceptsApprovedBrandText}=await import('../src/approved-consumable-brands.mjs');
 const {translationIssues}=await import('../src/translation-quality.mjs');
 const terms=parseGlossary(defaultTerms('fab'));
 for(const [source,target] of [
  ['• (2) HT9999X-7 Large MiraWIPE® Wiper (12”x24”)','• (2) HT9999X-7 MiraWIPE® 大尺寸高纖無塵布 (12”x24”)'],
  ['• 3x FT1234-2 Large MiraWIPE™ Wiper (8″x11″)','• 3x FT1234-2 MiraWIPE™ 大尺寸高纖無塵布 (8″x11″)'],
  ['1× PT7856-3 Large MiraWIPE® Wiper (2"x9")','1× PT7856-3 大型 MiraWIPE® 高纖無塵布 (2"x9")']
 ]){
  const opts={maintenanceContext:true,nativePageLines:[source]};
  assert.equal(readApprovedDomainRelation(source,opts.nativePageLines),target);
  assert.equal(miraWipeMaterialRoleConflict(source,target),false);
  assert.equal(acceptsApprovedBrandText(source,target),true);
  assert.deepEqual(translationIssues(source,target,true),[]);
  const actual=await renderText(source,terms,()=>assert.fail('canonical measured BOM reached model'),opts);
  assert.equal(actual.text,target);assert.equal(actual.verifiedProcedure,true);assert.equal(await verifySavedProcedure(source,target,terms,opts),true);
  for(const wrong of [target.replace('高纖無塵布','海綿'),target.replace(/大型 |大尺寸/u,''),target.replace(/大型|大尺寸/u,'小型'),target.replace(/MiraWIPE[®™]/u,'MiraWIPE'),target.replace(/\d+(?=[”″"]\))/u,'99'),target.replace(/(?:HT|FT|PT)\d+[A-Z0-9]*-[0-9]+/u,'HT1111-2'),target+'，請勿使用。']){
   assert.notEqual(wrong,target);assert.equal(miraWipeMaterialRoleConflict(source,wrong),true);
  }
 }
 // The exact BOM guard cannot establish a foreign or incomplete source.
 const unrelated='Do not use a MiraWIPE cloth.';
 assert.equal(miraWipeMaterialRoleConflict(unrelated,'使用 MiraWIPE 高纖無塵布。'),true);
});
