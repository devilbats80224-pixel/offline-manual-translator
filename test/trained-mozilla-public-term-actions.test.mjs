import test from 'node:test';import assert from 'node:assert/strict';
import {renderText,parseGlossary} from '../src/core.mjs';import {defaultTerms} from '../src/glossary.mjs';import {applyCorroboratedPublicTerms} from '../src/public-excerpt-research.mjs';import {resolveScopedLexicalTerms} from '../src/scoped-lexical-resolution.mjs';
import {trainedMozillaNativeScope,resolveTrainedMozillaResult} from '../src/trained-mozilla-product-authority.mjs';import {bindVerifiedPublicNativeTerms} from '../src/trained-mozilla-public-term-actions.mjs';import {boundedSourceSHA256} from '../src/bounded-source-sha.mjs';
const source='Metal etch chamber: defect reduction, defect analysis, defect classification, and vacuum seal.',edition='d2285e0fd8031c9102a7ea459e99b65864cef64b176aa470b36d1b3aad61e5e3',target='金屬蝕刻腔室：減少缺陷、缺陷分析、缺陷分類與真空密封。';
function current({text=source,digest=edition,foreign=null,custom=null}={}){
 const unit={orig:text,text},section={p:1,units:[unit]},sections=[section,...(foreign?[{p:2,units:[{orig:foreign,text:foreign}]}]:[])],doc={fileDigest:digest,sections};
 const catalogue=applyCorroboratedPublicTerms(digest,sections,[]),defaults=parseGlossary(defaultTerms('fab')),active=new Map(defaults);if(custom)active.set(...custom);
 const terms=resolveScopedLexicalTerms({defaults,current:active,catalogue,reviewed:new Map()}).terms;
 const context={documentDigest:digest,sourcePage:1,nativeDocumentRef:doc,nativeSectionRef:section,nativePageUnits:section.units,nativePageLines:[text],nativeActiveTerms:terms};
 return {unit,context,terms,scope:trainedMozillaNativeScope(text,{area:'body',source:unit,context})};
}
const native=s=>({spans:Array.from(s,(_,i)=>({start:i,end:i+1,id:i+2})),ids:Array.from(s,(_,i)=>i+2)});
const model={encodeNativeTarget:s=>Array.from(s,c=>c.codePointAt(0)),decodeNativeTarget:a=>String.fromCodePoint(...a)};
test('exact actual public second-document source reaches native with all four locally verified term actions before decoding, no markers or guessed candidates',async()=>{
 const {terms,scope}=current();assert.equal(scope.kind,'verified-semiconductor-profile');assert.equal(scope.profile,'fab');
 assert.deepEqual(scope.publicNativeTermWitness.rows,[{en:'defect reduction',row:31283},{en:'defect analysis',row:31264},{en:'defect classification',row:31267},{en:'vacuum seal',row:134350}]);
 const chamberStart=source.indexOf('chamber'),a={sourceStartByte:chamberStart,sourceEndByte:chamberStart+7,sourceTokenIndices:[2],semantic:true,targetTokenVariants:[model.encodeNativeTarget('腔室')]};
 const v=source.indexOf('vacuum seal'),old={sourceStartByte:v,sourceEndByte:v+11,semantic:true,targetTokenVariants:[model.encodeNativeTarget('真空密封件')]};
 const result=bindVerifiedPublicNativeTerms(source,native(source),model,scope,[a,old],[{start:v,end:v+11,reason:'multiple-approved-meanings-require-precise-source-scope'}]);
 assert.equal(result.rejected.length,0);assert.equal(result.actions[0],a);assert.deepEqual(result.actions.slice(1).map(x=>[source.slice(x.sourceStartByte,x.sourceEndByte),model.decodeNativeTarget(x.targetTokenVariants[0]),x.allowedMeaningCount,x.selectionBeforeGeneration]),[['defect reduction','減少缺陷',1,true],['defect analysis','缺陷分析',1,true],['defect classification','缺陷分類',1,true],['vacuum seal','真空密封',1,true]]);
 globalThis.__MOZILLA_ENGINE__=true;globalThis.__TRAINED_MOZILLA_NATIVE__=true;
 try{const calls=[];const draft=await renderText(source,terms,async wire=>{calls.push(wire);assert.equal(wire,source,'legacy markerized source is not an input to native action selection');return resolveTrainedMozillaResult(source,{text:target,exactNativeAction:false,provisional:true},scope);},{maintenanceContext:true,nativePageLines:[source]});assert.deepEqual(calls,[source]);assert.equal(draft.text,target);assert.equal(draft.review,true);assert.equal(draft.verifiedProcedure,false);assert.equal(draft.untranslated,false);}finally{delete globalThis.__MOZILLA_ENGINE__;delete globalThis.__TRAINED_MOZILLA_NATIVE__;}
});
test('current override or foreign source evidence, stale source, unknown term and crossing native owners never grant native public term actions',()=>{
 const {scope,unit,context}=current();
 for(const c of [current({custom:['vacuum seal','不同自訂譯法']}),current({foreign:'The vacuum seal of a boiler.'})])assert.equal(c.scope.publicNativeTermWitness.state,'held');
 assert.equal(current({digest:'f'.repeat(64)}).scope,null);
 unit.text=source+' changed';assert.equal(trainedMozillaNativeScope(source,{area:'body',source:unit,context}),null);unit.text=source;
 const rejected=[{start:0,end:5,reason:'unrelated-ambiguity'}];assert.deepEqual(bindVerifiedPublicNativeTerms(source,native(source),model,scope,[],rejected).rejected,rejected);
 const bad={...scope,publicNativeTermWitness:{...scope.publicNativeTermWitness,rows:[{en:'unknown term',row:999}]}};
 assert.throws(()=>bindVerifiedPublicNativeTerms(source,native(source),model,bad,[]),/source term/);
 assert.throws(()=>bindVerifiedPublicNativeTerms(source+' changed',native(source+' changed'),model,scope,[]),/source term/);
 const v=source.indexOf('vacuum seal');assert.throws(()=>bindVerifiedPublicNativeTerms(source,native(source),model,scope,[{sourceStartByte:v-1,sourceEndByte:v+11}]),/source term/);
 const invalid={...scope,publicNativeTermWitness:{...scope.publicNativeTermWitness,edition:'f'.repeat(64),sourceSHA:boundedSourceSHA256(source)}};
 assert.throws(()=>bindVerifiedPublicNativeTerms(source,native(source),model,invalid,[]),/source term/);
});

