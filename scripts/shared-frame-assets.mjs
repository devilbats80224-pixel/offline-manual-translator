import {createHash} from 'node:crypto';
import {mkdir,writeFile,readdir,lstat} from 'node:fs/promises';
import {join} from 'node:path';
import {validSharedRuntimeAssets} from './shared-runtime-assets.mjs';
export const sharedFrameRoot='https://devilbats80224-pixel.github.io/offline-manual-translator/assets/core-frames/';
export const sharedFrameName=/^[a-f0-9]{64}-[a-f0-9]{64}\.bin$/u;
const hash=x=>createHash('sha256').update(x).digest('hex');
export function validSharedFrameAssets(m){return !!m&&typeof m==='object'&&!Array.isArray(m)&&Object.keys(m).length>0&&Object.entries(m).every(([n,v])=>sharedFrameName.test(n)&&v&&Object.keys(v).sort().join(',')==='bytes,sha256'&&v.sha256===n.slice(65,129)&&Number.isSafeInteger(v.bytes)&&v.bytes>0)&&new Set(Object.keys(m).map(n=>n.slice(0,64))).size===Object.keys(m).length;}
export function splitSharedFrames(html,{assetRoot=sharedFrameRoot}={}){
 if(assetRoot!==sharedFrameRoot&&!/^http:\/\/127\.0\.0\.1:[1-9][0-9]{0,4}\/offline-manual-translator\/assets\/core-frames\/$/u.test(assetRoot))throw Error('Shared frame asset root is outside official/isolated test scope');
 const entries=new Map(),prefix='<script type="application/octet-stream" data-core-frame-edition="',close='</script>',parts=[];let pos=0;
 // Do not run a greedy regex over multi-megabyte base64 payloads (V8 stack
 // depth varies by platform). Scan fixed delimiters and validate in chunks.
 for(;;){const start=html.indexOf(prefix,pos);if(start<0){parts.push(html.slice(pos));break;}parts.push(html.slice(pos,start));const at=start+prefix.length,edition=html.slice(at,at+64),payloadStart=at+66,end=html.indexOf(close,payloadStart);if(!/^[a-f0-9]{64}$/u.test(edition)||html.slice(at+64,payloadStart)!=='">'||end<payloadStart||entries.has(edition)||end===payloadStart)throw Error('Invalid or duplicate canonical frame transport');const payload=html.slice(payloadStart,end);for(let i=0;i<payload.length;i+=65536)if(!/^[A-Za-z0-9+/=]+$/u.test(payload.slice(i,i+65536)))throw Error('Invalid frame payload encoding');const packed=Buffer.from(payload,'base64');if(packed.toString('base64')!==payload||packed[0]!==31||packed[1]!==139)throw Error('Invalid lossless gzip frame transport');const sha256=hash(packed);entries.set(edition,{name:edition+'-'+sha256+'.bin',payload:packed,sha256,bytes:packed.length});pos=end+close.length+(html[end+close.length]==='\n'?1:0);}
 const stripped=parts.join('');
 if(!entries.size)return {html,assets:null,entries};
 const assets=Object.fromEntries([...entries.values()].map(({name,sha256,bytes})=>[name,{sha256,bytes}]));
 if(!validSharedFrameAssets(assets))throw Error('Invalid shared frame manifest');
 const rootMeta='<meta name="paperflow-shared-frames" content="'+assetRoot+'">';
 const csp=/<meta http-equiv="Content-Security-Policy" content="[^"]+">/u.exec(stripped.slice(0,2000))?.[0];
 if(!csp||!csp.includes('connect-src ')||stripped.includes('<meta name="paperflow-shared-frames"'))throw Error('Shared frame CSP anchor missing');
 const next=csp.replace(/connect-src ([^;]+);/u,(_m,old)=>'connect-src '+old+' '+assetRoot+';');
 return {html:stripped.replace(csp,next+rootMeta),assets,entries,assetRoot};
}
export async function writeSharedFrames(dest,split){
 if(!split.assets)return;
 const dir=join(dest,'assets','core-frames');await mkdir(dir,{recursive:true});
 for(const {name,payload} of split.entries.values())await writeFile(join(dir,name),payload,{flag:'wx'});
}
export async function checkPagesSize(dest){
 let bytes=0;async function visit(dir){for(const name of await readdir(dir)){const f=join(dir,name),st=await lstat(f);if(st.isDirectory())await visit(f);else if(st.isFile())bytes+=st.size;else throw Error('Unexpected Pages asset type');}}
 await visit(dest);if(bytes>1_000_000_000)throw Error('Actual staged site exceeds GitHub Pages 1 GB limit: '+bytes);return bytes;
}
export async function verifyLiveSharedFrames(base,manifest,{fetcher=fetch}={}){
 if(!manifest.shared_frame_assets&&!manifest.shared_runtime_assets)return;
 if(manifest.shared_frame_assets&&!validSharedFrameAssets(manifest.shared_frame_assets)||manifest.shared_runtime_assets&&!validSharedRuntimeAssets(manifest.shared_runtime_assets)||base!=='https://devilbats80224-pixel.github.io/offline-manual-translator')throw Error('Invalid official shared frame identity');
 const url=base+'/build.json',response=await fetcher(url,{redirect:'error',cache:'no-store',signal:AbortSignal.timeout(30000)});
 if(!response.ok||response.redirected||response.url!==url||!response.body)throw Error('Shared frame live manifest unavailable');
 const parts=[];let size=0;for await(const b of response.body){size+=b.length;if(size>1_000_000_000)throw Error('Shared frame live manifest unbounded');parts.push(b);}
 const live=JSON.parse(Buffer.concat(parts).toString());if(live.commit!==manifest.commit||JSON.stringify(live.shared_frame_assets)!==JSON.stringify(manifest.shared_frame_assets)||JSON.stringify(live.shared_runtime_assets)!==JSON.stringify(manifest.shared_runtime_assets))throw Error('Shared frame live manifest mismatch');
 const queue=[...Object.entries(manifest.shared_frame_assets??{}).map(([n,v])=>['core-frames/'+n,v]),...Object.entries(manifest.shared_runtime_assets??{}).map(([n,v])=>['runtime/'+n,v])];let index=0;
 await Promise.all(Array.from({length:Math.min(4,queue.length)},async()=>{while(index<queue.length){const [name,pin]=queue[index++],url=base+'/assets/'+name,r=await fetcher(url,{redirect:'error',cache:'no-store',signal:AbortSignal.timeout(120000)});if(!r.ok||r.redirected||r.url!==url||!r.body)throw Error('Shared frame readback failed '+name);const h=createHash('sha256');let n=0;for await(const b of r.body){n+=b.length;if(n>pin.bytes)throw Error('Shared frame size mismatch '+name);h.update(b);}if(n!==pin.bytes||h.digest('hex')!==pin.sha256)throw Error('Shared frame SHA mismatch '+name);}}));
}
