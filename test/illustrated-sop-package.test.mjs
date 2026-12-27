import test from 'node:test';import assert from 'node:assert/strict';import {mkdtemp,writeFile,readFile,rm} from 'node:fs/promises';import {join} from 'node:path';
import {stageIllustratedGuide,verifyIllustratedGuideReadback,guideFiles,validateUnobscuredPresentation} from '../scripts/stage-illustrated-sop.mjs';
test('verified guide only stages exact synthetic assets and independent live readback',async()=>{
 const dir=await mkdtemp(join(process.cwd(),'.paperflow-illustrated-guide-'));try{
  const html=await readFile(new URL('../illustrated-sop/index.html',import.meta.url),'utf8');assert.equal((html.match(/class="operation-context/g)||[]).length,26);assert.equal((html.match(/<figcaption>手機操作：/g)||[]).length,13);assert.doesNotMatch(html,/iPhone 操作|<a[^>]+href="images\//);assert.equal((html.match(/data-mark=/g)||[]).length,0);assert.ok(html.indexOf('data-guide-section="workflow"')<html.indexOf('id="06-check"')&&html.indexOf('id="07-export"')<html.indexOf('data-guide-section="appendix"'));assert.match(html,/正文 1／1、圖片頁面 0／1/);assert.match(html,/公開原文短段或技術術語作為 Crossref 文獻查詢字串送出/);assert.match(html,/自動公開查詢不傳整份原稿、檔名、圖片、私人段落/);assert.match(html,/SOP 離線接收器不走這項連網查詢/);assert.doesNotMatch(html,/只使用本工具允許的公開短代碼/);
  const receipt=JSON.parse(await readFile(new URL('../illustrated-sop/capture.json',import.meta.url),'utf8'));assert.equal(validateUnobscuredPresentation(receipt).size,26);for(const change of [q=>q.presentation.captures[0].geometry[0].actualHit=false,q=>q.presentation.captures[0].geometry[0].protectedClear=false,q=>q.presentation.captures.find(q=>q.name==='05-page-mobile.png').geometry[0].n=2,q=>{const b=q.presentation.captures.find(q=>q.name==='06-reading-mobile.png').geometry[0];b.badge.x=b.frame.x;}]){const broken=structuredClone(receipt);change(broken);assert.throws(()=>validateUnobscuredPresentation(broken),/unobscured/);}
  const mark={commit:'a'.repeat(40),index_sha256:'b'.repeat(64)};await writeFile(join(dir,'build.json'),JSON.stringify(mark));
  const out=await stageIllustratedGuide(dir);assert.equal(Object.keys(out).length,28);assert.equal(JSON.parse(await readFile(join(dir,'build.json'))).index_sha256,mark.index_sha256);
  const serve=async url=>{const path=new URL(url).pathname.slice(1);return new Response(await readFile(join(dir,path)));};
  assert.equal(await verifyIllustratedGuideReadback(dir,'https://fixture.invalid',{fetcher:serve}),guideFiles.length);
  const change=async url=>new URL(url).pathname.endsWith('01-input-mobile.png')?new Response(Buffer.from('changed')):serve(url);
  await assert.rejects(verifyIllustratedGuideReadback(dir,'https://fixture.invalid',{fetcher:change}),/deployed bytes mismatch/);
  await assert.rejects(stageIllustratedGuide(dir,{shell:join(dir,'build.json')}),/UI source changed/);
 }finally{await rm(dir,{recursive:true,force:true});}
});
