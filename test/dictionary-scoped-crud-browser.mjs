import assert from 'node:assert/strict';
import {createReadStream} from 'node:fs';
import {readFile,stat} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {createServer} from 'node:http';
import {once} from 'node:events';
import {chromium,expect} from '@playwright/test';
import {rememberCorrection,serializeCorrections} from '../src/translation-memory.mjs';
import {parseGlossary} from '../src/core.mjs';
import {openUtility} from './open-advanced.mjs';
import {readVetted} from './read-vetted-browser.mjs';

const layout='維修手冊_離線翻譯.html',target='dist/'+layout,hash=createHash('sha256');
for await(const bytes of createReadStream(target))hash.update(bytes);
assert.ok((await readFile('dist/SHA256SUMS','utf8')).includes(hash.digest('hex')+'  '+layout),'exact verified bundle');
const size=(await stat(target)).size,server=createServer((req,res)=>{
 if(req.method!=='GET'||req.url!=='/')return res.writeHead(404).end();
 res.writeHead(200,{'content-type':'text/html; charset=utf-8','content-length':size});createReadStream(target).pipe(res);
});
server.listen(0,'127.0.0.1');await once(server,'listening');const origin='http://127.0.0.1:'+server.address().port+'/';
const browser=await chromium.launch({headless:true}),context=await browser.newContext({viewport:{width:390,height:844},serviceWorkers:'block'});
const errors=[];let outward=0;
try{
 await context.route(/^https?:/u,route=>route.request().url()===origin&&route.request().isNavigationRequest()?route.continue():(outward++,route.abort()));
 await context.routeWebSocket('**/*',async socket=>{outward++;await socket.close();});
 const page=await context.newPage();page.on('pageerror',e=>errors.push(e.name));
 const open=async()=>{await page.reload({timeout:90000});await page.waitForFunction(()=>!document.getElementById('file').disabled,null,{timeout:15000});await openUtility(page,'relations');};
 await page.goto(origin,{timeout:90000});
 await page.waitForFunction(()=>!document.getElementById('file').disabled,null,{timeout:15000});
 const localSource='Check the film on the cover.',oldTarget='確認外蓋上的薄膜。',changedTarget='檢查蓋上的薄膜。',scopeA='fab:amat-endura-degas',scopeB='fab:amat-endura-preclean';
 const approved=rememberCorrection(rememberCorrection([],{scope:scopeA,source:localSource,translation:oldTarget}),{scope:scopeB,source:localSource,translation:oldTarget});
 assert.equal(approved.length,2,'two distinct independently scoped records');
 const pair=(source,target)=>page.locator('.relation-row').filter({has:page.getByText(source,{exact:true})}).filter({has:page.getByText(target,{exact:true})});
 const seek=async(source,target)=>{
  const input=page.locator('#relation-search'),next=page.locator('#relation-next');
  await input.fill('');await input.fill(source);
  for(let n=0;n<100;n++){
   const count=await pair(source,target).count();
   if(count){assert.equal(count,1,'exact pair grouped once');return true;}
   if(await next.isDisabled())return false;
   await next.click();
  }
  assert.fail('dictionary pagination did not terminate');
 };
 const records=async()=>JSON.parse(await page.evaluate(readVetted,'corrections')).items.filter(x=>x.source===localSource).map(({scope,translation})=>({scope,translation})).sort((a,b)=>a.scope.localeCompare(b.scope));
 await openUtility(page,'storage');await page.locator('#portable-backup-import').setInputFiles({name:'reviewed-two-scope-qa.json',mimeType:'application/json',buffer:Buffer.from(serializeCorrections(approved))});
 await expect(page.locator('#memory-status')).toContainText('已新增 2 筆修正');
 assert.deepEqual(await records(),[{scope:scopeA,translation:oldTarget},{scope:scopeB,translation:oldTarget}]);
 await openUtility(page,'relations');await page.locator('#relation-search').fill(localSource);
 await expect(pair(localSource,oldTarget)).toHaveCount(1);await pair(localSource,oldTarget).click();
 const provenance=page.locator('#relation-detail .relation-provenance > li');await expect(provenance).toHaveCount(2);
 await provenance.filter({hasText:/\/degas|／degas/iu}).getByRole('button',{name:'編輯',exact:true}).click();
 await expect(page.locator('#relation-edit-source')).not.toBeEditable();
 await page.locator('#relation-edit-target').fill(changedTarget);await page.getByRole('button',{name:'儲存',exact:true}).click();
 await expect(pair(localSource,changedTarget)).toHaveCount(1);await expect(pair(localSource,oldTarget)).toHaveCount(1);
 assert.deepEqual(await records(),[{scope:scopeA,translation:changedTarget},{scope:scopeB,translation:oldTarget}]);
 await open();await page.locator('#relation-search').fill(localSource);
 await expect(pair(localSource,changedTarget)).toHaveCount(1);await expect(pair(localSource,oldTarget)).toHaveCount(1);
 await pair(localSource,oldTarget).click();await expect(provenance).toHaveCount(1);await expect(provenance).toContainText('preclean');
 await pair(localSource,changedTarget).click();await expect(provenance).toHaveCount(1);await expect(provenance).toContainText('degas');
 page.once('dialog',d=>d.dismiss());await page.getByRole('button',{name:'刪除',exact:true}).click();await expect(pair(localSource,changedTarget)).toHaveCount(1);
 page.once('dialog',d=>d.accept());await page.getByRole('button',{name:'刪除',exact:true}).click();await expect(pair(localSource,changedTarget)).toHaveCount(0);
 assert.deepEqual(await records(),[{scope:scopeB,translation:oldTarget}],'deleting A leaves B');
 await open();await page.locator('#relation-search').fill(localSource);
 await expect(pair(localSource,oldTarget)).toHaveCount(1);await expect(pair(localSource,changedTarget)).toHaveCount(0);
 assert.deepEqual(await records(),[{scope:scopeB,translation:oldTarget}]);
 // Immutable built-in term stays inspectable: override is a separate local
 // record and its deletion restores the baseline through the same durable store.
 const builtinSource='wafer',defaultTarget='晶圓',overrideTarget='測試晶圓';
 assert.equal(await seek(builtinSource,defaultTarget),true);await pair(builtinSource,defaultTarget).click();
 await expect(page.locator('#relation-detail').getByRole('button',{name:'刪除',exact:true})).toHaveCount(0);
 await page.getByRole('button',{name:'自訂譯法',exact:true}).click();
 await page.locator('#relation-edit-target').fill(overrideTarget);await page.getByRole('button',{name:'儲存',exact:true}).click();
 await expect(page.locator('#relation-count')).toContainText('已儲存');assert.equal(await seek(builtinSource,overrideTarget),true);
 assert.equal(parseGlossary(await page.locator('#terms').inputValue()).get(builtinSource),overrideTarget);
 assert.equal(parseGlossary(JSON.parse(await page.evaluate(readVetted,'glossary')).terms).get(builtinSource),overrideTarget);
 await open();assert.equal(await seek(builtinSource,overrideTarget),true);await pair(builtinSource,overrideTarget).click();
 page.once('dialog',d=>d.accept());await page.getByRole('button',{name:'刪除',exact:true}).click();
 await expect(page.locator('#relation-count')).toContainText('已刪除');assert.equal(await seek(builtinSource,overrideTarget),false);assert.equal(await seek(builtinSource,defaultTarget),true);
 await open();assert.equal(await seek(builtinSource,overrideTarget),false);assert.equal(await seek(builtinSource,defaultTarget),true);
 assert.equal(parseGlossary(await page.locator('#terms').inputValue()).get(builtinSource),defaultTarget);
 assert.equal(parseGlossary(JSON.parse(await page.evaluate(readVetted,'glossary')).terms).get(builtinSource),defaultTarget);
 assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),true);
 assert.equal(outward,0);assert.deepEqual(errors,[]);
 console.log(JSON.stringify({verified:'actual scoped correction isolation and immutable builtin override restoration',groupedPairScopes:2,scopeAReload:true,scopeADeletedOnly:true,scopeBPersisted:true,overridePersisted:true,builtinDefaultRestoredAfterReload:true,outward,errors:errors.length}));
}finally{await context.close();await browser.close();server.closeAllConnections();await new Promise(r=>server.close(r));}
