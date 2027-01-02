import test from 'node:test';
import assert from 'node:assert/strict';
import {readProtectedOperationalRelation as read} from '../src/protected-operational-relations.mjs';
import {readApprovedDomainRelation} from '../src/approved-domain-relations.mjs';
import {renderText,verifySavedProcedure,verifyAutomaticRelation} from '../src/core.mjs';

// Synthetic complete role forms. Exact fixed originals are tested separately
// using edition/source/target fingerprints, not embedded here.
const coral='Before using the system, you must first RESERVE THE SYSTEM in CORAL. Before using the system, you must use the ENGAGE THE MACHINE in CORAL.';
const scrub='Using the same method described above, continue to scrub the remaining areas of HDP dome (See Fig 22).';
const bypass='42. If the cleaning process is complete, set the scrubber to BYPASS.';
const program='32. In System>Control System load MAINT CLEAN and run it.';
const rps='Before cleaning the RPS unit: Carefully remove the whole RPS unit from the equipment, dismantle the gas inlet, power cable, signal cable and manifold. Place the whole RPS unit on the PM trolley.';
const resist=[
 'Successful stepper processing needs practice.',
 'It is recommended that operators begin use with assistance from an experienced CNF user or group member.',
 'Tool operation is usually not a major problem, even for beginners, but evaluating results and making corrections to the process can be.',
 'Consistent resist processing must be done to control the photolithographic results.'
].join(' ');
const cases=[
 [coral,['Inspect the process chamber.',coral,'Handle the wafers only after the reservation.'],['CORAL','RESERVE THE SYSTEM','ENGAGE THE MACHINE','必須先','也必須']],
 [scrub,['Step 20:',scrub,'Step 21:'],['刷洗','HDP','22']],
 [bypass,['41. Inspect the wafer controller.',bypass,'43. Record the status.'],['42','已完成','BYPASS','旁通']],
 [program,['31. Inspect the system.',program,'33. Return wafers through the Control Handler.'],['32','System>Control System','MAINT CLEAN','載入','執行']],
 [rps,['Step 3:',rps,'Step 4:'],['RPS','氣體入口','電源線','訊號線','歧管','PM trolley']],
 [resist,['Practice Guidance',resist,'Use metrology for exposure results.'],['光阻','CNF','建議','必須','光微影']]
];
test('complete protected roles use current actual renderText without provider or automatic scope',async()=>{
 let modelCalls=0;
 for(const [source,lines,witnesses] of cases){
  const target=read(source,lines);assert.ok(target);
  for(const witness of witnesses)assert.ok(target.includes(witness),witness);
  assert.equal(readApprovedDomainRelation(source,lines),target);
  const ctx={nativePageLines:lines,maintenanceContext:true};
  const r=await renderText(source,new Map(),()=>{modelCalls++;throw Error('no model')},ctx);
  assert.equal(r.text,target);assert.equal(r.verifiedProcedure,true);assert.ok(await verifySavedProcedure(source,target,new Map(),ctx));
  assert.equal(await verifySavedProcedure(source,target+'錯誤',new Map(),ctx),false);
  assert.equal(await verifyAutomaticRelation(source,target,new Map(),{...ctx,documentScope:'fab:verified-synthetic'}),false);
  const getter=lines.slice();Object.defineProperty(getter,'0',{get(){throw Error('must not invoke');}});
  assert.equal(read(source,getter),null);
  assert.equal(read(source,lines.map(x=>x===source?' '+source:x)),null);
  assert.equal(read(source,[...lines,source]),null);
  assert.equal(read(source,[]),null);
  assert.equal(read(source,['Unrelated text.',source,'Unrelated text.']),null);
 }
 assert.equal(modelCalls,0);
 assert.ok(read(coral,cases[0][1]).indexOf('RESERVE THE SYSTEM')<read(coral,cases[0][1]).indexOf('ENGAGE THE MACHINE'));
 assert.ok(read(rps,cases[4][1]).indexOf('歧管')<read(rps,cases[4][1]).indexOf('PM trolley'));
 assert.ok(read(program,cases[3][1]).indexOf('載入')<read(program,cases[3][1]).indexOf('執行'));
});
test('protected whole-role grammar refuses wrong proper name/negation/order/conditions/objects/part list',()=>{
 const mutate=(i,changes)=>{const [original,lines]=cases[i];for(const candidate of changes){
  assert.notEqual(candidate,original);assert.equal(read(candidate,lines.map(s=>s===original?candidate:s)),null);
 }};
 mutate(0,[coral.replaceAll('CORAL','coral'),coral.replace('must first','may'),coral.replace('RESERVE THE SYSTEM','ENGAGE THE MACHINE'),coral.replace('ENGAGE THE MACHINE','RESERVE THE SYSTEM'),coral+' Do not engage.']);
 mutate(1,[scrub.replace('scrub','wipe'),scrub.replace('scrub','clean'),scrub.replace('HDP dome','unknown surface'),scrub+' with IPA',scrub.replace('22','-22')]);
 mutate(2,[bypass.replace('complete','not complete'),bypass.replace('BYPASS','NORMAL'),bypass.replace('scrubber','pump'),bypass+' Then energize it.']);
 mutate(3,[program.replace('System>Control System','System>Other'),program.replace('MAINT CLEAN','MAINT CLEAN2'),program.replace('load','run'),program.replace('and run it',''),program+' and then reload.']);
 mutate(4,[rps.replace('power cable, ',''),rps.replace('signal cable','sensor'),rps.replace(' and manifold',''),rps.replace(' Place the whole RPS unit on the PM trolley.',''),rps.replace('equipment','chemical bath'),rps+' Energize the equipment.']);
 mutate(5,[resist.replace('stepper processing','electrical testing'),resist.replace('resist processing','resistance processing'),resist.replace('must be done','may be done'),resist.replace('photolithographic results','electrical results'),resist.replace('CNF','unknown'),resist.replace(' but evaluating results and making corrections to the process can be.','.'),resist+' Use a new recipe.']);
 assert.equal(read(bypass,['40. Inspect the wafer controller.',bypass,'43. Record the status.']),null);
 assert.equal(read(program,['31. Inspect system.',program,'35. Return wafers.']),null);
 assert.equal(read(rps,['Step 2:',rps,'Step 4:']),null);
 assert.equal(read(resist,['Random heading',resist,'Use metrology.']),null);
});
test('scrub source ending a native page requires the real neighboring disclaimer, not a guessed continuation',()=>{
 const lines=['Earlier heading','Step 20:',scrub];
 assert.equal(read(scrub,lines),null);
 assert.equal(read(scrub,lines,{nativeAdjacentPageLines:{next:['Unrelated text.']}}),null);
 const next={page:4,lines:['This Document For Reference Only','Another heading']};
 const ctx={sourcePage:3,nativeAdjacentPageLines:{next}};
 const x=read(scrub,lines,ctx);
 for(const bad of [{...ctx,sourcePage:undefined},{...ctx,sourcePage:5},{...ctx,sourcePage:0},{...ctx,sourcePage:'3'},...[[...next.lines],{...next,page:5},{...next,page:'4'},{...next,lines:[,next.lines[1]]},{...next,lines:[...next.lines],foreign:true},{page:4,get lines(){throw Error('getter');}},{get page(){throw Error('getter');},lines:next.lines}].map(next=>({sourcePage:3,nativeAdjacentPageLines:{next}}))])assert.equal(read(scrub,lines,bad),null);
 assert.ok(x?.includes('刷洗'));
});

