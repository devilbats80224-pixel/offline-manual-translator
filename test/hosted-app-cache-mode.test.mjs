import test from 'node:test';import assert from 'node:assert/strict';import{createHash}from'node:crypto';import{exactHostedAppObjectURL,hostedAppBootstrap}from'../scripts/hosted-app-bootstrap.mjs';
test('exact build-pinned public app uses force-cache on warm reload, reload after real retry, no duplicate storage',async()=>{
 const bytes=Buffer.from('window.test=1;'),sha=createHash('sha256').update(bytes).digest('hex'),origin='http://127.0.0.1:47333',url=origin+'/offline-manual-translator/assets/runtime/'+sha+'.js',integrity='sha256-'+Buffer.from(sha,'hex').toString('base64'),calls=[];
 class U extends URL{static createObjectURL(blob){assert.equal(blob.type,'text/javascript');assert.equal(blob.size,bytes.length);return 'blob:verified';}}
 let fail=false;const env={URL:U,location:{href:origin+'/offline-manual-translator/',origin},btoa,Blob,Request,fetch:async(h,opt)=>{calls.push([h,opt]);if(fail)return {ok:false,url:h};return {ok:true,url:h,redirected:false,blob:async()=>new Blob([bytes])};}};
 assert.equal(await exactHostedAppObjectURL({appURL:url,appIntegrity:integrity},false,env),'blob:verified');assert.equal(calls[0][1].cache,'force-cache');assert.equal(calls[0][1].credentials,'omit');assert.equal(calls[0][1].integrity,integrity);
 fail=true;await assert.rejects(exactHostedAppObjectURL({appURL:url,appIntegrity:integrity},false,env));fail=false;assert.equal(await exactHostedAppObjectURL({appURL:url,appIntegrity:integrity},true,env),'blob:verified');assert.equal(calls.at(-1)[1].cache,'reload');
 const before=calls.length;await assert.rejects(exactHostedAppObjectURL({appURL:url,appIntegrity:'sha256-wrong'},false,env));await assert.rejects(exactHostedAppObjectURL({appURL:url.replace(origin,'https://example.com'),appIntegrity:integrity},false,env));assert.equal(calls.length,before);
 assert.match(hostedAppBootstrap(),/exactHostedAppObjectURL/);assert.match(hostedAppBootstrap(),/URL\.revokeObjectURL/);
});
