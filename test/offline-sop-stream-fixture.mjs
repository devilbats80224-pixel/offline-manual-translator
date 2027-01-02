import {open,stat} from 'node:fs/promises';
import {createReadStream} from 'node:fs';
import {pipeline} from 'node:stream/promises';
import {localSopBundle} from '../scripts/stage-pages.mjs';

// Exactly the existing local-only SOP transform for the shell header, followed
// by original candidate bytes. Avoid UTF-16 copies of the embedded runtime.
export async function offlineSopStreamFixture(path){
 const handle=await open(path,'r');let prefix;
 try{
  const chunk=Buffer.alloc(16384),{bytesRead}=await handle.read(chunk,0,chunk.length,0);
  const input=chunk.subarray(0,bytesRead),end=input.indexOf(Buffer.from('\n<style>'));
  if(end<0)throw Error('Candidate SOP shell header missing');
  const start=end+1;prefix={start,bytes:Buffer.from(localSopBundle(input.subarray(0,start).toString('utf8')))};
 }finally{await handle.close();}
 const size=(await stat(path)).size;
 return async res=>{
  res.writeHead(200,{'content-type':'text/html;charset=utf-8','content-length':prefix.bytes.length+size-prefix.start});
  res.write(prefix.bytes);
  await pipeline(createReadStream(path,{start:prefix.start}),res);
 };
}

// Use the actual Pages stage transforms without writing duplicate packages.
// All shared responses are canonical SHA-pinned assets of this exact candidate.
export async function hostedSopFixture(path,origin){
 const {readFile}=await import('node:fs/promises');
 const {splitSharedFrames}=await import('../scripts/shared-frame-assets.mjs');
 const {splitSharedRuntime}=await import('../scripts/shared-runtime-assets.mjs');
 const root=origin+'/offline-manual-translator/assets/';
 const frames=splitSharedFrames(await readFile(path),{assetRoot:root+'core-frames/'});
 const runtime=splitSharedRuntime(frames.html,{assetRoot:root+'runtime/'});
 const sharedRoot=[frames.assetRoot,runtime.assetRoot].filter(Boolean).join(' '),html=Buffer.from(localSopBundle(runtime.html,{sharedRoot}));
 const assets=new Map();
 for(const {name,payload} of frames.entries.values())assets.set('/offline-manual-translator/assets/core-frames/'+name,payload);
 for(const {name,value} of runtime.entries.values())assets.set('/offline-manual-translator/assets/runtime/'+name,value);
 const send=(res,bytes,type)=>res.writeHead(200,{'content-type':type,'content-length':bytes.length}).end(bytes);
 return {serveBundle:res=>send(res,html,'text/html;charset=utf-8'),isAsset:path=>assets.has(path),serveAsset:(path,res)=>send(res,assets.get(path),path.endsWith('.js')?'text/javascript;charset=utf-8':'application/octet-stream')};
}
