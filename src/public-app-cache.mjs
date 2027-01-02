// One app-owned cache for public content-addressed program bytes only. No
// user document, model, OCR, relation or other application's keys.
export function publicAppCachePolicy(env=globalThis){
 const name='paperflow.public-app.v1',path=/^\/offline-manual-translator\/assets\/runtime\/([a-f0-9]{64})\.js$/u;
 const validKey=key=>{try{const u=new env.URL(typeof key==='string'?key:key.url);return u.origin===env.location.origin&&!u.search&&!u.hash&&path.test(u.pathname);}catch{return false;}};
 let store=null;try{if(/^https?:/u.test(env.location.origin))store=env.caches;}catch{}const available=!!store&&typeof store.open==='function';
 const digest=async bytes=>Array.from(new Uint8Array(await env.crypto.subtle.digest('SHA-256',bytes)),x=>x.toString(16).padStart(2,'0')).join('');
 return {
  async open(){if(!available||!env.crypto?.subtle)return null;try{return await store.open(name);}catch{return null;}},
  async read(cache,url,sha){if(!cache||!validKey(url))return null;try{
   const response=await cache.match(url);if(!response)return null;
   const bytes=await response.arrayBuffer();if(response.ok&&bytes.byteLength>0&&await digest(bytes)===sha)return bytes;
   await cache.delete(url);
  }catch{try{await cache.delete(url);}catch{}}return null;},
  async install(cache,url,sha,bytes){if(!cache||!validKey(url))return false;try{
   if(!bytes.byteLength||await digest(bytes)!==sha)return false;
   const response=new env.Response(bytes,{headers:{'Content-Type':'text/javascript','Content-Length':String(bytes.byteLength)}});
   await cache.put(url,response);
   // Only retire our superseded exact public application keys and only
   // after the new bytes can be read back and independently verified.
   if(!await this.read(cache,url,sha))return false;
   for(const key of await cache.keys())if(validKey(key)&&key.url!==url)await cache.delete(key);
   return true;
  }catch{return false;}},
  async usage(){if(!available)return 0;try{
   if(!await store.has(name))return 0;const cache=await store.open(name);let bytes=0;
   for(const key of await cache.keys())if(validKey(key)){
    const response=await cache.match(key),n=Number(response?.headers.get('content-length'));
    if(!response||!Number.isSafeInteger(n)||n<1)return null;bytes+=n;
   }return bytes;
  }catch{return null;}},
  async clear(){if(!available)return true;try{
   if(!await store.has(name))return true;const cache=await store.open(name);
   for(const key of await cache.keys())if(validKey(key))await cache.delete(key);
   return !(await cache.keys()).some(validKey);
  }catch{return false;}}
 };
}
