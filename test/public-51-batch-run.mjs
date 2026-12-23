import {readFile,writeFile,mkdir,appendFile} from 'node:fs/promises';
import path from 'node:path';
import {getDocument,VerbosityLevel} from 'pdfjs-dist/legacy/build/pdf.mjs';
import {sha,validateRegistry,fetchExactPublicPdf,publicSourceFailure,finalSourceRoute,makeBatch} from './public-51-batch-gate.mjs';
const registry=JSON.parse(await readFile(new URL('./public-51-source-pins.json',import.meta.url)));
const rows=validateRegistry(registry),packageSha=process.env.PUBLIC_BATCH_PACKAGE_SHA;
const finalFour=process.env.PUBLIC_BATCH_FINAL4==='1',recovery=process.env.PUBLIC_BATCH_RECOVERY==='1';
if(finalFour&&recovery)throw Error('ambiguous diagnostic scope');
const finalPins=finalFour?JSON.parse(await readFile(new URL('./public-51-final-pins.json',import.meta.url))):null;
if(finalFour&&(finalPins.packageSha!==packageSha||finalPins.routes.length!==4||new Set(finalPins.routes.map(r=>r.id)).size!==4))throw Error('final four source scope');
const pins=recovery?JSON.parse(await readFile(new URL('./public-51-recovery-pins.json',import.meta.url))):null;
if(recovery&&(pins.packageSha!==packageSha||pins.pending.length!==18||new Set(pins.pending).size!==18||!pins.pending.every(id=>rows.some(r=>r.id===id))))throw Error('exact recovery pending set');
const selected=finalFour?finalPins.routes.map(route=>{const row=rows.find(r=>r.id===route.id);finalSourceRoute(row,route);return row;}):recovery?rows.filter(r=>pins.pending.includes(r.id)):rows;
const shard=Number(process.env.PUBLIC_BATCH_SHARD),shards=finalFour?4:recovery?6:8;
if(!/^[a-f0-9]{64}$/u.test(packageSha??'')||!Number.isInteger(shard)||shard<0||shard>=shards)throw Error('invalid batch identity');
const run=process.env.GITHUB_RUN_ID,attempt=process.env.GITHUB_RUN_ATTEMPT,temp=process.env.RUNNER_TEMP;
if(!/^\d+$/u.test(run??'')||!/^\d+$/u.test(attempt??'')||!path.isAbsolute(temp??'')||!path.isAbsolute(process.env.GITHUB_OUTPUT??''))throw Error('missing exact runner identity');
const directory=path.join(temp,`public-51-${run}-${attempt}-${shard}`);await mkdir(directory,{mode:0o700});
const output=path.join(directory,'receipt.json'),marker=path.join(directory,'receipt.sha256');
const receipts=[],failures=[];
for(const row of selected.filter((_,i)=>i%shards===shard)){
 let stage='exact-public-source',task;
 try{
  const route=finalFour?finalPins.routes.find(x=>x.id===row.id):null;
  if(finalFour&&((route.runner==='windows-latest')!==(process.platform==='win32')))throw Error('wrong exact alternate runner');
  const bytes=await fetchExactPublicPdf(route?finalSourceRoute(row,route):row);
  stage='current-native-source-inventory';
  task=getDocument({data:new Uint8Array(bytes),isEvalSupported:false,disableFontFace:true,useSystemFonts:false,verbosity:VerbosityLevel.ERRORS});
  const pdf=await task.promise;
  if(pdf.numPages!==row.pages)throw Error('source page mismatch');
  const pageRows=[];let nativeItems=0,nativePages=0;
  for(let p=1;p<=pdf.numPages;p++){
   const page=await pdf.getPage(p);
   try{
    const t=await page.getTextContent();
    if(t.items.length>20000)throw Error('page native count bound');
    const items=t.items.filter(i=>typeof i.str==='string'&&i.str.trim()).map(i=>[i.str,i.transform,i.width,i.height,i.dir,i.hasEOL]);
    nativeItems+=items.length;if(items.length)nativePages++;
    pageRows.push({page:p,nativeItems:items.length,pageSha:sha(JSON.stringify([p,page.view,page.rotate,items])),rotation:page.rotate,nativeState:items.length?'native-items':'native-empty-visual-unknown',visibleCoverage:'unverified'});
   }finally{page.cleanup();}
  }
  receipts.push({schema:1,id:row.id,sourceSha:row.sha256,packageSha,pages:row.pages,stage:'current-native-inventory',observations:{nativeItems,nativePages,imageOrEmptyPages:row.pages-nativePages,pageIdentitySha:sha(JSON.stringify(pageRows.map(x=>x.pageSha))),pageRows}});
  console.log(JSON.stringify({id:row.id,stage:'current-native-inventory',result:'verified',pages:row.pages,nativePages}));
 }catch(error){const reason=stage==='exact-public-source'?publicSourceFailure(error):{reason:'native-extraction-error'};failures.push({id:row.id,firstFailedStage:stage,...reason});console.log(JSON.stringify({id:row.id,stage,result:'held',...reason}));}
 finally{await task?.destroy().catch(()=>{});}
}
const content=JSON.stringify({schema:1,run,attempt,packageSha,shard,receipts,failures});
await writeFile(output,content,{flag:'wx',mode:0o600});
const check=await readFile(output);if(sha(check)!==sha(content))throw Error('receipt reread mismatch');
await writeFile(marker,sha(check)+'\n',{flag:'wx',mode:0o600});
await appendFile(process.env.GITHUB_OUTPUT,`receipt_ready=true\nreceipt_path=${directory}\n`);
if(failures.length)process.exitCode=1;
