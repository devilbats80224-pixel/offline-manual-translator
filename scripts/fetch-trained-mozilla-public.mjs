import {mkdir,open,readFile,rename,unlink,stat,realpath} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {createReadStream} from 'node:fs';
import {resolve,join} from 'node:path';
const manifest=JSON.parse(await readFile('src/trained-mozilla-public-release-assets.json','utf8'));
if(manifest.schema!=='trained-mozilla-public-release-v1'||manifest.publicDistribution!==true||!/^[a-z0-9-]+$/.test(manifest.releaseTag))throw Error('Expected immutable public model release identity');
const root=resolve('model-cache/trained-mozilla-public'),base='https://github.com/devilbats80224-pixel/offline-manual-translator/releases/download/'+manifest.releaseTag+'/';
const allowedRedirect=new Set(['release-assets.githubusercontent.com','objects.githubusercontent.com','github.com']);
const verified=async(path,pin)=>{try{if((await stat(path)).size!==pin.bytes)return false;const h=createHash('sha256');for await(const b of createReadStream(path))h.update(b);return h.digest('hex')===pin.sha256;}catch(e){if(e.code==='ENOENT')return false;throw e;}};
await mkdir(root,{recursive:true});
for(const pin of [manifest.glue,...Object.values(manifest.assets)]){
 if(!/^[a-z0-9.-]+$/.test(pin.file)||!Number.isSafeInteger(pin.bytes)||pin.bytes<1||!/^[a-f0-9]{64}$/.test(pin.sha256))throw Error('Invalid exact approved public model pin');
 const final=join(root,pin.file);
 if(await verified(final,pin)){console.log('verified existing exact asset '+pin.file);continue;}
 // Never overwrite an unrelated local file, and no credential-bearing headers.
 try{await stat(final);throw Error('Existing model asset does not match immutable pin: '+pin.file);}catch(e){if(e.code!=='ENOENT')throw e;}
 let url=base+pin.file,response;
 for(let count=0;count<5;count++){
  response=await fetch(url,{redirect:'manual'});
  if(response.status!==301&&response.status!==302&&response.status!==303&&response.status!==307&&response.status!==308)break;
  const target=new URL(response.headers.get('location'),url);if(target.protocol!=='https:'||!allowedRedirect.has(target.hostname))throw Error('Unexpected public model asset redirect');await response.body?.cancel();url=target.href;
 }
 if(!response?.ok||!response.body)throw Error('Public model release asset not available: '+pin.file);
 const temp=final+'.part-'+process.pid,file=await open(temp,'wx');let count=0,h=createHash('sha256');
 try{for await(const data of response.body){let at=0;count+=data.byteLength;if(count>pin.bytes)throw Error('Public model asset extent');h.update(data);while(at<data.byteLength){const r=await file.write(data,at,data.byteLength-at,null);if(!r.bytesWritten)throw Error('Public model write');at+=r.bytesWritten;}}if(count!==pin.bytes||h.digest('hex')!==pin.sha256)throw Error('Public model asset SHA mismatch');await file.close();await rename(temp,final);}
 catch(error){await file.close().catch(()=>{});await unlink(temp).catch(()=>{});throw error;}
 console.log('verified public model asset '+pin.file+' '+pin.bytes);
}
