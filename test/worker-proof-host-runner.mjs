// Branch-only supplement. The actual browser harness still owns all gates.
// Never forward subprocess stdout/stderr; emit only closed typed receipts.
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {spawnSync} from 'node:child_process';
import {pathToFileURL} from 'node:url';
import {publicTrailingUrlRows,publicTrailingUrlDiagnostic} from '../src/public-trailing-url-host-intent.mjs';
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
const n=(v,max)=>Number.isSafeInteger(v)&&v>=0&&v<=max;
const previewCases=new Set(['source-geometry','source-native','source-reading','source-omission','compare-open','compare-ready','projection','pixel-gate','host-admission','save-native-url','save-annotation','save-native-carrier','save-raster','save-protected-exterior','save-pixel']);
function visualDetail(v){
 if(!v||!previewCases.has(v.case))return null;const out={case:v.case};
 for(const k of ['width','height','expectedWidth','expectedHeight'])if(n(v[k],4096))out[k]=v[k];if([144,216].includes(v.dpi))out.dpi=v.dpi;if(n(v.row,1))out.row=v.row;if(v.urlPixels&&['changed','exactChanged','removed','added'].every(k=>n(v.urlPixels[k],2_000_000)))out.urlPixels=Object.fromEntries(['changed','exactChanged','removed','added'].map(k=>[k,v.urlPixels[k]]));
 if(['direct','pdf','local-region-original','reviewed-atlas'].includes(v.renderPath))out.renderPath=v.renderPath;
 if(Array.isArray(v.projected)&&v.projected.length<=3&&v.projected.every(r=>r===null||Array.isArray(r)&&r.length===4&&r.every(x=>n(x,4096))))out.projected=v.projected;
 if(Array.isArray(v.pixels)&&v.pixels.length<=3&&v.pixels.every(r=>r&&['changed','exactChanged','removed','added'].every(k=>n(r[k],2_000_000))))out.pixels=v.pixels.map(r=>({changed:r.changed,exactChanged:r.exactChanged,removed:r.removed,added:r.added}));
 if(v.compare&&['ready','imagesReady','updating'].every(k=>typeof v.compare[k]==='boolean')&&['page','selected'].every(k=>v.compare[k]===null||n(v.compare[k],400)))out.compare={page:v.compare.page,selected:v.compare.selected,ready:v.compare.ready,imagesReady:v.compare.imagesReady,updating:v.compare.updating};
 if(v.protectedWitness&&n(v.protectedWitness.examined,2_000_000)&&n(v.protectedWitness.changed,v.protectedWitness.examined))out.protectedWitness={examined:v.protectedWitness.examined,changed:v.protectedWitness.changed};
 const typed=publicTrailingUrlDiagnostic(v.typed);if(typed)out.typed=typed;return out;
}
export function safeAuxiliaryReceipt(log,kind,status){
 const lines=log.split('\n'),allowed=['public-technical-phrase-fixtures.mjs','native-trailing-url-source-fixture.mjs','native-trailing-url-mixed-worker-fixture.mjs','lite-smoke.mjs'];
 const frame=lines.flatMap(line=>{const a=/\b(test\/([a-z0-9-]+\.mjs)):(\d{1,5}):(\d{1,5})\b/u.exec(line);return a&&allowed.includes(a[2])?[{file:a[2],line:Number(a[3]),column:Number(a[4])}]:[];})[0]??null;
 const linkStages=new Set(['fixture-created','memory-import','upload-ready','save-download','pdfjs-count','pdfjs-destination','pdfjs-rect','pdf-lib-destination-rect','layout-report','complete']);
 const entries=parsed(log),markers=entries.flatMap(x=>linkStages.has(x?.linkStage)?[x.linkStage]:[]);
 const intake=entries.map(x=>x?.liteIntake).find(x=>x&&['verified-figure-wipe.pdf','pdf-link-example.pdf'].includes(x.fixture)&&['wait for intake','select fixture','wait for named job admission','wait for named job ready'].includes(x.phase)&&['absent','ready','loading','queued','reading','working','error','idle','pending','translating','partial','failed','unknown'].includes(x.namedStage)&&['inputDisabled','jobRunning','statusIsReadError'].every(k=>typeof x[k]==='boolean')&&n(x.queueSize,100));
 const typed=intake?{fixture:intake.fixture,phase:intake.phase,inputDisabled:intake.inputDisabled,jobRunning:intake.jobRunning,queueSize:intake.queueSize,namedStage:intake.namedStage,statusIsReadError:intake.statusIsReadError}:null;
 return {kind,status:Number.isInteger(status)?status:null,frame,...(kind==='link'?{linkStage:markers.at(-1)??'not-reached',...(typed?{intake:typed}:{})}:{})};
}
function parsed(log){return log.split('\n').flatMap(line=>{try{return [JSON.parse(line)];}catch{return [];}});}
function canvasProbe(rows,lane,doc){
 const r=rows.filter(x=>x?.urlCanvasProbe?.lane===lane&&x.urlCanvasProbe.document===doc.id).map(x=>x.urlCanvasProbe);
 if(r.length!==1||!Array.isArray(r[0].rows)||r[0].rows.length!==4)return null;
 const out=[];for(const [i,v] of r[0].rows.entries()){
  if(!v||v.alpha!==(i>=2)||v.scale!==[1,1.5][i%2]||v.colorSpace!=='srgb'||![v.black,v.blue].every(x=>x&&['ink','nonNeutral','dark','nonOpaque'].every(k=>n(x[k],11000))))return null;
  const count=x=>({ink:x.ink,nonNeutral:x.nonNeutral,dark:x.dark,nonOpaque:x.nonOpaque});out.push({alpha:v.alpha,scale:v.scale,colorSpace:'srgb',black:count(v.black),blue:count(v.blue)});
 }
 const passed=r[0].passed===true&&out.every((v,i)=>v.black.ink>=20&&v.blue.ink>=20&&v.black.nonOpaque===0&&v.blue.nonOpaque===0&&v.blue.nonNeutral>=8&&(i<2||v.black.nonNeutral===0&&v.black.dark>=8));
 return {passed,rows:out};
}
export function hostReceipt(log,{mode,doc,assetSha,status}){
 const expected=publicTrailingUrlRows(doc.sha256)?.length,lane=`url-${doc.id}-${mode}`;
 const rows=parsed(log),success=rows.filter(r=>r?.stage==='passed-scoped-reading-and-save'),probe=canvasProbe(rows,lane,doc);
 if(status===0&&success.length===1&&probe?.passed){
  const r=success[0];
  if(expected&&r.lane===lane&&r.document===doc.id&&r.sourceSHA===doc.sha256&&r.assetSha===assetSha&&hash(assetSha)&&hash(r.ordinaryOutputSHA)&&r.bodyRows===expected&&r.previewRowsChanged===expected&&r.savedRowsChanged===expected&&r.nativeGeometryPages===doc.pages&&r.protectedPreviewRows===1&&r.protectedSavedRows===2&&r.urlHostPreview===expected&&r.snapshotMatched===(mode==='ordinary')&&r.outward===0&&r.ownerAuthority===false){
   return {lane,document:doc.id,sourceSHA:doc.sha256,assetSha,outputSHA:r.ordinaryOutputSHA,bodyRows:expected,previewRowsChanged:expected,savedRowsChanged:expected,nativeGeometryPages:doc.pages,protectedPreviewRows:1,protectedSavedRows:2,urlHostPreview:expected,workspaceReopened:r.snapshotMatched,outward:0,ownerAuthority:false,canvasProbe:probe,passed:true};
  }
 }
 const failure=rows.filter(r=>r?.lane===lane&&r.document===doc.id&&stages.has(r.stage)&&failureTypes.has(r.actual)).at(-1);
 const detail=visualDetail(failure?.firstVisualFailure);return {lane,document:doc.id,passed:false,stage:failure?.stage??'missing-or-invalid-receipt',actual:failure?.actual??'unproved',status:Number.isInteger(status)?status:null,...(detail?{detail}:{}),...(probe?{canvasProbe:probe}:{})};
}
function run(args,timeout=16*60*1000){const r=spawnSync(process.execPath,args,{encoding:'utf8',timeout,maxBuffer:8*1024*1024,stdio:['ignore','pipe','pipe']});return {status:r.status,log:(r.stdout??'')+'\n'+(r.stderr??'')};}
function main(){
 const [root,mode,shard,...extra]=process.argv.slice(2);
 if(extra.length||root!=='fixed-public-fixtures'||!['ordinary','sop'].includes(mode)||!['0','1','2','3','diagnostic-foam35'].includes(shard))throw Error('invalid fixed host proof lane');
 const data=readFileSync(root+'/manifest.json');if(H(data)!=='18712042fed9d8f5d6cf903f365b2892f6be934f14910747b55de0e0e0e498a5')throw Error('fixed manifest drift');
 const all=JSON.parse(data).rows.filter(r=>publicTrailingUrlRows(r.sha256));
 if(all.length!==13||new Set(groups.flat()).size!==13||all.some(r=>!groups.flat().includes(r.id)))throw Error('fixed cohort partition drift');
 const assetSha=H(readFileSync('dist/維修手冊_離線翻譯.html'));
 let failures=0,passed=0;const selected=shard==='diagnostic-foam35'?['foamtec-35']:groups[Number(shard)];
 for(const id of selected){
  const doc=all.find(r=>r.id===id);if(!doc)throw Error('fixed document absent');
  const result=run(['test/public-technical-phrase-browser.mjs',root,`url-${id}-${mode}`]);
  const proof=hostReceipt(result.log,{mode,doc,assetSha,status:result.status});console.log(JSON.stringify({hostCase:proof}));
  if(proof.passed)passed++;else failures++;
 }
 console.log(JSON.stringify({hostShard:{mode,shard:shard==='diagnostic-foam35'?shard:Number(shard),expected:selected.length,passed,failures,assetSha,ownerAuthority:false}}));
 if(failures||passed!==selected.length)process.exitCode=1;
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url)main();
