import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import packs from '../src/public-draft-result-pack.json' with {type:'json'};
import {readNativePositiveRelationIR,nativePositiveRelationWitness,readNativePositiveRelationWitness} from '../src/trained-mozilla-positive-relation-ir.mjs';
import {readApprovedDomainRelation} from '../src/approved-domain-relations.mjs';
import {trainedMozillaNativeScope} from '../src/trained-mozilla-product-authority.mjs';
const H=s=>createHash('sha256').update(s).digest('hex');
const publisher=['abrasive-operation','cleanroom-practice','coater-cleaning','cross-page','equipment-ui','extended-cleaning','figure-caption','final-wipe','liquid-warning','lithography-safety','pad-cleaning','pm-summary','prep','profilometer-ui','repeat','residue-tool','short-labels','structural','vat-maintenance','wipe-operation'];
const protectedFamilies=['conditioned-control-state','ordered-program-actions','required-reservation-controls','continued-scrub-operation','rps-preparation-sequence','lithography-practice-relations'];
const scope={kind:'verified-semiconductor-profile',profile:'fab'};
test('all observed existing publisher and protected positive relation families preserve exact current source authority across all current public native rows',()=>{
 const families=new Set(),genericFamilies=new Set();let compared=0,canonical=0;for(const doc of packs){const pages=doc.nativeSkeleton.map(p=>p.units.map(x=>x.orig));for(let i=0;i<pages.length;i++){const lines=pages[i],context={documentDigest:doc.rawSHA,sourcePage:i+1,nativeAdjacentPageLines:{...(i?{prev:{page:i,lines:pages[i-1]}}:{}),...(i+1<pages.length?{next:{page:i+2,lines:pages[i+1]}}:{})}};
 for(const source of lines){const generic=readNativePositiveRelationIR(source,lines,{sourcePage:i+1,nativeAdjacentPageLines:context.nativeAdjacentPageLines});if(generic)genericFamilies.add(generic.kind);const relation=readNativePositiveRelationIR(source,lines,context);if(!relation)continue;families.add(relation.kind);if(relation.kind==='current-approved-source')canonical++;assert.equal(relation.target,readApprovedDomainRelation(source,lines,context));const witness=nativePositiveRelationWitness(source,lines,context);assert.ok(witness);assert.equal(witness.sourceSHA,H(source));assert.equal(readNativePositiveRelationWitness(source,witness,scope)?.target,relation.target);assert.equal(readNativePositiveRelationWitness(source,{...witness,sourceSHA:'0'.repeat(64)},scope),null);compared++;}}}
 for(const family of [...publisher,...protectedFamilies,'verified-maintenance-heading','interleaved-supply-role','cassette-transfer-inline'])assert.ok(families.has(family)||genericFamilies.has(family),family);assert.ok(compared>0);assert.ok(canonical>0,'current exact authority is independently represented rather than reintroducing old alternatives');
});
test('novel verified publisher grammar and negative action/condition/negation use same original verifier, not guessed targets',()=>{
 const cases=[
 ['liquid-warning','If the baffle and ceramic rings need to be cleaned in place, the following procedure should be used.','If the baffle and ceramic rings do not need to be cleaned in place, the following procedure should be used.'],
 ['coater-cleaning','Carefully remove Coater Nozzles and place over folded HT1234 MiraWIPE and carefully rinse Nozzle Head with acetone. Repeat for each nozzle in Coater assembly','Carefully remove Coater Nozzles and place over folded HT1234 MiraWIPE and carefully rinse Nozzle Head with water. Repeat for each nozzle in Coater assembly'],
 ['liquid-warning','May need to use 640 Grit Diamond ScrubPAD to remove excess clean room tape from the edges of the process chamber.','Must use 640 Grit Diamond ScrubPAD to remove excess clean room tape from the edges of the process chamber.']
 ];
 for(const [kind,source,changed] of cases){const lines=['Process chamber maintenance',source,'Next maintenance step'],context={documentScope:'fab:verified-synthetic-development',nativePageLines:lines,sourcePage:1};const r=readNativePositiveRelationIR(source,lines);assert.equal(r?.kind,kind);const s=trainedMozillaNativeScope(source,{area:'body',source:{orig:source,text:source},context});assert.equal(s.protectedRelationWitness.kind,kind);assert.equal(readNativePositiveRelationWitness(source,s.protectedRelationWitness,s).target,r.target);const own=trainedMozillaNativeScope(source,{area:'body',source:{orig:source,text:source},context:{nativePageLines:lines}});assert.equal(own.kind,'verified-source-positive-relation');assert.equal(own.profile,null);assert.equal(readNativePositiveRelationWitness(source,own.protectedRelationWitness,own).target,r.target);
 const negativeLines=lines.map(x=>x===source?changed:x);assert.equal(readNativePositiveRelationIR(changed,negativeLines),null);assert.equal(readNativePositiveRelationWitness(changed,s.protectedRelationWitness,s),null);}
});

