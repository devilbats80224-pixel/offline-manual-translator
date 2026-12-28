import {createHash} from 'node:crypto';
import {readFile,writeFile} from 'node:fs/promises';
import {join} from 'node:path';
export const launchHashes=Object.freeze({"icon-180.png": "83e1ccc7e13b51cb3e5c9ea426a2124050b107d2da5fe09f8da0917072705024", "icon-192.png": "ad794004062f1965af34f0320e0d85d1be7f1c4147f40c3f20f4d965fee90f40", "icon-512.png": "87e250845c63ef1c30cd7421c7a10276afccae7592e94258181ed615e4b70471", "manifest.webmanifest": "d8f0d4ce688d8800f35be908fa6321f63bcfcc4a56ac26ca6964eea07a0ae86d"});
export const launchFiles=Object.freeze(Object.keys(launchHashes));
export const launchHead="<meta name=\"apple-mobile-web-app-title\" content=\"翻譯翻譯\"><link rel=\"apple-touch-icon\" sizes=\"180x180\" href=\"./icon-180.png\"><link rel=\"icon\" type=\"image/png\" sizes=\"192x192\" href=\"./icon-192.png\"><link rel=\"manifest\" href=\"./manifest.webmanifest\">";
const oldCsp="img-src blob: data:;", launchCsp="img-src blob: data: 'self'; manifest-src 'self';";
export function launchHtml(html){
 const prefix=html.slice(0,2000),tag=/<meta http-equiv="Content-Security-Policy" content="[^"]+">/u.exec(prefix)?.[0];
 if(!tag||!tag.includes(oldCsp)||tag.includes('manifest-src')||prefix.includes('rel="manifest"'))throw Error('Exact root CSP needed for launch metadata');
 return html.replace(tag,tag.replace(oldCsp,launchCsp)+launchHead);
}
export function stripLaunchHtml(html){
 const prefix=html.slice(0,2000);if(!prefix.includes(launchHead)||!prefix.includes(launchCsp))throw Error('Exact launch metadata required');
 return html.replace(launchHead,'').replace(launchCsp,oldCsp);
}
export function assertLaunchBytes(name,bytes){
 if(!Object.hasOwn(launchHashes,name)||!Buffer.isBuffer(bytes)||createHash('sha256').update(bytes).digest('hex')!==launchHashes[name])throw Error('Launch asset hash mismatch '+name);
 return bytes;
}
export async function writeLaunchAssets(dest){
 for(const name of launchFiles)await writeFile(join(dest,name),assertLaunchBytes(name,await readFile(new URL('../pages-launch-icons/'+name,import.meta.url))),{flag:'wx'});
}
export async function verifyLiveLaunchAssets(base){
 for(const name of launchFiles){const url=base+'/'+name,r=await fetch(url,{redirect:'error',signal:AbortSignal.timeout(30000)});if(!r.ok||r.url!==url)throw Error('Launch readback failed '+name);assertLaunchBytes(name,Buffer.from(await r.arrayBuffer()));}
}

export function launchCompatibleCaptureRuntime(runtime,bytes,prior){
 if(!/^[a-f0-9]{40}$/u.test(runtime?.commit??'')||!Buffer.isBuffer(bytes)||createHash('sha256').update(bytes).digest('hex')!==runtime.index_sha256)throw Error('Staged launch root identity mismatch');
 const html=bytes.toString('utf8');
 if(!html.slice(0,2000).includes(launchHead))return runtime;
 const original=stripLaunchHtml(html);
 if(launchHtml(original)!==html||createHash('sha256').update(original).digest('hex')!==prior?.index_sha256)throw Error('Launch metadata is not the exact prior captured runtime');
 return Object.freeze({commit:runtime.commit,index_sha256:prior.index_sha256});
}
