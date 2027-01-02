import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdir,mkdtemp,writeFile,readFile,readdir,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {execFileSync} from 'node:child_process';
import {gzipSync} from 'node:zlib';
import {createHash} from 'node:crypto';
import {launchFiles,launchHead,stripLaunchHtml,assertLaunchBytes,launchHtml,launchCompatibleCaptureRuntime} from '../scripts/pages-launch-icons.mjs';
import {stagePages} from '../scripts/stage-pages.mjs';
import {splitSharedFrames} from '../scripts/shared-frame-assets.mjs';

test('Pages publishes only the exact tested full bundle and its release identity',async()=>{
 const dir=await mkdtemp(join(tmpdir(),'paperflow-pages-'));
 try{
  const bundle=join(dir,'維修手冊_離線翻譯.html');
  const sha='1'.repeat(40),out=join(dir,'site'),bytes=Buffer.from(`<!doctype html><html lang="zh-Hant"><head><meta http-equiv="Content-Security-Policy" content="default-src 'none'; img-src blob: data:; connect-src blob: https://example.test/; worker-src blob:;"></head></html>`);
  await writeFile(bundle,bytes);const module=Buffer.from('export const sopContextualProtocol="session-document-pack-v1";');await writeFile(join(dir,'sop-contextual-session-v1.mjs'),module);
  await writeFile(join(dir,'unrelated-private-fixture.pdf'),'do not publish');
  await writeFile(join(dir,'ci-no-model-test-fixture.html'),'internal synthetic regression only');
  await stagePages(bundle,out,sha);
  assert.deepEqual((await readdir(out)).sort(),['build.json','index.html','sop-contextual-session-v1.mjs','sop-full.html','sop-pdf.html',...launchFiles].sort());
  const root=await readFile(join(out,'index.html'),'utf8');assert.ok(root.includes(launchHead));assert.equal(stripLaunchHtml(root),bytes.toString());for(const n of launchFiles)assertLaunchBytes(n,await readFile(join(out,n)));assert.deepEqual(await readFile(join(out,'sop-contextual-session-v1.mjs')),module);
  const bridge=await readFile(join(out,'sop-pdf.html'),'utf8');
  assert.doesNotMatch(bridge,/data-sop-native-host-preview/u);
  assert.match(bridge,/data-sop-pdf-bridge="v1"/u);
  assert.match(bridge,/connect-src blob: data:;/u);
  assert.doesNotMatch(bridge,/https:\/\/example\.test/u);
  const full=await readFile(join(out,'sop-full.html'),'utf8');
  assert.match(full,/data-sop-native-host-preview="verified-v1"/u);
  assert.doesNotMatch(bytes.toString(),/data-sop-native-host-preview/u);
  assert.match(full,/data-sop-full-bridge="v1"/u);
  assert.match(full,/connect-src blob: data:;/u);
  assert.doesNotMatch(full,/https:\/\/example\.test/u);
  assert.deepEqual(JSON.parse(await readFile(join(out,'build.json'),'utf8')),{commit:sha,index_sha256:createHash('sha256').update(root).digest('hex'),sop_pdf_sha256:createHash('sha256').update(bridge).digest('hex'),sop_full_sha256:createHash('sha256').update(full).digest('hex'),sop_contextual_session_sha256:createHash('sha256').update(module).digest('hex')});
  await assert.rejects(stagePages(bundle,out,'abc'),/commit/u);
 }finally{await rm(dir,{recursive:true,force:true});}
});

test('Pages retry names isolate attempts and the exact uploaded ID must become visible', async()=>{
 const mod=await import('../scripts/stage-pages.mjs');
 const publishName=mod.pagesArtifactName??(()=> 'github-pages');
 const wait=mod.waitForPagesArtifact??(async()=>null);
 const first=publishName('48941047893','1'), second=publishName('48941047893','2');
 assert.notEqual(first,second,'GitHub Pages must not see two same-named artifacts after a retry');
 const old={name:first,id:81,expired:false,size_in_bytes:900};
 const current={name:second,id:82,expired:false,size_in_bytes:900};
 const responses=[[old],[old,current]];
 const delays=[];
 assert.equal(await wait({name:second,id:'82',read:async()=>responses.shift(),sleep:async d=>delays.push(d),delays:[0,7]}),current);
 assert.deepEqual(delays,[7]);
 await assert.rejects(wait({name:second,id:'82',read:async()=>[current,{...current,id:99}],delays:[0]}),/multiple/i);
 await assert.rejects(wait({name:second,id:'82',read:async()=>[old,{...current,id:99}],delays:[0]}),/unexpected/i);
 await assert.rejects(wait({name:second,id:'82',read:async()=>[{...current,expired:true}],delays:[0]}),/expired/i);
});

