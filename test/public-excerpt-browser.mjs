import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {createReadStream,statSync} from 'node:fs';
import {createServer} from 'node:http';
import {chromium,webkit,devices} from '@playwright/test';
import {PDFDocument,StandardFonts} from 'pdf-lib';

const profile=process.argv[2]??'desktop', ios=profile==='ios-webkit';
const html='dist/維修手冊_離線翻譯.html',len=statSync(html).size;
const phrase='Inspect the graphite electrode in the oxide etch chamber.';
const allowedDigest='1bf30f9d194cda0d8a5fc50c148cb735560b0ff50e4353f53737cfd8c7002b82';
const key='paperflow.searched-public-references.v1';
const fixture=async(input)=>{
 const d=await PDFDocument.create(),f=await d.embedFont(StandardFonts.Helvetica),p=d.addPage([520,350]);
 p.drawText(input,{x:30,y:280,size:12,font:f});return Buffer.from(await d.save());
};
const published=await fixture(phrase),privateCopy=await fixture(phrase+' Private revision X500');
const fixtureDigest=createHash('sha256').update(published).digest('hex');
const novelQuery='defect reduction semiconductor wafer plasma etch';
const novelPublished=await fixture('The plasma etch chamber cleaning process supports defect reduction.');
const secondPublished=await fixture('Metal etch chamber cleaning improves defect reduction.');
const novelDigest=createHash('sha256').update(novelPublished).digest('hex');
const secondDigest=createHash('sha256').update(secondPublished).digest('hex');
const secondAllowed='d2285e0fd8031c9102a7ea459e99b65864cef64b176aa470b36d1b3aad61e5e3';
const server=createServer((q,r)=>{
 if(q.url!=='/'||q.method!=='GET')return r.writeHead(404).end();
 r.writeHead(200,{'Content-Type':'text/html;charset=utf-8','Content-Length':len,'Cache-Control':'no-store'});createReadStream(html).pipe(r);
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const origin='http://127.0.0.1:'+server.address().port+'/';
let b;
try{
 b=await (ios?webkit:chromium).launch(ios?{}:{executablePath:process.env.CHROME_PATH});
 const ctx=await b.newContext({...ios?devices['iPhone 13']:profile==='android-chromium'?devices['Pixel 7']:{},serviceWorkers:'block'});
 // Synthetic file only: treat its exact binary SHA as registered. This is
 // the original CI HTML; there is no replacement for the search or store.
 await ctx.addInitScript(({fixtureDigest,allowedDigest,novelDigest,secondDigest,secondAllowed})=>{
  const subtle=crypto.subtle,original=subtle.digest.bind(subtle);
  subtle.digest=async (...args)=>{
   const res=await original(...args),hex=[...new Uint8Array(res)].map(n=>n.toString(16).padStart(2,'0')).join('');
   const replacement=hex===fixtureDigest||hex===novelDigest?allowedDigest:hex===secondDigest?secondAllowed:null;
   return replacement?Uint8Array.from(replacement.match(/.{2}/g),h=>parseInt(h,16)).buffer:res;
  };
 },{fixtureDigest,allowedDigest,novelDigest,secondDigest,secondAllowed});
 const requests=[],blocked=[];
 await ctx.route(/^https?:/u,async r=>{
  const req=r.request(),u=new URL(req.url());
  if(req.isNavigationRequest()&&req.url()===origin)return r.continue();
  if(u.origin!=='https://api.crossref.org'||u.pathname!=='/works'){blocked.push(req.url());return r.abort();}
  requests.push({query:u.searchParams.get('query.bibliographic'),method:req.method(),body:req.postData(),referer:(await req.allHeaders()).referer});
  const known=u.searchParams.get('query.bibliographic');
  const evidence=known===novelQuery?[{DOI:'10.1109/asmc64512.2025.11010698',title:['A New and Innovative In situ Plasma Etch Pin-up Clean for Defect Reduction and Process Simplification']}]:
   known===phrase?[{DOI:'10.1234/ci-graphite',title:['Graphite electrode performance in oxide etch chambers']}]:[];
  return r.fulfill({contentType:'application/json',headers:{'access-control-allow-origin':'*'},body:JSON.stringify({message:{items:evidence}})});
 });
 const page=await ctx.newPage();await page.goto(origin,{timeout:90000});
 const choose=bytes=>page.locator('#file').setInputFiles({name:'do-not-send-name.pdf',mimeType:'application/pdf',buffer:bytes});
 await choose(published);
 await page.waitForFunction(k=>Boolean(localStorage.getItem(k)),key,{timeout:60000}).catch(async error=>{
  throw Error('公開短段自動查證：預期可信來源入庫；實際 '+await page.locator('#public-excerpt-status').textContent()+' / '+await page.locator('#status').textContent(),{cause:error});
 });
 await page.locator('.doc-tab[data-stage=ready]').waitFor({timeout:65000});
 assert.deepEqual(requests,[{query:phrase,method:'GET',body:null,referer:undefined}]);
 const records=await page.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);
 assert.ok(records.some(r=>r.matches.includes('graphite electrode')));
 assert.ok(!JSON.stringify(records).includes(phrase));
 await page.reload({timeout:90000});
 assert.match(await page.locator('#public-excerpt-results').textContent(),/graphite electrode/u);
 await choose(privateCopy);
 await page.locator('.doc-tab[data-stage=ready]').waitFor({timeout:65000});
 assert.equal(requests.length,1,'selecting the same filename with a changed, unverified document must not query');
 await page.reload({timeout:90000});
 await choose(novelPublished);
 await page.waitForFunction(k=>JSON.parse(localStorage.getItem(k)??'[]').some(r=>r.learned?.some(e=>e.en==='defect reduction'&&e.row===31283)),key,{timeout:60000}).catch(async error=>{
  throw Error('公開新術語查證：預期機械術語原始列及公開文獻共同證實；實際 '+await page.locator('#public-excerpt-status').textContent()+' / '+await page.locator('#status').textContent(),{cause:error});
 });
 assert.equal(requests.filter(x=>x.query===novelQuery).length,1);
 await page.reload({timeout:90000});
 assert.match(await page.locator('#public-excerpt-results').textContent(),/國家教育研究院/u);
 await choose(secondPublished);
 await page.locator('.doc-tab[data-stage=ready]').waitFor({timeout:65000});
 assert.match(await page.locator('#results').innerText(),/減少缺陷/u);
 assert.equal(requests.filter(x=>x.query===novelQuery).length,1,'a second verified matching manual must reuse the locally learned term, not requery it');
 assert.deepEqual(blocked,[]);
 console.log(profile+': compiled public search, verified vocabulary and source attribution, reuse in a second approved publication, private PDF never sent');
}finally{
 try{await b?.close();}finally{server.closeAllConnections();await new Promise(r=>server.close(r));}
}
