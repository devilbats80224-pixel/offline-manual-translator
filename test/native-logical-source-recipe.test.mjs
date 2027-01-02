import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFile} from 'node:fs/promises';
import {runInNewContext} from 'node:vm';
import test from 'node:test';
import {packagerFixtureRead,verifiedPackagerSerifIdentity} from './packager-serif-identity-fixture.mjs';
const actualRead=packagerFixtureRead({});
const changedRead=changed=>async(name,encoding)=>{const value=await actualRead(name,encoding);return name===changed?(typeof value==='string'?value+'\n// synthetic source change':Buffer.concat([value,Buffer.from('\n// synthetic source change')])):value;};

const file=path=>readFile(new URL('../'+path,import.meta.url),'utf8');
// Match the actual imported manifests that participate in the recipe;
// in-memory changedRead still applies so the fixture can test their bytes.
async function officePinInputs(packager,readFile){
 const input=async name=>{const m=packager.match(new RegExp("^import "+name+" from '\\./(src/[\\w.-]+\\.json)' with \\{type:'json'\\};$","mu"));assert.ok(m,name+' actual imported pin');return JSON.parse(await readFile(m[1],'utf8'));};
 return {legacyOfficePins:await input('legacyOfficePins'),legacyXlsCfbPins:await input('legacyXlsCfbPins')};
}

const sources=['core','native-item-ownership','native-split-clip-runtime','native-split-clip-source','native-damaged-ligature-source','native-repeated-glyph-logical-source','logical-contextual-source','current-required-reading-equivalence'];

test('every logical source module invalidates the actual worker stamp and is sealed in semantic history',async()=>{
 const packager=await file('build.mjs');
 const first=packager.indexOf('const nativeWorkerFiles='),last=packager.indexOf('const nativePdfWorker=',first);
 const sf=packager.indexOf('const semanticFiles='),sl=packager.indexOf('const domainRecipeSources=',sf);
 assert.ok(first>=0&&last>first&&sf>=0&&sl>sf);
 const semantic=runInNewContext(packager.slice(sf,sl)+'\nsemanticFiles;',{trainedNative:false,trainedPublic:false});
 for(const opaque of [false,true]){
  const version=changed=>runInNewContext('(async()=>{'+packager.slice(first,last)+'return nativeWorkerVersion;})()',{
   nativeWorkerBuild:true,trainedPublic:false,nativeOpaqueReview:opaque,mozilla:false,createHash,
   readFile:changedRead(changed)
  });
  const before=await version(null);
  for(const name of sources){
   assert.equal(semantic.filter(value=>value===name).length,1,name+' semantic recipe membership');
   assert.notEqual(await version('src/'+name+'.mjs'),before,name+' actual native worker stamp');
  }
 }
});

