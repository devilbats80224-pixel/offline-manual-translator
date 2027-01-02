// Source decision only; no model generation, no browser, no original reparse.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {join} from 'node:path';
import {createTrainedMozillaProductSelection} from '../src/trained-mozilla-action-selection.mjs';
import {readAcceptedPageAssociation,readPositiveApprovedSense} from '../src/reviewed-accepted-page-associations.mjs';
import {currentFo13FigureWholeSource} from '../src/current-fo13-figure-source.mjs';
import {matchApprovedGroupExtents} from '../src/approved-native-group-source.mjs';
const [r13,output,python,encoder,vocab]=process.argv.slice(2);
const read=path=>JSON.parse(readFileSync(path)),H=x=>createHash('sha256').update(x).digest('hex');
const priorFile=join(r13,'mozilla-native-index-r13.json'),stageFile=join(output,'mozilla-native-index-fo13-whole-draft.json'),delta=read(join(output,'qualified-fo13-whole-native-action-delta.json')),old=read(priorFile),next=read(stageFile);
assert.equal(H(readFileSync(priorFile)),delta.priorNativeIndexSHA);assert.equal(H(readFileSync(stageFile)),delta.stagedNativeIndexSHA);
const doc=read(new URL('../src/public-draft-result-pack.json',import.meta.url)).find(x=>x.id==='foamtec-13'),body=doc.body[2],edition=doc.rawSHA,scope=(role,evidenceSHA,page=3)=>({kind:'verified-source-origin',edition,page,role,evidenceSHA,profile:'fab'});
function native(source){
 const encoded=JSON.parse(execFileSync(python,['-c',`import sentencepiece as sp,json,sys
p=sp.SentencePieceProcessor(model_file=sys.argv[1]);s=sys.stdin.read();r=p.encode(s,return_type='proto')
print(json.dumps({'ids':[x.id for x in r.pieces],'spans':[{'id':x.id,'start':len(s[:x.begin].encode()),'end':len(s[:x.end].encode())} for x in r.pieces]}))`,vocab],{input:source,encoding:'utf8'}));
 const actual=execFileSync(encoder,[vocab],{input:source+'\n',encoding:'utf8'}).trim().split(/\s+/u).map(Number);assert.equal(actual.at(-1),0);assert.deepEqual(encoded.ids,actual.slice(0,-1),'native C++ ids and independently encoded source spans must coincide');
 return encoded;
}
const prior=createTrainedMozillaProductSelection(old),updated=createTrainedMozillaProductSelection(next),known=[];
const original=read(join(r13,'reviewed-accepted-page-associations.json'));
for(const [member,ordinal] of [[11,434],[12,435]]){
 const source=body.lines[member],historical=original.pairs[ordinal],o=historical.origins[0];assert.equal(H(source),historical.sourceSHA);
 assert.equal(readAcceptedPageAssociation({edition,page:3,kind:'body',source}),null);
 const hostHeld=readPositiveApprovedSense(source,{edition,page:3,kind:'body'});assert.equal(hostHeld?.status,'approved-scope-required');assert.equal(hostHeld?.candidateCount,0);assert.equal(hostHeld?.translation,undefined);
 for(const engine of [prior,updated]){
  const actual=await engine.decide(source,native(source),scope('body',o.evidenceSHA));assert.equal(actual.status,'unresolved');assert.equal(actual.generatorCalls,0);assert.equal(actual.mayUseUnconstrainedGenerator,false);
 }
 known.push({kind:'retired-source-fragment',member,ordinal,sourceSHA:historical.sourceSHA,oldTargetSHA:historical.targetSHA,active:false});
}
const label=body.lines[14],current=original.pairs[3847],past=original.pairs[437];
assert.equal(readAcceptedPageAssociation({edition,page:3,kind:'body',source:label}).targetSHA,current.targetSHA);assert.equal(readPositiveApprovedSense(label,{edition,page:3,kind:'body'}).targetSHA,current.targetSHA);
for(const engine of [prior,updated]){
 const nativeLabel=native(label);
 const allowed=await engine.decide(label,nativeLabel,scope('body',current.origins[0].evidenceSHA));assert.equal(allowed.status,'exact-approved-source');assert.equal(allowed.targetSHA,current.targetSHA);assert.equal(allowed.targetRef.pairOrdinal,3847);
 const denied=await engine.decide(label,nativeLabel,scope('body',past.origins[0].evidenceSHA));assert.notEqual(denied.status,'exact-approved-source');assert.equal(denied.generatorCalls,0);
}
known.push({kind:'current-correct-label-only',member:14,ordinal:3847,targetSHA:current.targetSHA,oldTargetSHA:past.targetSHA,active:true});
assert.equal(currentFo13FigureWholeSource(delta.source,edition,3),delta.target);
const matches=matchApprovedGroupExtents(body.lines,[delta.groupExtent]);assert.deepEqual(matches.map(x=>x.ordinals),[[11,12]]);
const identity=native(delta.source);assert.deepEqual(identity.ids,delta.nativeAction.sourceTokenIds);
const previouslyMissing=await prior.decide(delta.source,identity,scope('body-group',delta.evidenceSHA));assert.notEqual(previouslyMissing.status,'exact-approved-source');
const exact=await updated.decide(delta.source,identity,scope('body-group',delta.evidenceSHA));assert.equal(exact.status,'exact-approved-source');assert.equal(exact.targetSHA,delta.proof.targetSHA);assert.equal(exact.targetRef.pairOrdinal,delta.pairOrdinal);assert.deepEqual(exact.targetTokenIds,delta.nativeAction.nativeTargetTokenIds);assert.equal(exact.mayUseUnconstrainedGenerator,false);
for(const wrong of [null,scope('body',delta.evidenceSHA),scope('body-group',delta.evidenceSHA,4),scope('body-group','f'.repeat(64))]){const result=await updated.decide(delta.source,identity,wrong);assert.equal(result.status,'unresolved');assert.equal(result.generatorCalls,0);assert.equal(result.mayUseUnconstrainedGenerator,false);}
known.push({kind:'new-exact-current-whole-owner',members:[11,12],pairOrdinal:delta.pairOrdinal,sourceSHA:delta.proof.sourceSHA,targetSHA:delta.proof.targetSHA,wrongScopeRejected:4,active:true});
console.log(JSON.stringify({schema:'qualified-fo13-whole-native-source-selector-proof-v1',priorIndexSHA:delta.priorNativeIndexSHA,stagedIndexSHA:delta.stagedNativeIndexSHA,known,sourceOnly:true,actualModelGeneration:false,paintAuthority:false,saveAuthority:false}));
