import test from 'node:test';import assert from 'node:assert/strict';import {createHash} from 'node:crypto';import {mkdtemp,readFile,rm} from 'node:fs/promises';import {join} from 'node:path';
import {stagePinnedTranslatorRuntime,stagePinnedTranslatorGuideRoot} from '../scripts/stage-pinned-sop-runtime.mjs';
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

test('docs acceptance stages only the exact official root and matching launch assets once, no deployment authority',async()=>{
 const {launchFiles,launchHtml,launchCompatibleCaptureRuntime}=await import('../scripts/pages-launch-icons.mjs');
 const original='<html><meta http-equiv="Content-Security-Policy" content="default-src \'none\'; img-src blob: data:;"></html>';
 const published={'index.html':launchHtml(original)};
 for(const name of launchFiles)published[name]=await readFile(new URL('../pages-launch-icons/'+name,import.meta.url));
 const pin={...m,index_sha256:H(published['index.html'])},prior={commit:'a'.repeat(40),index_sha256:H(original)};
 const requested=[];
 const fetcher=(bad='',raced=false)=>async(url,opts)=>{
  assert.equal(opts.redirect,'error');assert.ok(url.startsWith('https://devilbats80224-pixel.github.io/offline-manual-translator/'));
  const key=url.split('/').at(-1);requested.push(key);
  const body=key==='build.json'?JSON.stringify(raced&&requested.filter(k=>k===key).length>1?{...pin,commit:'b'.repeat(40)}:pin):key===bad?'altered':published[key];
  assert.notEqual(body,undefined,'No bridge bundle or private path requested');
  const r=new Response(body,{status:200});Object.defineProperty(r,'url',{value:url});return r;
 };
 const d=await mkdtemp(join(process.cwd(),'.pinned-guide-root-'));try{
  const dest=join(d,'ok'),q=await stagePinnedTranslatorGuideRoot({dest,expectedRuntime:pin,fetcher:fetcher()});
  assert.equal(q.publicationAuthorized,false);assert.deepEqual(q.assetNames,['index.html',...launchFiles]);
  assert.deepEqual(requested,['build.json','index.html',...launchFiles,'build.json']);
  assert.deepEqual(JSON.parse(await readFile(join(dest,'build.json'),'utf8')),pin);
  const rootBytes=await readFile(join(dest,'index.html'));
  assert.deepEqual(launchCompatibleCaptureRuntime(pin,rootBytes,prior),{commit:pin.commit,index_sha256:prior.index_sha256});
  assert.throws(()=>launchCompatibleCaptureRuntime(pin,rootBytes,{...prior,index_sha256:'f'.repeat(64)}),/not the exact prior/);
  await assert.rejects(stagePinnedTranslatorGuideRoot({dest:join(d,'bad'),expectedRuntime:pin,fetcher:fetcher('index.html')}),/SHA mismatch/);
  requested.length=0;
  await assert.rejects(stagePinnedTranslatorGuideRoot({dest:join(d,'race'),expectedRuntime:pin,fetcher:fetcher('',true)}),/changed during/);
 }finally{await rm(d,{recursive:true,force:true});}
});
test('guide-only full staging retains shared public frame payload and refuses changed bytes',async()=>{
 const dir=await mkdtemp(join(process.cwd(),'.pinned-shared-frame-')),payload='ZXhhY3Q=',sha=H(payload),name='a'.repeat(64)+'-'+sha+'.bin',pin={...m,shared_frame_assets:{[name]:{sha256:sha,bytes:payload.length}}};
 const read=bad=>async(url)=>{const path=url.split('/').at(-1);const body=path==='build.json'?JSON.stringify(pin):path===name?(bad?'mismatch':payload):paths[path];const r=new Response(body);Object.defineProperty(r,'url',{value:url});return r;};
 try{const dest=join(dir,'full');const q=await stagePinnedTranslatorRuntime({dest,expectedRuntime:pin,fetcher:read(false)});assert.equal(await readFile(join(dest,'assets/core-frames',name),'utf8'),payload);assert.deepEqual(q.runtime,pin);assert.ok(q.assetNames.includes('assets/core-frames/'+name));
  await assert.rejects(stagePinnedTranslatorRuntime({dest:join(dir,'bad'),expectedRuntime:pin,fetcher:read(true)}),/Shared frame/);
 }finally{await rm(dir,{recursive:true,force:true});}
});
test('common runtime guide-only publication retains exact executable and lazy binary once',async()=>{
 const dir=await mkdtemp(join(process.cwd(),'.pinned-shared-runtime-')),script='document.write("public");',binary=Buffer.from([1,2,3]),files={[H(script)+'.js']:script,[H(binary)+'.bin']:binary},pin={...m,shared_runtime_assets:Object.fromEntries(Object.entries(files).map(([n,v])=>[n,{sha256:H(v),bytes:Buffer.byteLength(v)}]))};
 const fetcher=async(url)=>{const name=url.split('/').at(-1),body=name==='build.json'?JSON.stringify(pin):files[name]??paths[name],r=new Response(body);Object.defineProperty(r,'url',{value:url});return r;};
 try{const full=join(dir,'full'),result=await stagePinnedTranslatorRuntime({dest:full,expectedRuntime:pin,fetcher});assert.deepEqual(result.runtime,pin);for(const [n,v] of Object.entries(files))assert.deepEqual(await readFile(join(full,'assets/runtime',n)),Buffer.from(v));
 const guide=join(dir,'guide');await stagePinnedTranslatorGuideRoot({dest:guide,expectedRuntime:pin,fetcher});assert.equal(await readFile(join(guide,'assets/runtime',H(script)+'.js'),'utf8'),script);await assert.rejects(readFile(join(guide,'assets/runtime',H(binary)+'.bin')),/ENOENT/);
 }finally{await rm(dir,{recursive:true,force:true});}
});
