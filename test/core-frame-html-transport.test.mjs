import test from 'node:test';import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createHash,webcrypto} from 'node:crypto';
import {build} from 'esbuild';
import {runInNewContext} from 'node:vm';
import path from 'node:path';
import {createCoreFrameHtmlTransport,coreFrameModuleContents,writeCoreHtmlAppPrefix} from '../scripts/core-frame-html-transport.mjs';
const a='a'.repeat(64),b='b'.repeat(64),unknown='c'.repeat(64);
// Deterministic incompressible source proves ordered multiple 64KiB chunks,
// without building a product, invoking models, or reading a real document.
const text=Array.from({length:1920},(_,i)=>createHash('sha256').update('frame-test-'+i).digest('hex')).join('');
const rows=[{edition:a,page:1,before:text,after:'乙',rows:[{translation:'一'}]},{edition:b,page:4,before:'甲'},{edition:a,page:2,before:'三'}];
const canon=x=>JSON.parse(JSON.stringify(x));
const tagsOf=s=>Object.fromEntries([...s.matchAll(/<script type="application\/octet-stream" data-core-frame-edition="([a-f0-9]{64})">([A-Za-z0-9+/=]+)<\/script>/gu)].map(m=>[m[1],m[2]]));
async function fixture(){
 const transport=createCoreFrameHtmlTransport(),code=coreFrameModuleContents(rows,transport),parts=[];
 await writeCoreHtmlAppPrefix({prefix:'<html><body>prefix<script>@@APP@@</script>tail',app:'globalThis.appBoot=true;',transport,write:async x=>parts.push(x)});
 return {transport,code,html:parts.join(''),tags:tagsOf(parts.join(''))};
}
async function compile(code){
 return (await build({stdin:{contents:code+'\nglobalThis.read=readInstalledFrames;',resolveDir:path.resolve('.')},bundle:true,write:false,format:'iife',platform:'browser',logLevel:'silent'})).outputFiles[0].text;
}
function context(compiled,values){
 const reads=[],queries=[],decodes=[];
 const document={querySelectorAll(selector){queries.push(selector);const m=/^script\[type="application\/octet-stream"\]\[data-core-frame-edition="([a-f0-9]{64})"\]$/u.exec(selector);assert.ok(m,'only exact selected edition selector');const value=values[m[1]];if(value===undefined)return [];return (Array.isArray(value)?value:[value]).map(v=>({get textContent(){reads.push(m[1]);return v;}}));}};
 const ctx={document,atob:x=>{decodes.push(x.length);return atob(x);},TextEncoder,TextDecoder};runInNewContext('Object.defineProperty(Uint8Array,"fromBase64",{value:undefined,configurable:true});\n'+compiled,ctx);return {ctx,reads,queries,decodes};
}
test('actual light executable manifest ships selected edition data once, inert and before the application',async()=>{
 const {transport,code,html,tags}=await fixture();
 assert.deepEqual(Object.keys(tags),[a,b]);assert.ok(tags[a].length>65536);
 // Original direct transport necessarily contains every encoded literal.
 // The new actual emitted executable contains zero such payload text.
 const old=coreFrameModuleContents(rows);assert.ok(old.includes(tags[a])&&old.includes(tags[b]));
 assert.ok(!code.includes(tags[a])&&!code.includes(tags[b]));assert.ok(code.length<tags[a].length,'executable contains manifest/loader not the encoded snapshot');
 for(const v of Object.values(tags)){assert.equal(html.split(v).length,2);assert.ok(html.indexOf(v)<html.indexOf('globalThis.appBoot'));}
 assert.ok(html.startsWith('<html><body>prefix'));assert.ok(html.endsWith('<script>globalThis.appBoot=true;</script>tail'));
 await assert.rejects(transport.writeTags(async()=>{}),/already written/);
 const x=context(await compile(code),{...tags});
 assert.deepEqual(x.queries,[]);assert.deepEqual(x.reads,[]);assert.deepEqual(x.decodes,[]);
 assert.deepEqual(canon(x.ctx.read(unknown)),[]);assert.deepEqual(x.queries,[]);assert.deepEqual(x.decodes,[]);
 const first=x.ctx.read(a);assert.deepEqual(canon(first),[rows[0],rows[2]]);assert.equal(first,x.ctx.read(a));assert.ok(Object.isFrozen(first)&&Object.isFrozen(first[0])&&Object.isFrozen(first[0].rows[0]));assert.deepEqual(x.reads,[a]);assert.deepEqual(x.decodes,[tags[a].length]);
 assert.deepEqual(canon(x.ctx.read(b)),[rows[1]]);assert.deepEqual(x.reads,[a,b]);assert.deepEqual(x.decodes,[tags[a].length,tags[b].length]);assert.deepEqual(canon(x.ctx.read()),rows);
 const buildSource=await readFile('build.mjs','utf8'),pluginSource=await readFile('scripts/core-draft-catalog-pack.mjs','utf8');
 assert.match(buildSource,/!lite&&!trainedPublic\?createCoreFrameHtmlTransport\(\):null/u);
 const route=buildSource.match(/const htmlFrameTransport=([^;]+);/u)[1],choose=new Function('lite','trainedPublic','createCoreFrameHtmlTransport','return '+route),internal={};assert.equal(choose(false,false,()=>internal),internal);assert.equal(choose(false,true,()=>assert.fail('public original frames prohibited')),null);assert.equal(choose(true,false,()=>assert.fail('lite original frames prohibited')),null);
 assert.match(buildSource,/coreDraftCataloguePlugin\(\{recipe,htmlFrameTransport\}\)/u);
 assert.match(pluginSource,/coreFrameModuleContents\(frames,htmlFrameTransport\)/u);
 assert.ok(buildSource.indexOf('await writeCoreHtmlAppPrefix')<buildSource.indexOf('data-native-pdf-worker'));
});
test('missing, duplicate, replaced or changed selected inert payload refuses before inflate; verified memo remains immutable',async()=>{
 const {code,tags}=await fixture(),compiled=await compile(code);
 const edit=(s,i)=>s.slice(0,i)+(s[i]==='A'?'B':'A')+s.slice(i+1);
 for(const value of [undefined,[tags[a],tags[a]],tags[a].slice(1),edit(tags[a],0),edit(tags[a],65536),edit(tags[a],tags[a].length-1),tags[b]]){
  const x=context(compiled,{[a]:value,[b]:tags[b]});assert.deepEqual(canon(x.ctx.read(a)),[]);assert.deepEqual(x.decodes,[]);assert.ok(x.reads.every(k=>k===a));assert.ok(x.queries.every(k=>k.includes(a)));
 }
 const values={...tags},x=context(compiled,values),first=x.ctx.read(a);values[a]=edit(tags[a],0);assert.equal(x.ctx.read(a),first);assert.deepEqual(x.reads,[a]);assert.ok(Object.isFrozen(first[0]));
 const old=context(await compile(coreFrameModuleContents(rows)),{});assert.deepEqual(canon(old.ctx.read(a)),[rows[0],rows[2]]);assert.deepEqual(old.queries,[]);
 const captured=[];await writeCoreHtmlAppPrefix({prefix:'old<script>@@APP@@</script>',app:'test',transport:null,write:async s=>captured.push(s)});assert.deepEqual(captured,['old<script>test</script>']);
 await assert.rejects(writeCoreHtmlAppPrefix({prefix:'missing marker',app:'test',transport:createCoreFrameHtmlTransport(),write:async()=>{}}),/anchor changed/);
});
test('shared transport requests only exact manifest edition, checks all chunks and never retries verified memo',async()=>{
 const {code,tags}=await fixture(),x=context(await compile(code),{}),requests=[],root='https://devilbats80224-pixel.github.io/offline-manual-translator/assets/core-frames/';
 x.ctx.document.querySelector=s=>s==='meta[name="paperflow-shared-frames"]'?{content:root}:null;
 x.ctx.location={origin:'https://devilbats80224-pixel.github.io',protocol:'https:',hostname:'devilbats80224-pixel.github.io'};
 x.ctx.crypto=webcrypto;let text=Buffer.from(tags[a],'base64');x.ctx.fetch=async(url,options)=>{requests.push({url,options});return {ok:true,url,body:new ReadableStream({start(c){c.enqueue(new Uint8Array(text));c.close();}})};};
 assert.equal(await x.ctx.read.preload(unknown),false);assert.deepEqual(requests,[]);
 text=Buffer.from(tags[a],'base64');text[0]^=1;assert.equal(await x.ctx.read.preload(a),false);assert.deepEqual(canon(x.ctx.read(a)),[]);
 text=Buffer.from(tags[a],'base64');assert.equal(await x.ctx.read.preload(a),true);assert.deepEqual(canon(x.ctx.read(a)),[rows[0],rows[2]]);
 assert.equal(await x.ctx.read.preload(a),true);assert.equal(requests.length,2);
 assert.equal(requests[1].url,root+a+'-'+createHash('sha256').update(Buffer.from(tags[a],'base64')).digest('hex')+'.bin');assert.equal(requests[1].options.method,'GET');assert.equal(requests[1].options.credentials,'omit');assert.equal(requests[1].options.redirect,'error');assert.equal(requests[1].options.referrerPolicy,'no-referrer');
 const y=context(await compile(code),{});y.ctx.document.querySelector=()=>({content:'https://example.test/'});y.ctx.location=x.ctx.location;y.ctx.fetch=()=>{throw Error('must not request arbitrary root');};assert.equal(await y.ctx.read.preload(a),false);
});
