import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFile} from 'node:fs/promises';
import {runInNewContext} from 'node:vm';
import test from 'node:test';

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
   readFile:async name=>(await file(name))+(name===changed?'\n// synthetic source change':'')
  });
  const before=await version(null);
  for(const name of sources){
   assert.equal(semantic.filter(value=>value===name).length,1,name+' semantic recipe membership');
   assert.notEqual(await version('src/'+name+'.mjs'),before,name+' actual native worker stamp');
  }
 }
});
