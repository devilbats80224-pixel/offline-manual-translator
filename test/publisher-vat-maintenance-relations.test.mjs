import test from 'node:test';import assert from 'node:assert/strict';
import {readPublisherVatMaintenance as read} from '../src/publisher-vat-maintenance-relations.mjs';
import {renderText,verifySavedProcedure} from '../src/core.mjs';
import {translationIssues} from '../src/translation-quality.mjs';
const direction='Take a DI water dampened HT4754 UltraSOLV® Sponge and proceed to reach into VAT valve from top and bottom to thoroughly wipe out the VAT valve (See Fig 4)';
const protect='In order to protect turbo pump during the VAT valve PM, take the PT1234 FirmWIPE® Disk and properly place over pump (See Fig 5 & 6)';
const remove='REACH INTO VAT VALVE AND REMOVE PT1234 FIRMWIPE® DISK THAT WAS PUT INTO PLACE TO PROTECT THE TURBO PUMP (SEE FIG 7)';
const grit='Dampen the 280 Grit Diamond and 800 Grit Diamond ScrubTIPS® with DI water and proceed to scrub all hard to reach tight corners and edges (See Fig 8 & 9)';
const parts=['THIS PORTION OF THE CLEAN IS CRITICAL FOR AN EFFECTIVE TOOL RECOVERY. AS','FINAL IPA WIPE NEARS COMPLETION, USE MORE AND MORE FRESH MIRAWIPES® TO REDUCE CHANCES OF INTRODUCING PARTICLES BACK','INTO THE CHAMBER'];
test('printed VAT direction, pump cover sequence and exact abrasives',async()=>{
 for(const [s,p] of [[direction,/去離子水.*HT4754.*上方與下方.*VAT/],[protect,/PT1234.*幫浦上方.*5 & 6/],[remove,/取出.*保護.*PT1234.*7/],[grit,/去離子水.*280 Grit.*800 Grit.*8 & 9/],[grit.replace('800 Grit','1350 Grit'),/1350 Grit/]]){
  const ctx={maintenanceContext:true,nativePageLines:[s]},r=await renderText(s,new Map(),()=>assert.fail('unexpected model'),ctx);
  assert.match(r.text,p);assert.deepEqual(translationIssues(s,r.text,true),[]);assert.equal(await verifySavedProcedure(s,r.text,new Map(),ctx),true);
 }
 assert.equal(read(direction.replace('top and bottom','bottom only'),{}),null);
 assert.equal(read(protect.replace('turbo pump','another component'),{}),null);
});
test('split final IPA warning requires exact adjacent lines and preserves direction',()=>{
 assert.match(read(parts[0],{next:parts[1],next2:parts[2]}),/復機/);
 assert.match(read(parts[1],{prev:parts[0],next:parts[2]}),/IPA.*再次帶入$/);
 assert.match(read(parts[2],{prev:parts[1],prev2:parts[0]}),/腔室/);
 assert.equal(read(parts[1],{prev:'different warning',next:parts[2]}),null);
});


test('explicit vacuum valve product heading and original-position cleaning ability share exact scoped domain roles',async()=>{
 const {withApprovedDomainTerms,readApprovedDomainRelation}=await import('../src/approved-domain-relations.mjs');
 const old='Currently NOT ABLE to effectively clean in place',kit='VAT Valve PM Kit',terms=new Map([['vat','增值稅'],['vat valve','增值稅閥']]);
 const lines=['Vacuum Chamber Components:','VACUUM PENDULUM VALVE','Old Procedure:',old,'New Procedure:','Vacuum valve cleaning technique','Vacuum Chamber Products:',kit,'PM Kit P/N: HT1234-A'];
 for(const [source,expected] of [[old,'目前無法有效進行原位清潔。'],[kit,'VAT 閥 PM 套件']]){
  const ctx={maintenanceContext:true,nativePageLines:lines},r=await renderText(source,terms,()=>assert.fail('model unnecessary'),ctx);
  assert.equal(r.text,expected);assert.equal(await verifySavedProcedure(source,expected,terms,ctx),true);assert.deepEqual(translationIssues(source,r.text,true),[]);
 }
 const positive='Currently CAN effectively clean in place',newLines=lines.map(x=>x===old?positive:x);assert.equal(readApprovedDomainRelation(positive,newLines),'目前可以有效進行原位清潔。');
 assert.equal(readApprovedDomainRelation(old,[old]),null);assert.equal(readApprovedDomainRelation(old,['Old Procedure:',old,'New Procedure:','office furniture']),null);
 assert.equal(readApprovedDomainRelation(kit,[kit]),null);assert.equal(readApprovedDomainRelation(kit,[...lines,kit]),null);assert.equal(readApprovedDomainRelation(old.replace('in place','after disassembly'),lines),null);
 const resolved=withApprovedDomainTerms(kit,terms,lines);assert.equal(resolved.get('vat'),'VAT');assert.equal(resolved.get('vat valve'),'VAT 閥');assert.equal(terms.get('vat'),'增值稅');
 const tax='Calculate VAT tax on this invoice';assert.equal(withApprovedDomainTerms(tax,terms,[tax]),terms);
 for(const financial of ['VAT rate: 5%','VAT amount: 50','VAT exemption','VAT on pump purchase','VAT price paid','Pump price in VAT','Valve price in VAT','Clean pump price in VAT','Wipe amount in VAT']){
  const mixed=['Vacuum Chamber Products:',kit,financial,'Shipping fee'];
  assert.equal(withApprovedDomainTerms(financial,terms,mixed),terms,financial);
 }
 for(const noun of ['pump','valve','chamber','part'])for(const field of ['price','rate','amount','purchase','refund','shipping'])for(const prep of ['in','inside']){
  for(const lead of ['', 'Clean ']){const financial=lead+noun+' '+field+' '+prep+' VAT';assert.equal(withApprovedDomainTerms(financial,terms,['Vacuum Chamber Products:',kit,financial,'Shipping fee']),terms,financial);}
 }
 const ambiguous='VAT';assert.equal(withApprovedDomainTerms(ambiguous,terms,[kit,ambiguous,'VAT rate: 5%']),terms);
 for(const actualObject of ['Wipe inside VAT','Scrub throughout VAT','Clean around VAT','Reach into VAT','Polish inside VAT']){
  const hardware=['Vacuum Chamber:',kit,actualObject,'Chamber maintenance'];
  assert.equal(withApprovedDomainTerms(actualObject,terms,hardware).get('vat'),'VAT');
  assert.equal(withApprovedDomainTerms(actualObject,terms,[actualObject]),terms);
 };
 const bareHardware=['Vacuum Chamber Components:','VAT',kit];assert.equal(withApprovedDomainTerms('VAT',terms,bareHardware).get('vat'),'VAT');
 assert.deepEqual(translationIssues(kit,'VAT 增值預防性維護套件',true),['vat-valve-financial-sense']);
 assert.ok(!translationIssues(tax,'計算此發票增值稅',false).includes('vat-valve-financial-sense'));
});
