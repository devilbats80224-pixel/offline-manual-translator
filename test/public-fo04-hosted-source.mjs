import assert from 'node:assert/strict';
import {readFile,writeFile,mkdir,appendFile} from 'node:fs/promises';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {getDocument,OPS} from 'pdfjs-dist/legacy/build/pdf.mjs';
import {nativeDisplayFrame,artworkLiteralsMatch} from '../src/native-artwork-source.mjs';
import {rotatedNativeFrame} from '../src/rotated-native-frame.mjs';
import {publisherSourcePdf,publicAcquisitionFailure} from './publisher-source.mjs';
import {sha,projectBox,proveTarget,classifyDraft,orientIndependentPage,inspectSourceCandidates,inspectRawTextHashes,proveFo04PinnedBaseline,proveFo04FullRegion,proveFo04AdjacentGroup,inspectRegionItems,inspectRawOrderGroup,proveFo04PinnedP1,boundedPublicDraftRecord,publishPublicDraftArtifact} from './public-source-group-proof.mjs';
// Diagnostic-only current native frame on exact publicly pinned caption rows.
// Never serialize glyph contents or document bytes; only hashes, op names,
// state shapes, counts and numeric matrices identify the first actual mismatch.
const frameRows={4:[['cleaning','清潔'],['half of','半個']],7:[['Slit valve','狹縫閥'],['area before','區域（'],['wet clean.','濕式清潔前）']],10:[['Total','廢棄物'],['amount of','總'],['waste','量'],['entire','整個'],['clean.','的清潔作業']]};
const opNames=new Map(Object.entries(OPS).map(([k,v])=>[v,k]));
const vals=a=>Array.from(a??[]).filter(Number.isFinite).slice(0,6).map(v=>Math.round(v*10000)/10000);
function frameDiagnostic(source,target,items,list,viewport,rotation){
 const found=items.filter(i=>i.str?.trim()===source),item=found.length===1?found[0]:null;
 const glyph=i=>Array.isArray(list.argsArray[i]?.[0])?list.argsArray[i][0].map(v=>v?.unicode??'').join(''):null;
 const ops=[],counts={exact:0,joined:0};
 const record=(index,includeGlyph=false)=>{const op=list.fnArray[index],a=list.argsArray[index];return {index,op:opNames.get(op)??'unknown',...(op===OPS.setTextMatrix?{matrix:vals(a?.[0])}:op===OPS.moveText||op===OPS.setLeadingMoveText||op===OPS.transform?{matrix:vals(a)}:op===OPS.setFont?{size:Number.isFinite(a?.[1])?a[1]:null}:op===OPS.showText&&includeGlyph?{hash:sha(glyph(index)??''),length:glyph(index)?.length??0}:op===OPS.setFillRGBColor||op===OPS.setFillGray?{colorShape:typeof a?.[0],hex:typeof a?.[0]==='string'&&/^#[a-f0-9]{6}$/iu.test(a[0])}:op===OPS.setTextRenderingMode?{mode:Number.isFinite(a?.[0])?a[0]:null}:{})};};
 const textState=(index)=>{let start=index-1;while(start>=0&&list.fnArray[start]!==OPS.beginText&&index-start<=256)start--;if(start<0||list.fnArray[start]!==OPS.beginText)return {found:false};const histogram={},states=[];
  for(let n=start;n<index;n++){const op=list.fnArray[n],name=opNames.get(op)??'unknown';histogram[name]=(histogram[name]??0)+1;if([OPS.setTextMatrix,OPS.moveText,OPS.setLeadingMoveText,OPS.setFont,OPS.setFillRGBColor,OPS.setFillGray,OPS.setTextRenderingMode].includes(op))states.push(record(n));}
  return {found:true,start,histogram,states:states.slice(-6)};};
 const globalState=(index)=>{let st={ink:true,font:false,mode:0,flat:true},stack=[];const begins=[OPS.save,OPS.paintFormXObjectBegin],ends=[OPS.restore,OPS.paintFormXObjectEnd],unknown=[OPS.setFillColor,OPS.setFillColorN,OPS.setFillColorSpace,OPS.setFillCMYKColor];
  for(let n=0;n<index;n++){const op=list.fnArray[n],a=list.argsArray[n];if(begins.includes(op)){stack.push({...st});if(op===OPS.paintFormXObjectBegin)st.flat=false;}else if(ends.includes(op))st=stack.pop()??{ink:false,font:false,mode:null,flat:false};else if(op===OPS.transform)st.flat&&=a?.length===6&&Array.from(a).every((v,i)=>Number.isFinite(v)&&Math.abs(v-[1,0,0,1,0,0][i])<=.00001);else if(op===OPS.setFillRGBColor||op===OPS.setFillGray)st.ink=typeof a?.[0]==='string'&&/^#[a-f0-9]{6}$/iu.test(a[0]);else if(unknown.includes(op))st.ink=false;else if(op===OPS.setTextRenderingMode)st.mode=Number.isFinite(a?.[0])?a[0]:null;else if(op===OPS.setFont)st.font=typeof a?.[0]==='string'&&!!a[0]&&Number.isFinite(a[1])&&a[1]>0;}
  return st;};
 for(let n=0;n<list.fnArray.length;n++){
  if(list.fnArray[n]!==OPS.showText)continue;
  const text=glyph(n);if(text===null)continue;
  const add=(i,j)=>{if(ops.length>=4)return;const from=Math.max(0,i-8),to=Math.min(list.fnArray.length,j+9);ops.push({start:i,end:j,textState:textState(i),globalState:globalState(i),window:Array.from({length:to-from},(_,k)=>record(from+k,true))});};
  if(text.trim()===source){counts.exact++;add(n,n);}
  const parts=[];
  for(let j=n;j<Math.min(list.fnArray.length,n+13);j++){
   const o=list.fnArray[j];if(![OPS.showText,OPS.setCharSpacing,OPS.setWordSpacing,OPS.moveText].includes(o))break;
   if(o!==OPS.showText)continue;const v=glyph(j);if(v===null)break;parts.push(v);if(parts.length>3)break;
   if(parts.length>=2&&(parts.join('').trim()===source||parts.join(' ').trim()===source)){counts.joined++;add(n,j);}
  }
 }
 const args=item?{source,target,box:{x:item.transform[4],y:item.transform[5],w:item.width,h:item.height},items,list,ops:OPS,viewport,rotation}:null;
 return {sourceSHA:sha(source),nativeItemCount:found.length,item:item?{transform:vals(item.transform),width:item.width,height:item.height,dir:item.dir}:undefined,viewport:vals(viewport.transform),literals:artworkLiteralsMatch(source,target),rotatedFrame:!!(item&&rotatedNativeFrame(source,items,list,OPS,viewport,rotation)),fullFrame:!!(args&&nativeDisplayFrame(args)),counts,ops};
}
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
  if(frameRows[pageNumber]){stage='public-native-frame-diagnostic';const list=await page.getOperatorList(),vp=page.getViewport({scale:2});for(const [index,[src,tr]] of frameRows[pageNumber].entries())console.log(JSON.stringify({stage,page:pageNumber,row:index,...frameDiagnostic(src,tr,items,list,vp,page.rotate)}));}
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
   let proof=oriented.lines?(adjacent||proveTarget(primary,oriented.lines,t,projected)||proveFo04PinnedBaseline(primary,oriented.lines,t,projected,expected)||proveFo04FullRegion(primary,oriented.lines,t,projected,expected)):null;
   const contextDiagnostic=!adjacent&&oriented.lines&&Array.isArray(t.adjacent)?t.adjacent.map(n=>{const nb=projectBox(n.rawBox,viewport),np={...n,kind:'exact-single-source-span'},bound=!!proveFo04PinnedBaseline(primary,oriented.lines,np,nb,expected);return {nativeSpan:n.nativeSpan,sourceSHA:n.sourceSHA,bound,diagnostic:bound?undefined:{pdfjs:inspectSourceCandidates(primary,np,nb),poppler:inspectSourceCandidates(oriented.lines,np,nb)}};}):undefined;
   let rawOrder;if(!proof&&t.id==='p1:whole-title-source'){const raw=spawnSync('pdftotext',['-f','1','-l','1','-raw','-','-'],{input:bytes,maxBuffer:65536,timeout:25000});const text=raw.status===0?raw.stdout.toString('utf8'):null;rawOrder=text!==null?inspectRawOrderGroup(text,t):{candidateCount:0,inputHeld:true};if(oriented.lines&&text!==null)proof=proveFo04PinnedP1(primary,oriented.lines,text,t,projected,expected);}
   if(proof){matched++;if(proof.candidateText)candidates.push({id:t.id,...proof});}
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
