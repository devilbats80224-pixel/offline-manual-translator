import assert from 'node:assert/strict';
import {readFile,writeFile,mkdir,appendFile} from 'node:fs/promises';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {getDocument} from 'pdfjs-dist/legacy/build/pdf.mjs';
import {publisherSourcePdf,publicAcquisitionFailure} from './publisher-source.mjs';
import {sha,projectBox,proveTarget,classifyDraft,orientIndependentPage,inspectSourceCandidates,inspectRawTextHashes,proveFo04PinnedBaseline,proveFo04FullRegion,proveFo04AdjacentGroup,inspectRegionItems,inspectRawOrderGroup,boundedPublicDraftRecord,publishPublicDraftArtifact} from './public-source-group-proof.mjs';
const pins=JSON.parse(await readFile(new URL('./public-fo04-hosted-pins.json',import.meta.url)));
const expected='d321224692b53902043c190366a761ac219177a4acf0c178db9c4462c36efc9c';
const modelManifest=JSON.parse(await readFile(new URL('../assets.sha256.json',import.meta.url)));
const sourceDir=fileURLToPath(new URL('../model-cache/',import.meta.url));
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
  const row={text:it.str,box:b0,fontSize:cross},center=b0[1]+b0[3]/2;
  const near=rows.filter(r=>Math.abs(r.center-center)<=1);
  if(near.length===1)near[0].items.push(row);else if(near.length===0)rows.push({center,items:[row]});else throw Error('ambiguous native row');
 }
 return rows.map(r=>r.items.sort((a,b)=>a.box[0]-b.box[0]));
}
async function translateCandidates(candidates){
 // Download is complete and every asset rehashed before disabling all fetch.
 for(const [name,digest] of Object.entries(modelManifest))if(!name.startsWith('runtime.')){
  if(sha(await readFile(sourceDir+name))!==digest)throw Error('model pin mismatch');
 }
 const originalFetch=globalThis.fetch;globalThis.fetch=async()=>{throw Error('network disabled after source acquisition')};
 let engine;
 try{
  const {env,pipeline}=await import('@huggingface/transformers');
  const {Converter}=await import('opencc-js/cn2t');const tc=Converter({from:'cn',to:'tw'});
  env.allowRemoteModels=false;env.allowLocalModels=true;env.useFSCache=false;env.useBrowserCache=false;
  env.localModelPath=fileURLToPath(new URL('../',import.meta.url));
  engine=await pipeline('translation','model-cache',{device:'cpu',dtype:'q8',local_files_only:true});
  const cache=new Map(),reviewRecords=[];
  for(const c of candidates){
   if(!cache.has(c.candidateSourceSHA)){
    const value=await engine(c.candidateText,{do_sample:false,num_beams:1,max_new_tokens:Math.min(420,Math.max(16,Math.ceil(c.candidateText.length*.60)+12))});
    const draft=tc(value[0].translation_text??'').trim();
    cache.set(c.candidateSourceSHA,{draft,draftSHA:sha(draft),classification:classifyDraft(draft,c.candidateText)});
   }
   const {draft,draftSHA,classification}=cache.get(c.candidateSourceSHA);
   const record=boundedPublicDraftRecord(c,draft);if(record)reviewRecords.push(record);
   console.log(JSON.stringify({target:c.id,stage:'grouped-model-candidate',sourceSHA:c.candidateSourceSHA,scope:c.candidateScope,draftSHA,classification,reviewArtifactEligible:!!record,semanticAccepted:false,visualAccepted:false}));
  }
  if(reviewRecords.length){
   assert.ok(process.env.REVIEW_DIR&&process.env.GITHUB_OUTPUT);
   await publishPublicDraftArtifact(reviewRecords,process.env.REVIEW_DIR,{mkdir,writeFile,readFile},async digest=>{
    await appendFile(process.env.GITHUB_OUTPUT,'candidate_review_sha='+digest+'\ncandidate_review_ready=true\n');
   });
  }
 }finally{await engine?.dispose();globalThis.fetch=originalFetch;}
}
let task,doc,stage='pin-validation',pageNumber=0;
try{
 assert.equal(pins.sourceSHA,expected);assert.equal(pins.sourcePath,'2022/10/amat-centura-5200-etch-chamber-slides.pdf');
 assert.equal(pins.pages,11);assert.equal(pins.targets.length,13);assert.equal(new Set(pins.targets.map(t=>t.id)).size,13);
 stage='official-public-acquisition';const bytes=await publisherSourcePdf(pins.sourcePath,expected);
 stage='pdfjs-load';task=getDocument({data:new Uint8Array(bytes),standardFontDataUrl:fileURLToPath(new URL('../node_modules/pdfjs-dist/standard_fonts/',import.meta.url)),disableFontFace:true,useSystemFonts:true,isEvalSupported:false});doc=await task.promise;
 stage='pdfjs-page-count';assert.equal(doc.numPages,pins.pages);const candidates=[];let matched=0;
 for(const pageNo of [...new Set(pins.targets.map(t=>t.page))]){
  pageNumber=pageNo;stage='pdfjs-page-viewport';const page=await doc.getPage(pageNumber),viewport=page.getViewport({scale:1});assert.equal(page.rotate,90);
  stage='pdfjs-native-text';const items=(await page.getTextContent()).items;
  stage='pdfjs-native-row-grouping';const primary=primaryLines(items,viewport);
  stage='poppler-bbox-extraction';const proc=spawnSync('python3',[fileURLToPath(new URL('./public-source-poppler-bbox.py',import.meta.url)),String(pageNumber)],{input:bytes,maxBuffer:2*1024*1024,timeout:25000});
  if(proc.status!==0)throw Error('independent bbox unavailable');
  stage='poppler-bbox-decoding';const independent=JSON.parse(proc.stdout);
  stage='independent-page-geometry';
  const targets=pins.targets.filter(t=>t.page===pageNumber);
  const oriented=orientIndependentPage(independent,primary,viewport,page.view,targets,expected);
  console.log(JSON.stringify({stage,page:pageNumber,rotation:page.rotate,expected:{width:viewport.width,height:viewport.height},actual:{width:independent.width,height:independent.height},orientation:oriented.orientation,header:oriented.header,matched:oriented.matched}));
  stage='independent-target-source-group';
  for(const t of targets){
   const projected=projectBox(t.rawBox,viewport);
   const adjacent=oriented.lines?proveFo04AdjacentGroup(primary,oriented.lines,t,viewport,expected):null;
   const proof=oriented.lines?(adjacent||proveTarget(primary,oriented.lines,t,projected)||proveFo04PinnedBaseline(primary,oriented.lines,t,projected,expected)||proveFo04FullRegion(primary,oriented.lines,t,projected,expected)):null;
   if(proof){matched++;if(proof.candidateText)candidates.push({id:t.id,...proof});}
   const contextDiagnostic=!adjacent&&Array.isArray(t.adjacent)?t.adjacent.map(n=>{const nb=projectBox(n.rawBox,viewport),np={...n,kind:'exact-single-source-span'},bound=!!proveFo04PinnedBaseline(primary,independent.lines,np,nb,expected);return {nativeSpan:n.nativeSpan,sourceSHA:n.sourceSHA,bound,diagnostic:bound?undefined:{pdfjs:inspectSourceCandidates(primary,np,nb),poppler:inspectSourceCandidates(independent.lines,np,nb)}};}):undefined;
   let rawOrder;if(!proof&&t.id==='p1:whole-title-source'){const raw=spawnSync('pdftotext',['-f','1','-l','1','-raw','-','-'],{input:bytes,maxBuffer:65536,timeout:25000});rawOrder=raw.status===0?inspectRawOrderGroup(raw.stdout.toString('utf8'),t):{candidateCount:0,inputHeld:true};}
   const diagnostic=proof?undefined:{pdfjsRaw:inspectRawTextHashes(items,t),pdfjsDisplay:inspectSourceCandidates(primary,t,projected),poppler:inspectSourceCandidates(independent.lines,t,projected),fullRegion:t.kind==='exact-full-native-reading-group'?{pdfjs:inspectRegionItems(primary,projected),poppler:inspectRegionItems(independent.lines,projected)}:undefined};
   console.log(JSON.stringify({target:t.id,stage:'independent-source-group',matched:!!proof,scope:proof?.candidateScope??'source-held',sourceSHA:t.sourceSHA,binding:proof?.binding,diagnostic,contextDiagnostic,rawOrder}));
  }
 }
 stage='grouped-offline-model';
 if(candidates.length>0)await translateCandidates(candidates);
 console.log(JSON.stringify({stage:'summary',matched,total:13,candidateGroups:candidates.length,semanticAccepted:0,visualAccepted:0}));
 if(matched!==13||candidates.length!==13)process.exitCode=1;
}catch(e){console.error(JSON.stringify({stage,page:pageNumber,expected:'pinned public source and independently bound grouped candidates',actual:publicAcquisitionFailure(e)??{category:e?.name??'Error'}}));process.exitCode=1;}
finally{try{await task?.destroy();}catch{console.error(JSON.stringify({stage:'pdfjs-loading-task-cleanup',expected:'loading task closed',actual:'cleanup failure'}));process.exitCode=1;}}
