import {copyFile,mkdir,writeFile,lstat,readFile} from 'node:fs/promises';
import {createReadStream} from 'node:fs';
import {createHash} from 'node:crypto';
import {resolve,join,dirname} from 'node:path';
import {pathToFileURL} from 'node:url';

import {splitSharedRuntime,writeSharedRuntime} from './shared-runtime-assets.mjs';
import {splitSharedFrames,writeSharedFrames,sharedFrameRoot,checkPagesSize} from './shared-frame-assets.mjs';
import {launchHtml,stripLaunchHtml,writeLaunchAssets} from './pages-launch-icons.mjs';
import {buildSharedOfflineRecipe} from './offline-shared-recipe.mjs';
import {hostedOfflineDownloadBootstrap} from './hosted-offline-download.mjs';

function offlineSopBundle(html,mode,{verifiedHostPreview=false,sharedRoot=null}={}){
 let count=0, roots=0;
 const bridge=html.replace(/<html(?=\s)/u,()=>{roots++;return '<html data-sop-'+mode+'-bridge="v1"'+(mode==='full'?' data-sop-region-bridge="verified-v1"':'')+(mode==='full'&&verifiedHostPreview?' data-sop-native-host-preview="verified-v1"':'');})
  .replace(/connect-src [^;"<>]+;/u,()=>{count++;return 'connect-src blob: data:'+(sharedRoot?' '+sharedRoot:'')+';';});
 if(count!==1||roots!==1||!bridge.slice(0,2000).includes('Content-Security-Policy'))throw Error('Local-only SOP policy not applied');
 return bridge;
}

export const localSopBundle=(html,options)=>offlineSopBundle(html,'pdf',options);
export const localFullSopBundle=(html,options)=>offlineSopBundle(html,'full',options);

export async function stagePages(bundle,dest,commit,{assetRoot=sharedFrameRoot}={}){
 if(!/^[a-f0-9]{40}$/u.test(commit??''))throw Error('Expected exact Pages commit SHA');
 const source=await lstat(bundle);
 if(!source.isFile()||source.size<=0)throw Error('Expected a regular full HTML bundle');
 const session=join(dirname(bundle),'sop-contextual-session-v1.mjs'),module=await lstat(session);
 if(!module.isFile()||module.size<1)throw Error('Expected a regular shared contextual protocol module');
 const sessionBytes=await readFile(session);
 await mkdir(dest);
 const index=join(dest,'index.html');
 const original=await readFile(bundle);
 // Preserve the established local-only SOP validation before inspecting new root-only metadata.
 const split=splitSharedFrames(original,{assetRoot}),common=splitSharedRuntime(split.html,{assetRoot:assetRoot.replace(/core-frames\/$/u,'runtime/')}),runtime=common.html,sharedRoot=[split.assetRoot,common.assetRoot].filter(Boolean).join(' ')||null;
 const assembled=split.assets&&common.assets?buildSharedOfflineRecipe(original,split,common):null;
 const offline=common.assets?assembled?'<p><a id="paperflow-offline-download" href="#paperflow-offline-progress" download>下載完整離線單檔</a> <span id="paperflow-offline-progress" role="status"></span></p><script type="application/json" id="paperflow-offline-recipe">'+JSON.stringify(assembled)+'</script><script>'+hostedOfflineDownloadBootstrap()+'</script>':'<p><a href="offline.html" download>下載完整離線單檔</a></p>':'';
 const rootRuntime=offline?runtime.replace('</main>',offline+'</main>'):runtime;
 if(offline&&rootRuntime===runtime)throw Error('Exact offline download placement unavailable');
 const bridge=offlineSopBundle(runtime,'pdf',{sharedRoot}),root=launchHtml(rootRuntime);
 if(stripLaunchHtml(root)!==rootRuntime)throw Error('Root launch metadata changed tested runtime');
 const full=offlineSopBundle(runtime,'full',{verifiedHostPreview:true,sharedRoot});
 // GitHub Pages has a real 1 GB site limit; count the actual staged product bytes once.
 const size=Buffer.byteLength(root)+Buffer.byteLength(bridge)+Buffer.byteLength(full)+sessionBytes.length+(common.assets&&!assembled?original.length:0)+Object.values(split.assets??{}).reduce((n,v)=>n+v.bytes,0)+Object.values(common.assets??{}).reduce((n,v)=>n+v.bytes,0);
 if(size>1_000_000_000)throw Error('Actual shared Pages runtime exceeds GitHub Pages 1 GB limit: '+size);
 await writeFile(index,root,{flag:'wx'});await writeLaunchAssets(dest);await writeSharedFrames(dest,split);await writeSharedRuntime(dest,common);if(common.assets&&!assembled)await copyFile(bundle,join(dest,'offline.html'));
 const hash=createHash('sha256');
 for await(const chunk of createReadStream(index))hash.update(chunk);
 await writeFile(join(dest,'sop-pdf.html'),bridge,{flag:'wx'});
 await writeFile(join(dest,'sop-full.html'),full,{flag:'wx'});
 await writeFile(join(dest,'sop-contextual-session-v1.mjs'),sessionBytes,{flag:'wx'});
 await writeFile(join(dest,'build.json'),JSON.stringify({commit,index_sha256:hash.digest('hex'),sop_pdf_sha256:createHash('sha256').update(bridge).digest('hex'),sop_full_sha256:createHash('sha256').update(full).digest('hex'),sop_contextual_session_sha256:createHash('sha256').update(sessionBytes).digest('hex'),...(split.assets?{shared_frame_assets:split.assets}:{}),...(common.assets?{shared_runtime_assets:common.assets,offline_html_sha256:createHash('sha256').update(original).digest('hex')}:{}),...(assembled?{offline_delivery:'assembled-v1',offline_html_bytes:assembled.bytes}:{})})+'\n',{flag:'wx'});
 await checkPagesSize(dest);
}
if(process.argv[1]&&import.meta.url===pathToFileURL(resolve(process.argv[1])).href){
 const port=process.env.PAPERFLOW_STAGE_TEST_PORT;
 await stagePages(resolve('dist/維修手冊_離線翻譯.html'),resolve(process.argv[2]??'pages-output'),process.env.GITHUB_SHA,port?{assetRoot:'http://127.0.0.1:'+port+'/offline-manual-translator/assets/core-frames/'}:{});
}

export function pagesArtifactName(run,attempt){
 if(!/^[1-9]\d*$/u.test(run??'')||!(/^[1-9]\d*$/u.test(attempt??'')))throw Error('Expected workflow run and attempt numbers');
 return 'github-pages-'+run+'-'+attempt;
}

export async function waitForPagesArtifact({name,id,read,sleep=ms=>new Promise(resolve=>setTimeout(resolve,ms)),
                                           delays=[0,3000,5000,8000,13000,21000,21000]}){
 if(!/^github-pages-[1-9]\d*-[1-9]\d*$/u.test(name??'')||!/^[1-9]\d*$/u.test(id??''))throw Error('Expected the current upload name and ID');
 for(const delay of delays){
  if(delay)await sleep(delay);
  const entries=await read();
  if(!Array.isArray(entries))throw Error('Invalid Actions artifact listing');
  const matches=entries.filter(a=>a?.name===name);
  if(matches.length>1)throw Error('Multiple artifacts match the current Pages attempt');
  const record=matches[0];
  if(!record)continue;
  if(String(record.id)!==String(id))throw Error('Unexpected artifact ID for the current Pages attempt');
  if(record.expired!==false||!Number.isSafeInteger(record.size_in_bytes)||record.size_in_bytes<1)
    throw Error('Current Pages artifact is expired or empty');
  return record;
 }
 throw Error('The uploaded Pages artifact did not become visible on the current run');
}
