// Keep the existing public Lite product distinct from the core's CI-only
// no-model fixture. A reviewed immutable source revision owns the original
// Lite build and browser tests; neither lane substitutes the other's HTML.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {spawnSync} from 'node:child_process';
import {lstat,readFile,writeFile,mkdir,mkdtemp,rm,rename,symlink,realpath} from 'node:fs/promises';
import {join,resolve} from 'node:path';
import {tmpdir} from 'node:os';
import {pathToFileURL} from 'node:url';
export const liteName='維修手冊_輕量翻譯.html',liteManifestName='retained-lite-source.json',liteLimit=5_000_000;
const schema='retained-lite-source-v1',hex=(x,n)=>typeof x==='string'&&x.length===n&&/^[a-f0-9]+$/u.test(x),hash=b=>createHash('sha256').update(b).digest('hex');
const exactKeys=(value,keys)=>value&&Object.getPrototypeOf(value)===Object.prototype&&Object.keys(value).sort().join('|')===keys.slice().sort().join('|');
export function validateLitePin(pin){
 assert.ok(exactKeys(pin,['schema','commit','tree','packageLockSHA256'])&&pin.schema===schema&&hex(pin.commit,40)&&hex(pin.tree,40)&&hex(pin.packageLockSHA256,64),'Invalid reviewed Lite source pin');
 return Object.freeze({...pin});
}
export async function readLitePin(){return validateLitePin(JSON.parse(await readFile(new URL('../config/retained-lite-source.json',import.meta.url),'utf8')));}
export function liteReceipt(pin,bytes){
 const source=validateLitePin(pin);assert.ok(Buffer.isBuffer(bytes)&&bytes.length>0&&bytes.length<liteLimit,'Public Lite HTML must be nonempty and strictly below 5 MB');
 return {...source,htmlSHA256:hash(bytes),bytes:bytes.length};
}
export function verifyLiteReceipt(pin,receipt,bytes){assert.deepEqual(receipt,liteReceipt(pin,bytes),'Retained Lite artifact or exact input revision differs from the tested build');return true;}
const git=(dir,args)=>{const r=spawnSync('git',['-C',dir,...args],{encoding:'utf8',maxBuffer:64*1024*1024});if(r.status!==0)throw Error('Unable to read the exact reviewed Lite Git source: '+args[0]);return r.stdout.trim();};
const node=(dir,file,args=[])=>{const r=spawnSync(process.execPath,[file,...args],{cwd:dir,stdio:'inherit',env:process.env});if(r.status!==0)throw Error('Retained Lite '+file+' failed ('+String(r.status)+')');};
const exists=async p=>{try{return await lstat(p);}catch(e){if(e.code==='ENOENT')return null;throw e;}};
async function boundedFile(path,limit){const s=await lstat(path);assert.ok(s.isFile()&&s.size>0&&s.size<limit,'Expected bounded regular retained Lite artifact');const bytes=await readFile(path);assert.equal(bytes.length,s.size);return bytes;}
async function atomicOwnedWrite(path,bytes){const old=await exists(path);assert.ok(!old||old.isFile(),'Refusing to overwrite a non-regular retained Lite output');const temporary=path+'.retained-lite-tmp';await writeFile(temporary,bytes,{flag:'wx'});try{await rename(temporary,path);}finally{await rm(temporary,{force:true});}}
export async function verifyRetainedLiteArtifact(root=process.cwd(),pin=undefined){pin??=await readLitePin();const dist=join(root,'dist'),receipt=JSON.parse((await boundedFile(join(dist,liteManifestName),4096)).toString('utf8')),bytes=await boundedFile(join(dist,liteName),liteLimit);verifyLiteReceipt(pin,receipt,bytes);return {receipt,bytes};}
async function withExactSource(root,pin,work){
 let temporary=null,source=process.env.LITE_SOURCE_DIR?resolve(process.env.LITE_SOURCE_DIR):null,linked=false,ownedDist=false;
 try{
  if(!source){temporary=await mkdtemp(join(tmpdir(),'translator-retained-lite-'));source=join(temporary,'checkout');git(root,['worktree','add','--detach',source,pin.commit]);}
  assert.notEqual(source,root,'Lite must not build from the current core checkout');
  assert.equal(await realpath(git(source,['rev-parse','--show-toplevel'])),await realpath(source),'Lite must be an independent checked-out source root');
  assert.equal(git(source,['rev-parse','HEAD']),pin.commit,'Lite checkout revision differs');assert.equal(git(source,['rev-parse','HEAD^{tree}']),pin.tree,'Lite checkout tree differs');
  assert.equal(git(source,['status','--porcelain','--untracked-files=all']),'','Lite checkout source is not clean');
  const lock=hash(await readFile(join(source,'package-lock.json')));assert.equal(lock,pin.packageLockSHA256,'Lite source dependency lock differs');
  assert.equal(hash(await readFile(join(root,'package-lock.json'))),lock,'Lite and current installed dependencies use a different lock; install the exact Lite dependency set separately before building');
  for(const path of [join(source,'node_modules'),join(source,'dist')])assert.equal(await exists(path),null,'Lite source must not contain a prior generated dependency or artifact directory');
  assert.ok((await lstat(join(root,'node_modules'))).isDirectory()||(await lstat(join(root,'node_modules'))).isSymbolicLink(),'Current pinned dependencies are missing');
  await symlink(join(root,'node_modules'),join(source,'node_modules'),process.platform==='win32'?'junction':'dir');linked=true;
  await mkdir(join(source,'dist'));ownedDist=true;
  return await work(source);
 }finally{
  // Remove only this run's created output and dependency link. The pinned
  // source checkout, user files and current real full/fixture artifacts stay.
  if(source&&ownedDist)await rm(join(source,'dist'),{recursive:true,force:true});
  if(source&&linked)await rm(join(source,'node_modules'),{force:true});
  if(temporary){try{if(source&&await exists(source))git(root,['worktree','remove','--force',source]);}finally{await rm(temporary,{recursive:true,force:true});}}
 }
}
export async function buildRetainedLiteLane(root=process.cwd()){
 root=resolve(root);const pin=await readLitePin();
 return withExactSource(root,pin,async source=>{node(source,'build.mjs',['--lite']);const bytes=await boundedFile(join(source,'dist',liteName),liteLimit),receipt=liteReceipt(pin,bytes);const dist=join(root,'dist');await mkdir(dist,{recursive:true});await atomicOwnedWrite(join(dist,liteName),bytes);await atomicOwnedWrite(join(dist,liteManifestName),JSON.stringify(receipt)+'\n');console.log(JSON.stringify({lane:'public-lite',commit:pin.commit,bytes:receipt.bytes,sha256:receipt.htmlSHA256}));return receipt;});
}
export async function smokeRetainedLiteLane(root=process.cwd()){
 root=resolve(root);const pin=await readLitePin(),{bytes,receipt}=await verifyRetainedLiteArtifact(root,pin);
 return withExactSource(root,pin,async source=>{await writeFile(join(source,'dist',liteName),bytes,{flag:'wx'});node(source,'test/lite-smoke.mjs');console.log(JSON.stringify({lane:'public-lite-cold-browser',commit:pin.commit,bytes:receipt.bytes,sha256:receipt.htmlSHA256}));return receipt;});
}
if(process.argv[1]&&import.meta.url===pathToFileURL(resolve(process.argv[1])).href){const [mode,...rest]=process.argv.slice(2);assert.equal(rest.length,0);if(mode==='pin'){const pin=await readLitePin();console.log('commit='+pin.commit);console.log('tree='+pin.tree);}else if(mode==='build')await buildRetainedLiteLane();else if(mode==='smoke')await smokeRetainedLiteLane();else throw Error('Expected pin, build or smoke');}
