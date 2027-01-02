import test from 'node:test';import assert from 'node:assert/strict';
import {readMaintenanceSourceRoles,projectMaintenanceRoleTerms,maintenanceRoleMeaningContradiction} from '../src/maintenance-role-terms.mjs';
import {projectRequiredTerminology} from '../src/required-chamber-terminology.mjs';
import {conditionScreen} from '../src/whole-source-operational-screen.mjs';
test('fresh distinct maintenance sources use exact mechanical direction and outcome roles, not isolated document IDs',()=>{
 const a='Before installing the shield, retract the guide pins.',wrong='安裝護罩前，伸縮導引銷。',right='安裝護罩前，縮回導引銷。';
 assert.deepEqual(readMaintenanceSourceRoles(a).map(x=>x.kind),['retract']);assert.equal(projectMaintenanceRoleTerms(a,wrong),right);assert.equal(projectRequiredTerminology(a,wrong),right);assert.equal(conditionScreen(a,wrong),false);assert.equal(conditionScreen(a,right),true);
 const b='After the chamber is cleaned, improved tool recovery and defect reduction are observed.',c='腔室清潔後，可觀察到改善工具回收與減少性向和化度。',d='腔室清潔後，可觀察到改善機台復機與減少缺陷。';
 assert.deepEqual(readMaintenanceSourceRoles(b).map(x=>x.kind),['tool-recovery-improvement','defect-reduction']);assert.equal(projectMaintenanceRoleTerms(b,c),d);assert.equal(projectRequiredTerminology(b,c),d);assert.equal(conditionScreen(b,c),false);assert.equal(conditionScreen(b,d),true);
 const e='The guide pins are fully retracted.',f='導引針已伸縮。';assert.equal(projectMaintenanceRoleTerms(e,f),'導引銷已縮回。');assert.equal(maintenanceRoleMeaningContradiction(e,f),true);
 assert.equal(projectRequiredTerminology('Defect reduction','減少性向'),'減少缺陷');assert.equal(projectRequiredTerminology('Retract the guide pins.','操作裝置。'),'縮回導引銷。');assert.equal(projectMaintenanceRoleTerms('Improved tool recovery','工具回收提升',null,{maintenanceContext:true}),'改善機台復機');
 const g='Extend the guide pins to the marked position.',h='將導引銷縮回至標記位置。';assert.equal(projectRequiredTerminology(g,h),'將導引銷伸出至標記位置。');assert.equal(conditionScreen(g,h),false);
});
test('mixed, literal/ui, other object, retrieval, explicit override and already-correct readings remain untouched',()=>{
 for(const [s,t] of [['Use the retractable guide pins.','使用可伸縮的導引銷。'],['Retract the probe before moving the table.','移動平台前縮回探針。'],['Extend and retract the guide pins.','伸出及縮回導引銷。'],['Retract and extend the guide pins.','縮回導引銷。'],['Extend and retract the guide pins.','伸出導引銷。'],['Improved tool recovery from the storage cabinet.','改善工具回收。'],['Select "Defect Reduction" from the menu.','選取「Defect Reduction」。'],['Defect reduction improves yield.','減少缺陷能改善良率。'],['The chamber is clean; improved tool recovery follows.','腔室已清潔，接著改善復機。']]){
  assert.equal(projectMaintenanceRoleTerms(s,t),t,s);assert.equal(maintenanceRoleMeaningContradiction(s,t),false,s);
 }
 const a='Retract the guide pins before closing the valve.',b='關閉閥門前，伸縮導引針。';assert.equal(projectMaintenanceRoleTerms(a,b,{userKeys:new Set(['guide pins'])}),b);
 const c='Improved tool recovery and defect reduction after PM.',d='保養後改善工具回收與減少性向和化度。';assert.equal(projectMaintenanceRoleTerms(c,d,{userKeys:new Set(['tool recovery','defect reduction'])}),d);
});
test('maintenance roles remain exact in a complete source beyond the former 2400 character cutoff',()=>{
 const s='Inspection detail. '.repeat(150)+'Retract the guide pins.';
 assert.deepEqual(readMaintenanceSourceRoles(s).map(x=>x.kind),['retract']);
 assert.equal(readMaintenanceSourceRoles(s)[0].at,s.lastIndexOf('Retract'));
 const quoted='Select "'+'Inspection detail. '.repeat(150)+'Retract the guide pins" from the menu.';
 assert.deepEqual(readMaintenanceSourceRoles(quoted),[]);
});