test('CI hands off one attempt-scoped artifact name across upload, visibility check and deploy',async()=>{
 const raw=await readFile(new URL('../.github/workflows/verify.yml',import.meta.url),'utf8');
 const job=raw.split('  pages-deploy:')[1];
 assert.match(job,/id: pages-artifact-name/u);
 assert.match(job,/uses: actions\/upload-pages-artifact@v4\n        with:\n          name: \$\{\{ steps\.pages-artifact-name\.outputs\.name \}\}/u);
 assert.match(job,/PAGE_ARTIFACT_ID:\s+\$\{\{ steps\.pages-upload\.outputs\.artifact_id \}\}/u);
 assert.match(job,/uses: actions\/deploy-pages@v4\n        id: deployment\n        with:\n          artifact_name: \$\{\{ steps\.pages-artifact-name\.outputs\.name \}\}/u);
 assert.match(job,/Read back the deployed release and exact page bytes/u);
});

test('only exact metadata reversal can rebind the prior actually captured runtime identity',()=>{
 const html='<html><meta http-equiv="Content-Security-Policy" content="default-src \'none\'; img-src blob: data:;"><p>unchanged runtime</p></html>';
 const H=x=>createHash('sha256').update(x).digest('hex'),prior={commit:'a'.repeat(40),index_sha256:H(html)},root=Buffer.from(launchHtml(html)),runtime={commit:'b'.repeat(40),index_sha256:H(root)};
 assert.deepEqual(launchCompatibleCaptureRuntime(runtime,root,prior),{commit:runtime.commit,index_sha256:prior.index_sha256});
 assert.throws(()=>launchCompatibleCaptureRuntime(runtime,Buffer.from('corrupt'),prior),/identity mismatch/);
 const wrong=Buffer.from(launchHtml(html.replace('unchanged runtime','changed runtime')));
 assert.throws(()=>launchCompatibleCaptureRuntime({...runtime,index_sha256:H(wrong)},wrong,prior),/not the exact prior/);
});

test('legacy local-only SOP refusal stays distinct from new exact launch metadata refusal',async()=>{
 const dir=await mkdtemp(join(tmpdir(),'paperflow-pages-negative-'));
 try{
  const bundle=join(dir,'original.html'),sha='1'.repeat(40);
  await writeFile(join(dir,'sop-contextual-session-v1.mjs'),'export const exact=1;');
  await writeFile(bundle,'<html lang="en"><title>missing CSP</title></html>');
  const old=join(dir,'old-refusal');
  await assert.rejects(stagePages(bundle,old,sha),/Local-only SOP policy not applied/u);
  assert.deepEqual(await readdir(old),[]);
  await writeFile(bundle,"<html lang=\"en\"><meta http-equiv=\"Content-Security-Policy\" content=\"default-src 'none'; connect-src blob: https://example.test/;\"></html>");
  const metadata=join(dir,'metadata-refusal');
  await assert.rejects(stagePages(bundle,metadata,sha),/Exact root CSP needed for launch metadata/u);
  assert.deepEqual(await readdir(metadata),[]);
 }finally{await rm(dir,{recursive:true,force:true});}
});

test('byte-pinned launch manifest remains exact after Windows-style Git checkout',async()=>{
 const dir=await mkdtemp(join(tmpdir(),'paperflow-launch-crlf-'));
 try{
  const name='pages-launch-icons/manifest.webmanifest',source=await readFile(new URL('../'+name,import.meta.url));
  await mkdir(join(dir,'pages-launch-icons'));
  await writeFile(join(dir,name),source);
  try{await writeFile(join(dir,'.gitattributes'),await readFile(new URL('../.gitattributes',import.meta.url)));}catch(e){if(e.code!=='ENOENT')throw e;}
  const git=(...args)=>execFileSync('git',['-c','core.autocrlf=true','-c','core.safecrlf=false',...args],{cwd:dir,stdio:'pipe'});
  git('init','-q');git('add','--all');await rm(join(dir,name));git('checkout-index','--force','--',name);
  const checked=await readFile(join(dir,name));
  assert.deepEqual(checked,source,'Windows-style checkout must preserve the exact byte-pinned manifest');
  assertLaunchBytes('manifest.webmanifest',checked);
 }finally{await rm(dir,{recursive:true,force:true});}
});