test('reviewed singleton style and actual native-resource dependencies invalidate worker and full/lite semantic recipes',async()=>{
 const packager=await file('build.mjs'),wf=packager.indexOf('const nativeWorkerFiles='),wl=packager.indexOf('const nativePdfWorker=',wf),sf=packager.indexOf('const semanticFiles='),sl=packager.indexOf('const domainRecipeSources=',sf),rf=packager.indexOf('const portions='),rl=packager.indexOf('const auditedLegacyRecipe=',rf);
 assert.ok(wf>=0&&wl>wf&&sf>=0&&sl>sf&&rf>sl&&rl>rf);
 const semantic=runInNewContext(packager.slice(sf,sl)+'\nsemanticFiles;'),worker=runInNewContext(packager.slice(wf,packager.indexOf('const nativeWorkerVersion=',wf))+'\nnativeWorkerFiles;',{trainedPublic:false});
 const names=['native-rect-vector-source','native-disjoint-icc-raster-source','pdf-native-row-span-pilot','pdf-preserved-raster-resource-closure','pdf-image-bounds','native-paragraph-physical-source','native-reviewed-singleton-effective-style','native-original-resource-preservation','pdf-native-scoped-omission','pdf-native-resource-witness','rotated-native-frame','native-reviewed-singleton-wire','native-reviewed-singleton-worker-source','native-reviewed-singleton-carrier','native-generic-page-paint','native-generic-stamped-page-verification','native-generic-target-tile','native-generic-commit-collector','pdf-native-scoped-layout','native-logical-role-physical-candidate','native-straight-alpha-png','native-authored-color-witness','native-reviewed-fixed-bytes','reviewed-pair-bundled','reviewed-pair-index','reviewed-pair-app-bridge','native-logical-role-page-omission','native-reviewed-damaged-physical-source','native-logical-role-clip-geometry','logical-role-source-pins','verified-corpus-terms','layout-report'];
 const read=changedRead;
 const workerVersion=(changed,opaque)=>runInNewContext('(async()=>{'+packager.slice(wf,wl)+'return nativeWorkerVersion;})()',{nativeWorkerBuild:true,trainedPublic:false,nativeOpaqueReview:opaque,mozilla:false,createHash,readFile:read(changed)});
 // Execute the actual list/recipe expression for both semantic modes;
 // unrelated dynamic approved-domain source values remain invariant.
 const semanticVersion=async(changed,lite)=>{const readFile=read(changed),nativeSerif=await verifiedPackagerSerifIdentity(packager,readFile);return runInNewContext('(async()=>{'+packager.slice(sf,sl)+packager.slice(rf,rl)+'return recipe;})()',{lite,trainedNative:false,trainedPublic:false,mozilla:false,codec:[],lock:'fixed-lock',ocrAssets:[],domainRecipeSources:new Map(),createHash,readFile,nativeSerif,...await officePinInputs(packager,readFile)});};
 const bases=await Promise.all([workerVersion(null,false),workerVersion(null,true),semanticVersion(null,false),semanticVersion(null,true)]);
 for(const name of names){
  const source='src/'+name+'.mjs';
  assert.equal(worker.filter(v=>v===source).length,1,source+' worker membership');
  assert.equal(semantic.filter(v=>v===name).length,1,name+' semantic membership');
  const changed=await Promise.all([workerVersion(source,false),workerVersion(source,true),semanticVersion(source,false),semanticVersion(source,true)]);
  for(let i=0;i<bases.length;i++)assert.notEqual(changed[i],bases[i],source+' recipe lane '+i);
 }
 // Binary assets and their exact manifest are hashed as bytes by the
 // worker-version expression, independently of the checked semantic
 // manifest identity. The mutation probes are not accepted font inputs.
 for(const source of ['src/native-reviewed-serif-fonts.json','assets/native-reviewed-serif-regular.otf','assets/native-reviewed-serif-bold.otf']){
  assert.equal(worker.filter(v=>v===source).length,1,source+' worker membership');
  for(const [i,opaque] of [false,true].entries())assert.notEqual(await workerVersion(source,opaque),bases[i],source+' worker binary recipe lane '+i);
 }
 // The carrier is now an actual scoped worker import, so its source
 // must invalidate both the worker and semantic recipe above.
});

