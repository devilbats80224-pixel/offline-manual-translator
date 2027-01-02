import {createReadStream} from 'node:fs';
import {open,realpath,readFile,unlink} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {portableHeader,portableManifestBytes,portableModelAssets,privatePortableDescriptor} from '../src/portable-private-model.mjs';
import {pathToFileURL} from 'node:url';
const H=b=>createHash('sha256').update(b).digest('hex');
// No network, no archive files from arbitrary paths. Existing private,
// immutable asset manifest is checked during the single raw streaming pass.
export async function writePrivatePortablePackage({manifest,associationFileSHA,positiveIndexSHA,output}){
 if(manifest?.schema!=='trained-mozilla-private-build-v1'||manifest.publicDistribution!==false)throw Error('private-only manifest required');
 const descriptor=privatePortableDescriptor({engineRevision:manifest.engineRevision,associationFileSHA,positiveIndexSHA,assets:manifest.assets});
 const header=portableHeader(descriptor),out=await open(output,'wx');let position=0,closed=false;
 const completeHash=createHash('sha256');
 const write=async chunk=>{completeHash.update(chunk);for(let at=0;at<chunk.length;){const r=await out.write(chunk,at,chunk.length-at,position);if(!r.bytesWritten)throw Error('private package write incomplete');at+=r.bytesWritten;position+=r.bytesWritten;}};
 try{
  await write(header);
  for(const name of portableModelAssets){const path=await realpath(manifest.assets[name].path),h=createHash('sha256');let count=0;
   for await(const chunk of createReadStream(path)){h.update(chunk);count+=chunk.length;if(count>descriptor.assets[name].bytes)throw Error('private asset extent changed');await write(chunk);}
   if(count!==descriptor.assets[name].bytes||h.digest('hex')!==descriptor.assets[name].sha256)throw Error('private asset identity changed');
  }
  await out.sync();await out.close();closed=true;
  return {schema:descriptor.schema,manifestSHA:H(portableManifestBytes(descriptor)),assetCount:portableModelAssets.length,bytes:position,sha256:completeHash.digest('hex'),publicDistribution:false};
 }catch(error){if(!closed)await out.close().catch(()=>{});await unlink(output).catch(()=>{});throw error;}
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const [manifestFile,authorityFile,positiveFile,output]=process.argv.slice(2);
 if(!manifestFile||!authorityFile||!positiveFile||!output||process.env.CI==='true')throw Error('explicit private local manifest/authority/output required; not CI/public');
 const manifest=JSON.parse(await readFile(manifestFile,'utf8')),associationFileSHA=H(await readFile(authorityFile)),positiveIndexSHA=H(await readFile(positiveFile));
 // Only the exact index in the private package may attest association version.
 const nativeIndex=JSON.parse(await readFile(manifest.assets['mozilla-native-index'].path,'utf8')),authority=nativeIndex.effectiveCanonicalAuthority;
 if(authority?.associationFileSHA!==associationFileSHA||authority?.positiveIndexSHA!==positiveIndexSHA)throw Error('private portable canonical authority mismatch');
 console.log(JSON.stringify(await writePrivatePortablePackage({manifest,associationFileSHA,positiveIndexSHA,output})));
}
