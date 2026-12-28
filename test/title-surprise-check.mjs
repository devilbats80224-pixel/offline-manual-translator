import assert from 'node:assert/strict';
import {learningKey,addLearningHints,serializeLearningQueue} from '../src/learning-queue.mjs';

export async function verifyTitleSurprise(p){
 const start=p.locator('main header h1 #title-surprise-trigger'), dialog=p.locator('#title-surprise'),picture=dialog.locator('img'), frame=dialog.locator('#title-surprise-frame');
 assert.match(await p.title(),/^翻譯翻譯/u);
 const research=p.locator('#public-research'),learning=p.locator('#learning-review'),tools=p.locator('#tools-open');
 // Optional operations share one visible flat toolbar entry, never two nested main-page summaries.
 assert.equal(await tools.count(),1);
 assert.equal(await tools.isVisible(),true);
 assert.equal(await tools.getAttribute('aria-expanded'),'false');
 assert.equal(await learning.isVisible(),false);
 assert.equal(await research.isVisible(),false);
 await tools.click();
 assert.equal(await tools.getAttribute('aria-expanded'),'true');
 assert.equal(await learning.isVisible(),true);
 assert.equal(await research.isVisible(),true);
 for(const id of ['ordinary-network-option','short-network-option'])assert.equal(await p.locator('#'+id).isVisible(),false,'manual network consent remains hidden for a fresh document-free session: '+id);
 assert.equal(await learning.evaluate(e=>e.parentElement.id),'advanced-panel');
 assert.equal(await research.evaluate(e=>e.parentElement.id),'advanced-panel');
 assert.equal(await learning.locator(':scope > h3').first().textContent(),'待核對片段');
 assert.match(await learning.locator('p').first().textContent(),/不需要自己翻譯/);
 assert.equal(await learning.locator('#learning-collect').isChecked(),false);
 assert.equal(await research.locator(':scope > h3').first().textContent(),'公開資料查證');
 assert.match(await research.locator('#lookup-source-scope').textContent(),/AMAT、ASML、LAM、KLA、TEL。即時上網查料號：目前接入 Foamtec 公開型錄，化學品身分查美國 NIH PubChem/u,'describe current provider scope inside the tools, not as the tool name');
 await tools.click();
 assert.equal(await tools.getAttribute('aria-expanded'),'false');
 assert.equal(await learning.isVisible(),false);
 assert.equal(await research.isVisible(),false);
 assert.equal(await start.innerText(),'離線翻譯整份設備文件');
 assert.equal(await start.getAttribute('title'),null,'pointer users must not see a hint');
 assert.equal(await start.evaluate(e=>getComputedStyle(e).cursor),await start.evaluate(e=>getComputedStyle(e.parentElement).cursor));
 assert.equal(await picture.getAttribute('src'),null,'no image decoding until the heading is used');
 assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true,'main layout must fit this viewport');
 await dialog.waitFor({state:'hidden'});
 await start.click();
 await dialog.waitFor({state:'visible'});
 await p.waitForFunction(()=>document.getElementById('title-surprise-image').naturalWidth===2048);
 const geometry=await picture.evaluate(async img=>{
  const outer=img.closest('#title-surprise-frame');
  if(!outer)return null;
  const rect=outer.getBoundingClientRect(), full=img.getBoundingClientRect(), scale=full.width/2048;
  const encoded=img.getAttribute('src').split(',')[1];
  const digest=await crypto.subtle.digest('SHA-256',Uint8Array.from(atob(encoded),c=>c.charCodeAt(0)));
  return {x:rect.x,y:rect.y,width:rect.width,height:rect.height,screenW:innerWidth,screenH:innerHeight,
   sourceBounds:[(rect.x-full.x)/scale,(rect.y-full.y)/scale,(rect.right-full.x)/scale,(rect.bottom-full.y)/scale],
   outsideTarget:document.elementFromPoint(rect.x+rect.width/2,rect.y-2)?.id,
   sha:[...new Uint8Array(digest)].map(x=>x.toString(16).padStart(2,'0')).join('')};
 });
 assert.ok(geometry,'Must crop the source letterbox with a distinct visible frame.');
 assert.equal(geometry.sha,'53f4dfe9b007a0a442c843a9a85d85f42a1cf7266113b6b28542318464045ba4','the second user-provided image must be exact, not the UI screenshot');
 assert.ok(geometry.x>=8&&geometry.y>=8&&geometry.x+geometry.width<=geometry.screenW-8&&geometry.y+geometry.height<=geometry.screenH-8,JSON.stringify(geometry));
 assert.ok(Math.abs(geometry.width/geometry.height-1676/709)<.02,'aspect preserved: '+JSON.stringify(geometry));
 assert.ok(geometry.width/geometry.screenW>.85||geometry.height/geometry.screenH>.85,'fit uses the available width or height');
 assert.deepEqual(geometry.sourceBounds.map(Math.round),[186,117,1862,826],'Only the film area, including the subtitles, belongs to the image hit area');
 assert.equal(geometry.outsideTarget,'title-surprise','A point in the former letterbox now belongs to the backdrop');
 await frame.click();
 await dialog.waitFor({state:'visible'});
 await p.mouse.click(geometry.x+geometry.width/2,geometry.y-2);
 await dialog.waitFor({state:'hidden'});
 await start.focus();
 await p.keyboard.press('Enter');
 await dialog.waitFor({state:'visible'});
 await p.keyboard.press('Escape');
 await dialog.waitFor({state:'hidden'});
 assert.equal(await p.evaluate(()=>document.activeElement.id),'title-surprise-trigger');
}

