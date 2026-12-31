// Stage only byte-identical live runtime assets for a future genuine docs-only Pages release.
// Invoker must hold the normal main-only production concurrency group, verified scope, and guide gates.
import {createHash} from 'node:crypto';
import {mkdir,writeFile,stat,open} from 'node:fs/promises';
import {createWriteStream} from 'node:fs';
import {pipeline} from 'node:stream/promises';
import {Readable,Transform} from 'node:stream';
import {join} from 'node:path';
import {validSharedRuntimeAssets} from './shared-runtime-assets.mjs';
import {validSharedFrameAssets,checkPagesSize} from './shared-frame-assets.mjs';
import {validateLiveManifest} from './sop-release-observe.mjs';
import {launchFiles,launchHead,assertLaunchBytes} from './pages-launch-icons.mjs';
const ROOT='https://devilbats80224-pixel.github.io/offline-manual-translator/';
const ASSETS=Object.freeze({ 'index.html':'index_sha256','sop-pdf.html':'sop_pdf_sha256','sop-full.html':'sop_full_sha256','sop-contextual-session-v1.mjs':'sop_contextual_session_sha256'});
const keyset=['commit',...Object.values(ASSETS)];
const runtimeOnly=m=>Object.fromEntries([...keyset,...(m.shared_frame_assets?['shared_frame_assets']:[]),...(m.shared_runtime_assets?['shared_runtime_assets']:[])].map(k=>[k,m[k]]));
async function get(fetcher,name){
 const url=ROOT+name,r=await fetcher(url,{redirect:'error',cache:'no-store',signal:AbortSignal.timeout(180000)});
 if(!r.ok||r.redirected||r.url!==url||!r.body)throw Error('Official runtime read failed: '+name);
 return r;
}
async function current(fetcher){
 const r=await get(fetcher,'build.json');let size=0,buf=[];
 for await(const b of Readable.fromWeb(r.body)){size+=b.length;if(size>1_000_000_000)throw Error('Runtime manifest unbounded');buf.push(b);}
 const m=JSON.parse(Buffer.concat(buf).toString());if(!validateLiveManifest('translator',m))throw Error('Invalid official runtime identity');return runtimeOnly(m);
}
export const stagePinnedTranslatorRuntime=options=>stagePinned(options,false);
// Docs acceptance needs only the independently pinned root and exact launch assets;
// the main-only CD path still stages and verifies all four runtime files.
export const stagePinnedTranslatorGuideRoot=options=>stagePinned(options,true);
async function stagePinned({dest,expectedRuntime,fetcher=fetch},rootOnly){
 // Snapshot exact data properties before any awaited fetch; a mutable caller cannot switch pins mid-stage.
 if(!expectedRuntime||typeof expectedRuntime!=='object'||Array.isArray(expectedRuntime)||Object.keys(expectedRuntime).length!==(keyset.length+Number(Object.hasOwn(expectedRuntime,'shared_frame_assets'))+Number(Object.hasOwn(expectedRuntime,'shared_runtime_assets'))))throw Error('Exact observed runtime required');
 const data=keyset.map(k=>Object.getOwnPropertyDescriptor(expectedRuntime,k));
 if(data.some(d=>!d||!Object.hasOwn(d,'value')||typeof d.value!=='string'))throw Error('Exact observed runtime required');
 const descriptor=Object.getOwnPropertyDescriptor(expectedRuntime,'shared_frame_assets'),runtimeDesc=Object.getOwnPropertyDescriptor(expectedRuntime,'shared_runtime_assets');
 if(descriptor&&(!Object.hasOwn(descriptor,'value')||!validSharedFrameAssets(descriptor.value)))throw Error('Exact observed shared frame identity required');
 if(runtimeDesc&&(!Object.hasOwn(runtimeDesc,'value')||!validSharedRuntimeAssets(runtimeDesc.value)))throw Error('Exact observed shared runtime identity required');
 const pin=Object.freeze({...Object.fromEntries(keyset.map((k,i)=>[k,data[i].value])),...(descriptor?{shared_frame_assets:structuredClone(descriptor.value)}:{}),...(runtimeDesc?{shared_runtime_assets:structuredClone(runtimeDesc.value)}:{})});
 if(!validateLiveManifest('translator',pin))throw Error('Exact observed runtime required');
 const matches=m=>JSON.stringify(pin)===JSON.stringify(runtimeOnly(m));
 if(!matches(await current(fetcher)))throw Error('Official runtime changed before stage');
 await mkdir(dest); // no overwrite/merge into an existing directory
 const selected=Object.entries(ASSETS).filter(([name])=>!rootOnly||name==='index.html');
 for(const [name,key] of selected){
  const r=await get(fetcher,name),h=createHash('sha256');let n=0;
  const meter=new Transform({transform(chunk,_enc,done){n+=chunk.length;h.update(chunk);done(null,chunk);}});
  const file=join(dest,name);await pipeline(Readable.fromWeb(r.body),meter,createWriteStream(file,{flags:'wx',mode:0o600}));
  if(n<1||(await stat(file)).size!==n||h.digest('hex')!==pin[key])throw Error('Official runtime SHA mismatch: '+name);
 }
 const sharedNames=[];
 for(const [folder,assets] of [['core-frames',pin.shared_frame_assets],['runtime',pin.shared_runtime_assets]])if(!rootOnly&&assets||rootOnly&&folder==='runtime'&&assets){await mkdir(join(dest,'assets',folder),{recursive:true});for(const [name,v] of Object.entries(assets)){if(rootOnly&&!name.endsWith('.js'))continue;const rel='assets/'+folder+'/'+name,r=await get(fetcher,rel),h=createHash('sha256');let n=0;const meter=new Transform({transform(chunk,_enc,done){n+=chunk.length;if(n>v.bytes)return done(new Error('Shared frame size mismatch '+name));h.update(chunk);done(null,chunk);}});await pipeline(Readable.fromWeb(r.body),meter,createWriteStream(join(dest,rel),{flags:'wx',mode:0o600}));if(n!==v.bytes||h.digest('hex')!==v.sha256)throw Error('Shared frame SHA mismatch '+name);sharedNames.push(rel);}}
 const fh=await open(join(dest,'index.html'),'r');let prefix;
 try{const b=Buffer.alloc(4096),q=await fh.read(b,0,b.length,0);prefix=b.subarray(0,q.bytesRead).toString('utf8');}finally{await fh.close();}
 const hasLaunch=prefix.includes(launchHead);
 if(prefix.includes('rel="manifest"')&&!hasLaunch)throw Error('Unknown official root launch metadata');
 if(hasLaunch)for(const name of launchFiles){
  const r=await get(fetcher,name);let n=0;const chunks=[];
  for await(const chunk of Readable.fromWeb(r.body)){n+=chunk.length;chunks.push(chunk);}
  await writeFile(join(dest,name),assertLaunchBytes(name,Buffer.concat(chunks)),{flag:'wx',mode:0o600});
 }
 if(!matches(await current(fetcher)))throw Error('Official runtime changed during stage');
 await writeFile(join(dest,'build.json'),JSON.stringify(pin)+'\n',{flag:'wx',mode:0o600});await checkPagesSize(dest);
 // The existing stageIllustratedGuide appends only guide manifest; it cannot alter these runtime identities.
 return Object.freeze({runtime:pin,assetNames:Object.freeze([...selected.map(([name])=>name),...(hasLaunch?launchFiles:[]),...sharedNames]),publicationAuthorized:false});
}
