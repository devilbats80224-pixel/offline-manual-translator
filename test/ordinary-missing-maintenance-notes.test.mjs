import test from 'node:test';import assert from 'node:assert/strict';
import packs from '../src/public-draft-result-pack.json' with {type:'json'};
import {renderText,parseGlossary,verifySavedProcedure} from '../src/core.mjs';
import {defaultTerms} from '../src/glossary.mjs';
import {readPublisherFinalWipeRelation} from '../src/publisher-final-wipe-relations.mjs';
import {readVerifiedMaintenanceLiteral} from '../src/verified-maintenance-literals.mjs';
import {printedNumericInvariant} from '../src/printed-literal-policy.mjs';
import {conditionScreen,exactBrandOrder} from '../src/whole-source-operational-screen.mjs';
const terms=parseGlossary(defaultTerms('fab')),byId=id=>packs.find(p=>p.id===id);
test('actual Fo07 missing maintenance notes reuse genuinely complete deterministic reading without inference',async()=>{
 for(const [page,i] of [[7,4],[8,6]]){const b=byId('foamtec-07').body[page-1],s=b.lines[i],ctx={maintenanceContext:true,nativePageLines:b.lines,sourceOrdinal:i};const a=await renderText(s,terms,()=>assert.fail('deterministic note'),ctx); assert.ok(a?.verifiedProcedure&&!a.review);assert.ok(printedNumericInvariant(s,a.text).exact&&conditionScreen(s,a.text)&&exactBrandOrder(s,a.text));assert.ok(await verifySavedProcedure(s,a.text,terms,ctx));assert.ok(readVerifiedMaintenanceLiteral(s,{maintenanceContext:true}));assert.equal(readVerifiedMaintenanceLiteral(s,{}),null);}
 const p=byId('foamtec-07');assert.equal(readVerifiedMaintenanceLiteral(p.body[6].lines[4].replace('BELOW HEATER','ABOVE HEATER'),{maintenanceContext:true}),null);
 assert.equal(readVerifiedMaintenanceLiteral(p.body[7].lines[6].replace('NOT TO ABSORB','TO ABSORB'),{maintenanceContext:true}),null);
});
test('actual Fo23 important comparative recovery note requires complete exact adjacent source pair and figure boundary',async()=>{
 const b=byId('foamtec-23').body[4],a=b.lines[9],z=b.lines[10],near=b.lines.slice(8,12),ctx={near};
 const x=readPublisherFinalWipeRelation(a,ctx,{dependentOnly:true}),y=readPublisherFinalWipeRelation(z,ctx,{dependentOnly:true});assert.ok(x&&y);assert.match(x,/豐美國際擦拭程序/);assert.match(y,/比任何一般廠內擦拭布更多的沉積物/);assert.ok(exactBrandOrder(a,x));
 for(const [i,t] of [[9,x],[10,y]]){const source=b.lines[i],context={maintenanceContext:true,nativePageLines:b.lines,sourceOrdinal:i},draft=await renderText(source,terms,()=>assert.fail('already exact contextual role'),context);assert.equal(draft.text,t);assert.ok(draft.verifiedProcedure&&!draft.review&&printedNumericInvariant(source,t).exact&&conditionScreen(source,t)&&await verifySavedProcedure(source,t,terms,context));}
 for(const invalid of [[near[0],a,near[3]],[near[0],a,z.replace('MORE','LESS').replace('THAN','BELOW'),near[3]],['NOTE:',a,z,near[3]],[near[0],a,z,'Unknown']])assert.equal(readPublisherFinalWipeRelation(a,{near:invalid},{dependentOnly:true}),null);
});
