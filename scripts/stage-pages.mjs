import {copyFile,mkdir,writeFile,lstat,readFile} from 'node:fs/promises';
import {createReadStream} from 'node:fs';
import {createHash} from 'node:crypto';
import {resolve,join,dirname} from 'node:path';
import {pathToFileURL} from 'node:url';

import {splitSharedRuntime,writeSharedRuntime,sharedRuntimeRoot} from './shared-runtime-assets.mjs';
import {launchHtml,stripLaunchHtml,writeLaunchAssets} from './pages-launch-icons.mjs';

function offlineSopBundle(html,mode,{verifiedHostPreview=false,sharedRoot=null}={}){
 let count=0, roots=0;
 const bridge=html.replace(/<html(?=\s)/u,()=>{roots++;return '<html data-sop-'+mode+'-bridge="v1"'+(mode==='full'?' data-sop-region-bridge="verified-v1"':'')+(mode==='full'&&verifiedHostPreview?' data-sop-native-host-preview="verified-v1"':'');})
  .replace(/connect-src [^;"<>]+;/u,()=>{count++;return 'connect-src blob: data:'+(sharedRoot?' '+sharedRoot:'')+';';});
 if(count!==1||roots!==1||!bridge.slice(0,2000).includes('Content-Security-Policy'))throw Error('Local-only SOP policy not applied');
 return bridge;
}

export const localSopBundle=(html,options)=>offlineSopBundle(html,'pdf',options);
export const localFullSopBundle=(html,options)=>offlineSopBundle(html,'full',options);

export async function stagePages(bundle,dest,commit,{assetRoot=sharedRuntimeRoot}={}){
 if(!/^[a-f0-9]{40}$/u.test(commit??''))throw Error('Expected exact Pages commit SHA');
 const source=await lstat(bundle);
 if(!source.isFile()||source.size<=0||source.size>250*1024*1024)throw Error('Expected a regular, bounded full HTML bundle');
 const session=join(dirname(bundle),'sop-contextual-session-v1.mjs'),module=await lstat(session);
 if(!module.isFile()||module.size<1||module.size>2*1024*1024)throw Error('Expected a regular bounded shared contextual protocol module');
 const sessionBytes=await readFile(session);
 await mkdir(dest);
 const index=join(dest,'index.html');
 const original=await readFile(bundle,'utf8');
 // Preserve the established local-only SOP validation before inspecting new root-only metadata.
 const split=splitSharedRuntime(original,{assetRoot}),sharedRoot=split.assets?split.assetRoot:null;
 const runtime=split.html, rootRuntime=sharedRoot?runtime.replace("</main>",'<p><a href="offline.html" download>下載完整離線單檔</a></p></main>'):runtime;
 const bridge=localSopBundle(runtime,{sharedRoot}),root=launchHtml(rootRuntime);
 if(stripLaunchHtml(root)!==rootRuntime)throw Error('Root launch metadata changed tested runtime');
 await writeFile(index,root,{flag:'wx'});await writeLaunchAssets(dest);
 const hash=createHash('sha256');
 for await(const chunk of createReadStream(index))hash.update(chunk);
 await writeFile(join(dest,'sop-pdf.html'),bridge,{flag:'wx'});
 const full=localFullSopBundle(runtime,{verifiedHostPreview:true,sharedRoot});
 await writeFile(join(dest,'sop-full.html'),full,{flag:'wx'});
 await writeFile(join(dest,'sop-contextual-session-v1.mjs'),sessionBytes,{flag:'wx'});
 if(sharedRoot){await writeSharedRuntime(dest,split);await copyFile(bundle,join(dest,'offline.html'));}
 await writeFile(join(dest,'build.json'),JSON.stringify({commit,index_sha256:hash.digest('hex'),sop_pdf_sha256:createHash('sha256').update(bridge).digest('hex'),sop_full_sha256:createHash('sha256').update(full).digest('hex'),sop_contextual_session_sha256:createHash('sha256').update(sessionBytes).digest('hex'),...(sharedRoot?{offline_html_sha256:createHash('sha256').update(original).digest('hex'),shared_runtime_assets:split.assets}:{})})+'\n',{flag:'wx'});
}
if(process.argv[1]&&import.meta.url===pathToFileURL(resolve(process.argv[1])).href){
 await stagePages(resolve('dist/維修手冊_離線翻譯.html'),resolve(process.argv[2]??'pages-output'),process.env.GITHUB_SHA,process.env.PAPERFLOW_STAGE_TEST_PORT?{assetRoot:'http://127.0.0.1:'+process.env.PAPERFLOW_STAGE_TEST_PORT+'/offline-manual-translator/assets/runtime/'}:{});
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
