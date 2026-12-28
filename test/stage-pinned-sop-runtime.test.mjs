import test from 'node:test';import assert from 'node:assert/strict';import {createHash} from 'node:crypto';import {mkdtemp,readFile,rm} from 'node:fs/promises';import {join} from 'node:path';
import {stagePinnedTranslatorRuntime} from '../scripts/stage-pinned-sop-runtime.mjs';
const H=x=>createHash('sha256').update(x).digest('hex');
const paths={'index.html':'index fixture','sop-pdf.html':'pdf fixture','sop-full.html':'full fixture','sop-contextual-session-v1.mjs':'module fixture'};
const m={commit:'1'.repeat(40),index_sha256:H(paths['index.html']),sop_pdf_sha256:H(paths['sop-pdf.html']),sop_full_sha256:H(paths['sop-full.html']),sop_contextual_session_sha256:H(paths['sop-contextual-session-v1.mjs'])};
function mock({bad='',stale=false,changeAfter=false}={}){let reads=0;return async(url,opts)=>{
 assert.equal(opts.redirect,'error');assert.ok(url.startsWith('https://devilbats80224-pixel.github.io/offline-manual-translator/'));
 const key=url.split('/').at(-1);let body=paths[key];if(key==='build.json'){reads++;body=JSON.stringify({...m,commit:stale||(changeAfter&&reads>1)?'2'.repeat(40):m.commit});}
 if(key===bad)body='wrong runtime';const res=new Response(body,{status:200});Object.defineProperty(res,'url',{value:url});return res;
};}
test('preserve every immutable official runtime asset; never grant publication',async()=>{
 const d=await mkdtemp(join(process.cwd(),'.pinned-sop-'));try{
  const dest=join(d,'package'),q=await stagePinnedTranslatorRuntime({dest,expectedRuntime:m,fetcher:mock()});
  assert.equal(q.publicationAuthorized,false);assert.deepEqual(JSON.parse(await readFile(join(dest,'build.json'),'utf8')),m);
  for(const [k,v] of Object.entries(paths))assert.equal(await readFile(join(dest,k),'utf8'),v);
  await assert.rejects(stagePinnedTranslatorRuntime({dest,expectedRuntime:m,fetcher:mock()}),/EEXIST/);
 }finally{await rm(d,{recursive:true,force:true});}
});
test('reject stale, digest mismatch and mid-stage live change',async()=>{
 const d=await mkdtemp(join(process.cwd(),'.pinned-sop-'));try{
  await assert.rejects(stagePinnedTranslatorRuntime({dest:join(d,'stale'),expectedRuntime:m,fetcher:mock({stale:true})}),/changed before/);
  await assert.rejects(stagePinnedTranslatorRuntime({dest:join(d,'bad'),expectedRuntime:m,fetcher:mock({bad:'sop-full.html'})}),/SHA mismatch/);
  await assert.rejects(stagePinnedTranslatorRuntime({dest:join(d,'race'),expectedRuntime:m,fetcher:mock({changeAfter:true})}),/changed during/);
 }finally{await rm(d,{recursive:true,force:true});}
});
test('snapshot pin before awaited fetch, reject accessor or changed mutable source',async()=>{
 const d=await mkdtemp(join(process.cwd(),'.pinned-sop-'));try{
  const mutable={...m},fetcher=mock();
  const q=await stagePinnedTranslatorRuntime({dest:join(d,'pin'),expectedRuntime:mutable,fetcher:async(...a)=>{mutable.sop_full_sha256='0'.repeat(64);return fetcher(...a);}});
  assert.equal(q.runtime.sop_full_sha256,m.sop_full_sha256);assert.ok(Object.isFrozen(q.runtime));
  let invoked=false;const getter={...m};Object.defineProperty(getter,'index_sha256',{enumerable:true,get(){invoked=true;return m.index_sha256;}});
  await assert.rejects(stagePinnedTranslatorRuntime({dest:join(d,'getter'),expectedRuntime:getter,fetcher:mock()}),/Exact observed runtime/);
  assert.equal(invoked,false);
 }finally{await rm(d,{recursive:true,force:true});}
});

test('guide-only deployment retains exact official root launch assets and rejects altered live bytes',async()=>{
 const {launchFiles,launchHtml}=await import('../scripts/pages-launch-icons.mjs');
 const published={...paths,'index.html':launchHtml('<html><meta http-equiv="Content-Security-Policy" content="default-src \'none\'; img-src blob: data:;"></html>')};
 for(const name of launchFiles)published[name]=await readFile(new URL('../pages-launch-icons/'+name,import.meta.url));
 const pin={...m,index_sha256:H(published['index.html'])};
 const fetcher=bad=>async(url,opts)=>{assert.equal(opts.redirect,'error');const key=url.split('/').at(-1);const r=new Response(key==='build.json'?JSON.stringify(pin):key===bad?'mutated':published[key],{status:200});Object.defineProperty(r,'url',{value:url});return r;};
 const d=await mkdtemp(join(process.cwd(),'.pinned-icon-'));try{
  const dest=join(d,'ok'),q=await stagePinnedTranslatorRuntime({dest,expectedRuntime:pin,fetcher:fetcher('')});
  assert.equal(q.publicationAuthorized,false);
  for(const name of launchFiles){assert.ok(q.assetNames.includes(name));assert.deepEqual(await readFile(join(dest,name)),published[name]);}
  await assert.rejects(stagePinnedTranslatorRuntime({dest:join(d,'bad'),expectedRuntime:pin,fetcher:fetcher('icon-192.png')}),/Launch asset hash mismatch/);
 }finally{await rm(d,{recursive:true,force:true});}
});
