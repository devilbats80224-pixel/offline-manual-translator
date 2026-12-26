import {createHash} from 'node:crypto';
import {createReadStream} from 'node:fs';
import {lstat,readFile} from 'node:fs/promises';
import {resolve} from 'node:path';
export const pins=JSON.parse(await readFile(new URL('./model-pins.json',import.meta.url),'utf8'));
const original=JSON.parse(await readFile(new URL('../../assets.sha256.json',import.meta.url),'utf8'));
export const models=Object.freeze({baseline:{...pins.baseline,files:Object.fromEntries(Object.entries(original).filter(([k])=>!k.startsWith('runtime.')).map(([k,v])=>[k,[null,v]]))},alternative:pins.conversion});
export async function verifyAssets(root,model){
 for(const [name,[size,expected]] of Object.entries(model.files)){
  if(!/^(?:onnx\/)?[A-Za-z0-9_.-]+$/u.test(name)||!/^[0-9a-f]{64}$/u.test(expected))throw Error('artifact-pin');
  const p=resolve(root,name),st=await lstat(p);
  if(!st.isFile()||st.isSymbolicLink()||st.nlink!==1||(size!==null&&st.size!==size))throw Error('artifact-shape');
  const hash=createHash('sha256');for await(const chunk of createReadStream(p))hash.update(chunk);
  if(hash.digest('hex')!==expected)throw Error('artifact-hash');
 }
}
