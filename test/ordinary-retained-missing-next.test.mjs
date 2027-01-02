import test from 'node:test';import assert from 'node:assert/strict';
import pack from '../src/public-draft-result-pack.json' with {type:'json'};
import {parseGlossary,glossarySeed,verifySavedProcedure} from '../src/core.mjs';
import {conditionScreen,exactBrandOrder} from '../src/whole-source-operational-screen.mjs';
import {printedNumericInvariant} from '../src/printed-literal-policy.mjs';
import {readAcceptedPageAssociation} from '../src/reviewed-accepted-page-associations.mjs';
import {readCompleteRetainedProcedure} from '../src/complete-retained-procedure.mjs';
const fixtures=[['asml-cornell-stepper-training',4,3],['asml-cornell-stepper-training',5,2],['asml-cornell-stepper-training',6,4],['tel-oxs-sop',2,15],['tel-oxs-sop',2,17],['foamtec-35',2,6]];
test('actual six intact previously held rows have exact complete source-only readings, not a provider request',async()=>{
 const terms=parseGlossary(glossarySeed);
 for(const [id,p,i] of fixtures){const d=pack.find(q=>q.id===id),b=d.body[p-1],s=b.lines[i],target=b.result[i];const approved=readAcceptedPageAssociation({edition:d.rawSHA,page:p,kind:'body',source:s});assert.ok(approved);const sameCurrent=approved.translation===target;assert.equal(sameCurrent,id!=='tel-oxs-sop');assert.equal(await verifySavedProcedure(s,target,terms,{maintenanceContext:true,nativePageLines:b.lines,documentDigest:d.rawSHA,sourcePage:p,sourceOrdinal:i,allowSentenceRetry:false,allowInstructionRetry:false}),false,'existing approved text must not re-mint verified procedure or Store authority');const q=readCompleteRetainedProcedure(s,terms,{nativePageLines:b.lines,maintenanceContext:true});assert.ok(q,id+':'+p+':'+i);assert.ok(printedNumericInvariant(s,q.text).exact);assert.ok(conditionScreen(s,q.text),id+':'+p+':'+i);assert.ok(exactBrandOrder(s,q.text));assert.equal(q.semanticApproved,false);assert.equal(q.paintAuthority,false);assert.equal(q.saveAuthority,false);assert.equal(readCompleteRetainedProcedure(s+' unrelated trailing step',terms,{maintenanceContext:true}),null);}
});
test('direction and choice aliases preserve exact printed order, not reverse conditions',()=>{
 assert.ok(conditionScreen('Wipe top-to-bottom, back-to-front.','由上到下、由後到前擦拭。'));
 assert.equal(conditionScreen('Wipe top-to-bottom, back-to-front.','由後到前、由上到下擦拭。'),false);
 assert.equal(conditionScreen('Wipe top-to-bottom, back-to-front.','由下到上、由後到前擦拭。'),false);
 assert.ok(conditionScreen('You must first decide if you want to perform a dry passavation and a photo resist strip on your wafers.','您必須先決定是否要對晶圓進行乾式鈍化及光阻去除。'));
 assert.equal(conditionScreen('If you want to perform a dry passavation, contact staff.','決定是否進行乾式鈍化，聯繫人員。'),false);
});
import {readOrdinaryReviewedSingletonProcedure} from '../src/complete-retained-procedure.mjs';
test('ordinary known singleton exact edition, complete source and neighboring page source; strict or foreign path cannot use it',()=>{
 const terms=parseGlossary(glossarySeed);
 for(const [id,page,ordinal] of [['amat-wxp-wxz-correct',7,6],['mit-lam-rainbow',1,22]]){
  const packRow=pack.find(q=>q.id===id),b=packRow.body[page-1],args={edition:packRow.rawSHA,page,ordinal,source:b.lines[ordinal],lines:b.lines,terms,ordinary:true};
  const q=readOrdinaryReviewedSingletonProcedure(args);assert.ok(q);assert.equal(q.paintAuthority,false);assert.equal(q.saveAuthority,false);
  assert.equal(readOrdinaryReviewedSingletonProcedure({...args,ordinary:false}),null);
  assert.equal(readOrdinaryReviewedSingletonProcedure({...args,edition:'f'.repeat(64)}),null);
  const lines=b.lines.slice();lines[ordinal-1]='Unrelated adjacent step';assert.equal(readOrdinaryReviewedSingletonProcedure({...args,lines}),null);
  assert.equal(readOrdinaryReviewedSingletonProcedure({...args,source:args.source+' additional text'}),null);
  const user=parseGlossary(glossarySeed);Object.defineProperty(user,'userKeys',{value:new Set([id.includes('wxp')?'shields':'wafers'])});assert.equal(readOrdinaryReviewedSingletonProcedure({...args,terms:user}),null);
 }
});
