import test from 'node:test';import assert from 'node:assert/strict';import{createHash}from'node:crypto';import{exactHostedAppObjectURL,hostedAppBootstrap}from'../scripts/hosted-app-bootstrap.mjs';
test('exact build-pinned public app uses force-cache on warm reload, reload after real retry, no fallback duplicate storage',async()=>{
 const bytes=Buffer.from('window.test=1;'),sha=createHash('sha256').update(bytes).digest('hex'),origin='http://127.0.0.1:47333',url=origin+'/offline-manual-translator/assets/runtime/'+sha+'.js',integrity='sha256-'+Buffer.from(sha,'hex').toString('base64'),calls=[];
 class U extends URL{static createObjectURL(blob){assert.equal(blob.type,'text/javascript');assert.equal(blob.size,bytes.length);return 'blob:verified';}}
 let fail=false;const env={URL:U,location:{href:origin+'/offline-manual-translator/',origin},btoa,Blob,Request,fetch:async(h,opt)=>{calls.push([h,opt]);if(fail)return {ok:false,url:h};return {ok:true,url:h,redirected:false,blob:async()=>new Blob([bytes])};}};
 assert.equal(await exactHostedAppObjectURL({appURL:url,appIntegrity:integrity},false,env),'blob:verified');assert.equal(calls[0][1].cache,'force-cache');assert.equal(calls[0][1].credentials,'omit');assert.equal(calls[0][1].integrity,integrity);
 fail=true;await assert.rejects(exactHostedAppObjectURL({appURL:url,appIntegrity:integrity},false,env));fail=false;assert.equal(await exactHostedAppObjectURL({appURL:url,appIntegrity:integrity},true,env),'blob:verified');assert.equal(calls.at(-1)[1].cache,'reload');
 const before=calls.length;await assert.rejects(exactHostedAppObjectURL({appURL:url,appIntegrity:'sha256-wrong'},false,env));await assert.rejects(exactHostedAppObjectURL({appURL:url.replace(origin,'https://example.com'),appIntegrity:integrity},false,env));assert.equal(calls.length,before);
 assert.match(hostedAppBootstrap(),/exactHostedAppObjectURL/);assert.match(hostedAppBootstrap(),/URL\.revokeObjectURL/);
});


test('owned public program cache verifies exact bytes on read/write and retires only its superseded key',async()=>{
 const {publicAppCachePolicy}=await import('../src/public-app-cache.mjs'),{webcrypto}=await import('node:crypto');
 const source=new TextEncoder().encode('window.verified=1'),sha=createHash('sha256').update(source).digest('hex'),origin='http://127.0.0.1:47333',url=origin+'/offline-manual-translator/assets/runtime/'+sha+'.js',old=origin+'/offline-manual-translator/assets/runtime/'+'a'.repeat(64)+'.js',foreign=origin+'/another-tool/file.js',integrity='sha256-'+Buffer.from(sha,'hex').toString('base64');
 const values=new Map([[old,new Response('old')],[foreign,new Response('foreign')]]),calls=[];
 const cache={async match(key){return values.get(typeof key==='string'?key:key.url)?.clone();},async put(key,value){values.set(typeof key==='string'?key:key.url,value.clone())},async delete(key){return values.delete(typeof key==='string'?key:key.url)},async keys(){return Array.from(values.keys(),url=>({url}));}};
 const env={URL:class extends URL{static createObjectURL(blob){assert.equal(blob.size,source.length);return 'blob:verified';}},location:{origin,href:origin+'/offline-manual-translator/'},crypto:webcrypto,btoa,Blob,Request,Response,Event,caches:{open:async()=>cache,has:async()=>true},fetch:async(h,opt)=>{calls.push(opt);return{ok:true,url:h,redirected:false,blob:async()=>new Blob([source])}}};
 const policy=publicAppCachePolicy(env);
 assert.equal(await exactHostedAppObjectURL({appURL:url,appIntegrity:integrity},false,env),'blob:verified');assert.equal(calls[0].cache,'no-store');assert.equal(calls[0].integrity,integrity);
 assert.equal(values.has(old),false);assert.equal(values.has(foreign),true);
 assert.equal(await policy.usage(),source.length);assert.equal(await exactHostedAppObjectURL({appURL:url,appIntegrity:integrity},false,env),'blob:verified');assert.equal(calls.length,1);
 values.set(url,new Response('corrupted',{headers:{'content-length':String(source.length)}}));assert.equal(await policy.read(cache,url,sha),null);assert.equal(values.has(url),false);
 assert.equal(await exactHostedAppObjectURL({appURL:url,appIntegrity:integrity},false,env),'blob:verified');assert.equal(calls.length,2);
 assert.equal(await policy.clear(),true);assert.deepEqual([...values.keys()],[foreign]);
 const blocked={...env,caches:{open:async()=>{throw Error('quota denied');}}};assert.equal(await exactHostedAppObjectURL({appURL:url,appIntegrity:integrity},false,blocked),'blob:verified');assert.equal(calls.at(-1).cache,'force-cache');
});
