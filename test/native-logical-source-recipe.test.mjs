import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFile} from 'node:fs/promises';
import {runInNewContext} from 'node:vm';
import test from 'node:test';
import {packagerFixtureRead,verifiedPackagerSerifIdentity} from './packager-serif-identity-fixture.mjs';
const actualRead=packagerFixtureRead({});
const changedRead=changed=>async(name,encoding)=>{const value=await actualRead(name,encoding);return name===changed?(typeof value==='string'?value+'\n// synthetic source change':Buffer.concat([value,Buffer.from('\n// synthetic source change')])):value;};

const file=path=>readFile(new URL('../'+path,import.meta.url),'utf8');
const sources=['core','native-item-ownership','native-split-clip-runtime','native-split-clip-source','native-damaged-ligature-source','native-repeated-glyph-logical-source','logical-contextual-source'];

test('every logical source module invalidates the actual worker stamp and is sealed in semantic history',async()=>{
 const packager=await file('build.mjs');
 const first=packager.indexOf('const nativeWorkerFiles='),last=packager.indexOf('const nativePdfWorker=',first);
 const sf=packager.indexOf('const semanticFiles='),sl=packager.indexOf('const domainRecipeSources=',sf);
 assert.ok(first>=0&&last>first&&sf>=0&&sl>sf);
 const semantic=runInNewContext(packager.slice(sf,sl)+'\nsemanticFiles;');
 for(const opaque of [false,true]){
  const version=changed=>runInNewContext('(async()=>{'+packager.slice(first,last)+'return nativeWorkerVersion;})()',{
   nativeWorkerBuild:true,nativeOpaqueReview:opaque,createHash,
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
 const semantic=runInNewContext(packager.slice(sf,sl)+'\nsemanticFiles;'),worker=runInNewContext(packager.slice(wf,packager.indexOf('const nativeWorkerVersion=',wf))+'\nnativeWorkerFiles;');
 const names=['native-rect-vector-source','native-disjoint-icc-raster-source','pdf-native-row-span-pilot','pdf-preserved-raster-resource-closure','pdf-image-bounds','native-paragraph-physical-source','native-reviewed-singleton-effective-style','native-original-resource-preservation','pdf-native-scoped-omission','pdf-native-resource-witness','rotated-native-frame','native-reviewed-singleton-wire','native-reviewed-singleton-worker-source','native-reviewed-singleton-carrier','native-generic-page-paint','native-generic-stamped-page-verification','native-generic-target-tile','native-generic-commit-collector','pdf-native-scoped-layout','native-logical-role-physical-candidate','native-logical-role-page-omission','native-logical-role-clip-geometry','logical-role-source-pins','verified-corpus-terms','layout-report'];
 const read=changedRead;
 const workerVersion=(changed,opaque)=>runInNewContext('(async()=>{'+packager.slice(wf,wl)+'return nativeWorkerVersion;})()',{nativeWorkerBuild:true,nativeOpaqueReview:opaque,createHash,readFile:read(changed)});
 // Execute the actual list/recipe expression for both semantic modes;
 // unrelated dynamic approved-domain source values remain invariant.
 const semanticVersion=async(changed,lite)=>{const readFile=read(changed),nativeSerif=await verifiedPackagerSerifIdentity(packager,readFile);return runInNewContext('(async()=>{'+packager.slice(sf,sl)+packager.slice(rf,rl)+'return recipe;})()',{lite,codec:[],lock:'fixed-lock',ocrAssets:[],domainRecipeSources:new Map(),createHash,readFile,nativeSerif});};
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