test('Office extraction, association and adaptive proof edits invalidate the appropriate current recipes',async()=>{
 const packager=await file('build.mjs'),wf=packager.indexOf('const nativeWorkerFiles='),wl=packager.indexOf('const nativePdfWorker=',wf),sf=packager.indexOf('const semanticFiles='),sl=packager.indexOf('const domainRecipeSources=',sf),rf=packager.indexOf('const portions='),rl=packager.indexOf('const auditedLegacyRecipe=',rf);
 const semantic=runInNewContext(packager.slice(sf,sl)+'\nsemanticFiles;'),worker=runInNewContext(packager.slice(wf,packager.indexOf('const nativeWorkerVersion=',wf))+'\nnativeWorkerFiles;',{trainedPublic:false});
 const names=['office-source','office-style-alignment','translation-time-association','native-adaptive-authored-font','native-ordinary-primary-adaptive-source','pdf-adaptive-paragraph-carrier','pdf-adaptive-paragraph-style','pdf-paragraph-reflow','native-recovered-line-matching','immutable-adaptive-resource-catalog','adaptive-preview-source-session','adaptive-transparent-renderer-receipts','immutable-original-preservation-catalog','logical-role-source','native-recovered-overlap-optical','pdf-adaptive-disjoint-source-cohort','pending-verified-association','pdf-native-final-lifecycle'],preview='office-original-preview';
 const reads=new Map(),cached=async(path,encoding)=>{const key=path+'\0'+encoding;if(!reads.has(key))reads.set(key,actualRead(path,encoding));return reads.get(key);};
 const mutate=(changed,edit)=>async(path,encoding)=>{const v=await cached(path,encoding);if(changed!==path)return v;const text=typeof v==='string'?v:v.toString('utf8'),next=edit?edit(text):text+'\n// synthetic source change';assert.ok(next!==text,'mutation must reach current source '+path);return typeof v==='string'?next:Buffer.from(next);};
 const workerVersion=(readFile,opaque)=>runInNewContext('(async()=>{'+packager.slice(wf,wl)+'return nativeWorkerVersion;})()',{nativeWorkerBuild:true,trainedPublic:false,nativeOpaqueReview:opaque,mozilla:false,createHash,readFile});
 const semanticVersion=async(readFile,lite)=>{const nativeSerif=await verifiedPackagerSerifIdentity(packager,readFile);return runInNewContext('(async()=>{'+packager.slice(sf,sl)+packager.slice(rf,rl)+'return recipe;})()',{lite,trainedNative:false,trainedPublic:false,mozilla:false,codec:[],lock:'fixed-lock',ocrAssets:[],domainRecipeSources:new Map(),createHash,readFile,nativeSerif,...await officePinInputs(packager,readFile)});};
 const baselines=[];
 for(const mode of [false,true])baselines.push([await workerVersion(cached,mode),await semanticVersion(cached,mode)]);
 for(const name of [...names,preview]){
  const path='src/'+name+'.mjs';assert.equal(worker.filter(x=>x===path).length,1,path+' worker membership');assert.equal(semantic.filter(x=>x===name).length,name===preview?0:1,path+' semantic membership');
  for(const [i,mode] of [false,true].entries()){
   const read=mutate(path);assert.notEqual(await workerVersion(read,mode),baselines[i][0],path+' worker');
   const changed=await semanticVersion(read,mode);if(name===preview)assert.equal(changed,baselines[i][1],path+' presentation only');else assert.notEqual(changed,baselines[i][1],path+' semantic');
  }
 }
 const extraction=mutate('src/layout.mjs',v=>v.replace("const ar=zip(buffer), updates=new Map()", "const ar=zip(buffer), /* source grouping regression */ updates=new Map()"));
 const presentation=mutate('src/layout.mjs',v=>v.replace('source.attachPreview(preview);','source.attachPreview(preview); /* preview presentation regression */'));
 const identity=mutate('src/layout.mjs',v=>v.replace('if(digest)d.fileDigest=await digest;','if(digest)d.fileDigest=null;'));
 const dispatch=mutate('src/layout.mjs',v=>v.replace("type==='pptx'?presentation(bytes):['txt','log'].includes(type)?plainTextLayout(bytes)","type==='pptx'?office(bytes,type):['txt','log'].includes(type)?presentation(bytes)"));
 for(const [i,mode] of [false,true].entries()){
  assert.notEqual(await semanticVersion(extraction,mode),baselines[i][1],'Office selection must be part of semantic history');
  assert.notEqual(await semanticVersion(identity,mode),baselines[i][1],'exact source edition binding must change semantic history');
  assert.notEqual(await semanticVersion(dispatch,mode),baselines[i][1],'source format dispatch must change semantic history');
  assert.equal(await semanticVersion(presentation,mode),baselines[i][1],'Office presentation-only edit must not invalidate semantic history');
  assert.notEqual(await workerVersion(presentation,mode),baselines[i][0],'actual host layout identity still changes');
 }
});
