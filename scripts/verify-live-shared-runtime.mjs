import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {Readable} from 'node:stream';
import {join} from 'node:path';
import {validateLiveManifest} from './sop-release-observe.mjs';
const root='https://devilbats80224-pixel.github.io/offline-manual-translator/';
export async function verifyLiveSharedRuntime(dest,fetcher=fetch,{primaryAlreadyAssigned=false}={}){
 const expected=JSON.parse(await readFile(join(dest,'build.json'),'utf8'));
 if(!validateLiveManifest('translator',expected))throw Error('Invalid staged runtime manifest');
 if(!expected.shared_runtime_assets&&!expected.shared_frame_assets)return;
 const get=async name=>{const url=root+name,r=await fetcher(url,{redirect:'error',cache:'no-store',signal:AbortSignal.timeout(180000)});if(!r.ok||r.redirected||r.url!==url||!r.body)throw Error('Live runtime read failed: '+name);return r;};
 const actual=await (await get('build.json')).json();
 if(!validateLiveManifest('translator',actual)||JSON.stringify(actual)!==JSON.stringify(expected))throw Error('Live runtime manifest mismatch');
 const fields={'index.html':'index_sha256','sop-pdf.html':'sop_pdf_sha256','sop-full.html':'sop_full_sha256','sop-contextual-session-v1.mjs':'sop_contextual_session_sha256',...(!expected.offline_delivery&&expected.offline_html_sha256?{'offline.html':'offline_html_sha256'}:{})};
 const todo=Object.entries(fields).filter(([name])=>!primaryAlreadyAssigned||name==='offline.html').map(([name,key])=>[name,expected[key],null]);
 for(const [folder,assets] of [['runtime',expected.shared_runtime_assets],['core-frames',expected.shared_frame_assets]])for(const [name,item] of Object.entries(assets??{}))todo.push(['assets/'+folder+'/'+name,item.sha256,item.bytes]);
 let pos=0;async function run(){while(pos<todo.length){const [name,digest,length]=todo[pos++],response=await get(name),hash=createHash('sha256');let n=0;for await(const b of Readable.fromWeb(response.body)){n+=b.length;hash.update(b);if(length!==null&&n>length)throw Error('Live runtime length mismatch: '+name);}if(!n||(length!==null&&n!==length)||hash.digest('hex')!==digest)throw Error('Live runtime digest mismatch: '+name);}}
 await Promise.all(Array.from({length:Math.min(8,todo.length)},run));
 console.log('Verified exact live runtime assets: '+todo.length);
}
if(process.argv[1]?.endsWith('/verify-live-shared-runtime.mjs')||process.argv[1]==='scripts/verify-live-shared-runtime.mjs')await verifyLiveSharedRuntime(process.argv[2]??'pages-output',fetch,{primaryAlreadyAssigned:process.argv.includes('--shared-only')});
