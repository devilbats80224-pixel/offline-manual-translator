import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {pathToFileURL} from 'node:url';
import {resolve} from 'node:path';
import {guideNamesForManifest,guideHistoricalScenes} from '../scripts/current-utility-guide-manifest.mjs';
export async function verifyCurrentUtilityGuideViewport(page,width){
 const current=JSON.parse(await readFile('illustrated-sop/current-ui-capture.json','utf8')),old=JSON.parse(await readFile('illustrated-sop/capture.json','utf8'));
 const expected=new Map([...current.capture.captures,...(current.nativePicker?.capture.captures??[]),...old.capture.captures.filter(x=>guideHistoricalScenes.includes(x.name))].map(x=>[x.name,x.dimensions]));
 await page.goto(pathToFileURL(resolve('illustrated-sop/current-ui.html')).href);
 assert.equal(await page.locator('main').getAttribute('data-guide-state'),current.schema==='translator-current-utility-guide-manifest-v2'?'current-minimal-public-preview':'current-controls-historical-preview');
 const images=await page.locator('img').all();assert.equal(images.length,guideNamesForManifest(current).length+guideHistoricalScenes.length);
 for(const mode of ['desktop','mobile']){
 await page.locator('.'+mode+'-mode-link').click();assert.equal(await page.locator('.mode-'+mode).isVisible(),true);assert.equal(await page.locator('.mode-'+(mode==='desktop'?'mobile':'desktop')).isVisible(),false);
 for(const im of await page.locator(".mode-"+mode+" img").all()){const q=await im.evaluate(i=>{const r=i.getBoundingClientRect();return{name:i.getAttribute('src').split('/').at(-1),complete:i.complete&&i.naturalWidth>0,width:i.naturalWidth,height:i.naturalHeight,shownWidth:r.width,shownHeight:r.height,objectFit:getComputedStyle(i).objectFit};});assert.ok(q.complete&&expected.has(q.name),q.name);assert.deepEqual([q.width,q.height],expected.get(q.name));assert.ok(q.shownWidth>0&&q.shownHeight>0&&q.objectFit==='contain','uncropped guide '+q.name);}
 const link=page.locator('.mode-'+mode+' .toc a[href="#'+(mode==='mobile'?'m-':'')+'current-storage"]');await link.click();assert.equal(new URL(page.url()).hash,'#'+(mode==='mobile'?'m-':'')+'current-storage');await page.reload();assert.equal(await page.locator('.mode-'+mode).isVisible(),true);assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),width);
 }
 assert.equal(await page.locator('a[href="history.html"]').count(),2);assert.equal(await page.locator('.mobile figcaption').filter({hasText:'手機操作：'}).count(),(images.length-(current.nativePicker?.capture.captures.length??0))/2);
 const overflow=await page.evaluate(()=>({width:document.documentElement.scrollWidth,offenders:[...document.querySelectorAll('main,section,p,figure,div,span')].filter(e=>e.scrollWidth>e.clientWidth+1&&e.getBoundingClientRect().right>0).map(e=>({tag:e.tagName,id:e.id,client:e.clientWidth,scroll:e.scrollWidth})).slice(0,12)}));
 assert.equal(overflow.width,width,'current UI guide overflow '+width+' '+JSON.stringify(overflow.offenders));

 assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),width);
 if(await page.locator('.guide-figure').count())await verifyGuideLocalActions(page,current,old);
 return {width,images:images.length,actualTap:true,overflow:0};
}

// Same actual current guide geometry in product and guide-only acceptance.
export async function verifyGuideLocalActions(page,manifest,historic){
 const manual=new Map((manifest.manualCurrentAnnotations?.rows??[]).map(r=>[r.name,r.regions.map(g=>g.box)]));
  const all=[...manifest.capture.captures.map(c=>({name:c.name,width:c.viewport.width,height:c.viewport.height,rects:manual.get(c.name)??c.geometry.map(g=>[g.x,g.y,g.x+g.width,g.y+g.height]),outlined:manual.has(c.name)})),...(manifest.nativePicker?.annotations.rows??[]).map(c=>({name:c.name,width:1440,height:1000,rects:c.regions.map(g=>g.box),outlined:true})),...historic.capture.captures.filter(c=>/^(05-page-(original|translated)|03-region-(drag|result))/.test(c.name)).map(c=>({name:c.name,width:c.scene.viewport.width,height:c.scene.viewport.height,rects:[[c.scene.roi.x,c.scene.roi.y,c.scene.roi.x+c.scene.roi.w,c.scene.roi.y+c.scene.roi.h]],outlined:true}))];
  for(const mode of ['desktop','mobile']){await page.locator('.'+mode+'-mode-link').click();const observations=await page.evaluate(({caps,mode})=>{const failures=[],distances=[];for(const c of caps){const card=[...document.querySelectorAll('figure.guide-figure')].find(q=>q.querySelector('img')?.getAttribute('src')==='images/'+c.name);if(!card||!card.querySelector('.guide-note')||card.querySelector('.guide-key')){failures.push(c.name+':missing adjacent action');continue;}if(!card.closest('.mode-'+mode))continue;const im=card.querySelector('img').getBoundingClientRect(),marks=[...card.querySelectorAll('.guide-action')],outlines=[...card.querySelectorAll('.guide-outline')],boxes=c.rects.map(b=>({x:im.x+b[0]*im.width/c.width,y:im.y+b[1]*im.height/c.height,right:im.x+b[2]*im.width/c.width,bottom:im.y+b[3]*im.height/c.height}));if(marks.length!==boxes.length||(c.outlined&&outlines.length!==boxes.length)){failures.push(c.name+':annotation count');continue;}if(c.outlined)for(const [j,o] of outlines.entries()){const a=o.getBoundingClientRect(),b=boxes[j];if([a.x-b.x,a.y-b.y,a.right-b.right,a.bottom-b.bottom].some(v=>Math.abs(v)>.3))failures.push(c.name+':outline geometry');}for(const [j,o] of marks.entries()){const a=o.getBoundingClientRect(),b=boxes[j];const number=Number(o.textContent.split(' ')[0]),top=card.closest('.step').querySelectorAll('.topic-actions li')[number-1];if(!Number.isSafeInteger(number)||!top||!top.textContent.startsWith(o.textContent.replace(/^\d+ /,''))||a.x<im.x-.2||a.right>im.right+.2||a.y<im.y-.2||a.bottom>im.bottom+.2)failures.push(c.name+':action text or clipping');const intersects=g=>Math.min(a.right,g.right)-Math.max(a.x,g.x)>.2&&Math.min(a.bottom,g.bottom)-Math.max(a.y,g.y)>.2;if(boxes.some(intersects))failures.push(c.name+':action obscures a control');if(marks.slice(j+1).some(q=>intersects(q.getBoundingClientRect())))failures.push(c.name+':action label collision');const d=Math.hypot(Math.max(b.x-a.right,a.x-b.right,0),Math.max(b.y-a.bottom,a.y-b.bottom,0));distances.push({name:c.name,number,ownerDistance:d});}}return {failures,distances};},{caps:all,mode});
  assert.deepEqual(observations.failures,[],'actual guide red actions must be individually local, never cover controls or use detached legends');
  console.log(JSON.stringify({mode,actualGuideOwnerDistances:observations.distances}));}
}
