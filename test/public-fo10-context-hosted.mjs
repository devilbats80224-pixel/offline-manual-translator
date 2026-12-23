import assert from 'node:assert/strict';
import {readFile,mkdir,writeFile,appendFile} from 'node:fs/promises';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {getDocument} from 'pdfjs-dist/legacy/build/pdf.mjs';
import {publisherSourcePdf,publicAcquisitionFailure} from './publisher-source.mjs';
import {sha,classifyDraft} from './public-source-group-proof.mjs';
import {nativeOwnerDiagnostic} from './public-owner-gap-proof.mjs';
import {proveFo10ColumnContext,boundedFo10Draft,publishFo10Drafts,regionHashWitness} from './public-fo10-context-proof.mjs';
const pins=JSON.parse(await readFile(new URL('./public-fo10-context-pins.json',import.meta.url)));
const previous=JSON.parse(await readFile(new URL('./public-owner-gap-pins.json',import.meta.url))).documents.find(d=>d.id==='foamtec-10');
const expected='e0d1ddd1ce70631d6b9eec37859238098472c962a8028444de849a10c5d07acf';
const box=(points)=>{const x=points.map(p=>p[0]),y=points.map(p=>p[1]);return [Math.min(...x),Math.min(...y),Math.max(...x)-Math.min(...x),Math.max(...y)-Math.min(...y)]};
function primaryLines(items,viewport){
 const rows=[];
 for(const it of items){
  if(!it.str?.trim()||!it.width||!it.height)continue;
  const [a,b,c,d,x,y]=it.transform,along=Math.hypot(a,b),cross=Math.hypot(c,d);if(!along||!cross)continue;
  const u=[a/along*it.width,b/along*it.width],v=[c/cross*it.height,d/cross*it.height];
  const points=[[x,y],[x+u[0],y+u[1]],[x+v[0],y+v[1]],[x+u[0]+v[0],y+u[1]+v[1]]].map(p=>viewport.convertToViewportPoint(...p));
  const b0=box(points),s=viewport.convertToViewportPoint(x,y),e=viewport.convertToViewportPoint(x+u[0],y+u[1]);
  if(e[0]<=s[0]||Math.abs(e[1]-s[1])>.1)continue; // Unsupported writing angle stays held.
  const row={text:it.str,box:b0},center=b0[1]+b0[3]/2;
  const near=rows.filter(r=>Math.abs(r.center-center)<=1);
  if(near.length===1)near[0].items.push(row);else if(near.length===0)rows.push({center,items:[row]});else throw Error('ambiguous native row');
 }
 return rows.map(r=>r.items.sort((a,b)=>a.box[0]-b.box[0]));
}
let task,engine,stage='source-pin';
try{
 assert.equal(pins.sourceSHA,expected);assert.equal(pins.sourcePath,'2022/10/amat-high-current-implant-decel-column.pdf');assert.equal(pins.page,1);
 assert.deepEqual(pins.groups.map(g=>g.id),['1:3','1:38','1:80']);
 stage='official-public-acquisition';const bytes=await publisherSourcePdf(pins.sourcePath,expected);
 stage='native-page-geometry';task=getDocument({data:new Uint8Array(bytes),standardFontDataUrl:fileURLToPath(new URL('../node_modules/pdfjs-dist/standard_fonts/',import.meta.url)),disableFontFace:true,useSystemFonts:true,isEvalSupported:false});
 const doc=await task.promise,page=await doc.getPage(1),viewport=page.getViewport({scale:1});assert.equal(page.rotate,0);
 stage='independent-native-source';const primary=primaryLines((await page.getTextContent()).items,viewport);
 const proc=spawnSync('python3',[fileURLToPath(new URL('./public-source-poppler-bbox.py',import.meta.url)),'1'],{input:bytes,maxBuffer:2*1024*1024,timeout:25000});
 assert.equal(proc.status,0);const independent=JSON.parse(proc.stdout);assert.ok(Math.abs(independent.width-viewport.width)<.5&&Math.abs(independent.height-viewport.height)<.5);
 const candidates=[];
 for(const group of pins.groups){
  const proof=proveFo10ColumnContext(primary,independent.lines,group,viewport,expected);
  if(proof)candidates.push(proof);
  const diagnostic=proof?undefined:group.members.map(m=>({id:m.id,sourceSHA:m.sourceSHA,pdfjs:nativeOwnerDiagnostic(primary,m,viewport),poppler:nativeOwnerDiagnostic(independent.lines,m,viewport)}));
  console.log(JSON.stringify({target:group.id,stage:'independent-column-context',bound:!!proof,sourceSHA:group.sourceGroupSHA,diagnostic}));
 }
 for(const target of previous.targets.filter(t=>['1:48','1:67'].includes(t.id)))console.log(JSON.stringify({target:target.id,stage:'remaining-source-region-diagnostic',pdfjs:regionHashWitness(primary,target,viewport),poppler:regionHashWitness(independent.lines,target,viewport),ownerAccepted:false}));
 stage='pinned-model-assets';
 const assetPins=JSON.parse(await readFile(new URL('../assets.sha256.json',import.meta.url)));
 const sourceDir=fileURLToPath(new URL('../model-cache/',import.meta.url));
 for(const [name,digest] of Object.entries(assetPins))if(!name.startsWith('runtime.'))assert.equal(sha(await readFile(sourceDir+name)),digest);
 const records=[];
 if(candidates.length){
  stage='grouped-offline-model';globalThis.fetch=async()=>{throw Error('network disabled after source acquisition')};
  const {env,pipeline}=await import('@huggingface/transformers');const {Converter}=await import('opencc-js/cn2t');const tc=Converter({from:'cn',to:'tw'});
  env.allowRemoteModels=false;env.allowLocalModels=true;env.useFSCache=false;env.useBrowserCache=false;
  env.localModelPath=fileURLToPath(new URL('../',import.meta.url));
  engine=await pipeline('translation','model-cache',{device:'cpu',dtype:'q8',local_files_only:true});
  for(const c of candidates){
   const value=await engine(c.candidateText,{do_sample:false,num_beams:1,max_new_tokens:Math.min(420,Math.max(16,Math.ceil(c.candidateText.length*.60)+12))});
   const draft=tc(value[0].translation_text??'').trim(),classification=classifyDraft(draft,c.candidateText),record=boundedFo10Draft(c,draft);
   if(record)records.push(record);
   console.log(JSON.stringify({target:c.id,stage:'grouped-model-candidate',sourceSHA:c.candidateSourceSHA,draftSHA:sha(draft),classification,reviewArtifactEligible:!!record,semanticAccepted:false,visualAccepted:false}));
  }
 }
 if(records.length){stage='bounded-review-artifact';assert.ok(process.env.REVIEW_DIR&&process.env.GITHUB_OUTPUT);
  await publishFo10Drafts(records,process.env.REVIEW_DIR,{mkdir,writeFile,readFile},async digest=>appendFile(process.env.GITHUB_OUTPUT,'candidate_review_sha='+digest+'\ncandidate_review_ready=true\n'));}
 console.log(JSON.stringify({stage:'summary',sourceContexts:candidates.length,total:3,reviewCandidates:records.length,sourceOwnerAccepted:0,semanticAccepted:0,visualAccepted:0}));
 if(candidates.length!==3||records.length!==3)process.exitCode=1;
}catch(e){console.error(JSON.stringify({stage,expected:'exact public native context and bounded draft candidate',actual:publicAcquisitionFailure(e)??{category:e?.name??'Error'}}));process.exitCode=1;}
finally{try{await engine?.dispose()}catch{process.exitCode=1}try{await task?.destroy()}catch{process.exitCode=1}}
