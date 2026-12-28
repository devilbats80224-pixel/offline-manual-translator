// Reuse only independently verified OCR bytes from the already identified
// common full artifact. The old translation model bytes are never decoded or
// copied into the Mozilla candidate package.
import {readFile,mkdir,writeFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';import {gunzipSync} from 'node:zlib';
if(process.env.CI!=='true'||process.env.MOZILLA_CANDIDATE!=='1'||process.argv.length!==3)throw Error('candidate OCR reuse requires exact isolated CI');
const old=await readFile(process.argv[2]),hash=b=>createHash('sha256').update(b).digest('hex');
if(hash(old)!=='4c1da5c26aaa03788916e533fa5d402e329958b663e821b560e93be46356e97d')throw Error('old package exact pin mismatch');
const text=old.toString('utf8'),pins={
 'frontend.js':'000c27d9cd0def655f77b36c72a389c0ab13793aa31cb4d7aab56d09c0afbc7e',
 'worker.js':'576b7df7e3393e137e51849357c9adb53fe7ac1bb69bfa06cf3d61520f182c6d',
 'core.js':'eef5f8b2f8e20e150680b20adaec4a60babafee3adbe8a94583c81fee46e8680',
 'eng.gz':'45b4cb346724ac1774f1c36f42f182b887bcdb28ebe63e6fff90ac41f3fcff91',
 'NOTICE.txt':'7920cb52664c4cd1496c4fe4976efc60d957fd2e8286d14140a0b67bdb824713'};
const out=new Map();
for(const entry of text.matchAll(/<script type="application\/octet-stream" data-ocr="([^"]+)">([A-Za-z0-9+/=]+)<\/script>/gu)){
 const [,name,wire]=entry;if(!Object.hasOwn(pins,name)||out.has(name)||name==='frontend.js')throw Error('unexpected OCR asset');
 const packed=Buffer.from(wire,'base64'),body=name==='eng.gz'?packed:gunzipSync(packed,{maxOutputLength:64*1024*1024});
 if(hash(body)!==pins[name])throw Error('OCR asset pin changed: '+name);out.set(name,body);
}
for(const entry of text.matchAll(/<script>([\s\S]*?)<\/script>/gu)){
 const body=Buffer.from(entry[1]);if(hash(body)===pins['frontend.js']){if(out.has('frontend.js'))throw Error('duplicate OCR frontend');out.set('frontend.js',body);continue;}
 const restored=Buffer.from(entry[1].replace(/<\\\/script/giu,'</script'));if(hash(restored)===pins['frontend.js']){if(out.has('frontend.js'))throw Error('duplicate OCR frontend');out.set('frontend.js',restored);}
}
if(out.size!==Object.keys(pins).length)throw Error('OCR package closure incomplete');
await mkdir('model-cache/ocr',{recursive:true});for(const [name,body] of out)await writeFile('model-cache/ocr/'+name,body,{flag:'wx',mode:0o600});
console.log('verified existing OCR',Object.keys(pins).length,'assets, no legacy translation-model output');