test('missing linked cassette action source cannot become closed positive relation, physical degree remains separate',()=>{
 const source='6.5.1 Lift the cover on the output cassette and remove the wafers. Do not remove a carrier',next='that is not fully raised.',lines=['Wafer handling',source,next];const r=readNativePositiveRelationIR(source,lines);assert.equal(r?.kind,'cassette-transfer-inline');assert.match(r.target,/不得取出/u);assert.equal(readNativePositiveRelationIR(source,[lines[0],source,'that is fully raised.']),null);assert.equal(readNativePositiveRelationIR('o',['390','o','C']),null);
});

test('same source and relation family with a valid but differently approved neighboring context cannot cross owners',()=>{
 const source='6.2.3.3 Set the parameters according to feature size/depth. See Table 1, Default Recipe',get=(id,page)=>{const p=packs.find(x=>x.id===id),lines=p.nativeSkeleton[page-1].units.map(x=>x.orig),context={documentDigest:p.rawSHA,sourcePage:page};return nativePositiveRelationWitness(source,lines,context);};
 const a=get('kla-tencor-utah',3),b=get('kla-arizona-p15',4);assert.ok(a&&b);assert.equal(a.kind,b.kind);assert.equal(a.sourceSHA,b.sourceSHA);assert.notEqual(a.targetSHA,b.targetSHA);assert.notEqual(a.contextSHA,b.contextSHA);
 assert.ok(readNativePositiveRelationWitness(source,a,scope));assert.ok(readNativePositiveRelationWitness(source,b,scope));
 assert.equal(readNativePositiveRelationWitness(source,{...a,lines:b.lines,context:b.context},scope),null);
 assert.equal(readNativePositiveRelationWitness(source,{...a,lines:b.lines,context:b.context,contextSHA:b.contextSHA},scope),null);
});

import {createTrainedMozillaNativeSession} from '../src/trained-mozilla-native-session.mjs';
test('verified split final-wipe canonical layout space is not an artificial native target vocabulary failure',async()=>{
 const doc=packs.find(x=>x.id==='foamtec-01'),page=7,lines=doc.nativeSkeleton[page-1].units.map(x=>x.orig),source=lines.find(x=>H(x)==='4be39350f8c552a26e35f9adfdf4c3181ba6cf77cc0f758753741c6ea59309a0'),context={documentDigest:doc.rawSHA,sourcePage:page,nativePageLines:lines};
 assert.equal(readNativePositiveRelationIR(source,lines,context),null,'current original source fragment is held, not an approved native alternative');
 const grammarContext={nativePageLines:lines,sourcePage:page},relation=readNativePositiveRelationIR(source,lines,grammarContext);assert.equal(H(relation.target),'b14831f39bb4b1bb6a69422d6af7f873c2c31213147499c3ed7b64b4ae729bad');assert.ok(relation.target.endsWith(' '));
 const scope=trainedMozillaNativeScope(source,{area:'body',source:{text:source,orig:source},context:grammarContext}),surface=relation.target.normalize('NFKC').replace(/\s+/gu,' ').trim();assert.equal(scope.protectedRelationWitness.targetSHA,H(relation.target));let calls=0;
 const index={schema:'trained-mozilla-product-native-ref-index-v1',negativeChoicesEncoded:0,final35Unused:true,sourceCorpusSHA:'existing',directExactSourceMap:{},standaloneApprovedTermContextActions:[],v16ContextualPositiveActions:[],v16EscContextWitnesses:[]};
 const model={encodeNativeSourceSpans:()=>({ids:[4],spans:[{id:4,start:0,end:new TextEncoder().encode(source).length}]}),encodeNativeTarget:t=>t===surface?[7,8]:[],decodeNativeTarget:ids=>ids[0]===7&&ids[1]===8?surface:'',translateNativeSourceActions(s,p){calls++;assert.deepEqual(s,[source]);assert.deepEqual(p[0].slots[0].targetTokenVariants,[[7,8]]);return [{complete:true,candidateCoverage:true,targetIds:[7,8,0],neuralSteps:3,traces:[{actionIndex:0,begin:0,end:2}]}]}};
 const result=await createTrainedMozillaNativeSession({model,index,ordinary:()=>{throw Error('wrong fallback')}}).translate(source,scope);
 assert.equal(result.text,relation.target);assert.equal(result.completedPositiveRelation,true);assert.equal(calls,1);
});
