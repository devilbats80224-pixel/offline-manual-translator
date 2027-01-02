import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
const app=await readFile(new URL('../src/app.mjs',import.meta.url),'utf8');
function fixture({admitted=true,trusted=true,match=true,restored=true,ready=true,context=false,existing=false,step=false,defaults=true,synthetic=false,interrupted=false,changed=false}={}){
 const calls=[],job={doc:{fileDigest:'exact-sha',publicManual:{},sections:[{}],scannedPages:[]},file:{size:321},sections:existing?[{}]:[],imageSections:[],sessionContextualEntries:context?[{}]:null};
 const nodes={profile:{value:'auto'},terms:{value:defaults?'default':'custom'},'page-step':{checked:step}};
 const e={isTrusted:trusted};
 const globals={fullSopOffline:true,__LITE__:false,syntheticPublic:synthetic,jobs:[job],current:job,authenticatedFullSopDraftJobs:admitted?new WeakSet([job]):new WeakSet(),loading:false,running:null,activeBatch:null,cancelled:false,$:id=>nodes[id],defaultTerms:()=> 'default',corrections:[],exactPrivateSlotsFor:()=>false,readOrdinaryPublicLayoutOrigin:()=>({}),document:{querySelector:()=>({content:'recipe'})},preloadCanonicalInstalledDraftFrames:async a=>{calls.push(['preload',a.sha,a.bytes,a.recipe]);if(interrupted)job.doc={};if(changed)job.file={};},readBundledDraftResult:a=>{calls.push(['match',a.recipe]);return match?{}:null;},restoreBundledDraftReading:async()=>{calls.push(['restore']);return restored;},setButtons(){},redraw(){},status(){},readyDocument:()=>ready,offerProgressivePreview(){calls.push(['preview']);},runBatch:async()=>{calls.push(['normal']);}};
 const a=app.indexOf('async function startExplicitFullSopReading('),b=app.indexOf("$('go').onclick=",a);
 assert.ok(a>=0&&b>a,'actual explicit Go admission implemented');
 const f=new Function(...Object.keys(globals),app.slice(a,b)+'return startExplicitFullSopReading;')(...Object.values(globals));
 return f(e).then(()=>calls);
}
test('authenticated explicit full SOP Go uses exact bundled draft, not a new engine or OCR',async()=>{
 assert.deepEqual(await fixture(),[['preload','exact-sha',321,'recipe'],['match','recipe'],['restore'],['preview']]);
 assert.match(app,/if\(!job\?\.doc\|\|!await admitContextFor\(job,event\.data\)\)\{[^\n]*\}\s*authenticatedFullSopDraftJobs\.add\(job\)/u);
});
test('unknown edition, held or partial saved draft retains ordinary local processing',async()=>{
 assert.deepEqual(await fixture({match:false}),[['preload','exact-sha',321,'recipe'],['match','recipe'],['normal']]);
 assert.deepEqual(await fixture({restored:false}),[['preload','exact-sha',321,'recipe'],['match','recipe'],['restore'],['normal']]);
 assert.deepEqual(await fixture({ready:false}),[['preload','exact-sha',321,'recipe'],['match','recipe'],['restore'],['normal']]);
});
test('untrusted, context-bearing, started, nondefault, per-page or synthetic sessions cannot reuse this full SOP route',async()=>{
 for(const options of [{admitted:false},{trusted:false},{context:true},{existing:true},{step:true},{defaults:false},{synthetic:true}])assert.deepEqual(await fixture(options),[['normal']]);
});

test('a changed source during lazy draft loading must not restore the stale document or start processing another one',async()=>{
 for(const options of [{interrupted:true},{changed:true}])assert.deepEqual(await fixture(options),[['preload','exact-sha',321,'recipe']]);
});
