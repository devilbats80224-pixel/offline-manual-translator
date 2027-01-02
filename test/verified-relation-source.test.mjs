import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {completeVerifiedRelationSource} from '../src/verified-relation-source.mjs';
import {automaticReuseSourceEligible,learnFinishedTranslations,getAutomaticTranslation} from '../src/automatic-translation-memory.mjs';
import {renderText,parseGlossary,verifyAutomaticRelation} from '../src/core.mjs';
import {defaultTerms} from '../src/glossary.mjs';
import {rememberCorrection,fileCorrectionScope,findScopedCorrection,serializeCorrections,readCorrections} from '../src/translation-memory.mjs';
import {readAcceptedPageAssociation} from '../src/reviewed-accepted-page-associations.mjs';
import pack from '../src/public-draft-result-pack.json' with {type:'json'};
test('actual deterministic three-word source without ending punctuation learns in existing automatic memory without invoking inference and exact conflicting/foreign scope cannot reuse',async()=>{
 const source='Load the wafer',terms=parseGlossary(defaultTerms('fab')),edition='a'.repeat(64),exact='fab:edition-local-'+edition,named='fab:amat-p5000-chamber-a-teos';
 const ctx={documentDigest:edition,automaticMemoryScope:exact,documentScope:null},reading=await renderText(source,terms,()=>assert.fail('known reading must not invoke inference'),ctx);
 assert.equal(reading.verifiedProcedure,true);assert.equal(await verifyAutomaticRelation(source,reading.text,terms,ctx),true);
 assert.equal(await verifyAutomaticRelation(source,reading.text,terms,{...ctx,documentDigest:'b'.repeat(64)}),false);
 assert.equal(automaticReuseSourceEligible(exact,source),true);assert.equal(automaticReuseSourceEligible(named,source),true);
 const row={scope:named,page:1,unit:0,source,translation:reading.text},verify=(a,b)=>verifyAutomaticRelation(a,b,terms,{documentScope:named});
 const saved=await learnFinishedTranslations([], [row],{completed:true,verify});assert.equal(saved.length,1);
 assert.equal(await getAutomaticTranslation(saved,named,source,verify),reading.text);
 assert.equal(await getAutomaticTranslation(saved,'fab:amat-p5000-pecvd',source,()=>assert.fail('foreign scope')),null);
 const explicit=rememberCorrection([],{scope:fileCorrectionScope('fab',edition),source,translation:reading.text});
 assert.equal(findScopedCorrection(readCorrections(serializeCorrections(explicit)),fileCorrectionScope('fab',edition),source),reading.text);
});
test('actual current independently approved 650-character original owner remains eligible without a source length cap and explicit correction preserves full current target and source',()=>{
 const d=pack.find(x=>x.id==='foamtec-13'),source=d.nativeSkeleton[0].units[22].orig,edition=d.rawSHA,a=readAcceptedPageAssociation({edition,page:1,kind:'body',source});
 assert.equal(source.length,650);assert.equal(a.targetSHA,'e2080fcb7f8e89f7c542e168925e879e46fac754a65f27035f08d6c83460aecf');
 assert.equal(automaticReuseSourceEligible('fab:edition-local-'+edition,source),true);
 const scope=fileCorrectionScope('fab',edition),rows=rememberCorrection([],{scope,source,translation:a.translation});assert.equal(rows.length,1);
 assert.equal(findScopedCorrection(readCorrections(serializeCorrections(rows)),scope,source),a.translation);
 assert.equal(findScopedCorrection(rows,fileCorrectionScope('fab','b'.repeat(64)),source),null);
});
test('untyped ambiguous bare roles, protected identifiers, sensitive details, incomplete fragments and malformed source never receive generic relation admission',()=>{
 for(const source of ['Target','Home','AB-12345','password for this system','https://example.invalid/help','Turn the','and the','Inspect the \ufffd component'])assert.equal(completeVerifiedRelationSource(source),false,source);
 for(const source of ['Close door','Turn on','Load the wafer','Inspect the chamber:','Preserve the current owner segment A.'])assert.equal(completeVerifiedRelationSource(source),true,source);
 assert.equal(automaticReuseSourceEligible('fab:amat-p5000-pecvd','Press the Home button.'),false);
});
test('current UI explicit selection, automatic source admission, and contextual current owner route share meaning-based source eligibility',()=>{
 const read=f=>fs.readFileSync(new URL('../src/'+f,import.meta.url),'utf8');const app=read('app.mjs'),auto=read('automatic-translation-memory.mjs'),context=read('verified-contextual-memory.mjs'),core=read('core.mjs'),manual=read('translation-memory.mjs');
 assert.match(app,/s\.lines\.some\(completeVerifiedRelationSource\)/u);assert.match(app,/if\(completeVerifiedRelationSource\(line\)\)selector\.add/u);
 assert.match(app,/nativeAction=candidate&&captureLocalNativeActionOwner/u);
 assert.match(auto,/&&completeVerifiedRelationSource\(source\)&&/u);assert.match(context,/import \{completeVerifiedRelationSource as completeSource\}/u);
 assert.match(core,/options\.documentDigest!==edition\[1\]\|\|!completeVerifiedRelationSource\(source\)/u);assert.match(manual,/!association&&!completeVerifiedRelationSource\(original\)/u);
});

test('shared approved learning eligibility participates in native worker and current semantic fingerprints, while source-only host rosters remain outside the native worker',()=>{
 const recipe=fs.readFileSync(new URL('../build.mjs',import.meta.url),'utf8');
 const worker=recipe.slice(recipe.indexOf('const nativeWorkerFiles='),recipe.indexOf('const nativeWorkerVersion='));
 const semantic=recipe.slice(recipe.indexOf('const semanticFiles='),recipe.indexOf('const portions='));
 assert.equal(worker.split("'src/verified-relation-source.mjs'").length-1,1);
 for(const source of ['verified-relation-source','current-approved-native-roster-body-reading','reviewed-original-raster-partition-source','current-approved-native-roster-body-source.json','reviewed-original-raster-partition-source.json'])assert.ok(semantic.includes("'"+source+"'"),source);
 for(const source of ['current-approved-native-roster-body-reading','reviewed-original-raster-partition-source'])assert.ok(!worker.includes("'src/"+source+".mjs'"),source);
});
