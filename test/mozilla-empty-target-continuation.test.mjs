import test from 'node:test';import assert from 'node:assert/strict';
import {requireMozillaTarget} from '../src/mozilla-model-result.mjs';
import {renderText,parseGlossary,isMozillaEmptyTarget} from '../src/core.mjs';
import {recoverDistinctEmptyCompleteSource,composeSemanticChunkDraft} from '../src/source-semantic-group.mjs';
import {runOrderedInference} from '../src/ordered-inference.mjs';
const terms=parseGlossary(''),source='Inspect the manifold for surface wear. Record the reference value.',parts=['Inspect the manifold for surface wear. ','Record the reference value.'],target=['檢查歧管表面是否有磨損。','記錄參考值。'];
test('actual adapter empty response is typed and row-local; later source owners remain independently translated',async()=>{
 assert.throws(()=>requireMozillaTarget('   '),e=>e.code==='MOZILLA_EMPTY_TARGET');
 assert.throws(()=>requireMozillaTarget(null),e=>e.code===undefined);
 assert.equal(requireMozillaTarget('中文'),'中文');
 const inputs=[],rows=['Check the test indicator for visible damage.','Record the measured value.'];
 globalThis.__MOZILLA_ENGINE__=true;
 try{
 const results=await runOrderedInference(rows,async text=>renderText(text,terms,async x=>{inputs.push(x);return requireMozillaTarget(text===rows[0]?'':'記錄測量值。');},{authoredWholeSource:true}),{parallel:false});
 assert.ok(isMozillaEmptyTarget(results[0]));assert.equal(results[0].text,rows[0]);assert.equal(results[0].verifiedProcedure,false);
 assert.equal(results[1].text,'記錄測量值。');assert.equal(results[1].untranslated,false);assert.deepEqual(inputs,rows);
 }finally{delete globalThis.__MOZILLA_ENGINE__;}
});
test('one genuine empty complete source can recover only distinct ordered complete sentences, then whole QA',async()=>{
 const held={text:source,untranslated:true,issue:'mozilla-empty-target'},calls=[];
 const recovered=await recoverDistinctEmptyCompleteSource(source,held,{current:()=>true,translate:async part=>{calls.push(part);return {text:target[parts.indexOf(part)],untranslated:false};}});
 assert.deepEqual(recovered.parts,parts);assert.deepEqual(calls,parts);assert.ok(calls.every(x=>x.trim()!==source));
 const joined=composeSemanticChunkDraft(source,recovered.parts,recovered.drafts,{current:()=>true});
 assert.equal(joined.untranslated,false);assert.equal(joined.verifiedProcedure,false);assert.equal(joined.text,target.join(' '));
 const single='Inspect the manifold';let badCalls=0;
 assert.equal(await recoverDistinctEmptyCompleteSource(single,{...held,text:single},{current:()=>true,translate:async()=>{badCalls++;}}),null);assert.equal(badCalls,0);
 let live=true;assert.equal(await recoverDistinctEmptyCompleteSource(source,held,{current:()=>live,translate:async()=>{live=false;return {text:target[0]};}}),null);
 const wrong=composeSemanticChunkDraft(source,recovered.parts,[{text:target[0],untranslated:false},{text:'記錄參考值 99。',untranslated:false}],{current:()=>true});assert.equal(wrong.untranslated,true);
});

test('shared candidate auxiliary lane forwards typed empty status instead of reissuing the same source',async()=>{
 const app=await (await import('node:fs/promises')).readFile(new URL('../src/app.mjs',import.meta.url),'utf8');
 const a=app.indexOf('  async function translateDraft('),b=app.indexOf('  bodyWorkOwners.add(j);running??=j;',a),route=app.indexOf('async function translateOnDemand('),routeEnd=app.indexOf('async function prepareEngine()',route),kindStart=app.indexOf('const engineErrorKind='),kindEnd=app.indexOf('function recordEngineDiagnostic(',kindStart);
 assert.ok(a>=0&&b>a&&route>=0&&routeEnd>route&&kindStart>=0&&kindEnd>kindStart);
 const {createAdaptiveModelPool}=await import('../src/adaptive-model-pool.mjs'),signal=new AbortController().signal,error=Object.assign(Error('actual typed empty'),{code:'MOZILLA_EMPTY_TARGET'});
 const kind=new Function('liteCapabilityMessage',app.slice(kindStart,kindEnd)+'return engineErrorKind;')(()=>''),hold=Promise.withResolvers();
 let calls=0,opens=0,closed=0,primary=0,diagnostic=0;
 const pool=createAdaptiveModelPool({resources:()=>({cores:8,memoryGiB:8,packedModelBytes:80*1024*1024}),openAuxiliary:async()=>{opens++;return {client:{translate:async(text,opts)=>{assert.equal(text,'same exact source');assert.equal(opts.provenance.area,'body');calls++;throw error;}},close:()=>closed++};},recoverable:e=>['transport','runtime-state','timeout'].includes(kind(e))});
 const occupied=pool.primary(()=>hold.promise);
 const engine={translate:async()=>{primary++;throw Error('unexpected primary retry');},close:()=>{throw Error('unexpected engine close');}};
 const onDemand=new Function('ensureEngine','sharedBodyPool','dispatchDocumentModel','engineErrorKind','session','recordEngineDiagnostic',app.slice(route,routeEnd)+'return translateOnDemand;')(async()=>engine,pool,()=>{throw Error('unexpected primary dispatch');},kind,engine,()=>diagnostic++);
 const translate=new Function('signal','translateOnDemand','let beforeFreshBodyProvider=null,ownerModelBatch=null;'+app.slice(a,b)+'return translateDraft;')(signal,onDemand);
 try{await assert.rejects(()=>translate('same exact source',1,{area:'body'}),e=>e===error);assert.equal(calls,1);assert.equal(opens,1);assert.equal(primary,0);assert.equal(diagnostic,0);assert.equal(closed,0);}finally{hold.resolve();await occupied;await pool.close();}
 assert.equal(closed,1);
});

test('repeated identical complete sentence only one distinct request; returned drafts detached and issues held',async()=>{
 const one='Inspect the manifold for surface wear.',both=one+' '+one,held={text:both,untranslated:true,issue:'mozilla-empty-target'};
 let calls=0;const row={text:'檢查歧管表面是否有磨損。',untranslated:false};
 const reading=await recoverDistinctEmptyCompleteSource(both,held,{current:()=>true,translate:async()=>{calls++;return row;}});
 assert.equal(calls,1);row.text='錯誤文字';assert.equal(reading.drafts[0].text,'檢查歧管表面是否有磨損。');assert.equal(reading.drafts[1].text,reading.drafts[0].text);
 const bad=await recoverDistinctEmptyCompleteSource(both,held,{current:()=>true,translate:async()=>({text:'譯文',issue:'actual-held'})});assert.ok(bad.drafts.every(r=>r.untranslated));
 let getters=0;assert.equal(await recoverDistinctEmptyCompleteSource(both,held,{current:()=>true,translate:async()=>({get text(){getters++;return '譯文';}})}),null);assert.equal(getters,0);
});
