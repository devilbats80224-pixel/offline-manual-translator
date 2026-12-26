// Actual original source, actual ordinary/SOP paragraphDraft/commit seam,
// signed CJK carrier and independent candidate readback. This is not a
// packaged host Save admission; the candidate stays held until that proof.
import assert from 'node:assert/strict';
import {readFile,realpath,mkdtemp,writeFile,rm} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {spawnSync,execFileSync} from 'node:child_process';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {getDocument,OPS,VerbosityLevel} from 'pdfjs-dist/legacy/build/pdf.mjs';
import {extractNativePdfPageText} from '../src/native-page-text.mjs';
import {preparePublicReconstructedBodyReading,readPublicReconstructedBodyReading} from '../src/public-reconstructed-body-reading.mjs';
import {bindNativeParagraphPhysicalReading,prepareReviewedSingletonCarrierInput,reviewedSingletonCarrierInputCurrent} from '../src/native-paragraph-physical-runtime.mjs';
import {prepareReviewedSingletonNativeCarrier,reviewedSingletonNativeCarrierCurrent,readReviewedSingletonNativeCarrier} from '../src/native-reviewed-singleton-carrier.mjs';
import {verifyReviewedSingletonSource} from './reviewed-native-singleton-source-fixture.mjs';
import reviewed from '../src/reviewed-complete-native-source-groups.json' with {type:'json'};
const H=x=>createHash('sha256').update(x).digest('hex');
const wanted=[{id:'foamtec-15',page:1,ordinal:2,ready:true},{id:'foamtec-15',page:1,ordinal:4,ready:true},{id:'tel-oxs-sop',page:1,ordinal:1,ready:true},{id:'foamtec-15',page:2,ordinal:20,ready:false}];
const sourceOnly=process.argv.includes('--source-only');
const mode=process.argv[3]??'both';assert.ok(['ordinary','sop','both'].includes(mode));
if(!sourceOnly)assert.equal(process.env.NATIVE_SINGLETON_HOSTED_PHYSICAL,'1');
const root=await realpath(process.argv[2]),manifestBytes=await readFile(path.join(root,'manifest.json'));assert.equal(H(manifestBytes),'18712042fed9d8f5d6cf903f365b2892f6be934f14910747b55de0e0e0e498a5');
const rows=JSON.parse(manifestBytes).rows,app=await readFile(new URL('../src/app.mjs',import.meta.url),'utf8');
const standardFontDataUrl=fileURLToPath(new URL('../node_modules/pdfjs-dist/standard_fonts/',import.meta.url));
const open=(data,extra={})=>getDocument({data,disableFontFace:true,useSystemFonts:false,isEvalSupported:false,fontExtraProperties:true,verbosity:VerbosityLevel.ERRORS,...extra});
const counts={sourceInputs:0,mixedHeld:0,attempted:0,fit:[],physical:0,poppler:0,held:{},modes:{ordinary:0,sop:0}};
function raster(bytes,dpi,page){
 const r=spawnSync('pdftoppm',['-f',String(page),'-l',String(page),'-r',String(dpi),'-singlefile','-'],{input:bytes,maxBuffer:32*1024*1024,timeout:20000});
 if(r.status!==0||!Buffer.isBuffer(r.stdout))return null;
 const m=r.stdout.subarray(0,100).toString('ascii').match(/^P6\s+(\d+)\s+(\d+)\s+255\n/u);if(!m)return null;
 const w=Number(m[1]),h=Number(m[2]),pixels=r.stdout.subarray(m[0].length);return pixels.length===w*h*3?{w,h,pixels}:null;
}
function popplerProof(source,input,result,view,dpi){
 const page=input.plan.page,a=raster(source,dpi,page),b=raster(input.plan.omitted.bytes,dpi,page),c=raster(result.bytes,dpi,page);
 if(!a||!b||!c||a.w!==b.w||a.w!==c.w||a.h!==b.h||a.h!==c.h)return false;
 const factor=dpi/72,[x0,y0,x1,y1]=view;
 if(a.w!==Math.ceil((x1-x0)*factor)||a.h!==Math.ceil((y1-y0)*factor))return false;
 const project=q=>[Math.floor((q[0]-x0)*factor),Math.floor((y1-q[3])*factor),Math.ceil((q[2]-x0)*factor),Math.ceil((y1-q[1])*factor)];
 const scopes=result.binding.scopes.map(project),protectedRegions=input.plan.protectedSource.map(project),used=result.binding.used;
 const inside=(q,x,y)=>x>=q[0]&&x<q[2]&&y>=q[1]&&y<q[3];
 if(scopes.some(q=>q[0]<0||q[1]<0||q[2]>a.w||q[3]>a.h))return false;
 const removed=scopes.map(()=>0),added=scopes.map(()=>0),oc=scopes.map(()=>0),ce=scopes.map(()=>0);
 for(let i=0;i<a.pixels.length;i+=3){
  const diff=(p,q)=>p[i]!==q[i]||p[i+1]!==q[i+1]||p[i+2]!==q[i+2],d1=diff(a.pixels,b.pixels),d2=diff(b.pixels,c.pixels);
  if(!d1&&!d2)continue;
  const x=i/3%a.w,y=Math.floor(i/3/a.w),owners=scopes.flatMap((q,j)=>inside(q,x,y)?[j]:[]);
  if(owners.length!==1||protectedRegions.some(q=>inside(q,x,y)))return false;
  const j=owners[0],neutral=p=>Math.max(p[i],p[i+1],p[i+2])-Math.min(p[i],p[i+1],p[i+2])<=1,white=p=>p[i]===255&&p[i+1]===255&&p[i+2]===255,dark=p=>Math.max(p[i],p[i+1],p[i+2])<128;
  if(d1){if(!neutral(a.pixels)||!white(b.pixels))return false;oc[j]++;if(dark(a.pixels))removed[j]++;}
  if(d2){if(!used[j]||!white(b.pixels)||!neutral(c.pixels))return false;ce[j]++;if(dark(c.pixels))added[j]++;}
 }
 return removed.every((n,i)=>n>=8&&oc[i]>=20&&(!used[i]||added[i]>=8&&ce[i]>=20));
}
let fonts,temp;
try{
 if(!sourceOnly){
  assert.ok(process.env.RUNNER_TEMP);temp=await mkdtemp(path.join(process.env.RUNNER_TEMP,'native-singleton-font-'));
  const {createCanvas:canvas,GlobalFonts}=await import('@napi-rs/canvas'),{attestSignedNotoTc}=await import('./signed-noto-tc-font.mjs');
  const fontPath=path.join(temp,'tc-Regular.otf'),receiptPath=path.join(temp,'face-Regular.json');
  const receipt=execFileSync('python3',['-B',fileURLToPath(new URL('./signed-noto-tc-face.py',import.meta.url)),path.join(process.env.RUNNER_TEMP,'ubuntu-cjk-font/font.deb'),fontPath,'Regular'],{encoding:'utf8',timeout:30000});await writeFile(receiptPath,receipt,{flag:'wx',mode:0o600});
  const targets=wanted.filter(w=>w.ready).flatMap(w=>{const m=rows.find(r=>r.id===w.id),p=reviewed.pages.find(p=>p.edition===m.sha256&&p.page===w.page),g=p.groups.find(g=>g.rows[0].index===w.ordinal);return [...g.target];});
  fonts={font:await attestSignedNotoTc({fontPath,receiptPath,target:[...new Set(targets)].join(''),GlobalFonts,canvas}),canvas,GlobalFonts};
 }
 for(const id of new Set(wanted.map(w=>w.id))){
  const entry=rows.find(r=>r.id===id),filename=path.join(root,'fixtures',id+'.pdf');assert.equal(await realpath(filename),filename);
  const source=new Uint8Array(await readFile(filename)),edition=H(source);assert.equal(edition,entry.sha256);
  const task=open(source.slice());
  try{
   const pdf=await task.promise;assert.equal(pdf.numPages,entry.pages);const sections=[],raws=[];
   for(let p=1;p<=pdf.numPages;p++){const page=await pdf.getPage(p),raw=await page.getTextContent(),{section}=await extractNativePdfPageText({pg:page,raw,view:page.getViewport({scale:1}),p,OPS});sections.push(section);raws.push(raw);}
   const doc={fileDigest:edition,sections};
   for(const page of new Set(wanted.filter(w=>w.id===id).map(w=>w.page))){
    const pin=reviewed.pages.find(p=>p.edition===edition&&p.page===page),args={source,edition,pageCount:pdf.numPages,raw:raws[page-1],section:sections[page-1],sections},proof=readPublicReconstructedBodyReading(await preparePublicReconstructedBodyReading(args));assert.ok(proof);
    await verifyReviewedSingletonSource(doc,app,proof,pin,{onCommitted:async ({doc,body,job,reading,mode:lane,ordinal,page})=>{
     const expected=wanted.find(w=>w.id===id&&w.page===page&&w.ordinal===ordinal);if(!expected||mode!=='both'&&lane!==mode)return;
     const token=bindNativeParagraphPhysicalReading({doc,reading,body,current:()=>job.doc===doc&&job.sections.includes(body)});assert.ok(token);
     const input=await prepareReviewedSingletonCarrierInput({token,doc,source,sourceSha:edition,open,OPS});
     if(!expected.ready){assert.equal(input,null);counts.mixedHeld++;return;}
     assert.ok(input&&reviewedSingletonCarrierInputCurrent(input,source));assert.equal(H(input.target),H(reading.text));assert.equal(input.paintAuthority,false);assert.equal(doc.sections[page-1].units[ordinal].tr,null);counts.sourceInputs++;counts.modes[lane]++;
     assert.equal(reviewedSingletonCarrierInputCurrent({...input},source),false);
     if(sourceOnly)return;
     counts.attempted++;let stage='initial',fontHealthy=true,fitPassed=false;
     const {prepareExactEmbeddedNativeFonts}=await import('./native-role-embedded-fonts.mjs');
     const createCanvas=(w,h)=>{const c=fonts.canvas(w,h);c.toBlob=f=>void c.encode('png').then(b=>f(new Blob([b],{type:'image/png'})));return c;};
     const renderOpen=(b,extra={})=>open(b,{...extra,useSystemFonts:true,standardFontDataUrl});
     const prepareDefaultFonts=async (page,onRefusal)=>{const p=await prepareExactEmbeddedNativeFonts({page,OPS,GlobalFonts:fonts.GlobalFonts,canvas:fonts.canvas,onRefusal:reason=>{if(reason==='font-release')fontHealthy=false;onRefusal(reason);}});if(!p)return null;return {release:()=>{const ok=p.release();if(!ok)fontHealthy=false;return ok;}};};
     const result=await prepareReviewedSingletonNativeCarrier({input,source,open:renderOpen,createCanvas,prepareDefaultFonts,onStage:s=>{stage=s;if(s==='visible')fitPassed=true;}});
     assert.ok(fontHealthy);
     counts.fit.push({id,page,ordinal,targetSHA:H(input.target),passed:fitPassed});
     if(!result){counts.held[stage]=(counts.held[stage]??0)+1;return;}
     assert.ok(reviewedSingletonNativeCarrierCurrent(result));assert.equal(readReviewedSingletonNativeCarrier({...result}),null);const held=readReviewedSingletonNativeCarrier(result);assert.equal(H(held.bytes),result.binding.finalSha);assert.notEqual(held.bytes,result.bytes);assert.equal(H(result.bytes),result.binding.finalSha);assert.equal(result.binding.targetSHA,H(input.target));assert.equal(result.binding.paintAuthority,false);assert.equal(result.binding.physicalAcceptance,'held-until-host-save');assert.deepEqual(result.binding.proofs.map(p=>[p.mode,p.scale]),['default','outline'].flatMap(m=>[1,1.8,2.7,4,5].map(s=>[m,s])));counts.physical++;
     if(![144,216].every(dpi=>popplerProof(source,input,result,sections[page-1].view.viewBox,dpi))){counts.held['independent-poppler']=(counts.held['independent-poppler']??0)+1;return;}
     counts.poppler++;
     const byte=result.bytes[0];result.bytes[0]^=1;assert.equal(reviewedSingletonNativeCarrierCurrent(result),false);result.bytes[0]=byte;assert.equal(reviewedSingletonNativeCarrierCurrent(result),false);
    }});
   }
  }finally{await task.destroy();}
 }
 const lanes=mode==='both'?2:1;assert.equal(counts.sourceInputs,3*lanes);assert.equal(counts.mixedHeld,lanes);if(!sourceOnly)assert.equal(counts.attempted,3*lanes);
 console.log(JSON.stringify({stage:'reviewed-singleton-native-carrier',mode,...counts,font:fonts?.font.receipt??null,physicalCandidateOnly:true,hostSaveAcceptance:'held'}));
 // No held or source-only outcome can satisfy the actual carrier gate.
 if(!sourceOnly){assert.equal(counts.fit.length,3*lanes);assert.ok(counts.fit.every(r=>r.passed),'exact signed target flow did not fit all three original source scopes');assert.ok(counts.poppler>0,'no actual independent candidate and Poppler proof');}
}catch{
 console.error(JSON.stringify({stage:'reviewed-singleton-native-carrier',mode,...counts,font:fonts?.font.receipt??null,result:'held',physicalCandidateOnly:true,hostSaveAcceptance:'held'}));process.exitCode=1;
}finally{fonts?.font.release();if(temp)await rm(temp,{recursive:true,force:false});}
