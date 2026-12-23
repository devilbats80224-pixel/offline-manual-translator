import test from 'node:test';import assert from 'node:assert/strict';
import {readPublisherPadCleaning as read} from '../src/publisher-pad-cleaning-relations.mjs';import {renderText,verifySavedProcedure} from '../src/core.mjs';import {translationIssues} from '../src/translation-quality.mjs';
const wet='Dampen wipers by immersing them repeatedly in a container of DI water and squeezing them while submersed to make sure they are thoroughly wet. It is critical to thoroughly squeeze the water from the wipers before rolling and inserting them into the slit valve and pump port';
const dry='As this is a dry procedure, it is not recommended to follow the normal procedure of using a dampened wiper to clean the ScrubPAD';
const quartz='Step 10: Immerse the quartz window in DI water for 10-15 minutes and then use the';
const tail='HT4512P-10 ScrubPAD to lightly scrub the deposits off the part. Clean the quartz port by folding an HT4536DS-10 ScrubPAD in half and pull it back and forth through the opening. Be sure to clean both the upper and lower surface. Use an HT1700 Swab to remove any loose contamination generated in the scrubbing step';
test('wet/dry directions and exact adjacent quartz procedure are preserved',async()=>{
 for(const [s,p,lines] of [[wet,/去離子水.*完全沾濕.*塞入.*擠出/,[wet]],[dry,/乾式程序.*不建議.*沾濕/,[dry]],[quartz,/10-15 minutes.*使用$/,[quartz,tail]],[tail,/HT4512P-10.*HT4536DS-10.*對折.*來回拉動.*上下表面.*HT1700/,[quartz,tail]]]){
  const ctx={maintenanceContext:true,nativePageLines:lines},r=await renderText(s,new Map(),()=>assert.fail('unexpected model'),ctx);assert.match(r.text,p);assert.deepEqual(translationIssues(s,r.text,true),[]);assert.equal(await verifySavedProcedure(s,r.text,new Map(),ctx),true);
 }
 assert.equal(read(quartz,{next:'incorrect tail'}),null);assert.equal(read(dry.replace('not recommended','recommended'),{}),null);
});
