import test from 'node:test';import assert from 'node:assert/strict';
import {renderText,verifySavedProcedure} from '../src/core.mjs';
import {readApprovedDomainRelation} from '../src/approved-domain-relations.mjs';
import {translationIssues} from '../src/translation-quality.mjs';
const no=()=>assert.fail('verified source safety called model');
async function verified(s,lines,p){
 const ctx={nativePageLines:lines,maintenanceContext:true};
 const r=await renderText(s,new Map(),no,ctx);
 assert.match(r.text,p);assert.deepEqual(translationIssues(s,r.text,true),[]);
 assert.equal(await verifySavedProcedure(s,r.text,new Map(),ctx),true);return r.text;
}
test('actual ASML operating safety restrictions and numeric values remain exact',async()=>{
 for(const[s,p]of [
 ['5.1.2 Mechanical Hazards - The ASML stepper has mechanical hazards. Do not operate with open covers and do not open any covers during operation.',/不得操作.*不得開啟/u],
 ['No polyimide or SU8 may be processed in this tool.',/禁止.*聚醯亞胺.*SU8/u],
 ['8.3.6 Ensure that the Lens Temperature is 22.01C (+/- 0.02C).',/22\.01C.*0\.02C/u],
 ['8.4.7 Strip the photoresist.',/光阻/u],
 ])await verified(s,[s],p);
 const a='5.1.1 Ultraviolet Light - The ASML uses ultraviolet light as well as lasers, and should',b='only be operated with all of the covers closed. Safety glasses should be worn at all',c='times.';
 await verified(a,[a,b,c],/紫外光.*雷射/u);await verified(b,[a,b,c],/僅限.*均關閉/u);await verified(c,[a,b,c],/全程.*護目鏡/u);
 assert.equal(readApprovedDomainRelation(b,[a,b,'wrong']),null);
});
test('actual P5000 source preserves 390 degree burn, pump-down before lamps, and deposition maximum',async()=>{
 const a=['5.1.4 Burn – Wafers are processed at 390','o','C. Interior surfaces of tool may be hot.'];
 await verified(a[0],a,/390$/u);await verified(a[1],a,/^°$/u);await verified(a[2],a,/^C.*很燙/u);
 const p='5.1.5 Chamber Pump Down - Make sure that chamber is pumped down before turning on',q='the lamps.';
 await verified(p,[p,q],/抽真空後才可開啟/u);await verified(q,[p,q],/^燈管。$/u);
 assert.equal(readApprovedDomainRelation(p,[p,'different component.']),null);
 const s='The maximum deposition in a single run is 1um. For depositions greater than 1um, the wafer must be removed for a chamber clean after every 1um of deposition.';
 const out=await verified(s,[s],/最大沉積厚度.*1um.*超過.*1um.*每沉積.*1um.*必須取出晶圓/u);
 assert.ok(translationIssues(s,out.replace('1um','2um'),true).includes('number-mismatch'));
});
