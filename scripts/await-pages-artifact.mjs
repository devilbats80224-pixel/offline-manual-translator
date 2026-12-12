import {pagesArtifactName,waitForPagesArtifact} from './stage-pages.mjs';

const {GITHUB_RUN_ID:run,GITHUB_RUN_ATTEMPT:attempt,GITHUB_REPOSITORY:repo,GH_TOKEN:token,PAGE_ARTIFACT_NAME:name,PAGE_ARTIFACT_ID:id}=process.env;
if(name!==pagesArtifactName(run,attempt)||!/^[-a-z\d_]+\/[-a-z\d_.]+$/iu.test(repo??'')||!token)
 throw Error('Actions repository credentials or current attempt name are missing or mismatched');

async function read(){
 const rows=[];
 for(let page=1;page<=10;page++){
  let res;
  try{
   res=await fetch('https://api.github.com/repos/'+repo+'/actions/runs/'+run+'/artifacts?per_page=100&page='+page,{
     headers:{Accept:'application/vnd.github+json',Authorization:'Bearer '+token,'X-GitHub-Api-Version':'2022-11-28'},
     signal:AbortSignal.timeout(8000),redirect:'error',
   });
  }catch{return [];}
  if(res.status===404||res.status===429||res.status>=500)return [];
  if(!res.ok)throw Error('Actions artifact list failed with HTTP '+res.status);
  const data=await res.json();
  if(!Array.isArray(data?.artifacts))throw Error('Invalid Actions artifact listing');
  rows.push(...data.artifacts);
  if(!res.headers.get('link')?.includes('rel="next"'))return rows;
 }
 throw Error('Actions artifact listing exceeded 10 pages');
}
const uploaded=await waitForPagesArtifact({name,id,read});
console.log('Current Pages artifact verified: '+uploaded.name+' (#'+uploaded.id+', '+uploaded.size_in_bytes+' bytes)');
