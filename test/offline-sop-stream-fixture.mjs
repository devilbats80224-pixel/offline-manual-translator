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
