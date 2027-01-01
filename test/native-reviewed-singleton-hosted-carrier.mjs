import {preparePureNativeOwnerVisibility} from '../src/pdf-native-scoped-omission.mjs';
import {verifyInstalledReviewedNativeRestore} from './installed-reviewed-native-restore-fixture.mjs';
import {verifyGenericFullTargetPlan} from './native-generic-full-target-plan.mjs';
import {completeNativeRowTargetFixture} from './native-generic-complete-row-fixture.mjs';
import {prepareReviewedGenericFullOwnerSource} from '../src/native-generic-stamped-page-verification.mjs';
import {readReviewedGenericNativeTargetTile} from '../src/native-generic-target-tile.mjs';
import {renderText,parseGlossary} from '../src/core.mjs';
import {defaultTerms} from '../src/glossary.mjs';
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
import {extractNativePdfPageText,readNativeRecoveredLegacyOwnerMap} from '../src/native-page-text.mjs';
import {bindNativeItemOwnershipDocument,nativeItemOwnershipForPage} from '../src/native-item-ownership.mjs';
import {preparePublicReconstructedBodyReading,readPublicReconstructedBodyReading} from '../src/public-reconstructed-body-reading.mjs';
import {bindNativeParagraphPhysicalReading,nativeParagraphPhysicalReadingCurrent,prepareReviewedSingletonCarrierInput,reviewedSingletonCarrierInputCurrent,prepareReviewedSingletonJointCarrierInput,reviewedSingletonJointCarrierInputCurrent,prepareReviewedSingletonCarrierWire,createReviewedSingletonPageCollection} from '../src/native-paragraph-physical-runtime.mjs';
import {prepareReviewedSingletonNativeCarrier,reviewedSingletonNativeCarrierCurrent,readReviewedSingletonNativeCarrier,beginReviewedSingletonHostDispatch,reviewedSingletonReopenDiagnosticStage,reviewedSingletonReopenBoundDiagnostic,reviewedSingletonCompositionDiagnostic} from '../src/native-reviewed-singleton-carrier.mjs';
import {prepareReviewedSingletonWorkerSource} from '../src/native-reviewed-singleton-worker-source.mjs';
import {reviewedSingletonWorkerDiagnosticStage} from '../src/pdf-native-worker-boundary.mjs';
import {proveGenericUiNativeTranscript,genericUiPopplerPixels,missingGenericUiModes} from './native-reviewed-generic-ui-proof.mjs';
import {verifyReviewedSingletonSource} from './reviewed-native-singleton-source-fixture.mjs';
import {verifyReviewedGroupAssociations} from './reviewed-group-association-source-fixture.mjs';
import {verifyReviewedCompleteGroupBrowserReceipt} from './native-reviewed-complete-group-browser-receipt.mjs';
import {prepareReviewedCompleteGroupTargetFlow,reviewedCompleteGroupTargetFlowCurrent,prepareReviewedCompleteGroupSourceWire} from '../src/native-paragraph-physical-source.mjs';
import reviewed from '../src/reviewed-complete-native-source-groups.json' with {type:'json'};
import accepted from '../src/reviewed-accepted-page-associations.json' with {type:'json'};
const H=x=>createHash('sha256').update(x).digest('hex');
const wanted=[
 {id:'foamtec-15',page:1,sourceSHA:'65322a76df5004967a941bf5362f2444033fb3d657ad9bcf695321ec32108a3e',ready:true},
 {id:'foamtec-15',page:1,sourceSHA:'49e36a0fcbf91f415450d048bcf47396c2f9f7d3e848579f007bd1eebd85640e',ready:true},
 {id:'tel-oxs-sop',page:1,sourceSHA:'577d94a67555031872a6f513ca57f473c21d03f7cfc9bf464c573c91baf4490d',ready:true},
 {id:'foamtec-15',page:2,sourceSHA:'86cfb2ded980afc5e8791a43de2703612706935d0741980b02b7ef4842578960',ready:false}
];
function currentWantedOrdinals(wanted,section){
 return wanted.map(w=>{const owners=section.units.flatMap((u,i)=>H(u.orig)===w.sourceSHA?[i]:[]);assert.equal(owners.length,1,'exact current singleton source owner');return owners[0];});
}
const sourceOnly=process.argv.includes('--source-only');
const mode=process.argv[3]??'both';assert.ok(['ordinary','sop','both'].includes(mode));
if(!sourceOnly)assert.equal(process.env.NATIVE_SINGLETON_HOSTED_PHYSICAL,'1');
const root=await realpath(process.argv[2]),manifestBytes=await readFile(path.join(root,'manifest.json'));assert.equal(H(manifestBytes),'18712042fed9d8f5d6cf903f365b2892f6be934f14910747b55de0e0e0e498a5');
const rows=JSON.parse(manifestBytes).rows,app=await readFile(new URL('../src/app.mjs',import.meta.url),'utf8');
const standardFontDataUrl=fileURLToPath(new URL('../node_modules/pdfjs-dist/standard_fonts/',import.meta.url));
const open=(data,extra={})=>getDocument({data,disableFontFace:true,useSystemFonts:false,isEvalSupported:false,fontExtraProperties:true,verbosity:VerbosityLevel.ERRORS,...extra});
// Mirror the actual browser/worker source options. Only the exact reviewed
// raw proof may request fontExtraProperties; it must not rely on the Node
// fixture's global extra metadata default.
const browserSourceOpen=(data,extra={})=>open(data,{useSystemFonts:true,stopAtErrors:true,fontExtraProperties:false,useWasm:true,useWorkerFetch:false,...extra});
// Drive the actual app registration after the actual source paragraph commit,
// not only a test-minted collection. The layout collection still owns every
// exact private token; no UI/worker answer or source selector is replaced.
const registrationStart=app.indexOf('const nativeParagraphPhysicalTokens=new WeakMap();'),registrationEnd=app.indexOf('const nativeSplitClipReadings=',registrationStart);
assert.ok(registrationStart>=0&&registrationEnd>registrationStart);
function registerActualCollection({doc,body,job,readings,collection}){
 const previousPrepare=doc.prepareNativeParagraphReadingSource,previousRegister=doc.registerNativeSingletonReadings;
 doc.prepareNativeParagraphReadingSource=prepareReviewedSingletonCarrierInput;
 doc.registerNativeSingletonReadings=(entry,tokens)=>collection.register(doc,entry,tokens);
 try{
  const bindings={nativeParagraphReadings:new WeakMap([[body,Object.freeze(readings.slice())]]),bindNativeParagraphPhysicalReading,nativeParagraphPhysicalReadingCurrent};
  const route=new Function(...Object.keys(bindings),app.slice(registrationStart,registrationEnd)+'return {registerNativeParagraphPhysicalReadings,nativeParagraphPhysicalReadingsFor};')(...Object.values(bindings));
  route.registerNativeParagraphPhysicalReadings(job,body);assert.ok(route.nativeParagraphPhysicalReadingsFor(job,body)?.length===readings.length);
 }finally{if(previousPrepare===undefined)delete doc.prepareNativeParagraphReadingSource;else doc.prepareNativeParagraphReadingSource=previousPrepare;if(previousRegister===undefined)delete doc.registerNativeSingletonReadings;else doc.registerNativeSingletonReadings=previousRegister;}
}
const genericSourceExpectations=new Map();
let completeMultiOwnerExpectedTiles=0;
const counts={completeMultiOwnerSource:0,completeMultiOwnerTiles:0,completeGenericSourceRows:0,completeGenericSourceLineGroups:0,completeGenericWorkerCleanParity:0,sourceInputs:0,mixedHeld:0,jointSource:0,workerSource:0,jointWorkerSource:0,uiCollectionSingle:0,uiCollectionJoint:0,uiUnrelatedPreviewKept:0,uiWholeSaveInvalidated:0,uiSingleAttempted:0,uiJointAttempted:0,uiSingleVerified:0,uiJointVerified:0,uiSinglePoppler:0,uiJointPoppler:0,uiSingleGeneric:0,uiJointGeneric:0,uiGenericModes:{ordinary:0,sop:0},splitSingleAttempted:0,splitJointAttempted:0,splitSingleVerified:0,splitJointVerified:0,splitSinglePoppler:0,splitJointPoppler:0,jointAttempted:0,jointPhysical:0,jointPoppler:0,attempted:0,fit:[],physical:0,poppler:0,held:{},uiWorkerFailures:[],uiReopenFailures:[],uiCompositionFailures:[],jointWorkerPhaseTraces:[],modes:{ordinary:0,sop:0}};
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
// Independent actual Save vs the same click's verified worker carrier.
// The candidate original/clean/final exterior proof remains mandatory;
// generic output may change only outside the selected owner/halo.
function popplerSavedScope(candidate,output,view,binding,dpi){
 const a=raster(candidate,dpi,binding.pageNumber),b=raster(output,dpi,binding.pageNumber);
 if(!a||!b||a.w!==b.w||a.h!==b.h)return false;
 const factor=dpi/72,[x0,y0,x1,y1]=view;
 if(a.w!==Math.ceil((x1-x0)*factor)||a.h!==Math.ceil((y1-y0)*factor))return false;
 for(const q of binding.scopes){
  const l=Math.max(0,Math.floor((q[0]-x0)*factor)-1),t=Math.max(0,Math.floor((y1-q[3])*factor)-1),r=Math.min(a.w,Math.ceil((q[2]-x0)*factor)+1),d=Math.min(a.h,Math.ceil((y1-q[1])*factor)+1);
  if(l>=r||t>=d)return false;
  for(let y=t;y<d;y++){const start=(y*a.w+l)*3,end=(y*a.w+r)*3;if(!a.pixels.subarray(start,end).equals(b.pixels.subarray(start,end)))return false;}
 }
 return true;
}
async function checkActualUi({source,edition,wire,input,view,pages,lane,joint=false}){
 const key=joint?'Joint':'Single';counts['ui'+key+'Attempted']++;
 try{
  const actual=await splitProbe.runUi({source,sourceSha:edition,wire,pages});
  if(joint)counts.jointWorkerPhaseTraces.push({path:'actual-ui',save:actual.workerPhases?.save??[],preview:actual.workerPhases?.preview??[]});
  if(!actual.saveVerified||!actual.previewVerified){const reason=typeof actual.stage==='string'&&/^[a-z0-9-]{1,80}$/u.test(actual.stage)?actual.stage:'held';const workerStage=reviewedSingletonWorkerDiagnosticStage(actual.workerStage);const workerPage=Number.isSafeInteger(actual.workerPage)&&actual.workerPage>0&&actual.workerPage<=pages?actual.workerPage:null;if(workerStage&&workerPage)counts.uiWorkerFailures.push({kind:key.toLowerCase(),page:workerPage,stage:workerStage});const reopenStage=reason==='save-reopen-held'?reviewedSingletonReopenDiagnosticStage(actual.reopenStage):null;const reopenBound=reopenStage==='graph-bound'?reviewedSingletonReopenBoundDiagnostic(actual.reopenBound):null;if(reopenStage)counts.uiReopenFailures.push({kind:key.toLowerCase(),stage:reopenStage,...(reopenBound?{bound:reopenBound}:{})});const composition=reviewedSingletonCompositionDiagnostic(reason,actual.composition);if(composition)counts.uiCompositionFailures.push({kind:key.toLowerCase(),...composition});const fallback=reviewedSingletonCompositionDiagnostic('composition-held',actual.fallbackComposition);if(fallback)counts.uiCompositionFailures.push({kind:key.toLowerCase(),boundary:'save-fallback',...fallback});counts.held['ui-'+key.toLowerCase()+'-'+reason+(workerStage&&workerPage?'-'+workerStage:'')]=1;return;}
  const {binding,output,bytes,clean}=actual;
  assert.equal(binding.sourceSha,edition);assert.equal(binding.finalSha,H(bytes));assert.equal(binding.cleanSha,H(clean));assert.equal(binding.cleanSha,(joint?input:input.plan).omitted.binding.sha);
  assert.deepEqual(joint?binding.targetSHAs:[binding.targetSHA],wire.nativeSingleton.rows.map(r=>r.targetSHA));assert.deepEqual(binding.proofs.map(p=>[p.mode,p.scale]),wantedScales.map(scale=>['outline',scale]));
  let genericChecks=[];
  if(actual.genericReceipt){
   genericChecks=await proveGenericUiNativeTranscript({source,edition,candidate:bytes,workerClean:clean,output,binding,report:actual.genericReceipt,bodies:actual.genericBodies,open:browserSourceOpen,OPS,pages});
   assert.equal(genericChecks.length,actual.genericReceipt.pages.length);
  }else{
  const candidateTask=open(bytes.slice()),outputTask=open(output.slice());
  try{
   const a=await candidateTask.promise,b=await outputTask.promise;assert.equal(a.numPages,pages);assert.equal(b.numPages,pages);
   const pa=await a.getPage(wire.pageNumber),pb=await b.getPage(wire.pageNumber),native=p=>p.getTextContent().then(x=>x.items.filter(i=>typeof i.str==='string'&&i.str.length).map(i=>[i.str,i.dir,i.transform,i.width,i.height]));
   assert.equal(pa.rotate,0);assert.equal(pb.rotate,0);assert.deepEqual(pa.view,pb.view);assert.deepEqual(await native(pa),await native(pb));
  }finally{await candidateTask.destroy();await outputTask.destroy();}
  }
  counts['ui'+key+'Verified']++;
  const ok=[144,216].every(dpi=>popplerProof(source,joint?{plan:input}:input,{bytes,binding},view,dpi)&&popplerSavedScope(bytes,output,view,binding,dpi));
  if(!ok){counts.held['ui-'+key.toLowerCase()+'-independent-poppler']=1;return;}
  if(genericChecks.length){
   for(const q of genericChecks)for(const dpi of [144,216]){
    const names=['original','originalHidden','originalClean','baseline','hidden','expected','output'],read=Object.fromEntries(names.map(name=>[name,raster(q[name],dpi,q.page)]));
    if(!genericUiPopplerPixels({...read,view:q.view,selected:q.selected,protectedScopes:q.protectedScopes,vectorScopes:q.vectorScopes,dpi})){counts.held['ui-'+key.toLowerCase()+'-generic-independent-poppler']=1;return;}
   }
   counts['ui'+key+'Generic']++;
   assert.ok(lane==='ordinary'||lane==='sop');counts.uiGenericModes[lane]++;
  }
  counts['ui'+key+'Poppler']++;
 }catch{counts.held['ui-'+key.toLowerCase()+'-proof-held']=1;}
}
let fonts,temp,splitProbe;
const wantedScales=[1,1.8,2.7,4,5];
async function checkSplit({source,edition,wire,input,view,joint=false}){
 const key=joint?'Joint':'Single';counts['split'+key+'Attempted']++;
 try{
  const result=await splitProbe.run({source,sourceSha:edition,wire});
  if(joint)counts.jointWorkerPhaseTraces.push({path:'split',phases:result.workerPhases??[]});
  if(!result.hostVerified){const reason=typeof result.stage==='string'&&/^[a-z0-9-]{1,100}$/u.test(result.stage)?result.stage:'held';counts.held['split-'+key.toLowerCase()+'-'+reason]=(counts.held['split-'+key.toLowerCase()+'-'+reason]??0)+1;return;}
  assert.equal(result.workerInvoked,true);assert.equal(result.hostInvoked,true);assert.equal(result.signedMetricParity,true);assert.equal(result.staleRevisionRejected,true);assert.equal(result.replayRejected,true);
  assert.deepEqual(result.workerOutline,wantedScales.map(s=>['outline',s]));assert.deepEqual(result.hostDefault,wantedScales.map(s=>['default',s]));
  assert.equal(result.binding.sourceSha,edition);assert.equal(result.binding.cleanSha,(joint?input:input.plan).omitted.binding.sha);assert.equal(result.binding.finalSha,H(result.bytes));assert.equal(result.binding.paintAuthority,false);assert.equal(result.binding.physicalAcceptance,'host-default-proved');
  assert.deepEqual(joint?result.binding.targetSHAs:[result.binding.targetSHA],wire.nativeSingleton.rows.map(r=>r.targetSHA));
  counts['split'+key+'Verified']++;
  if(![144,216].every(dpi=>popplerProof(source,joint?{plan:input}:input,result,view,dpi))){counts.held['split-'+key.toLowerCase()+'-independent-poppler']=1;return;}
  counts['split'+key+'Poppler']++;
 }catch{counts.held['split-'+key.toLowerCase()+'-proof-held']=1;}
}

