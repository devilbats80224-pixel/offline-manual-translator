import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {pathToFileURL} from 'node:url';
import {resolve} from 'node:path';
import {guideNamesForManifest,guideHistoricalScenes} from '../scripts/current-utility-guide-manifest.mjs';
export async function verifyCurrentUtilityGuideViewport(page,width){
 const current=JSON.parse(await readFile('illustrated-sop/current-ui-capture.json','utf8')),old=JSON.parse(await readFile('illustrated-sop/capture.json','utf8'));
 const expected=new Map([...current.capture.captures,...old.capture.captures.filter(x=>guideHistoricalScenes.includes(x.name))].map(x=>[x.name,x.dimensions]));
 await page.goto(pathToFileURL(resolve('illustrated-sop/current-ui.html')).href);
 assert.equal(await page.locator('main').getAttribute('data-guide-state'),['translator-current-utility-guide-manifest-v2','translator-current-utility-guide-manifest-v3','translator-current-utility-guide-manifest-v4'].includes(current.schema)?'current-minimal-public-preview':'current-controls-historical-preview');
 const images=await page.locator('img').all();assert.equal(images.length,guideNamesForManifest(current).length+guideHistoricalScenes.length);
 for(const im of images){const q=await im.evaluate(i=>{const r=i.getBoundingClientRect();return{name:i.getAttribute('src').split('/').at(-1),complete:i.complete&&i.naturalWidth>0,width:i.naturalWidth,height:i.naturalHeight,shownWidth:r.width,shownHeight:r.height};});assert.ok(q.complete&&expected.has(q.name),q.name);assert.deepEqual([q.width,q.height],expected.get(q.name));assert.ok(q.shownWidth>0&&q.shownHeight>0&&Math.abs(q.shownWidth/q.shownHeight-q.width/q.height)<.02,'uncropped guide '+q.name);}
 assert.equal(await page.locator('a[href="history.html"]').count(),2);assert.equal(await page.locator('.mobile figcaption').filter({hasText:'手機操作：'}).count(),images.length/2);
 const overflow=await page.evaluate(()=>({width:document.documentElement.scrollWidth,offenders:[...document.querySelectorAll('main,section,p,figure,div,span')].filter(e=>e.scrollWidth>e.clientWidth+1&&e.getBoundingClientRect().right>0).map(e=>({tag:e.tagName,id:e.id,client:e.clientWidth,scroll:e.scrollWidth})).slice(0,12)}));
 assert.equal(overflow.width,width,'current UI guide overflow '+width+' '+JSON.stringify(overflow.offenders));
 await page.locator('.toc a[href="#current-storage"]').click();assert.equal(new URL(page.url()).hash,'#current-storage');
 assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),width);
 return {width,images:images.length,actualTap:true,overflow:0};
}
