// Branch-only supplement. The actual browser harness still owns all gates.
// Never forward subprocess stdout/stderr; emit only closed typed receipts.
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {spawnSync} from 'node:child_process';
import {pathToFileURL} from 'node:url';
import {publicTrailingUrlRows} from '../src/public-trailing-url-host-intent.mjs';
export const groups=Object.freeze([
 Object.freeze(['foamtec-33','foamtec-31','foamtec-35','tel-unity-drm']),
 Object.freeze(['foamtec-34','foamtec-20','foamtec-32']),
 Object.freeze(['foamtec-29','foamtec-22','foamtec-26']),
 Object.freeze(['foamtec-23','foamtec-27','tel-rie-pc'])
]);
const H=b=>createHash('sha256').update(b).digest('hex');
const hash=x=>typeof x==='string'&&/^[a-f0-9]{64}$/u.test(x);
const stages=new Set(['launch','ordinary-exact-upload','ordinary-authenticated-SOP-transfer','actual-current-body-and-image-reading','actual-url-original-position-preview','ordinary-save-and-independent-native-reopen','actual-workspace-save','actual-workspace-reopen']);
const failureTypes=new Set(['Error','TimeoutError','AssertionError','TypeError','RangeError','SyntaxError']);
function parsed(log){return log.split('\n').flatMap(line=>{try{return [JSON.parse(line)];}catch{return [];}});}
export function hostReceipt(log,{mode,doc,assetSha,status}){
 const expected=publicTrailingUrlRows(doc.sha256)?.length,lane=`url-${doc.id}-${mode}`;
 const rows=parsed(log),success=rows.filter(r=>r?.stage==='passed-scoped-reading-and-save');
 if(status===0&&success.length===1){
  const r=success[0];
  if(expected&&r.lane===lane&&r.document===doc.id&&r.sourceSHA===doc.sha256&&r.assetSha===assetSha&&hash(assetSha)&&hash(r.ordinaryOutputSHA)&&r.bodyRows===expected&&r.previewRowsChanged===expected&&r.savedRowsChanged===expected&&r.nativeGeometryPages===doc.pages&&r.snapshotMatched===(mode==='ordinary')&&r.outward===0&&r.ownerAuthority===false){
   return {lane,document:doc.id,sourceSHA:doc.sha256,assetSha,outputSHA:r.ordinaryOutputSHA,bodyRows:expected,previewRowsChanged:expected,savedRowsChanged:expected,nativeGeometryPages:doc.pages,workspaceReopened:r.snapshotMatched,outward:0,ownerAuthority:false,passed:true};
  }
 }
 const failure=rows.filter(r=>r?.lane===lane&&r.document===doc.id&&stages.has(r.stage)&&failureTypes.has(r.actual)).at(-1);
 return {lane,document:doc.id,passed:false,stage:failure?.stage??'missing-or-invalid-receipt',actual:failure?.actual??'unproved',status:Number.isInteger(status)?status:null};
}
function run(args,timeout=16*60*1000){const r=spawnSync(process.execPath,args,{encoding:'utf8',timeout,maxBuffer:8*1024*1024,stdio:['ignore','pipe','pipe']});return {status:r.status,log:(r.stdout??'')+'\n'+(r.stderr??'')};}
function main(){
 const [root,mode,shard,...extra]=process.argv.slice(2);
 if(extra.length||root!=='fixed-public-fixtures'||!['ordinary','sop'].includes(mode)||!['0','1','2','3'].includes(shard))throw Error('invalid fixed host proof lane');
 const data=readFileSync(root+'/manifest.json');if(H(data)!=='18712042fed9d8f5d6cf903f365b2892f6be934f14910747b55de0e0e0e498a5')throw Error('fixed manifest drift');
 const all=JSON.parse(data).rows.filter(r=>publicTrailingUrlRows(r.sha256));
 if(all.length!==13||new Set(groups.flat()).size!==13||all.some(r=>!groups.flat().includes(r.id)))throw Error('fixed cohort partition drift');
 const assetSha=H(readFileSync('dist/維修手冊_離線翻譯.html'));
 let failures=0,passed=0;
 for(const id of groups[Number(shard)]){
  const doc=all.find(r=>r.id===id);if(!doc)throw Error('fixed document absent');
  const result=run(['test/public-technical-phrase-browser.mjs',root,`url-${id}-${mode}`]);
  const proof=hostReceipt(result.log,{mode,doc,assetSha,status:result.status});console.log(JSON.stringify({hostCase:proof}));
  if(proof.passed)passed++;else failures++;
 }
 console.log(JSON.stringify({hostShard:{mode,shard:Number(shard),expected:groups[Number(shard)].length,passed,failures,assetSha,ownerAuthority:false}}));
 if(failures||passed!==groups[Number(shard)].length)process.exitCode=1;
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url)main();
