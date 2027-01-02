import {currentRequiredReadingEquivalent} from '../src/ordinary-visual-completion.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {expandedDamagedGlyphRows} from './native-damaged-ligature-expanded-pins.mjs';
import catalogue from '../src/known-recovered-retained-reading-catalog.json' with {type:'json'};
import pack from '../src/public-draft-result-pack.json' with {type:'json'};
import {printedNumericInvariant} from '../src/printed-literal-policy.mjs';
import {admitsDomainSentence} from '../src/domain-candidate-admission.mjs';
import {conditionScreen,exactBrandOrder} from '../src/whole-source-operational-screen.mjs';
import {projectRequiredTerminology} from '../src/required-chamber-terminology.mjs';
import {parseGlossary} from '../src/core.mjs';
import {defaultTerms} from '../src/glossary.mjs';
const H=x=>createHash('sha256').update(x).digest('hex'),terms=parseGlossary(defaultTerms('fab'));
// Reconstruct only against the already independently established original
// native glyph fingerprint. A missing or changed logical source never
// matches by resemblance; runtime additionally needs a live owner token.
function exactLogicalSource(text,sha){if(!text.includes('\ufffd'))return H(text)===sha?text:null;for(const v of ['ti','ft','fi','fl','tt','ff','ffi','ffl']){const resolved=exactLogicalSource(text.replace('\ufffd',v),sha);if(resolved)return resolved;}return null;}
test('45 exact current reused ordinary readings correspond to already verified damaged logical original pins and pass current semantics',()=>{
 assert.equal(catalogue.records.length,45);assert.equal(catalogue.paintAuthority,false);assert.equal(catalogue.automaticStore,false);const seen=new Set();
 for(const [edition,page,ordinal,originalSHA,logicalSHA,targetSHA,priorTargetSHA]of catalogue.records){
  const k=JSON.stringify([edition,page,ordinal]);assert.ok(!seen.has(k));seen.add(k);
  const old=expandedDamagedGlyphRows.find(x=>x[1]===edition);assert.ok(old?.[2]?.some(r=>JSON.stringify(r)===JSON.stringify([page,ordinal+1,originalSHA,logicalSHA,priorTargetSHA])));
  const line=pack.find(p=>p.rawSHA===edition).body[page-1].lines[ordinal],target=catalogue.targets[targetSHA],logical=exactLogicalSource(line,logicalSHA);
  assert.equal(H(line),originalSHA);assert.ok(logical);assert.equal(exactLogicalSource(line+'x',logicalSHA),null);assert.equal(H(target),targetSHA);assert.ok(!target.includes('\ufffd'));assert.ok(currentRequiredReadingEquivalent(logical,target,projectRequiredTerminology(logical,target,terms),terms));assert.ok(printedNumericInvariant(logical,target).exact&&admitsDomainSentence(logical,target)&&conditionScreen(logical,target)&&exactBrandOrder(logical,target));
 }
});
test('six exactly known adjacent members preserve complete current reading and safety without independent fragment grants',()=>{
 const edition='6b257c08507a149d252142216543f372a3c835b7af2f9fb9fba6625834a596e7';assert.equal(catalogue.groups.length,6);
 for(const [sha,page,first,sourceSHA,targetSHA,priorSHA,members]of catalogue.groups){assert.equal(sha,edition);assert.equal(members[0][0],first);const p=pack.find(p=>p.rawSHA===sha);
  const logical=members.map(([ordinal,rawSHA,logicalSHA])=>{const raw=p.body[page-1].lines[ordinal];assert.equal(H(raw),rawSHA);return exactLogicalSource(raw,logicalSHA);}).join(' '),text=catalogue.targets[targetSHA];
  assert.equal(H(logical),sourceSHA);assert.equal(H(text),targetSHA);assert.ok(currentRequiredReadingEquivalent(logical,text,projectRequiredTerminology(logical,text,terms),terms));assert.ok(printedNumericInvariant(logical,text).exact&&admitsDomainSentence(logical,text)&&conditionScreen(logical,text)&&exactBrandOrder(logical,text));if(page===5&&first===8)assert.match(text,/僅可用於非真空密封表面/);if(page===7)assert.match(text,/氣體盒/);
 }
});
test('eight newly witnessed exact owner sources repair the remaining damaged singleton readings',()=>{
 assert.equal(catalogue.witnessedRecords.length,13);
 for(const [edition,page,ordinal,ownerSHA,rawSHA,logicalSHA,targetSHA,priorSHA] of catalogue.witnessedRecords){
  assert.match(ownerSHA,/^[a-f0-9]{64}$/u);const old=pack.find(p=>p.rawSHA===edition).body[page-1],raw=old.lines[ordinal],logical=exactLogicalSource(raw,logicalSHA),target=catalogue.targets[targetSHA];
  assert.equal(H(raw),rawSHA);assert.ok(logical);assert.equal(H(old.result[ordinal]),priorSHA);assert.equal(H(target),targetSHA);assert.ok(printedNumericInvariant(logical,target).exact&&admitsDomainSentence(logical,target)&&conditionScreen(logical,target)&&exactBrandOrder(logical,target));assert.ok(currentRequiredReadingEquivalent(logical,target,projectRequiredTerminology(logical,target,terms),terms));
  assert.equal(exactLogicalSource(raw+'x',logicalSHA),null);
  if(page===3&&ordinal===12)assert.match(target,/沉積物/);
  if(page===6)assert.match(target,/氣體盒.*800 Grit/);
 }
});
test('exact OXS final wipe corrects load-lock and preserves source conditions and printed identifiers',async()=>{
 const {projectCurrentExactRetainedOperationalCorrection:correct}=await import('../src/current-exact-retained-operational-correction.mjs');
 const row=pack.find(p=>p.rawSHA.startsWith('74e510104')).body[6],source=row.lines[4],old=row.result[4],target=correct(source,old);
 assert.notEqual(target,old);assert.match(target,/裝卸載鎖腔/);assert.match(target,/HT5291K.*GO\/NOGO.*MiraSAT®/);assert.equal(correct(source+'x',old),old);assert.equal(correct(source,old,{userKeys:new Set(['load lock'])}),old);
 assert.ok(printedNumericInvariant(source,target).exact&&admitsDomainSentence(source,target)&&conditionScreen(source,target)&&exactBrandOrder(source,target));
});
test('OXS exact historical correction projects complete current reading while native unresolved remains',async()=>{
 const {projectRetainedDraftAlignmentPage:project}=await import('../src/retained-reading-alignment.mjs');const d=pack.find(x=>x.rawSHA.startsWith('74e510104')),row=d.body[6],out=project({edition:d.rawSHA,page:7,row}),g=out.retainedReadingAlignment?.groups.find(x=>x.indices.includes(4));assert.equal(g?.needsReview,false);assert.equal(out.unresolved[4],true);assert.equal(H(out.result[4]),'b53c2ce3718a4895fd3d0b0ad6a9171ee6a6a5dbaab88a287c7edd05af2c7477');assert.equal(project({edition:d.rawSHA,page:7,row,blocked:(_p,i)=>i===4}).result[4],row.result[4]);
});
test('context-bound Fo14 cost and dry-surface continuation retains exact adjacent source boundaries',()=>{
 const d=pack.find(x=>x.rawSHA.startsWith('6b257')),row=d.body[7];assert.equal(catalogue.contextMembers.length,2);
 for(const [edition,page,i,n,sourceSHA,targetSHA,source,target]of catalogue.contextMembers){assert.equal(edition,d.rawSHA);assert.equal(page,8);assert.equal(row.lines[n],source);assert.equal(row.result[n],target);assert.equal(H(source),sourceSHA);assert.equal(H(target),targetSHA);const rec=catalogue.witnessedRecords.find(x=>x[1]===page&&x[2]===i),fixed=catalogue.targets[rec[6]];if(i===12)assert.match(fixed+target,/逸散排放所衍生的成本。$/u);else assert.match(target+fixed,/使表面潔淨、乾燥。/u);}
});
test('Fo14 exact rough-cleaning note correction projects only actual retained source',async()=>{
 const {projectRetainedDraftAlignmentPage:project}=await import('../src/retained-reading-alignment.mjs');const d=pack.find(x=>x.rawSHA.startsWith('6b257')),r=d.body[2],out=project({edition:d.rawSHA,page:3,row:r});assert.equal(out.retainedReadingAlignment?.groups.find(x=>x.indices.includes(14))?.needsReview,false);assert.equal(H(out.result[14]),'f21213ec5057409e90d399c91cd6b9a611b75d7ad536a1e4d2b36553c8122da6');assert.equal(out.unresolved[14],true);assert.equal(project({edition:d.rawSHA,page:3,row:r,blocked:(_p,i)=>i===14}).result[14],r.result[14]);
});
test('OXS page one exact before/after and vendor survive contextual source binding; no generic label replacement',async()=>{
 const d=pack.find(x=>x.rawSHA.startsWith('74e510104')),row=d.body[0];for(const r of catalogue.intactRecords){const [edition,page,i,sourceSHA,targetSHA,priorSHA]=r;assert.equal(edition,d.rawSHA);assert.equal(page,1);const source=row.lines[i],target=catalogue.targets[targetSHA];assert.equal(H(source),sourceSHA);assert.equal(H(row.result[i]),priorSHA);assert.equal(H(target),targetSHA);assert.ok(printedNumericInvariant(source,target).exact&&conditionScreen(source,target)&&exactBrandOrder(source,target));}
 const r=catalogue.witnessedRecords.find(r=>r[0]===d.rawSHA&&r[1]===1&&r[2]===9);assert.equal(catalogue.targets[r[6]],'清潔後');assert.equal(catalogue.targets[catalogue.intactRecords.find(r=>r[2]===8)[4]],'清潔前');
});
test('Fo14 current exact Gas Box synonym is corrected to approved terminology',async()=>{
 const {projectCurrentExactRetainedOperationalCorrection:q}=await import('../src/current-exact-retained-operational-correction.mjs'),r=pack.find(x=>x.rawSHA.startsWith('6b257')).body[5],target=q(r.lines[8],r.result[8]);assert.match(target,/氣體盒表面/);assert.equal(q(r.lines[8],r.result[8],{userKeys:new Set(['gas box'])}),r.result[8]);assert.ok(printedNumericInvariant(r.lines[8],target).exact&&conditionScreen(r.lines[8],target)&&exactBrandOrder(r.lines[8],target));
});
test('cross-renderer retained source accepts only opaque exact ink/backing channel blends',async()=>{
 const {retainedSourceInkBlend:q}=await import('../src/ordinary-exact-recovered-visual.mjs');const white=[255,255,255,255],ink=[44,46,53],dark=[44,46,53,255],light=[255,255,255];assert.ok(q([153,154,157,255],white,ink));assert.ok(q([44,46,53,255],white,ink));assert.ok(q([145,146,150,255],dark,light));assert.equal(q([153,110,157,255],white,ink),false);assert.equal(q([153,154,157,100],white,ink),false);assert.equal(q([255,255,255,255],white,[250,250,250]),false);
});
test('actual Fo14 p6 owner7 two connected source antialias pixels outside nominal SHOW support retain exact protected conditions',async()=>{
 const {collectRetainedSelectedSourceFringe}=await import('../src/ordinary-exact-recovered-visual.mjs');
 // Actual retained original pixels (source x806–811/y690–696) in
 // the selected owner7 SHOW right edge. No source PDF is rendered here.
 const w=6,h=7,base=new Uint8ClampedArray(w*h*4).fill(255),old=base.slice(),set=(x,y,rgb)=>old.set([...rgb,255],(y*w+x)*4);
 const pixels=[[[165,166,169],[130,132,136],[155,156,160],[252,252,252]],[[44,46,53],[75,77,83],[54,56,63],[241,242,242]],[[101,102,107],[255,255,255],[252,252,252]],[[138,139,143]]];pixels.forEach((row,y)=>row.forEach((rgb,x)=>set(x,y+3,rgb)));
 const supports=[[0,0,3,7]],selected=[];for(let y=0;y<h;y++)for(let x=0;x<3;x++){const k=(y*w+x)*4;if(old[k]!==255)selected.push([k,k]);}
 const args={width:w,height:h,scope:[0,0,w,h],supports,other:[],old,clean:base,host:old.slice(),backing:[255,255,255,255],ink:[44,46,53],selected,protectedAt:()=>false};
 const fringe=collectRetainedSelectedSourceFringe(args);assert.deepEqual(fringe,{deltas:[[(3*w+3)*4,(3*w+3)*4],[(4*w+3)*4,(4*w+3)*4]],supports:[[3,3,4,4],[3,4,4,5]]});
 const changed=old.slice();changed[(3*w+3)*4]=0;assert.equal(collectRetainedSelectedSourceFringe({...args,host:changed}),null);
 const wrong=base.slice();wrong[(3*w+3)*4]=252;assert.equal(collectRetainedSelectedSourceFringe({...args,clean:wrong}),null);
 // A protected adjacent source remains outside the selected delta.
 const protectedResult=collectRetainedSelectedSourceFringe({...args,protectedAt:(x,y)=>x===3&&y===3});assert.ok(protectedResult);assert.deepEqual(protectedResult.deltas,[[(4*w+3)*4,(4*w+3)*4]]);
 const foreign=old.slice();foreign.set([44,46,53,255],(1*w+5)*4);assert.equal(collectRetainedSelectedSourceFringe({...args,old:foreign,host:foreign}),null,'disconnected foreign ink is not selected');
});
