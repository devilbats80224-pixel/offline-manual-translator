import {chromium} from '@playwright/test';
import {pathToFileURL} from 'node:url';
import {resolve} from 'node:path';
import {stat} from 'node:fs/promises';
import assert from 'node:assert/strict';
const name=resolve('dist/維修手冊_輕量翻譯.html');
assert.ok((await stat(name)).size<5e6,'Light build accidentally carries a large model');
const b=await chromium.launch({executablePath:process.env.CHROME_PATH,headless:true,args:['--disable-background-networking']});
try{
 const c=await b.newContext({offline:true});const p=await c.newPage();
 const attempted=[];await c.route(/^https?:/u,x=>{attempted.push(x.request().url());return x.abort();});
 // Simulate site feature policy denying model creation; this test must never download a language pack.
 await p.addInitScript(()=>Object.defineProperty(globalThis,'Translator',{value:undefined,configurable:false}));
 await p.goto(pathToFileURL(name).href);
 assert.equal(await p.locator('script[data-resource]').count(),0);
 await p.locator('#prep').click();
 assert.match(await p.locator('#status').textContent(),/不提供本機翻譯/u);
 assert.ok(await p.locator('#go').isDisabled());
 assert.deepEqual(attempted,[]);
 console.log('LIGHT BUILD: no weights, disabled engine fails closed, no requests');
}finally{await b.close();}
