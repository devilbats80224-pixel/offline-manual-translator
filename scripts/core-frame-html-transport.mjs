import {createHash} from 'node:crypto';
import {encodeLiteReadingCatalogue} from './lite-catalog-pack.mjs';
const editionID=/^[a-f0-9]{64}$/u;
const chunkSize=65536;
const sha=x=>createHash('sha256').update(x).digest('hex');
const imports='import {gunzipSync,strFromU8} from "fflate";import {decodeCoreCatalogueBytes} from "./src/core-catalogue-decode.mjs";';
// Owned by this build only; the executable module never contains the inert
// payloads. The exact per-chunk digest manifest is generated from the same
// bytes that will be written once into the standalone HTML.
export function createCoreFrameHtmlTransport(){
 let state,written=false;
 return Object.freeze({
  install(encoded,counts){
   if(state||written||!(encoded instanceof Map)||!(counts instanceof Map)||encoded.size!==counts.size)throw Error('Core frame HTML transport install mismatch');
   const manifest=Object.create(null);
   for(const [edition,text] of encoded){
    const count=counts.get(edition);
    if(!editionID.test(edition)||typeof text!=='string'||!text.length||!Number.isSafeInteger(count)||count<1)throw Error('Invalid exact core frame edition transport');
    const chunks=[];
    for(let i=0;i<text.length;i+=chunkSize){const chunk=text.slice(i,i+chunkSize);if(!/^[A-Za-z0-9+/=]+$/u.test(chunk))throw Error('Non-base64 core frame payload');chunks.push(sha(chunk));}
    const packed=Buffer.from(text,'base64');manifest[edition]={length:text.length,count,chunks,packedBytes:packed.length,packedSHA:sha(packed)};
   }
   state=new Map(encoded);
   return manifest;
  },
  async writeTags(write){
   if(!state||written||typeof write!=='function')throw Error('Core frame HTML transport not installed or already written');
   written=true;
   for(const [edition,text] of state){
    await write('<script type="application/octet-stream" data-core-frame-edition="'+edition+'">');
    await write(text);
    await write('</script>\n');
   }
   state.clear();
  }
 });
}
// Shared exact encoding with old diagnostic source module. Formal full
// product takes only the tiny manifest; Node/VM source diagnostics retain
// their original direct, memoized per-edition transport.
export function coreFrameModuleContents(frames,htmlFrameTransport){
 const byEdition=new Map(),order=[];
 for(const f of frames){let rows=byEdition.get(f.edition);if(!rows){rows=[];byEdition.set(f.edition,rows);}order.push([f.edition,rows.length]);rows.push(f);}
 const encoded=new Map([...byEdition].map(([edition,rows])=>[edition,encodeLiteReadingCatalogue(JSON.stringify(rows))]));
 if(!htmlFrameTransport){
  const code='const encoded=Object.freeze('+JSON.stringify(Object.fromEntries(encoded))+'),order='+JSON.stringify(order)+',memo=new Map(),empty=Object.freeze([]);let all;export default function readInstalledFrames(edition){if(edition===undefined)return all??=order.map(([e,i])=>readInstalledFrames(e)[i]);if(typeof edition!=="string"||!Object.hasOwn(encoded,edition))return empty;if(!memo.has(edition))memo.set(edition,JSON.parse(strFromU8(gunzipSync(decodeCoreCatalogueBytes(encoded[edition])))));return memo.get(edition);}';
  return imports+code;
 }
 const manifest=htmlFrameTransport.install(encoded,new Map([...byEdition].map(([edition,rows])=>[edition,rows.length])));
 return imports+'import {boundedSourceSHA256} from "./src/bounded-source-sha.mjs";'+
  'const manifest=Object.freeze('+JSON.stringify(manifest)+'),order='+JSON.stringify(order)+',memo=new Map(),empty=Object.freeze([]);let all;'+
  // Verify exactly the copied string that will be decoded; no other
  // edition tag is touched. A successful cached immutable copy is never
  // replaced by a later DOM edit. Failed/missing input never enters memo.
  'function freezeTree(v){if(v&&typeof v==="object"){for(const x of Object.values(v))freezeTree(x);Object.freeze(v);}return v;}'+
  'function selected(edition){try{const m=manifest[edition],tags=document.querySelectorAll(\'script[type="application/octet-stream"][data-core-frame-edition="\'+edition+\'"]\');if(tags.length!==1)return empty;return decodeSelected(edition,tags[0].textContent);}catch{return empty;}}function decodeSelected(edition,text){try{const m=manifest[edition];if(typeof text!=="string"||text.length!==m.length)return empty;for(let i=0;i<m.chunks.length;i++){const chunk=text.slice(i*'+chunkSize+',Math.min(text.length,(i+1)*'+chunkSize+'));if(boundedSourceSHA256(chunk)!==m.chunks[i])return empty;}return decodeRows(edition,decodeCoreCatalogueBytes(text));}catch{return empty;}}function decodeRows(edition,bytes){try{const rows=JSON.parse(strFromU8(gunzipSync(bytes))),m=manifest[edition];if(!Array.isArray(rows)||rows.length!==m.count||rows.some(x=>x?.edition!==edition))return empty;return freezeTree(rows);}catch{return empty;}}'+
  'export default function readInstalledFrames(edition){if(edition===undefined){if(all)return all;const rows=order.map(([e,i])=>readInstalledFrames(e)[i]);return rows.every(Boolean)?all=Object.freeze(rows):empty;}if(typeof edition!=="string"||!Object.hasOwn(manifest,edition))return empty;if(memo.has(edition))return memo.get(edition);const rows=selected(edition);if(rows!==empty)memo.set(edition,rows);return rows;}'+
  'const pending=new Map();Object.defineProperty(readInstalledFrames,"preload",{value:async function(edition){if(typeof edition!=="string"||!Object.hasOwn(manifest,edition))return false;if(memo.has(edition))return true;const meta=document.querySelector?.(\'meta[name="paperflow-shared-frames"]\');if(!meta)return false;const root=meta.content,official="https://devilbats80224-pixel.github.io/offline-manual-translator/assets/core-frames/",local=location.origin+"/offline-manual-translator/assets/core-frames/";if(root!==official&&!(location.protocol==="http:"&&location.hostname==="127.0.0.1"&&root===local)||!root.startsWith(location.origin+"/"))return false;if(pending.has(edition))return pending.get(edition);const job=(async()=>{try{const m=manifest[edition],url=root+edition+"-"+m.packedSHA+".bin",resp=await fetch(url,{method:"GET",credentials:"omit",redirect:"error",cache:"force-cache",referrerPolicy:"no-referrer"});if(!resp.ok||resp.redirected||resp.url!==url||!resp.body)return false;const reader=resp.body.getReader(),bytes=new Uint8Array(m.packedBytes);let n=0;try{for(;;){const {done,value}=await reader.read();if(done)break;if(n+value.length>bytes.length)return false;bytes.set(value,n);n+=value.length;}}finally{await reader.cancel().catch(()=>{});}if(n!==bytes.length)return false;const h=Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256",bytes)),x=>x.toString(16).padStart(2,"0")).join("");if(h!==m.packedSHA)return false;const rows=decodeRows(edition,bytes);if(rows===empty)return false;memo.set(edition,rows);return true;}catch{return false;}})();pending.set(edition,job);try{return await job;}finally{pending.delete(edition);}}});';
}
// Preserve the app script location relative to all legacy asset sections.
// The inert edition tags are physically present before the app executes.
export async function writeCoreHtmlAppPrefix({prefix,app,transport,write}){
 if(typeof prefix!=='string'||typeof app!=='string'||typeof write!=='function')throw Error('Invalid core HTML application prefix');
 const marker='<script>@@APP@@</script>';
 if(!transport){await write(prefix.replace('@@APP@@',()=>app));return;}
 if(prefix.split(marker).length!==2||prefix.split('@@APP@@').length!==2)throw Error('Core frame app shell anchor changed');
 const i=prefix.indexOf(marker);
 await write(prefix.slice(0,i));
 await transport.writeTags(write);
 await write(prefix.slice(i).replace('@@APP@@',()=>app));
}
