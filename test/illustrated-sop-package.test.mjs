import test from 'node:test';import assert from 'node:assert/strict';import {mkdtemp,writeFile,readFile,link,rm} from 'node:fs/promises';import {join} from 'node:path';
import {stageIllustratedGuide,guideRuntimeForOutput,verifyIllustratedGuideReadback,guideFiles,retinaGuideFiles,guideContents,validateUnobscuredPresentation,validateCurrentPublicManual,pdfGuideShellCompatible,currentPdfGuideRuntimeCompatible} from '../scripts/stage-illustrated-sop.mjs';
const receipt=JSON.parse(await readFile(new URL('../illustrated-sop/capture.json',import.meta.url),'utf8'));
const isRetina=receipt.schema==='translator-retina-guide-manifest-v2';
if(!isRetina)test('verified guide only stages exact real public manual and unchanged settings assets and independent live readback',async()=>{
 const dir=await mkdtemp(join(process.cwd(),'.paperflow-illustrated-guide-'));try{
  const html=await readFile(new URL('../illustrated-sop/index.html',import.meta.url),'utf8');assert.equal((html.match(/class="operation-context/g)||[]).length,30);assert.equal((html.match(/<figcaption>手機操作：/g)||[]).length,15);assert.doesNotMatch(html,/iPhone 操作|<a[^>]+href="images\//);assert.equal((html.match(/data-mark=/g)||[]).length,0);assert.ok(html.indexOf('data-guide-section="workflow"')<html.indexOf('id="06-check"')&&html.indexOf('id="07-export"')<html.indexOf('data-guide-section="appendix"'));assert.ok(['01-input','03-start','04-preview','05-region','06-check','07-export','02-setup','08-memory','09-public','10-workspace','11-history'].map(id=>html.indexOf('id="'+id+'"')).every((x,i,a)=>x>=0&&(i===0||x>a[i-1])));assert.ok(html.indexOf('id="07-export"')<html.indexOf('data-guide-section="appendix"')&&html.indexOf('data-guide-section="appendix"')<html.indexOf('id="02-setup"'));assert.match(html,/目前譯層/); assert.match(html,/「另做手動辨識草稿」/); assert.match(html,/記住修正/); assert.match(html,/進階：指定現場術語/); assert.match(html,/匯出 JSON 修正檔/); assert.match(html,/比較手上兩份 PDF（不翻譯）/); assert.match(html,/正文 8／8、圖片頁面 0／8/);assert.match(html,/公開原文短段或技術術語作為 Crossref 文獻查詢字串送出/);assert.match(html,/自動公開查詢不傳整份原稿、檔名、圖片、私人段落/);assert.match(html,/SOP 離線接收器不走這項連網查詢/);assert.doesNotMatch(html,/只使用本工具允許的公開短代碼/);
  const receipt=JSON.parse(await readFile(new URL('../illustrated-sop/capture.json',import.meta.url),'utf8'));assert.equal(validateUnobscuredPresentation(receipt).size,26);assert.equal(validateCurrentPublicManual(receipt).size,22);for(const mutate of [r=>r.currentPublicManual.capture.verifiedWholeTranslation=true,r=>r.currentPublicManual.capture.actual[0].image="圖片頁面 8 / 8",r=>r.currentPublicManual.capture.originalSHA="0".repeat(64),r=>r.currentPublicManual.addendum.captures.find(q=>q.name==="03-region-drag-mobile.png").actualNativeSelection.actualMode=false,r=>r.currentPublicManual.capture.captures[0].geometry[0].actualHit=false]){const broken=structuredClone(receipt);mutate(broken);assert.throws(()=>validateCurrentPublicManual(broken),/Actual public manual|unobscured/);}for(const change of [q=>q.presentation.captures[0].geometry[0].actualHit=false,q=>q.presentation.captures[0].geometry[0].protectedClear=false,q=>q.presentation.captures.find(q=>q.name==='05-page-mobile.png').geometry[0].n=2,q=>{const b=q.presentation.captures.find(q=>q.name==='06-reading-mobile.png').geometry[0];b.badge.x=b.frame.x;}]){const broken=structuredClone(receipt);change(broken);assert.throws(()=>validateUnobscuredPresentation(broken),/unobscured/);}
  const mark={commit:'a'.repeat(40),index_sha256:'b'.repeat(64)};await writeFile(join(dir,'build.json'),JSON.stringify(mark));
  const out=await stageIllustratedGuide(dir);assert.equal(Object.keys(out).length,32);assert.equal(JSON.parse(await readFile(join(dir,'build.json'))).index_sha256,mark.index_sha256);
  const serve=async url=>{const path=new URL(url).pathname.slice(1);return new Response(await readFile(join(dir,path)));};
  assert.equal(await verifyIllustratedGuideReadback(dir,'https://fixture.invalid',{fetcher:serve}),guideFiles.length);
  const change=async url=>new URL(url).pathname.endsWith('01-input-mobile.png')?new Response(Buffer.from('changed')):serve(url);
  await assert.rejects(verifyIllustratedGuideReadback(dir,'https://fixture.invalid',{fetcher:change}),/deployed bytes mismatch/);
  await assert.rejects(stageIllustratedGuide(dir,{shell:join(dir,'build.json')}),/UI source changed/);
 }finally{await rm(dir,{recursive:true,force:true});}
});

if(isRetina)test('actual Retina guide native screenshot, explicit comparison and unchanged runtime staging/readback',async()=>{
 const html=await readFile(new URL('../illustrated-sop/index.html',import.meta.url),'utf8');
 assert.equal((html.match(/class="operation-context/g)||[]).length,38);assert.equal((html.match(/<figcaption>手機操作：/g)||[]).length,19);
 for(const stem of ['05-page-original','05-page-translated','03-region-baseline','03-region-drag','03-region-result','03-region-undo'])for(const mode of ['desktop','mobile'])assert.ok(html.includes('images/'+stem+'-'+mode+'.png'));
 for(const text of ['原文比例 100%','原文比例 0%','框選前','真正的綠色選取框','放開後','還原原文','尚未翻譯的文字','原稿與譯稿沒有改寫','正文 8／8、圖片頁面 0／8','不代表本例已完成匯出'])assert.ok(html.includes(text),text);
 assert.doesNotMatch(html,/iPhone 操作|<a[^>]+href="images\//);
 const dir=await mkdtemp(join(process.cwd(),'.paperflow-illustrated-guide-'));try{
  // The protected docs lane supplies the independent observed runtime pin.
  // A standalone unit run exercises package mechanics only; the actual Pages
  // stage separately pins the independently built or streamed runtime.
  const mark=process.env.SOP_RUNTIME_PIN?JSON.parse(process.env.SOP_RUNTIME_PIN):{commit:receipt.capture.deployedCommit,index_sha256:receipt.capture.htmlSHA};
  await writeFile(join(dir,'build.json'),JSON.stringify(mark));
  if(mark.index_sha256!==receipt.capture.htmlSHA){
   assert.ok(process.env.SOP_RUNTIME_STAGE,'Expected exact staged runtime for launch compatibility');
   const stagedRuntime=JSON.parse(await readFile(join(process.env.SOP_RUNTIME_STAGE,'build.json'),'utf8'));
   for(const [k,v] of Object.entries(mark))assert.equal(stagedRuntime[k],v,'Staged runtime pin changed '+k);
   // Same immutable staged root already checked against its full hash, not a second download/copy.
   await link(join(process.env.SOP_RUNTIME_STAGE,'index.html'),join(dir,'index.html'));
  }
  const compatible=await guideRuntimeForOutput(dir);const files=await guideContents(undefined,{expectedRuntime:compatible});assert.equal(files.size,40);
  const staged=await stageIllustratedGuide(dir);assert.equal(Object.keys(staged).length,40);assert.equal(JSON.parse(await readFile(join(dir,'build.json'))).index_sha256,mark.index_sha256);
  const serve=async url=>new Response(await readFile(join(dir,new URL(url).pathname.slice(1))));
  assert.equal(await verifyIllustratedGuideReadback(dir,'https://fixture.invalid',{fetcher:serve}),retinaGuideFiles.length);
  const change=async url=>new URL(url).pathname.endsWith('03-region-result-mobile.png')?new Response(Buffer.from('changed')):serve(url);
  await assert.rejects(verifyIllustratedGuideReadback(dir,'https://fixture.invalid',{fetcher:change}),/deployed bytes mismatch/);
  await assert.rejects(stageIllustratedGuide(dir,{shell:join(dir,'build.json')}),/UI source changed/);
 }finally{await rm(dir,{recursive:true,force:true});}
});

test('independent PDF guide retains historical capture identity only for the exact unchanged PDF shell and hidden Office additions',async()=>{
 const {createHash}=await import('node:crypto'),shell=await readFile(new URL('../src/shell.html',import.meta.url));
 assert.equal(pdfGuideShellCompatible(shell),true);
 const text=shell.toString('utf8');
 for(const bad of [text.replace('PDF 拖曳對照','不同操作'),text.replace('id="office-compare-open" hidden','id="office-compare-open"'),text.replace('.office-preview-notes','main'),text.replace('id="region-mode"','id="region-other"')])assert.equal(pdfGuideShellCompatible(Buffer.from(bad)),false);
 const prefix=text.slice(0,text.indexOf('@@TITLE_SURPRISE@@')).replace('@@REPEAT_BUILD@@','a'.repeat(64)).replace('@@REPEAT_LEGACY@@','b'.repeat(64));
 const pack=Buffer.from(prefix+'synthetic-data</template><script>/* arbitrary engine */</script></html>'),root={commit:'a'.repeat(40),index_sha256:createHash('sha256').update(pack).digest('hex')};
 assert.equal(currentPdfGuideRuntimeCompatible(root,pack),true);
 assert.equal(currentPdfGuideRuntimeCompatible(root,Buffer.from(pack.toString().replace('arbitrary engine','changed engine'))),false,'current staged root hash is independently mandatory');
 const wrong=Buffer.from(pack.toString().replace('PDF 拖曳對照','不同操作'));
 assert.equal(currentPdfGuideRuntimeCompatible({...root,index_sha256:createHash('sha256').update(wrong).digest('hex')},wrong),false,'real PDF guide controls cannot be replaced by a new runtime fingerprint');
});