test('protected guide-only acceptance stages the root before both package and browser checks',async()=>{
 const workflow=await readFile(new URL('../.github/workflows/verify.yml',import.meta.url),'utf8');
 const docs=workflow.split('  sop-docs:')[1].split('  bundle:')[0];
 assert.match(docs,/Stage the exact guide and actual candidate package[\s\S]*stagePinnedTranslatorGuideRoot[\s\S]*expectedRuntime:p[\s\S]*stageIllustratedGuide\("sop-check"\)[\s\S]*node --test[^\n]*illustrated-sop-package.test.mjs[\s\S]*SOP_RUNTIME_STAGE: sop-check[\s\S]*SOP_PACKAGE_ROOT: sop-check\/sop/u);
 const testSource=await readFile(new URL('./illustrated-sop-package.test.mjs',import.meta.url),'utf8');
 assert.match(testSource,/SOP_RUNTIME_STAGE[\s\S]*await link\(join\(process.env.SOP_RUNTIME_STAGE,'index.html'\)[\s\S]*compatible=await guideRuntimeForOutput\(dir\)[\s\S]*guideContents\(undefined,\{expectedRuntime:compatible\}\)[\s\S]*stageIllustratedGuide\(dir\)/u);
});

test('website stages each immutable known frame payload exactly once while offline source retains inline tags',async()=>{
 const dir=await mkdtemp(join(tmpdir(),'paperflow-shared-frames-'));
 try{
  const edition='a'.repeat(64),packed=gzipSync('retained exact fixture'),payload=packed.toString('base64'),hash=createHash('sha256').update(packed).digest('hex'),tag='<script type="application/octet-stream" data-core-frame-edition="'+edition+'">'+payload+'</script>';
  const bundle=join(dir,'offline.html'),out=join(dir,'site'),html='<!doctype html><html lang="zh-Hant"><meta http-equiv="Content-Security-Policy" content="default-src \'none\'; img-src blob: data:; connect-src blob: https://example.test/;"><title>test</title>'+tag;
  await writeFile(bundle,html);await writeFile(join(dir,'sop-contextual-session-v1.mjs'),'export {}');
  await stagePages(bundle,out,'a'.repeat(40));
  const manifest=JSON.parse(await readFile(join(out,'build.json'),'utf8')),name=edition+'-'+hash+'.bin';
  assert.deepEqual(manifest.shared_frame_assets,{[name]:{sha256:hash,bytes:packed.length}});
  assert.deepEqual(await readFile(join(out,'assets/core-frames',name)),packed);
  for(const n of ['index.html','sop-pdf.html','sop-full.html']){const b=await readFile(join(out,n),'utf8');assert.ok(!b.includes(tag));assert.match(b,/paperflow-shared-frames/u);assert.match(b,/https:\/\/devilbats80224-pixel.github.io\/offline-manual-translator\/assets\/core-frames\//u);}
  assert.equal(await readFile(bundle,'utf8'),html);
 }finally{await rm(dir,{recursive:true,force:true});}
});

test('frame extraction uses exact byte offsets after multilingual text and rejects noncanonical chunks',()=>{
 const edition='b'.repeat(64),packed=Buffer.concat([Buffer.from([31,139]),Buffer.alloc(65537,0xa4)]),payload=packed.toString('base64'),tag='<script type="application/octet-stream" data-core-frame-edition="'+edition+'">'+payload+'</script>\n';
 const source='<!doctype html><html lang="zh-Hant"><meta http-equiv="Content-Security-Policy" content="connect-src blob:;"><p>封裝😀</p>'+tag+'<p>原文結束</p></html>';
 const byte=splitSharedFrames(Buffer.from(source)),string=splitSharedFrames(source);
 assert.equal(byte.html.toString(),string.html);assert.deepEqual(byte.assets,string.assets);assert.deepEqual(byte.entries.get(edition).payload,packed);
 assert.match(byte.html.toString(),/封裝😀.*原文結束/u);
 assert.throws(()=>splitSharedFrames(Buffer.from(source.replace(payload,payload.slice(0,65532)+'AA=='+payload.slice(65536)))),/Invalid frame payload/u);
});