test('protected operational source fixture selects only exact current parser page variants without changing source, target, boxes or adjacent role',async()=>{
 const {protectedOperationalFixtureSpecs:specs,exactProtectedOperationalFixtureShape:shape}=await import('./protected-operational-relations-fixture.mjs');
 const {default:packs}=await import('../src/public-draft-result-pack.json',{with:{type:'json'}}),{createHash}=await import('node:crypto');
 const H=x=>createHash('sha256').update(x).digest('hex'),J=x=>H(JSON.stringify(x));let migrated=0;
 for(const spec of specs){
  const [id,edition,n,oldOrdinal,sourceSHA,targetSHA,,boxSHA,previousSHA,nextSHA]=spec,p=packs.find(x=>x.id===id);
  assert.equal(p.rawSHA,edition);const u=p.nativeSkeleton[n-1].units,lines=u.map(x=>x.orig),ordinal=shape(spec,lines);
  assert.ok(ordinal);if(ordinal!==oldOrdinal)migrated++;const i=ordinal-1;
  assert.equal(H(lines[i]),sourceSHA);assert.equal(H(p.body[n-1].result[i]),targetSHA);assert.equal(J(u[i].boxes.map(b=>[b.x,b.y,b.w,b.h])),boxSHA);
  assert.equal(H(i?lines[i-1]:p.nativeSkeleton[n-2].units.at(-1).orig),previousSHA);
  assert.equal(H(i+1<lines.length?lines[i+1]:p.nativeSkeleton[n].units[0].orig),nextSHA);
  assert.equal(shape(spec,[...lines,'foreign current source']),null);
 }
 assert.equal(migrated,3);
});

test('seven exact retained original operational roles prefer the approved current source target without claiming generic verification',async()=>{
 const {protectedOperationalFixtureSpecs:specs,verifyProtectedOperationalCurrentTarget:verify}=await import('./protected-operational-relations-fixture.mjs');
 const {default:packs}=await import('../src/public-draft-result-pack.json',{with:{type:'json'}}),{createHash}=await import('node:crypto');
 const {parseGlossary}=await import('../src/core.mjs'),{defaultTerms}=await import('../src/glossary.mjs'),{maintenanceContext}=await import('../src/translation-quality.mjs');
 const H=x=>createHash('sha256').update(x).digest('hex');let successors=0;
 for(const spec of specs){const [id,edition,page,,sourceSHA,targetSHA]=spec,d=packs.find(x=>x.id===id),lines=d.nativeSkeleton[page-1].units.map(u=>u.orig),source=lines.find(s=>H(s)===sourceSHA),near=n=>d.nativeSkeleton[n-1]?{page:n,lines:d.nativeSkeleton[n-1].units.map(u=>u.orig)}:null,ctx={documentDigest:edition,sourcePage:page,nativePageLines:lines,nativeAdjacentPageLines:{prev:near(page-1),next:near(page+1)},maintenanceContext:maintenanceContext(lines)};assert.ok(source);
  const target=await verify(spec,source,lines,ctx,parseGlossary(defaultTerms('fab')),()=>assert.fail('unneeded provider'));if(target!==targetSHA)successors++;
 }
 assert.equal(successors,1);
});
