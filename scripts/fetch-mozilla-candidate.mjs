// Explicit isolated QA asset preparation; no ordinary package or remote text.
import {mkdir,readFile,writeFile,rename} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {zstdDecompressSync} from 'node:zlib';
import pins from '../src/mozilla-candidate-assets.json' with {type:'json'};
const root='model-cache/mozilla-candidate';
if(process.env.CI!=='true'||process.env.MOZILLA_CANDIDATE!=='1')throw Error('Mozilla candidate assets require explicit isolated CI');
const hash=b=>createHash('sha256').update(b).digest('hex');
const exact=(b,n,h)=>b.length===n&&hash(b)===h;
const all=Object.entries({...pins.assets,...pins.code});
if(Object.values(pins.assets).reduce((n,r)=>n+r.wireBytes,0)!==36393103||Object.values(pins.assets).reduce((n,r)=>n+r.bytes,0)!==54422846)throw Error('Mozilla asset budget changed');
await mkdir(root,{recursive:true});
for(const [name,r] of all){
 const dest=root+'/'+name;
 try{if(exact(await readFile(dest),r.bytes,r.sha256)){console.log('verified cached',name);continue;}throw Error('existing candidate bytes mismatch');}catch(e){if(e.code!=='ENOENT')throw e;if(process.env.MOZILLA_RETAINED_ASSETS_ONLY==='1'&&r.wireBytes)throw Error('retained official model asset missing: '+name);}
 const res=await fetch(r.url,{redirect:'error',signal:AbortSignal.timeout(90000)});if(!res.ok||res.url!==r.url||!res.body)throw Error('Mozilla asset retrieval failed: '+name);
 const n=r.wireBytes??r.bytes,parts=[];let total=0;
 for await(const chunk of res.body){total+=chunk.length;if(total>n)throw Error('Mozilla asset exceeded pin: '+name);parts.push(chunk);}
 const wire=Buffer.concat(parts,total);
 if(!exact(wire,n,r.wireSHA256??r.sha256))throw Error('Mozilla compressed asset pin failed: '+name);
 const body=r.wireBytes?zstdDecompressSync(wire,{maxOutputLength:r.bytes}):wire;
 if(!exact(body,r.bytes,r.sha256))throw Error('Mozilla decompressed asset pin failed: '+name);
 await writeFile(dest+'.part',body,{flag:'wx',mode:0o600});await rename(dest+'.part',dest);
 console.log('verified',name,total,body.length);
}