// Real product app in a private fresh browser context. Review evidence is not a verified relation.
export async function verifyFlatToolsOptIn(browser,profile,url){
 const c=await browser.newContext({...profile,serviceWorkers:'block'});
 const source='Synthetic item for optional local review.',blob=serializeLearningQueue(addLearningHints([], [{scope:'fab',kind:'translation',reason:'draft-no-target-script',source}],{file:'local-review-fixture.pdf',page:1}));
 const outbound=[],errors=[];
 try{
  await c.addInitScript(({key,blob})=>{localStorage.setItem(key+'.enabled','on');localStorage.setItem(key,blob);},{key:learningKey,blob});
  await c.route(/^https?:/u,r=>{if(r.request().url()===url&&r.request().isNavigationRequest())return r.continue();outbound.push(r.request().method());return r.abort();});
  const p=await c.newPage();p.on('pageerror',e=>errors.push(e.name));await p.goto(url,{timeout:90000});
  const tools=p.locator('#tools-open'),queue=p.locator('#learning-list li');
  assert.equal(await queue.count(),0,'no pending source list mounted while its optional pane is closed');
  await tools.click();
  assert.equal(await p.locator('#learning-review').isVisible(),true);
  assert.equal(await p.locator('#public-research').isVisible(),true);
  assert.equal(await p.locator('#learning-collect').isChecked(),true);
  assert.match(await p.locator('#learning-count').textContent(),/本機 1 筆待確認/u);
  assert.equal(await queue.count(),1);
  assert.match(await queue.first().textContent(),/Synthetic item for optional local review\./);
  assert.equal(await p.locator('#learning-export').isEnabled(),true);
  await tools.click();
  assert.equal(await p.locator('#learning-review').isVisible(),false);
  await p.locator('#relation-open').click();
  await p.locator('#relation-search').fill(source);
  assert.equal(await p.locator('.relation-row').count(),0,'review evidence is not a verified pair');
  await tools.click();
  assert.equal(await queue.count(),1,'reopening the same flat pane refreshes retained opt-in records');
  await p.locator('#learning-collect').uncheck();
  assert.equal(await queue.count(),0);
  assert.equal(await p.locator('#learning-export').isEnabled(),false);
  assert.equal(await p.evaluate(key=>localStorage.getItem(key+'.enabled'),learningKey),'off');
  assert.deepEqual(outbound,[]);assert.deepEqual(errors,[]);
  console.log('Verified actual flat optional review visibility, opted-in queue refresh, no unverified relation or network request');
 }finally{await c.close();}
}
