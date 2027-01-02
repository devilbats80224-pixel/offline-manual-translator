import test from 'node:test';
import assert from 'node:assert/strict';
import recovered from '../src/recovered-reviewed-preview-data.mjs';
import catalogue from '../src/public-local-native-group-reading.json' with {type:'json'};
import sources from '../src/current-photo-source-reading-a1-third.json' with {type:'json'};
import {boundedSourceSHA256 as sha} from '../src/bounded-source-sha.mjs';
import {extractNativePdfPageText} from '../src/native-page-text.mjs';
import {bindNativeItemOwnershipDocument} from '../src/native-item-ownership.mjs';
import {nativeRaisedDegreeGroups} from '../src/native-raised-degree-groups.mjs';
import {currentOrdinaryCompleteSupplementGroups,captureOrdinarySupplementVisualBody} from '../src/ordinary-complete-supplement-source.mjs';
import {ordinaryVisualPageComplete} from '../src/ordinary-visual-completion.mjs';
const edition='c044b568e506cb860df010c9dc283fcc44587e9f0a73510e56ed851748ec69fe';
const archived=recovered.find(x=>x.edition===edition&&x.page===2),closure=archived.redundantRaisedCelsiusClosure,sourceRecord=sources.entries.find(x=>x.edition===edition&&x.page===2);
const source=closure.sourceRows[0],target=archived.rows.find(r=>r.memberOrdinals?.join(',')==='7,8').translation,fragment='將蝕刻腔室加熱器設定降至 35 至 40 degrees C。';
const view={rotation:0,width:612,height:792,transform:[1,0,0,-1,0,6599.11],viewBox:[0,5807.11,612,6599.11]};
function other(i,y){return {str:'IPA',dir:'ltr',transform:[12,0,0,12,10+(i%2)*60,y],width:18,height:12,fontName:'f1',hasEOL:true};}
async function fixture(change=()=>{}){
 // Current selected raw glyph geometry is the exact independently retained
 // original source proof. Other rows are synthetic non-overlapping scaffolding,
 // no original PDF or renderer is opened and no physical claim is produced.
 const raw={items:[...Array.from({length:7},(_,i)=>other(i+1,6570-i*20)),...structuredClone(closure.rawRuns),structuredClone(closure.nextRawRun),other(9,6370)]};change(raw.items);
 const {section}=await extractNativePdfPageText({pg:{rotate:0},raw,view,p:2,OPS:{}});
 const sections=Array.from({length:6},(_,i)=>({p:i+1}));sections[1]=section;
 const doc={fileDigest:edition,sections,renderComparison(){},nativeSourceItemAt:bindNativeItemOwnershipDocument(sections,edition)};
 const body={lines:section.units.map(u=>u.orig),result:section.units.map(u=>u.orig),unresolved:section.units.map(()=>false)};
 assert.deepEqual(body.lines.slice(7,9),[source,'o']);body.result[7]=fragment;body.unresolved[8]=true;section.units[7].put(fragment);
 const args={doc,section,body,terms:new Map(),current:()=>true};return {args,raw,section,body,doc};
}
test('redundant current raised source mark is admitted only as one exact reviewed complete temperature owner',async()=>{
 assert.equal(sha(JSON.stringify(sourceRecord)),archived.sourceReviewSHA);assert.equal(sha(JSON.stringify(closure)),sourceRecord.sourceReviewEvidence.redundantRaisedCelsiusClosureSHA);
 assert.equal(target,'將蝕刻腔室加熱器設定降至 35 至 40 °C。');
 const pin=catalogue.groups.find(g=>g.edition===edition&&g.page===2&&g.ordinals.join(',')==='7,8');assert.equal(pin.sourceReviewSHA,archived.sourceReviewSHA);assert.deepEqual(pin.sourceSHA,closure.sourceRows.map(sha));assert.deepEqual(pin.targetLines,[target]);assert.deepEqual(pin.priorTargetSHA,[archived.body.result[7],archived.body.result[8]].map(sha));assert.deepEqual(pin.raisedCelsius.actualFragmentTargetSHA,[fragment,'o'].map(sha));
 const x=await fixture(),{args,section,body}=x;
 assert.equal(nativeRaisedDegreeGroups(section)[0]?.role,'redundant-raised-celsius-mark');
 const groups=currentOrdinaryCompleteSupplementGroups(args),g=groups.find(g=>g.ordinals.join(',')==='7,8');assert.ok(g?.current());assert.equal(g.source,source+' o');assert.equal(g.target,target);assert.equal(g.requiredWholeReading,true);assert.equal(g.localVisualOnly,true);
 assert.equal(captureOrdinarySupplementVisualBody({...args,rows:[],preparedGroups:groups}),null,'no physical row, no projection');
 const rows=[{rowId:7,memberOrdinals:[7,8],source:g.source,translation:g.target,boxes:[[100,240,430,269]]}];
 const projected=captureOrdinarySupplementVisualBody({...args,rows,preparedGroups:groups});assert.ok(projected?.current());assert.equal(projected.effective.result[7],target);assert.equal(projected.effective.result[8],'');assert.equal(projected.effective.unresolved[8],false);
 assert.equal(body.result[7],fragment);assert.equal(body.result[8],'o');assert.equal(body.unresolved[8],true);
 assert.equal(captureOrdinarySupplementVisualBody({...args,rows:[{...rows[0],translation:target.replace('40','41')}],preparedGroups:groups}),null);
 assert.equal(captureOrdinarySupplementVisualBody({...args,rows:[{...rows[0],memberOrdinals:[7]}],preparedGroups:groups}),null);
 assert.equal(currentOrdinaryCompleteSupplementGroups({...args,blocked:u=>u===section.units[8]}).length,0);
 const terms=new Map([['chamber','other']]);terms.userKeys=new Set(['chamber']);assert.equal(currentOrdinaryCompleteSupplementGroups({...args,terms}).length,0);
 x.raw.items[8].transform[5]+=1;assert.equal(g.current(),false);assert.equal(projected.current(),false);x.raw.items[8].transform[5]-=1;assert.equal(g.current(),false);
});
test('actual-shaped redundant whole role quality uses normalized temperature only when full captured owner has correct target',async()=>{
 const x=await fixture(),g=currentOrdinaryCompleteSupplementGroups(x.args).find(g=>g.ordinals.join(',')==='7,8');assert.ok(g);
 const groupRow={rowId:7,memberOrdinals:[7,8],source:g.source,translation:g.target,boxes:[[100,240,430,269]]};
 const body=captureOrdinarySupplementVisualBody({...x.args,rows:[groupRow]}).effective;
 const frame={page:2,sourceSHA:edition,rows:[...body.lines.flatMap((s,i)=>i===7||i===8?[]:[{rowId:i,source:s,translation:s,boxes:[[10,10+i*12,30,20+i*12]]}]),groupRow],layout:[],overflow:[],current:()=>true};
 const image={lines:[],result:[]};assert.equal(ordinaryVisualPageComplete(frame,body,image,x.section),true);
 for(const wrong of [target.replace('40','41'),target.replace('°C','°F'),target.replace('°C','')]){const b={...body,result:body.result.map((v,i)=>i===7?wrong:v)},f={...frame,rows:frame.rows.map(r=>r.rowId===7?{...r,translation:wrong}:r)};assert.equal(ordinaryVisualPageComplete(f,b,image,x.section),false);}
 assert.equal(ordinaryVisualPageComplete(frame,body,image,{...x.section}),false);
});
