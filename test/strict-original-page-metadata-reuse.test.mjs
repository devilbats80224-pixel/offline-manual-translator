import test from 'node:test';import assert from 'node:assert/strict';import {readFile} from 'node:fs/promises';import * as cache from '../src/native-preview-source-plane-cache.mjs';
const layout=await readFile(new URL('../src/layout.mjs',import.meta.url),'utf8');
async function actualReaders({strict=true,direct=true,save=false,lease=true,sourceCurrent=true,rawOnly=null}={}){
 const a=layout.indexOf('const reusableOrdinaryScene='),b=layout.indexOf('const opList=retainedPageScene',a);assert.ok(a>=0&&b>a);
 let valid=true,counts={raw:0,any:0,display:0};
 const originalPage={pageNumber:1,getTextContent:async()=>{counts.raw++;return {items:[{str:'original'}]};},getAnnotations:async(opts)=>{counts[opts?.intent==='any'?'any':'display']++;return [{rect:[0,0,10,10],intent:opts?.intent??'display'}];}};
 const sourceDoc={annotationStorage:{size:0}},s={p:1},sections=[s],artworkControl={nativeOrdinaryVisualDraftOverlay:!strict,signal:{aborted:false}},artwork={stopped:()=>!valid};
 const args={direct,explicitSave:save,artworkControl,genericPageToken:null,scoped:[],displayRows:strict?[{kind:'public-bom'}]:[],sourcePlaneInputCurrent:()=>sourceCurrent&&valid,readRetainedAdaptiveUploadPageScene:()=>null,readRetainedAdaptiveCurrentUploadPageRaw:async()=>rawOnly,adaptiveNote:()=>{},directOriginalLease:lease?{}:null,uploadBytes:new Uint8Array(1),inventoryEdition:'a'.repeat(64),sourceDoc,s,sections,originalPage,pendingCurrent:()=>valid,artwork,procedureGuards:[()=>valid],ordinaryRetainedSceneCurrent:null,createCurrentOriginalPageMetadataReaders:cache.createCurrentOriginalPageMetadataReaders};
 const code=layout.slice(a,b);const wrap=new (Object.getPrototypeOf(async function(){}).constructor)(...Object.keys(args),code+'\nreturn {raw:readOriginalRaw,any:readOriginalAnnotations,display:typeof readOriginalDisplayAnnotations==="function"?readOriginalDisplayAnnotations:()=>originalPage.getAnnotations()};');
 return {...await wrap(...Object.values(args)),counts,retire:()=>{valid=false;},originalPage,sourceDoc};
}
test('instrument actual strict displayRows layout readers: same page raw and both annotation intents read once without ordinary authority',async()=>{
 for(const lease of [true,false]){const r=await actualReaders({strict:true,lease}),raw=await Promise.all([r.raw(),r.raw(),r.raw()]),any=await Promise.all([r.any(),r.any()]),display=await Promise.all([r.display(),r.display()]);assert.equal(raw[0].items[0].str,'original');assert.equal(any[0][0].intent,'any');assert.equal(display[0][0].intent,'display');assert.deepEqual(r.counts,{raw:1,any:1,display:1});r.retire();await assert.rejects(r.raw());}
});
test('source-only metadata memo neither crosses original page/session nor enables explicit Save, stale source leases or foreign annotation intent',async()=>{
 const a=await actualReaders(),b=await actualReaders();await a.raw();await b.raw();assert.equal(a.counts.raw,1);assert.equal(b.counts.raw,1);
 const save=await actualReaders({save:true});await save.raw();await save.raw();assert.equal(save.counts.raw,2);
 const invalid=await actualReaders({sourceCurrent:false});await invalid.raw();await invalid.raw();assert.equal(invalid.counts.raw,2);
 const changed=await actualReaders();await changed.any();changed.sourceDoc.annotationStorage.size=1;await assert.rejects(changed.any());assert.equal(changed.counts.any,1);
});

test('ordinary source-only metadata uses authentic independent original raw without a second read; strict/Save never borrow',async()=>{let valid=true;const raw={items:[{str:'original private source'}]},lease={raw,current:()=>valid};const m=await actualReaders({strict:false,rawOnly:lease});assert.equal(await m.raw(),raw);assert.equal(await m.raw(),raw);assert.equal(m.counts.raw,0);valid=false;await assert.rejects(m.raw(),/ordinary-retained-source-raw-held/);assert.equal(m.counts.raw,0);const strict=await actualReaders({strict:true,rawOnly:lease});assert.notEqual(await strict.raw(),raw);assert.equal(strict.counts.raw,1);const save=await actualReaders({strict:false,save:true,rawOnly:lease});assert.notEqual(await save.raw(),raw);assert.equal(save.counts.raw,1);});
