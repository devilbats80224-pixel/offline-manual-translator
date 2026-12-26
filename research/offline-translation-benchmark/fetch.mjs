import {mkdir,rename,unlink,lstat} from 'node:fs/promises';
import {resolve,dirname} from 'node:path';
import {spawnSync} from 'node:child_process';
import {models,verifyAssets} from './pins.mjs';
if(process.env.GITHUB_ACTIONS!=='true'||process.env.RUN_OFFLINE_ENGINE_RESEARCH!=='1'||!process.env.RUNNER_TEMP)throw Error('hosted-benchmark-only');
for(const [name,model] of Object.entries(models)){
 const root=resolve(process.env.RUNNER_TEMP,'offline-engine-research',name);await mkdir(root,{recursive:true});
 for(const [file,pin] of Object.entries(model.files)){
  const path=resolve(root,file);await mkdir(dirname(path),{recursive:true});
  // Cache is bytes only; verify each current immutable pin before any use.
  try{await verifyAssets(root,{files:{[file]:pin}});continue;}catch(e){if(e.code!=='ENOENT')throw e;}
  const temp=path+'.part';
  try{
   const exists=await lstat(temp).then(()=>true,e=>{if(e.code==='ENOENT')return false;throw e;});if(exists)throw Error('partial-cache');
   const url=`https://huggingface.co/${model.repo}/resolve/${model.revision}/${file}`;
   const r=spawnSync('curl',['--proto','=https','--proto-redir','=https','--tlsv1.2','-fLsS','--max-time','180','--output',temp,url],{stdio:'ignore',timeout:190000});
   if(r.status!==0)throw Error('artifact-download');
   // Validate temporary bytes before atomic publish; final verification also runs.
   await verifyAssets(dirname(temp),{files:{[temp.split('/').at(-1)]:pin}});await rename(temp,path);
  }finally{await unlink(temp).catch(e=>{if(e.code!=='ENOENT')throw e;});}
 }
 await verifyAssets(root,model);
}
