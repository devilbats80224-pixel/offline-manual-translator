// Test-only disk adapter. No native FSA picker/permission claim and never a production route.
import {createServer} from 'node:http';
import {readFile,writeFile,rename,mkdtemp,rm,readdir} from 'node:fs/promises';
import {resolve,join} from 'node:path';
import {tmpdir} from 'node:os';
import {randomUUID,createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
const token=randomUUID(),dir=await mkdtemp(join(tmpdir(),'paperflow-physical-fixture-'));
const profile=await mkdtemp(join(tmpdir(),'paperflow-browser-fixture-'));
const source=resolve('src');
const names=new Set(['paperflow-local-backup-v1.json','paperflow-data-a.v1.json','paperflow-data-b.v1.json']);
const server=createServer(async(req,res)=>{
 try{
  const u=new URL(req.url,'http://localhost');
  if(req.method==='GET'&&u.pathname==='/')return res.writeHead(200,{'content-type':'text/html'}).end('<title>Synthetic full origin clear proof</title>');
  if(req.method==='GET'&&['/src/public-technical-phrase-pack.json','/src/public-reconstructed-body-catalog.json','/src/native-filename-footer-catalog.json','/src/reviewed-complete-native-source-groups.json','/src/public-manual-source-manifest.json','/src/reviewed-recovered-native-target.json','/src/reviewed-public-contextual-seed.json'].includes(u.pathname))return res.writeHead(200,{'content-type':'application/json'}).end(await readFile(join(source,u.pathname.slice('/src/'.length))));
  const m=u.pathname.match(/^\/src\/([a-z-]+\.mjs)$/);
  if(m&&req.method==='GET')return res.writeHead(200,{'content-type':'text/javascript'}).end(await readFile(join(source,m[1])));
  const path=u.pathname.split('/'),name=path[4];
  if(path.length!==5||path[1]!==token||!['before','after'].includes(path[2])||path[3]!=='fixture'||!names.has(name))return res.writeHead(404).end();
  const file=join(dir,path[2]+'-'+name);
  if(req.method==='GET')return res.end(await readFile(file));
  if(req.method!=='PUT')return res.writeHead(405).end();
  let count=0;const chunks=[];
  for await(const b of req){count+=b.length;if(count>50000)return res.writeHead(413).end();chunks.push(b);}
  const transient=file+'.'+randomUUID();await writeFile(transient,Buffer.concat(chunks),{mode:0o600,flag:'wx'});await rename(transient,file);res.writeHead(204).end();
 }catch(err){res.writeHead(err.code==='ENOENT'?404:500).end();}
});
server.listen(0,'127.0.0.1');await new Promise(ok=>server.once('listening',ok));
const origin='http://127.0.0.1:'+server.address().port;
const manifest=async()=>Object.fromEntries(await Promise.all((await readdir(dir)).sort().map(async n=>[n,createHash('sha256').update(await readFile(join(dir,n))).digest('hex')])));
let ctx,page;
const outside=[];
async function launch(){
 ctx=await chromium.launchPersistentContext(profile,{executablePath:process.env.CHROME_PATH,headless:true,args:['--disable-background-networking','--disable-sync','--disable-component-update','--no-first-run']});
 await ctx.route(/^https?:/u,r=>new URL(r.request().url()).origin===origin?r.continue():(outside.push(r.request().url()),r.abort()));
 page=ctx.pages()[0]??await ctx.newPage();await page.goto(origin);
}
async function phase(mode,op){return page.evaluate(async ({token,mode,op})=>{
 const {openDocumentHistory}=await import('/src/document-history.mjs');
 const {makeLocalBackup,selectBackupRestore,flushFolderRemovals}=await import('/src/local-document-backup.mjs');
 const {createDurableMemory,indexedMemoryIO}=await import('/src/local-durable-memory.mjs');
 const {readCorrections,serializeCorrections}=await import('/src/translation-memory.mjs');
 const makeMemory=()=>createDurableMemory({move:indexedMemoryIO(indexedDB),seed:()=>({}),validate:x=>({
  automatic:'',glossary:'',corrections:x?.corrections?serializeCorrections(readCorrections(x.corrections)):''})});
 const h=await openDocumentHistory({dbName:'paperflow-proof-'+mode}),key=n=>n.toString(16).padStart(64,'0');
 const endpoint=n=>'/'+token+'/'+mode+'/fixture/'+n;
 const disk={kind:'directory',name:'fixture-only',getFileHandle:async (n,{create}={})=>{
  if(!create&&(await fetch(endpoint(n))).status===404)throw new DOMException('absent','NotFoundError');
  return {getFile:async()=>{const r=await fetch(endpoint(n));if(!r.ok)throw Error('fixture read '+r.status);return new File([await r.text()],n);},
   createWritable:async()=>{let value;return {write:async v=>{value=v;},abort:async()=>{},close:async()=>{const r=await fetch(endpoint(n),{method:'PUT',body:value});if(!r.ok)throw Error('fixture write '+r.status);}};}};
 }};
 const backup=makeLocalBackup({directory:disk});
 let applied;
 try{
  if(op==='seed'){
   const {generation}=await h.snapshot();await backup.initialize();
   for(let n=1;n<=2;n++)await h.save({key:key(n),fileDigest:key(n+100),recipe:key(n+200),name:'Synthetic '+n+'.pdf',type:'pdf',completed:true,status:'approved',body:[{label:'Page 1',lines:['PRIVATE ORIGINAL SENTINEL'],result:['合成譯文 '+n]}],images:[],layout:[]},{generation});
   let terms=null;
   if(mode==='before'){
    const memory=makeMemory(),edition=key(10);
    await memory.start();
    const slot={scope:'fab:document-'+edition,source:'Fig 81b: Unloading Diamond ScrubPAD™ onto UltraSOLV® Sponge',
     translation:'圖 81b：合成驗證句，保留 Diamond ScrubPAD™ 和 UltraSOLV®。',
     association:{version:1,state:'owner-approved',edition,page:1,rotation:0,role:'figure',unitSha:key(11),approvalSha:key(12),
      boxes:[[20,151,190,10]],neighbors:[key(13),null]}};
    terms=await memory.save({corrections:JSON.stringify({schema:'paperflow-corrections-v1',items:[],reviewedSlots:[slot]})});
    // The actual save result is reread from IndexedDB, not a synthetic durable adapter.
    terms=await makeMemory().start();
   }
   const initial=await backup.save({epoch:0,documents:await h.exportForBackup(),terms});
   const remote=await backup.load();await h.remove(key(2),{generation,backupFolderId:remote.folderId});
   localStorage.setItem('full-clear-proof','present');
   const root=await navigator.storage.getDirectory();await root.getFileHandle('opfs-clear-proof',{create:true});
   return {initial:initial.documents,pending:(await h.pendingFolderRemovals()).length,diskStillHas:(await backup.load()).documents.length};
  }
  if(op==='flush'){
   const disk=await flushFolderRemovals(h,backup,await backup.load());
   return {disk:disk.documents.length,removed:disk.removed.includes(key(2)),pending:(await h.pendingFolderRemovals()).length};
  }
  if(op==='before'){
   return {history:(await h.snapshot()).documents.length,pending:(await h.pendingFolderRemovals()).length};
  }
  if(op==='after'){
   const {documents,generation}=await h.snapshot(),root=await navigator.storage.getDirectory();
   let opfsGone=false;try{await root.getFileHandle('opfs-clear-proof');}catch(e){opfsGone=e.name==='NotFoundError';}
   const localGone=localStorage.getItem('full-clear-proof')===null,beforeRestore=documents.length;
   const inventory=await backup.load();
   const beforeChoice=(await h.snapshot()).documents.length;
   let blocked=false;try{selectBackupRestore(inventory,inventory,{keys:[key(1)],acknowledged:false});}catch(e){blocked=e.name==='DataError';}
   const selected=selectBackupRestore(inventory,await backup.load(),{keys:[key(1)],acknowledged:true,includeTerms:mode==='before'});
   let reviewedRestored=0;
   if(mode==='before'){
    const memory=makeMemory();
    if((await memory.start()).data.corrections||!selected.terms||!await memory.restoreIfEmpty(selected.terms))
     throw Error('Fresh browser did not accept explicitly selected folder terms');
    const restored=JSON.parse((await makeMemory().start()).data.corrections);
    if(restored.items.length!==0||restored.reviewedSlots?.[0]?.association?.boxes[0][1]!==151)
     throw Error('Physical folder restore lost source-bound reviewedSlots or downgraded them to ordinary corrections');
    reviewedRestored=restored.reviewedSlots.length;
   }
   applied=await h.restoreFromBackup(selected.documents,{generation});
   const after=await h.snapshot();
   return {reviewedRestored,beforeRestore,beforeChoice,opfsGone,localGone,inventory:inventory.documents.length,blocked,applied:applied.restored,count:after.documents.length,first:(await h.read(key(1))).sections[0].result[0],second:await h.read(key(2))};
  }
 }finally{h.close();}
},{token,mode,op});}
try{
 // Only the six exact transitive public JSON imports may be served.
 for(const asset of ['public-technical-phrase-pack.json','public-reconstructed-body-catalog.json','native-filename-footer-catalog.json','reviewed-complete-native-source-groups.json','public-manual-source-manifest.json','reviewed-recovered-native-target.json','reviewed-public-contextual-seed.json']){
  const pack=await fetch(origin+'/src/'+asset);
  assert.equal(pack.status,200);assert.equal(pack.headers.get('content-type'),'application/json');
  assert.deepEqual(Buffer.from(await pack.arrayBuffer()),await readFile(join(source,asset)));
  assert.equal((await fetch(origin+'/src/'+asset,{method:'POST'})).status,404);
 }
 assert.equal((await fetch(origin+'/src/unknown.json')).status,404);
 await launch();
 const version=(await (await ctx.newCDPSession(page)).send('Browser.getVersion')).product;
 for(const mode of ['before','after'])assert.deepEqual(await phase(mode,'seed'),{initial:2,pending:1,diskStillHas:2});
 assert.deepEqual(await phase('before','flush'),{disk:1,removed:true,pending:0});
 await ctx.close();ctx=null;await launch();
 assert.deepEqual(await phase('before','before'),{history:1,pending:0});
 assert.deepEqual(await phase('after','before'),{history:1,pending:1});
 const hashes=await manifest();assert.equal(Object.keys(hashes).length,4);
 for(const n of Object.keys(hashes))assert.doesNotMatch(await readFile(join(dir,n),'utf8'),/PRIVATE ORIGINAL SENTINEL/);
 const c=await ctx.newCDPSession(page);
 await c.send('Storage.clearDataForOrigin',{origin,storageTypes:'all'});await page.reload();
 // Both sites share the isolated origin. Initial reading of the OPFS sentinel must fail in both tests.
 const expected={reviewedRestored:1,beforeRestore:0,beforeChoice:0,opfsGone:true,localGone:true,inventory:1,blocked:true,applied:1,count:1,first:'合成譯文 1',second:null};
 const before=await phase('before','after'),after=await phase('after','after');
 assert.deepEqual(before,expected);assert.deepEqual(after,{...expected,inventory:2,reviewedRestored:0});
 assert.deepEqual(await manifest(),hashes);assert.deepEqual(outside,[]);
 console.log(JSON.stringify({version,originReset:'Storage.clearDataForOrigin(all)',actualPhysicalBackupFiles:4,hashesUnchanged:hashes,userChooser:false,adapter:'test-only loopback physical file I/O',flushBeforeReset:before,resetBeforeFlush:after,externalRequests:0},null,2));
}finally{await ctx?.close();server.close();await rm(profile,{recursive:true,force:true});await rm(dir,{recursive:true,force:true});}