test('real trained-native session dispatches only mandatory source-owned term slots, verifies returned action traces and never uses unconstrained provider',async()=>{
 const {scope}=current(),chamber=source.indexOf('chamber'),ids=native(source).ids,terms=['腔室','減少缺陷','缺陷分析','缺陷分類','真空密封'];
 const index={schema:'trained-mozilla-product-native-ref-index-v1',negativeChoicesEncoded:0,final35Unused:true,sourceCorpusSHA:'existing',directExactSourceMap:{},standaloneApprovedTermContextActions:[{sourceSpelling:'chamber',sourceTokenVariants:[ids.slice(chamber,chamber+7)],requiredProfiles:['fab'],approvedTarget:'腔室',approvedTargetTokenVariants:[model.encodeNativeTarget('腔室')]}],v16ContextualPositiveActions:[],v16EscContextWitnesses:[]};
 let calls=0,raw=0;const engine={...model,encodeNativeSourceSpans:native,translateNativeSourceActions(sources,plans){calls++;assert.deepEqual(sources,[source]);const slots=plans[0].slots;assert.deepEqual(slots.map(s=>model.decodeNativeTarget(s.targetTokenVariants[0])),terms);const result=model.encodeNativeTarget(target),traces=terms.map((t,i)=>({actionIndex:i,begin:target.indexOf(t),end:target.indexOf(t)+t.length}));return [{complete:true,candidateCoverage:true,targetIds:[...result,0],neuralSteps:result.length,traces}];},decodeNativeTarget(ids){return model.decodeNativeTarget(ids.at(-1)===0?ids.slice(0,-1):ids);}};
 const {createTrainedMozillaNativeSession}=await import('../src/trained-mozilla-native-session.mjs'),session=createTrainedMozillaNativeSession({index,model:engine,ordinary:()=>{raw++;throw Error('unexpected unconstrained provider');}});
 const one=await session.translate(source,scope);assert.equal(resolveTrainedMozillaResult(source,one,scope),target);assert.equal(one.completedOwners.length,5);assert.equal(one.exactNativeAction,false);
 const [two]=await session.translateBatch([{source,scope}]);assert.equal(resolveTrainedMozillaResult(source,two,scope),target);assert.equal(two.completedOwners.length,5);assert.equal(calls,2);assert.equal(raw,0);
 await assert.rejects(()=>session.translate(source,current({custom:['vacuum seal','不同自訂譯法']}).scope),e=>e.code==='MOZILLA_NATIVE_SOURCE_HELD');
 await assert.rejects(()=>session.translate(source+' changed',scope),e=>e.code==='MOZILLA_NATIVE_SOURCE_HELD');assert.equal(calls,2);assert.equal(raw,0);
 const mixed=await session.translateBatch([{source:source+' changed',scope},{source,scope}]);assert.equal(mixed[0].code,'MOZILLA_NATIVE_SOURCE_HELD');assert.equal(mixed[0].ok,false);assert.equal(resolveTrainedMozillaResult(source,mixed[1],scope),target);assert.equal(calls,3);assert.equal(raw,0);
});