// One actual signed Serif regular/bold source-fit witness. Reuses the
// already authenticated package and existing hosted temporary directory;
// no production font/paint grant, no model/browser, no duplicate package.
async function verifyHostedWholeGroupSignedFit({canvas,GlobalFonts,attestSignedNotoTc,retainAttestedSerifFace,releaseAttestedSerifFaces,projectSignedFace,temp,splitProbe}){
 const id='asml-cornell-stepper-training',entry=rows.find(r=>r.id===id),edition='00f31ba740ad48291f44630b04535e649f3be106ac801ed7151176736abeb042';
 assert.equal(entry?.sha256,edition);const filename=path.join(root,'fixtures',id+'.pdf');assert.equal(await realpath(filename),filename);const source=new Uint8Array(await readFile(filename));assert.equal(H(source),edition);
 const pin=reviewed.pages.find(p=>p.edition===edition&&p.page===3),expected=pin.groups.find(g=>g.sourceSHA==='29584747f0809da3580e14b2013c3b584184a15703b985c3c13a344ae9d6f0ac');assert.equal(expected.targetSHA,'af1f2797e17ed764fea1ee40055206c3759f656e41c2433bbfd4ba4084a5095d');
 let stage='source',fontStage=null,fontAdvance=null;const task=open(source.slice()),faces=[],measureCanvas=canvas(8,8);
 try{
  const pdf=await task.promise,sections=[];let raw;
  assert.equal(pdf.numPages,entry.pages);
  for(let p=1;p<=pdf.numPages;p++){const page=await pdf.getPage(p),r=await page.getTextContent();sections.push((await extractNativePdfPageText({pg:page,raw:r,view:page.getViewport({scale:1}),p,OPS})).section);if(p===3)raw=r;page.cleanup();}
  const token=await preparePublicReconstructedBodyReading({source,edition,pageCount:pdf.numPages,raw,section:sections[2],sections}),proof=readPublicReconstructedBodyReading(token);assert.ok(proof);
  let fitReceipt=null;
  const result=await verifyReviewedGroupAssociations({fileDigest:edition,sections,renderComparison(){}},pin,proof,source,async({plan,emphasis,target})=>{
   assert.equal(H(target),expected.targetSHA);assert.equal(plan.page,3);
   for(const style of ['Regular','Bold']){
    stage='signed-serif-'+style.toLowerCase();
    const fontPath=path.join(temp,'serif-'+style+'.otf'),receiptPath=path.join(temp,'serif-'+style+'.json');
    fontStage='projection-process';const projected=projectSignedFace(['-B',fileURLToPath(new URL('./signed-noto-tc-face.py',import.meta.url)),path.join(process.env.RUNNER_TEMP,'ubuntu-cjk-font/font.deb'),fontPath,style,'Serif']);if(!projected.ok){fontStage=projected.held;assert.fail('signed Serif projection held');}
    fontStage='receipt-write';await writeFile(receiptPath,projected.receipt,{flag:'wx',mode:0o600});
    fontStage='face-target-read';const texts=emphasis.segments.filter(s=>s.bold===(style==='Bold')).flatMap(s=>[...target.slice(s.start,s.end)]),unique=[...new Set(texts)],bytes=await readFile(fontPath),font=await attestSignedNotoTc({fontPath,receiptPath,target:unique.join(''),GlobalFonts,canvas,style,family:'Serif',onStage:(s,detail)=>{fontStage=s;fontAdvance=s==='face-advance-parity'?detail??null:null;}});
    fontStage='face-retain-custody';fontAdvance=null;retainAttestedSerifFace(faces,{style,font,bytes,glyphs:unique});fontStage=null;
   }
   stage='signed-serif-whole-fit';let calls=0;const ctx=measureCanvas.getContext('2d');
   const flow=prepareReviewedCompleteGroupTargetFlow({emphasis,current:()=>true,measure:(text,size,traits)=>{
    calls++;assert.equal(traits.family,'Noto Serif CJK TC');assert.equal(traits.italic,false);const face=faces[traits.bold?1:0],prefix=(traits.bold?'bold ':'')+size+'px ',alias=traits.bold?'PokadotVerifiedNotoSerifTcBold':'PokadotVerifiedNotoSerifTc';
    const read=family=>{ctx.font=prefix+family;const m=ctx.measureText(text),advances=[...text].map(ch=>ctx.measureText(ch).width);return {metrics:[m.width,m.actualBoundingBoxLeft,m.actualBoundingBoxRight,m.actualBoundingBoxAscent,m.actualBoundingBoxDescent],advances};};
    const explicit=read('"'+alias+'"'),actual=read('"Noto Serif CJK TC",serif');
    assert.deepEqual(actual,explicit);const expected=[...text].map(ch=>face.advances.get(ch));assert.ok(expected.every((a,i)=>Number.isFinite(a)&&a>0&&Math.abs(a*size-actual.advances[i])<.03));
    const [width,left,right,ascent,descent]=actual.metrics,carrier=expected.reduce((n,a)=>n+Math.round(a*1000),0)*size/1000;
    return {width,left,right,ascent,descent,carrier};
   }});
   assert.ok(flow,'actual signed Serif Regular/Bold target fit held');assert.ok(reviewedCompleteGroupTargetFlowCurrent(flow));assert.deepEqual(flow.members,[1,2]);assert.equal(flow.rows.length,12);assert.equal(flow.rows.map(r=>target.slice(r.start,r.end)).join(''),target);assert.deepEqual(flow.rows.flatMap(r=>r.runs).filter(r=>r.bold).map(r=>[r.start,r.end,r.sha]),emphasis.mapped.map(r=>[r.start,r.end,r.targetSHA]));assert.equal(flow.fontAuthority,false);assert.equal(flow.paintAuthority,false);assert.equal(flow.physicalAcceptance,'held');
   // Exact used-run font pixels at the actual selected point size. The
   // full approved target is covered, rather than relying on a clipped
   // long glyph inventory strip. This is font parity, NOT page painting.
   stage='signed-serif-used-run-pixels';let pixelRuns=0;
   const c=canvas(512,64),g=c.getContext('2d');
   try{for(const r of flow.rows.flatMap(q=>q.runs)){
    const text=target.slice(r.start,r.end),prefix=(r.bold?'bold ':'')+r.size+'px ',alias=r.bold?'PokadotVerifiedNotoSerifTcBold':'PokadotVerifiedNotoSerifTc';
    const capture=family=>{g.clearRect(0,0,512,64);g.font=prefix+family;g.fillStyle='#000000';g.textBaseline='alphabetic';const m=g.measureText(text);assert.ok(8-m.actualBoundingBoxLeft>=0&&8+m.actualBoundingBoxRight<512&&36-m.actualBoundingBoxAscent>=0&&36+m.actualBoundingBoxDescent<64);g.fillText(text,8,36);return g.getImageData(0,0,512,64).data;};
    const actual=capture('"Noto Serif CJK TC",serif'),explicit=capture('"'+alias+'"');assert.ok(actual.every((v,i)=>v===explicit[i]));if(text.trim())assert.ok(actual.some((v,i)=>i%4===3&&v>0));pixelRuns++;
   }}finally{c.width=c.height=1;}
   assert.equal(pixelRuns,flow.rows.flatMap(q=>q.runs).length);
   stage='chromium-signed-group-fit';const wire=prepareReviewedCompleteGroupSourceWire(emphasis,1);assert.ok(wire);
   const browser=await splitProbe.runCompleteGroupFit({source,wire,faces:faces.map(f=>({style:f.style,faceSHA:f.font.receipt.faceSHA,fontPath:path.join(temp,'serif-'+f.style+'.otf'),advances:[...f.advances]}))});
   if(browser?.stage!=='browser-signed-fit-proved'){console.error(JSON.stringify({stage:'reviewed-complete-group-chromium-fit',firstHeld:typeof browser?.stage==='string'&&/^[a-z-]{1,48}$/u.test(browser.stage)?browser.stage:'no-result',edition,page:3}));assert.fail('actual Chromium signed whole-group fit held');}
   assert.ok(verifyReviewedCompleteGroupBrowserReceipt(browser,{wire,faceSHAs:faces.map(f=>f.font.receipt.faceSHA),plan,emphasis,target}),'independent Chromium group receipt held');
   fitReceipt={edition,page:3,pixelRuns,browser:{workerSourceRebound:true,used:browser.rows.filter(r=>r.used).length,unused:browser.rows.filter(r=>!r.used).length,pixelRuns:browser.pixelRuns,calls:browser.calls,faceSHAs:browser.faceSHAs},targetSHA:flow.targetSHA,sourcePlanSHA:flow.sourcePlanSHA,styleTranscriptSHA:flow.styleTranscriptSHA,used:flow.rows.filter(r=>r.used).length,unused:flow.rows.filter(r=>!r.used).length,points:flow.rows.flatMap(r=>r.runs.map(x=>x.size)),calls,faces:faces.map(f=>f.font.receipt),sourceOnly:true,physicalAcceptance:'held'};return flow;
  });
  assert.ok(fitReceipt);assert.equal(result.preprovider,1);assert.equal(result.provider,0);console.log(JSON.stringify({stage:'reviewed-complete-group-signed-fit',...fitReceipt}));return fitReceipt;
 }catch(e){console.error(JSON.stringify({stage:'reviewed-complete-group-signed-fit',firstHeld:stage,fontStage,fontAdvance,edition,page:3,result:'held'}));throw e;}
 finally{try{measureCanvas.width=measureCanvas.height=1;}finally{try{releaseAttestedSerifFaces(faces);}finally{await task.destroy();}}}
}

