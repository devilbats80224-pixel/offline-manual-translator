import assert from 'node:assert/strict';

export async function verifyTitleSurprise(p){
 const start=p.locator('main header h1 #title-surprise-trigger'), dialog=p.locator('#title-surprise'),picture=dialog.locator('img');
 assert.match(await p.title(),/^翻譯翻譯/u);
 const research=p.locator('#public-research');
 const learning=p.locator('#learning-review');
 assert.equal(await learning.locator('summary').textContent(),'翻譯疑難紀錄（選用）');
 assert.match(await learning.locator('p').first().textContent(),/不需要自己翻譯/);
 assert.equal(await learning.locator('#learning-collect').isChecked(),false);
 assert.equal(await research.locator('summary').textContent(),'查公開料號與設備資料');
 assert.match(await research.locator('#lookup-source-scope').textContent(),/AMAT、ASML、LAM、KLA、TEL。即時上網查料號：目前接入 Foamtec/u,'describe current provider scope inside the tools, not as the tool name');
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
  const rect=img.getBoundingClientRect();
  const encoded=img.getAttribute('src').split(',')[1];
  const digest=await crypto.subtle.digest('SHA-256',Uint8Array.from(atob(encoded),c=>c.charCodeAt(0)));
  return {x:rect.x,y:rect.y,width:rect.width,height:rect.height,screenW:innerWidth,screenH:innerHeight,
   sha:[...new Uint8Array(digest)].map(x=>x.toString(16).padStart(2,'0')).join('')};
 });
 assert.equal(geometry.sha,'53f4dfe9b007a0a442c843a9a85d85f42a1cf7266113b6b28542318464045ba4','the second user-provided image must be exact, not the UI screenshot');
 assert.ok(geometry.x>=8&&geometry.y>=8&&geometry.x+geometry.width<=geometry.screenW-8&&geometry.y+geometry.height<=geometry.screenH-8,JSON.stringify(geometry));
 assert.ok(Math.abs(geometry.width/geometry.height-2048/944)<.02,'aspect preserved: '+JSON.stringify(geometry));
 assert.ok(geometry.width/geometry.screenW>.85||geometry.height/geometry.screenH>.85,'fit uses the available width or height');
 await picture.click();
 await dialog.waitFor({state:'visible'});
 await p.mouse.click(4,4);
 await dialog.waitFor({state:'hidden'});
 await start.focus();
 await p.keyboard.press('Enter');
 await dialog.waitFor({state:'visible'});
 await p.keyboard.press('Escape');
 await dialog.waitFor({state:'hidden'});
 assert.equal(await p.evaluate(()=>document.activeElement.id),'title-surprise-trigger');
}
