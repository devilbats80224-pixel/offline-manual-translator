// Recover the same verified public official model bytes from our earlier
// actual browser package. No second network model retrieval.
import {readFile,mkdir,writeFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import pins from '../src/mozilla-candidate-assets.json' with {type:'json'};
import serif from '../src/native-reviewed-serif-fonts.json' with {type:'json'};
import {readPackedMozillaAssets} from './mozilla-packed-assets.mjs';
if(process.env.CI!=='true'||process.env.MOZILLA_CANDIDATE!=='1'||process.argv.length!==3)throw Error('retained model reuse requires exact isolated CI');
const bytes=await readFile(process.argv[2]),digest=createHash('sha256').update(bytes).digest('hex');if(![[75915578,'413fd7eca577f44aa4b7e510fa28c1e02ae8497c82d6174afcf2a51e119c9185'],[76067982,'7f701a89e0bdc6437d7c8d2cb611617e29e464637147e96e981870753cbce2ef']].some(([size,sha])=>bytes.length===size&&digest===sha))throw Error('retained Mozilla candidate exact package mismatch');
const out=readPackedMozillaAssets(bytes.toString('utf8'),pins.assets,serif);
await mkdir('model-cache/mozilla-candidate',{recursive:true});
for(const [name,body] of out)await writeFile('model-cache/mozilla-candidate/'+name,body,{flag:'wx',mode:0o600});
console.log('verified retained exact Mozilla model assets',out.size,[...out.values()].reduce((n,b)=>n+b.length,0));