try{
 if(!sourceOnly){
  assert.ok(process.env.RUNNER_TEMP);temp=await mkdtemp(path.join(process.env.RUNNER_TEMP,'native-singleton-font-'));
  const {createCanvas:canvas,GlobalFonts}=await import('@napi-rs/canvas'),{attestSignedNotoTc,sfntGlyphAdvance,retainAttestedSerifFace,releaseAttestedSerifFaces,projectSignedFace}=await import('./signed-noto-tc-font.mjs');
  const fontPath=path.join(temp,'tc-Regular.otf'),receiptPath=path.join(temp,'face-Regular.json');
  const projected=projectSignedFace(['-B',fileURLToPath(new URL('./signed-noto-tc-face.py',import.meta.url)),path.join(process.env.RUNNER_TEMP,'ubuntu-cjk-font/font.deb'),fontPath,'Regular']);if(!projected.ok){console.error(JSON.stringify({stage:'signed-sans-projection',fontStage:projected.held,result:'held'}));assert.fail('signed Sans projection held');}await writeFile(receiptPath,projected.receipt,{flag:'wx',mode:0o600});
  const targets=wanted.filter(w=>w.ready).flatMap(w=>{const m=rows.find(r=>r.id===w.id),p=reviewed.pages.find(p=>p.edition===m.sha256&&p.page===w.page),g=p.groups.find(g=>g.sourceSHA===w.sourceSHA),current=accepted.pairs.find(x=>x.sourceSHA===w.sourceSHA&&x.origins.some(o=>o.edition===m.sha256&&o.page===w.page&&o.kind==='body'));assert.ok(g);return [...(current?.translation??g.target)];});
  const unique=[...new Set(targets)],fontBytes=await readFile(fontPath),metrics=unique.map(ch=>[ch,sfntGlyphAdvance(fontBytes,ch)]);assert.ok(metrics.every(([,advance])=>Number.isFinite(advance)&&advance>0));
  fonts={font:await attestSignedNotoTc({fontPath,receiptPath,target:unique.join(''),GlobalFonts,canvas}),canvas,GlobalFonts};
  assert.ok(['ordinary','sop'].includes(mode),'hosted split is one actual packaged mode per lane');
  const {createPackagedSingletonSplitProbe}=await import('./native-reviewed-singleton-packaged-split.mjs');splitProbe=await createPackagedSingletonSplitProbe(mode,metrics);
  if(mode==='ordinary')await verifyHostedWholeGroupSignedFit({canvas,GlobalFonts,attestSignedNotoTc,retainAttestedSerifFace,releaseAttestedSerifFaces,projectSignedFace,temp,splitProbe});
 }
 for(const id of new Set(wanted.map(w=>w.id))){
  const entry=rows.find(r=>r.id===id),filename=path.join(root,'fixtures',id+'.pdf');assert.equal(await realpath(filename),filename);
  const source=new Uint8Array(await readFile(filename)),edition=H(source);assert.equal(edition,entry.sha256);
  if(id==='tel-oxs-sop'){
   if(mode==='ordinary'){
    const {verifyActualTelSourceFringe}=await import('./native-generic-source-fringe-fixture.mjs');
    const fringe=await verifyActualTelSourceFringe({source,open,canvas:fonts?.canvas});console.log(JSON.stringify({stage:'actual-native-source-fringe',...fringe}));
   }
   // Current source projection separates the Objective heading from the
   // actual SOP title and moved the continuation by one owner. Bind exact
   // independently approved source/target pairs, not obsolete ordinals.
   const expected=new Map([['5a6f191f9d69d7ae48d1907846a73baf6c68649510433abfafd70a558f64ac2e','ec8c27b9df65624e0265361c16197d5bed200772981b6a8ac090c1405b033385'],['66d05adae2198f2aedc39c36ce141a07d2b7f1269e0d20805aa78e66e67d6fc2','a9ae6d5a8abd68bc35de1a6365049b74f78814386dbfa56342593a30f4de1053']]),terms=parseGlossary(defaultTerms('fab'));
   const fixture=await completeNativeRowTargetFixture({source,sourceSha:edition,selectOrdinals:section=>[...expected.keys()].map(hash=>{const matches=section.units.flatMap((u,i)=>H(u.orig)===hash?[i]:[]);assert.equal(matches.length,1,'one actual source owner');return matches[0];}),opener:open,targets:async(unit,ordinal,section)=>{
    let calls=0;const draft=await renderText(unit.orig,terms,()=>{calls++;throw Error('complete native owner source fixture never calls provider');},{nativePageLines:section.units.map(u=>u.orig),maintenanceContext:true,documentMaintenanceContext:true,allowSentenceRetry:false,allowInstructionRetry:false});
    assert.equal(calls,0);assert.ok(!draft.issue&&!draft.review&&!draft.untranslated);assert.equal(H(draft.text),expected.get(H(unit.orig)));return draft.text;
   }});
   try{for(const o of fixture.owners){const tokens=o.tiles.map(t=>t.tileToken),views=tokens.map(readReviewedGenericNativeTargetTile),args={pageToken:fixture.pageToken,targetTokens:tokens,source,open,OPS,current:fixture.current};
    completeMultiOwnerExpectedTiles+=o.unit.boxes.length;assert.equal(views.length,o.unit.boxes.length);assert.ok(views.length>1&&views.some(t=>t.used));assert.ok(await prepareReviewedGenericFullOwnerSource(args));
    assert.equal(await prepareReviewedGenericFullOwnerSource({...args,targetTokens:tokens.slice(0,-1)}),null);
    assert.equal(await prepareReviewedGenericFullOwnerSource({...args,targetTokens:tokens.slice().reverse()}),null);counts.completeMultiOwnerSource++;counts.completeMultiOwnerTiles+=views.length;
   }}finally{await fixture.close();}
  }
  const task=browserSourceOpen(source.slice());
  try{
   const pdf=await task.promise;assert.equal(pdf.numPages,entry.pages);const sections=[],raws=[];
   for(let p=1;p<=pdf.numPages;p++){const page=await pdf.getPage(p),raw=await page.getTextContent(),{section}=await extractNativePdfPageText({pg:page,raw,view:page.getViewport({scale:1}),p,OPS});sections.push(section);raws.push(raw);}
   const doc={fileDigest:edition,sections,scannedPages:raws.flatMap((raw,i)=>raw.items.some(x=>x.str?.trim())?[]:[i+1])},proofs=new Map(),scopeTests=new Map();
   // Existing exact original source + deterministic target, no browser fit
   // or placement credit. Both had prior compact-before-full planning.
   const compactSourceSHA=id==='tel-oxs-sop'?'1c13be78b641096ef4ef961e35e2c1ac43b3a75f24674bc4adf31bd7fd34bb1e':'dea36741ef52eb26b0ccb29bce9ba2998a681d4fd02081f066d40f24091f43ba';
   const compactOwners=sections[0].units.flatMap((u,i)=>H(u.orig)===compactSourceSHA?[i]:[]);assert.equal(compactOwners.length,1,'exact current compact source owner');
   const compactOrdinal=compactOwners[0],compactUnit=sections[0].units[compactOrdinal],compactTerms=parseGlossary(defaultTerms('fab'));
   if(id==='tel-oxs-sop'){const owner=nativeItemOwnershipForPage(sections[0]).rows[compactOrdinal];assert.equal(owner.geometrySHA,'f3f11ae6477b962b593a7e3fd36b3b29d77c566c6aa937fe73c37df5871b7d3a');assert.deepEqual(owner.indices,[44,46]);}
   assert.equal(compactUnit.boxes.length,1);assert.equal(compactUnit.boxes[0].styleRuns.length,1);
   assert.equal(H(compactUnit.orig),compactSourceSHA);
   let compactCalls=0;const fullDraft=await renderText(compactUnit.orig,compactTerms,()=>{compactCalls++;throw Error('complete target planning fixture never calls provider');},{nativePageLines:sections[0].units.map(u=>u.orig),maintenanceContext:true,documentMaintenanceContext:true,allowSentenceRetry:false,allowInstructionRetry:false});
   assert.equal(compactCalls,0);assert.ok(!fullDraft.issue&&!fullDraft.untranslated);assert.equal(H(fullDraft.text),id==='tel-oxs-sop'?'1a1eb9a3ccdffb6775b2f9870a5557c6cbf943286dc1ff8524f0978c87007a60':'4ef41911ba3f572301e46a0300bc7806d0a1ea74a0eaf20046ce6421e3d79a84');
   const targetPlan=await verifyGenericFullTargetPlan(compactUnit,fullDraft.text);assert.ok(['full','held'].includes(targetPlan));
   const pages=new Set(wanted.filter(w=>w.id===id).map(w=>w.page));
   for(const page of pages){
    const args={source,edition,pageCount:pdf.numPages,raw:raws[page-1],section:sections[page-1],sections},proof=readPublicReconstructedBodyReading(await preparePublicReconstructedBodyReading(args));assert.ok(proof);proofs.set(page,proof);
   }
   const ownedDocument={...doc,renderComparison(){},nativeSourceItemAt:bindNativeItemOwnershipDocument(sections,edition),publicReconstructedBodyReadingAt:p=>proofs.get(p)??null};
   for(const page of pages){
    await verifyInstalledReviewedNativeRestore({app,doc:ownedDocument,source,page,expected:currentWantedOrdinals(wanted.filter(w=>w.id===id&&w.page===page),sections[page-1])});
    const sec=sections[page-1],nativeSHA=H(JSON.stringify([sec.p,sec.view.rotation,sec.units.map(u=>[u.text,u.orig,u.boxes.map(b=>[b.x,b.y,b.w,b.h,b.noOverlay===true])])]));const pins=[...reviewed.pages,...(reviewed.sourceShapeVariants??[])].filter(p=>p.edition===edition&&p.page===page&&p.nativeSHA===nativeSHA);assert.equal(pins.length,1,'same exact live source shape');const pin=pins[0],proof=proofs.get(page);
    await verifyReviewedSingletonSource(doc,app,proof,pin,{ownedDocument,onCommitted:async ({doc,body,job,reading,mode:lane,ordinal,page})=>{
     const expected=wanted.find(w=>w.id===id&&w.page===page&&w.sourceSHA===H(doc.sections[page-1].units[ordinal].orig));if(!expected||mode!=='both'&&lane!==mode)return;
     const token=bindNativeParagraphPhysicalReading({doc,reading,body,current:()=>job.doc===doc&&job.sections.includes(body)});assert.ok(token);
     let input;
     if(id==='tel-oxs-sop'){
      const collection=createReviewedSingletonPageCollection(),tokens=Object.freeze([token]);let live=true;
      assert.equal(collection.register(doc,{},tokens),false);assert.equal(collection.register(doc,body,Object.freeze([{}])),false);
      registerActualCollection({doc,body,job,readings:[reading],collection});
      const initial=collection.captureOnly(doc,[page],()=>live),next=collection.captureOnly(doc,[page],()=>live);
      assert.ok(initial&&!initial.current()&&next.current()&&next.revision>initial.revision);
      let deniedCalls=0;assert.equal(await initial.prepare({source,sourceSha:edition,open(){deniedCalls++;},OPS}),null);assert.equal(deniedCalls,0);
      const prepared=await next.prepare({source,sourceSha:edition,open:browserSourceOpen,OPS});assert.equal(prepared?.page,page);input=prepared.input;counts.uiCollectionSingle++;
      live=false;assert.equal(next.current(),false);live=true;assert.equal(next.current(),false);
     }else input=await prepareReviewedSingletonCarrierInput({token,doc,source,sourceSha:edition,open:browserSourceOpen,OPS});
     if(!expected.ready){
      assert.equal(input,null);counts.mixedHeld++;
      const check=scopeTests.get(lane);assert.ok(check&&check.doc===doc);
      assert.ok(check.preview.current()&&check.save.current()&&check.previewSnapshot()&&check.saveSnapshot());
      const tokens=Object.freeze([token]);assert.ok(check.previewCollection.register(doc,body,tokens));assert.ok(check.saveCollection.register(doc,body,tokens));
      assert.equal(check.preview.current(),true,'new unrelated actual page must not supersede exact page Preview');assert.equal(check.previewSnapshot(),true);counts.uiUnrelatedPreviewKept++;
      assert.equal(check.save.current(),false,'new actual page is part of the whole Save source snapshot');assert.equal(check.saveSnapshot(),false);counts.uiWholeSaveInvalidated++;
      let opened=0;assert.equal(await check.save.prepare({source,sourceSha:edition,open(){opened++;},OPS}),null);assert.equal(opened,0);
      // A same-page registration still revokes both source-generation
      // intents forever; no replay of the earlier dispatch revision.
      assert.ok(check.previewCollection.register(doc,check.body,check.tokens));assert.equal(check.preview.current(),false);assert.equal(check.previewSnapshot(),false);
      return;
     }
     assert.ok(input&&reviewedSingletonCarrierInputCurrent(input,source));assert.equal(H(input.target),H(reading.text));assert.equal(input.paintAuthority,false);assert.equal(doc.sections[page-1].units[ordinal].tr,null);counts.sourceInputs++;counts.modes[lane]++;
     assert.equal(reviewedSingletonCarrierInputCurrent({...input},source),false);
     const wire=prepareReviewedSingletonCarrierWire(input,source,1);assert.ok(wire);assert.equal(wire.nativeSingleton.rows.length,1);
     assert.equal(prepareReviewedSingletonCarrierWire(input,source.slice(),1),null);const dispatch=beginReviewedSingletonHostDispatch(input,source,1);assert.ok(dispatch);assert.equal(beginReviewedSingletonHostDispatch(input,source,1),null);assert.equal(beginReviewedSingletonHostDispatch(input,source.slice(),2),null);
     if(id==='tel-oxs-sop'){
      // Exact real original whole nonworker owner batch. One duplicate
      // searchable line previously held solely because an unrelated worker
      // glyph has the standard presentation ligature. The full original
      // numeric/hidden proof and actual worker-clean raw group parity must
      // now both succeed; no physical placement claim follows.
      const nonworker=sections[page-1].units.map((u,i)=>({u,i})).filter(({i})=>i!==ordinal),targets=nonworker.flatMap(({u})=>u.boxes.map(b=>({original:u.boxes.length===1?u.orig:b.text,scope:[b.x,b.y-b.h*.22,b.x+b.w,b.y+b.h]}))),sourceArgs={source,sourceSha:edition,pageNumber:page,targets,open:browserSourceOpen,OPS,current:()=>reviewedSingletonCarrierInputCurrent(input,source)};
      const regroup=readNativeRecoveredLegacyOwnerMap(raws[page-1],sections[page-1]);assert.ok(regroup?.current());
      // The worker owner is the same exact source group even after nearby
      // heading splits / paragraph merges. Require every other actual source
      // item and physical line, not an obsolete logical row count.
      const legacyWorker=regroup.legacy.units.flatMap((u,i)=>H(u.orig)===H(sections[page-1].units[ordinal].orig)?[i]:[]);assert.equal(legacyWorker.length,1);
      const oldNonworker=regroup.legacy.units.flatMap((u,i)=>i!==legacyWorker[0]?[{u,i}]:[]);
      assert.ok(nonworker.length&&oldNonworker.length&&targets.length);
      assert.equal(targets.length,oldNonworker.reduce((n,r)=>n+r.u.boxes.length,0));
      const priorOwners=nativeItemOwnershipForPage(regroup.legacy).rows.filter(r=>r.ordinal!==legacyWorker[0]),currentOwners=nativeItemOwnershipForPage(sections[page-1]).rows.filter(r=>r.ordinal!==ordinal);
      assert.deepEqual(currentOwners.flatMap(r=>r.indices),priorOwners.flatMap(r=>r.indices));
      assert.deepEqual(currentOwners.flatMap(r=>r.lineItemSHAs),priorOwners.flatMap(r=>r.lineItemSHAs));
      const originalProof=await preparePureNativeOwnerVisibility(sourceArgs);
      assert.ok(originalProof?.current());assert.deepEqual(originalProof.selectedOrdinals,nonworker.map(r=>r.i));assert.equal(originalProof.selectedOperatorGroups.length,targets.length);
      assert.ok(originalProof.selectedOperatorGroups.every(g=>g.length>0));assert.equal(new Set(originalProof.selectedOperatorGroups.flat()).size,originalProof.selectedOperatorGroups.flat().length);
      const clean=input.plan.omitted.bytes,cleanProof=await preparePureNativeOwnerVisibility({...sourceArgs,source:clean,sourceSha:input.plan.omitted.binding.sha});
      assert.ok(cleanProof?.current());assert.equal(cleanProof.selectedOperatorGroups.length,targets.length);assert.deepEqual(cleanProof.selectedRawSHAs,originalProof.selectedRawSHAs);
      const expected={rows:nonworker.length,lines:targets.length},priorExpectation=genericSourceExpectations.get(edition);if(priorExpectation)assert.deepEqual(expected,priorExpectation);else genericSourceExpectations.set(edition,expected);
      counts.completeGenericSourceRows+=originalProof.selectedOrdinals.length;counts.completeGenericSourceLineGroups+=originalProof.selectedOperatorGroups.length;counts.completeGenericWorkerCleanParity++;
      const duplicateRows=nonworker.filter(({u})=>H(u.orig)==='8c590d0302230b83ffaf74be54d22113c06fea110a49eefcaa634f942df4ddbc');assert.equal(duplicateRows.length,1);
      const duplicate=duplicateRows[0].u,duplicateTarget={original:duplicate.orig,scope:[duplicate.boxes[0].x,duplicate.boxes[0].y-duplicate.boxes[0].h*.22,duplicate.boxes[0].x+duplicate.boxes[0].w,duplicate.boxes[0].y+duplicate.boxes[0].h]};
      assert.ok(await preparePureNativeOwnerVisibility({...sourceArgs,targets:[duplicateTarget]}));
      assert.equal(await preparePureNativeOwnerVisibility({...sourceArgs,targets:[duplicateTarget,{...duplicateTarget,scope:duplicateTarget.scope.slice()}]}),null);
      assert.equal(await preparePureNativeOwnerVisibility({...sourceArgs,targets:[{...duplicateTarget,original:duplicateTarget.original+'?' }]}),null);
      assert.equal(await preparePureNativeOwnerVisibility({...sourceArgs,sourceSha:'0'.repeat(64),targets:[duplicateTarget]}),null);
      const other=source.slice(),reconstructed=await prepareReviewedSingletonWorkerSource({source:other,sourceSha:edition,scopedPage:wire,open:browserSourceOpen,OPS});
      assert.ok(reconstructed);assert.deepEqual(prepareReviewedSingletonCarrierWire(reconstructed,other,1),wire);counts.workerSource++;
      const wrong=structuredClone(wire);wrong.nativeSingleton.rows[0].targetSHA='0'.repeat(64);assert.equal(await prepareReviewedSingletonWorkerSource({source:other,sourceSha:edition,scopedPage:wrong,open,OPS}),null);
      if(!sourceOnly){await checkSplit({source,edition,wire,input,view:sections[page-1].view.viewBox});await checkActualUi({source,edition,wire,input,view:sections[page-1].view.viewBox,pages:pdf.numPages,lane});}
     }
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
    },onCommittedBatch:async ({doc,body,job,readings,mode:lane,page})=>{
     if(mode!=='both'&&lane!==mode)return;
     const ready=wanted.filter(w=>w.id===id&&w.page===page&&w.ready),readyOrdinals=currentWantedOrdinals(ready,doc.sections[page-1]);
     if(ready.length<2)return;
     const inputs=[],tokens=[];
     for(const reading of readings.filter(r=>readyOrdinals.includes(r.members[0].ordinal))){
      const token=bindNativeParagraphPhysicalReading({doc,reading,body,current:()=>job.doc===doc&&job.sections.includes(body)});assert.ok(token);
      const pre=await prepareReviewedSingletonCarrierInput({token,doc,source,sourceSha:edition,open:browserSourceOpen,OPS});assert.ok(pre);inputs.push(pre);tokens.push(token);
     }
     inputs.sort((a,b)=>a.plan.members[0]-b.plan.members[0]);assert.equal(inputs.length,ready.length);
     const collection=createReviewedSingletonPageCollection();registerActualCollection({doc,body,job,readings,collection});
     const intent=collection.captureOnly(doc,[page],()=>true),prepared=await intent.prepare({source,sourceSha:edition,open:browserSourceOpen,OPS});assert.equal(prepared?.page,page);
     const joint=prepared.input;assert.ok(joint&&reviewedSingletonJointCarrierInputCurrent(joint,source));counts.uiCollectionJoint++;
     const previewCollection=createReviewedSingletonPageCollection(),saveCollection=createReviewedSingletonPageCollection(),sealed=Object.freeze(tokens);
     assert.ok(previewCollection.register(doc,body,sealed));assert.ok(saveCollection.register(doc,body,sealed));
     const all=doc.sections.map(s=>s.p),preview=previewCollection.captureOnly(doc,[page],()=>true),save=saveCollection.captureOnly(doc,all,()=>true);
     assert.ok(preview?.current()&&save?.current());scopeTests.set(lane,{doc,body,tokens:sealed,previewCollection,saveCollection,preview,save,previewSnapshot:previewCollection.snapshot(doc,[page]),saveSnapshot:saveCollection.snapshot(doc,all)});
     assert.equal(joint.omitted.binding.operators,inputs.reduce((n,x)=>n+x.plan.omitted.binding.operators,0));assert.equal(joint.paintAuthority,false);
     assert.equal(await prepareReviewedSingletonJointCarrierInput({inputs:inputs.slice().reverse(),source,open,OPS}),null);
     assert.equal(await prepareReviewedSingletonJointCarrierInput({inputs:[inputs[0],inputs[0]],source,open,OPS}),null);
     assert.ok(readings.every(r=>doc.sections[page-1].units[r.members[0].ordinal].tr===null));counts.jointSource++;
     const wire=prepareReviewedSingletonCarrierWire(joint,source,2);assert.ok(wire);assert.equal(wire.nativeSingleton.rows.length,2);
     const other=source.slice();let workerStage='initial';const reconstructed=await prepareReviewedSingletonWorkerSource({source:other,sourceSha:edition,scopedPage:wire,open:browserSourceOpen,OPS,onStage:s=>{workerStage=s;}});
     if(!reconstructed)counts.held['joint-worker-'+workerStage]=1;assert.ok(reconstructed);assert.deepEqual(prepareReviewedSingletonCarrierWire(reconstructed,other,2),wire);counts.jointWorkerSource++;
     const wrong=structuredClone(wire);wrong.nativeSingleton.rows[0].rawSHA='0'.repeat(64);assert.equal(await prepareReviewedSingletonWorkerSource({source:other,sourceSha:edition,scopedPage:wrong,open,OPS}),null);
     if(!sourceOnly){await checkSplit({source,edition,wire,input:joint,view:sections[page-1].view.viewBox,joint:true});await checkActualUi({source,edition,wire,input:joint,view:sections[page-1].view.viewBox,pages:pdf.numPages,lane,joint:true});}
     if(sourceOnly)return;
     // Hosted joint proof is separate: never substitute two individually
     // passing whole-page derivative objects for one same-original output.
     counts.jointAttempted++;let stage='joint-initial',fontHealthy=true;
     const {prepareExactEmbeddedNativeFonts}=await import('./native-role-embedded-fonts.mjs');
     const createCanvas=(w,h)=>{const c=fonts.canvas(w,h);c.toBlob=f=>void c.encode('png').then(b=>f(new Blob([b],{type:'image/png'})));return c;};
     const renderOpen=(b,extra={})=>open(b,{...extra,useSystemFonts:true,standardFontDataUrl});
     const prepareDefaultFonts=async(p,onRefusal)=>{const q=await prepareExactEmbeddedNativeFonts({page:p,OPS,GlobalFonts:fonts.GlobalFonts,canvas:fonts.canvas,onRefusal:r=>{if(r==='font-release')fontHealthy=false;onRefusal(r);}});if(!q)return null;return {release:()=>{const ok=q.release();if(!ok)fontHealthy=false;return ok;}};};
     const result=await prepareReviewedSingletonNativeCarrier({input:joint,source,open:renderOpen,createCanvas,prepareDefaultFonts,onStage:s=>{stage=s;}});
     assert.ok(fontHealthy);
     if(!result){counts.held['joint-'+stage]=(counts.held['joint-'+stage]??0)+1;return;}
     assert.ok(reviewedSingletonNativeCarrierCurrent(result));assert.deepEqual(result.binding.ordinals,inputs.map(x=>x.plan.members[0]));assert.deepEqual(result.binding.targetSHAs,inputs.map(x=>H(x.target)));assert.equal(H(result.bytes),result.binding.finalSha);assert.equal(result.binding.paintAuthority,false);counts.jointPhysical++;
     if(![144,216].every(dpi=>popplerProof(source,{plan:joint},result,sections[page-1].view.viewBox,dpi))){counts.held['joint-independent-poppler']=(counts.held['joint-independent-poppler']??0)+1;return;}
     counts.jointPoppler++;
    }});
   }
  }finally{await task.destroy();}
 }
 const lanes=mode==='both'?2:1;assert.equal(counts.completeMultiOwnerSource,2);assert.equal(genericSourceExpectations.size,1);const sourceExpectation=[...genericSourceExpectations.values()][0];assert.equal(counts.completeGenericSourceRows,sourceExpectation.rows*lanes);assert.equal(counts.completeGenericSourceLineGroups,sourceExpectation.lines*lanes);assert.equal(counts.completeGenericWorkerCleanParity,lanes);assert.equal(counts.completeMultiOwnerTiles,completeMultiOwnerExpectedTiles);assert.ok(completeMultiOwnerExpectedTiles>=counts.completeMultiOwnerSource*2);assert.equal(counts.sourceInputs,3*lanes);assert.equal(counts.mixedHeld,lanes);assert.equal(counts.jointSource,lanes);assert.equal(counts.workerSource,lanes);assert.equal(counts.jointWorkerSource,lanes);assert.equal(counts.uiCollectionSingle,lanes);assert.equal(counts.uiCollectionJoint,lanes);assert.equal(counts.uiUnrelatedPreviewKept,lanes);assert.equal(counts.uiWholeSaveInvalidated,lanes);if(!sourceOnly){assert.equal(counts.attempted,3*lanes);assert.equal(counts.jointAttempted,lanes);}
 if(!sourceOnly)for(const lane of missingGenericUiModes(mode,counts.uiGenericModes))counts.held['ui-generic-positive-missing-'+lane]=1;
 console.log(JSON.stringify({stage:'reviewed-singleton-native-carrier',mode,...counts,font:fonts?.font.receipt??null,physicalCandidateOnly:true,hostSaveAcceptance:'held'}));
 // No held or source-only outcome can satisfy the actual carrier gate.
 if(!sourceOnly){
  assert.equal(counts.fit.length,3*lanes);assert.ok(counts.fit.every(r=>r.passed),'exact signed target flow did not fit all three original source scopes');
  assert.ok(counts.poppler>0,'no actual independent candidate and Poppler proof');
  assert.equal(counts.jointPhysical,lanes);assert.equal(counts.jointPoppler,lanes);
  assert.equal(counts.splitSingleAttempted,lanes);assert.equal(counts.splitJointAttempted,lanes);
  assert.equal(counts.splitSingleVerified,lanes);assert.equal(counts.splitJointVerified,lanes);
  assert.equal(counts.splitSinglePoppler,lanes);assert.equal(counts.splitJointPoppler,lanes);
  assert.equal(counts.uiSingleAttempted,lanes);assert.equal(counts.uiJointAttempted,lanes);
  assert.equal(counts.uiSingleVerified,lanes);assert.equal(counts.uiJointVerified,lanes);
  assert.equal(counts.uiSinglePoppler,lanes);assert.equal(counts.uiJointPoppler,lanes);
  assert.deepEqual(missingGenericUiModes(mode,counts.uiGenericModes),[],'actual TEL-OXS/Foamtec-15 packaged generic Preview/Save/Poppler cohort held; legacy carrier cannot substitute');
 }
}catch(e){
 console.error(JSON.stringify({firstFailure:e?.name,missingIdentifier:typeof e?.message==="string"&&/^[a-zA-Z_$][\w$]* is not defined$/.test(e.message)?e.message:null,code:e?.code,actualType:typeof e?.actual,expectedType:typeof e?.expected,testLocation:String(e?.stack??'').match(/test\/[a-z0-9-]+\.mjs:\d+:\d+/i)?.[0]??null}));
 console.error(JSON.stringify({stage:'reviewed-singleton-native-carrier',mode,...counts,font:fonts?.font.receipt??null,result:'held',physicalCandidateOnly:true,hostSaveAcceptance:'held'}));process.exitCode=1;
}finally{try{await splitProbe?.close();}finally{try{fonts?.font.release();}finally{if(temp)await rm(temp,{recursive:true,force:false});}}}
