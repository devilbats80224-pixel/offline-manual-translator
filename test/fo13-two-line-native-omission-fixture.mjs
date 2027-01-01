import {proveNativeGenericOmissionPreservation} from '../src/native-original-resource-preservation.mjs';
import {createFo13NativePreviewCustody} from '../src/fo13-native-preview-custody.mjs';
import {fo13ExteriorStroke942SHA,fo13ExteriorStroke942Scope} from '../src/fo13-source-stroke-inventory.mjs';
import {verifyFo13Page5CurrentOwnerCrops} from './fo13-live-owner-source-crop.mjs';
import {fo13Page4CurrentOwnerFilter,prepareFo13Page4CurrentOwnerClean} from '../src/fo13-current-owner-clean.mjs';
import {rasterBounds,hitsRaster} from '../src/pdf-image-bounds.mjs';
import {renderText,parseGlossary} from '../src/core.mjs';
import {readPositiveApprovedSense} from '../src/reviewed-accepted-page-associations.mjs';
import {defaultTerms} from '../src/glossary.mjs';
import {fo13CanonicalTarget,fo13HostReading,exactFo13NativeRequest,exactFo13NativeScopes,fo13TargetParts,fo13ProtectedOverlap,fo13Page4HostReading,exactFo13Page4Request,exactFo13Page4Scopes,fo13Page4Source,fo13Page4Target,fo13Page4Scope,readFo13RasterAttribution} from '../src/public-fo13-native-binding.mjs';
import {readFo13NativeCandidateInputs,prepareFo13HostCleanSource,fo13ExteriorRetainedGraph,prepareFo13TwoLineNativeCandidate,prepareFo13Page4NativeCandidate,readFo13Page4CandidateInputs,fo13ProtectedForegroundUnchanged} from '../src/pdf-native-display-replacement.mjs';
import {boundedScopedSaveWorkerRequest,createNativePdfWorkerClient,isNativeWorkerReceipt} from '../src/pdf-native-worker-boundary.mjs';
// Actual original native-only omission; never a rendered or exported page.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {createCanvas} from '@napi-rs/canvas';
import {paintDisplayNativeCjkCandidate} from '../src/pdf-native-chinese-carrier.mjs';
import {PDFDocument,PDFName,PDFNumber,PDFRawStream} from 'pdf-lib';
import {extractNativePdfPageText} from '../src/native-page-text.mjs';
import {preparePublicTechnicalPhrasePage,publicTechnicalPhraseReading} from '../src/public-technical-phrases.mjs';
import {fo13NativeEdition,readNativePageResourceWitness,sameFo13ResourceClosure,sameFo13OriginalResourceSubset,sameFo13NonselectedPages} from '../src/pdf-native-resource-witness.mjs';
import {fo13NativeScopes,prepareSourceBoundPageOmission,exactFo13OperatorGroups} from '../src/pdf-native-scoped-omission.mjs';
const H=x=>createHash('sha256').update(x).digest('hex');
const lineSHA=['2c09f979157792b5f15ef30d79ef13b29587a5265bebd84cd8d35a5616be8275','72d324808b5353e07fdc7df6119457f57b05f508ad3c3bf76df9523cc9dc0694'];
const adjacentSHA='1cc979d854eed069bfe33f43d3ad626670811268c9ff8d25fd179d322f9f88ef';
const groups=[[238,241,249,252,259],[263,267,271,274]];
export async function verifyFo13NativeOmission({source,open,OPS}){
 assert.equal(H(source),fo13NativeEdition);
 const doc=await PDFDocument.load(source,{updateMetadata:false,throwOnInvalidObject:true});
 // No exact original binding means no exception.
 assert.equal(await readNativePageResourceWitness({document:doc,pageNumber:5,ordered:true}),null);
 const witness=await readNativePageResourceWitness({document:doc,pageNumber:5,ordered:true,scopedOriginalSha:fo13NativeEdition});
 assert.equal(witness?.exactFo13ResourceClosure,'8c5b374ede107dde811514b03c838a593bb1e8806d776a74e3db0386c52b3ee8');
 assert.equal(witness?.decodedSha,'96b778fba2290443aefe6e7a25431c6c4c6262a55a5bdf97150fe8bfe09313e4');
 assert.equal(witness.streams.length,1);
 const N=PDFName.of,foreign=await PDFDocument.load(source,{updateMetadata:false,throwOnInvalidObject:true}),ext=foreign.getPage(4).node.Resources().lookup(N('ExtGState'));
 ext.lookup(ext.keys()[0]).set(N('ca'),PDFNumber.of(.12345));
 assert.equal(await sameFo13ResourceClosure(foreign,5),false);
 assert.equal(await readNativePageResourceWitness({document:foreign,pageNumber:5,ordered:true,scopedOriginalSha:fo13NativeEdition}),null);

 // Candidate additions are synthetic typed aliases solely to exercise the
 // exact original resource subset projector, not a physical proof.
 const derivative=await PDFDocument.load(source,{updateMetadata:false,throwOnInvalidObject:true});
 const rr=derivative.getPage(4).node.Resources(),ctx=derivative.context;
 const images=rr.lookup(N('XObject')),fonts=rr.lookup(N('Font')),states=rr.lookup(N('ExtGState'));
 for(let i=0;i<2;i++){
  images.set(N('Image-'+i),ctx.register(PDFRawStream.of(ctx.obj({Type:'XObject',Subtype:'Image'}),new Uint8Array([i]))));
 }
 assert.equal(await sameFo13OriginalResourceSubset(derivative,5,'visible'),true);
 assert.equal(await sameFo13OriginalResourceSubset(derivative,5,'carrier'),false);
 for(let i=0;i<2;i++){fonts.set(N('LocalDisplayCjkText'+i),ctx.register(ctx.obj({Type:'Font',Subtype:'Type3'})));
  states.set(N('LocalDisplayCjkAlpha'+i),ctx.register(ctx.obj({Type:'ExtGState',CA:0,ca:0})));}
 assert.equal(await sameFo13OriginalResourceSubset(derivative,5,'carrier'),true);
 const extra=N('LocalDisplayCjkAlpha1'),alpha=states.lookup(extra);alpha.set(N('ca'),PDFNumber.of(1));
 assert.equal(await sameFo13OriginalResourceSubset(derivative,5,'carrier'),false);
 alpha.set(N('ca'),PDFNumber.of(0));
 fonts.set(N('ForeignFont'),ctx.register(ctx.obj({Type:'Font',Subtype:'Type3'})));
 assert.equal(await sameFo13OriginalResourceSubset(derivative,5,'carrier'),false);fonts.delete(N('ForeignFont'));
 const originalState=states.lookup(N('GS0'));originalState.set(N('ca'),PDFNumber.of(.12345));
 assert.equal(await sameFo13OriginalResourceSubset(derivative,5,'carrier'),false);
 let task=open(source.slice()),targets,preceding,request;
 try{
  const p=await (await task.promise).getPage(5),raw=await p.getTextContent(),list=await p.getOperatorList(),tagged=await p.getTextContent({includeMarkedContent:true});
  assert.equal(p.rotate,0);assert.equal(H(JSON.stringify(list.fnArray)),'347b7f4c059d38a2bd7813df70ae91ffeb2a4795735c8f8d37de268530e5867a');
  assert.equal(list.fnArray[224],OPS.beginMarkedContentProps);assert.deepEqual(list.argsArray[224],['P',15]);assert.equal(list.fnArray[280],OPS.endMarkedContent);
  const tagId=tagged.items[50]?.id;assert.equal(tagId,'p35R_mc15');
  const tagItems=tagged.items.slice(51,56).filter(q=>q.str?.trim());
  assert.deepEqual(tagItems.map(q=>H(q.str.trim())),[adjacentSHA,...lineSHA]);
  targets=[19,20].map((n,i)=>({original:raw.items[n].str.trim(),scope:fo13NativeScopes[i].slice()}));
  assert.deepEqual(targets.map(q=>H(q.original)),lineSHA);
  const {section}=await extractNativePdfPageText({pg:p,raw,view:p.getViewport({scale:1}),p:5,OPS});
  const sourceDoc={fileDigest:fo13NativeEdition,sections:Array.from({length:6},(_,i)=>({p:i+1}))};sourceDoc.sections[4]=section;
  const u=section.units[8];assert.equal(H(u.orig),'c074aff7b2c3c0361b17281175e790a1226ef3f60bbf787617f6e61963218312');
  const reading=publicTechnicalPhraseReading(await preparePublicTechnicalPhrasePage(sourceDoc,section),u);
  assert.equal(reading?.targetSHA,fo13CanonicalTarget);const approved=readPositiveApprovedSense(u.orig,{edition:fo13NativeEdition,page:5,kind:'body'});assert.equal(approved?.scope,'exact-source-origin');assert.equal(approved.sourceSHA,H(u.orig));assert.equal(approved.targetSHA,reading.targetSHA);assert.equal(approved.translation,reading.text);assert.equal(approved.paintAuthority,false);assert.equal(fo13TargetParts('最後，使用 N2 氣槍向 RPS 裝置的入口與出口吹氣約 3-5 分鐘，確保完全乾燥。'),null,'superseded target cannot mint current native paint authority');assert.equal(reading?.sourceOnly,true);assert.equal(reading?.paintAuthority,false);
  u.put(reading.text);
  let revision=0,active=true;
  const binding=fo13HostReading({edition:fo13NativeEdition,section,sections:sourceDoc.sections,revision:()=>revision,current:()=>active});
  assert.ok(binding?.current());
  request={pageNumber:5,view:section.view.viewBox.slice(),displayRotation:0,rows:[binding.row]};
  assert.equal(exactFo13NativeRequest(fo13NativeEdition,request),true);
  assert.ok((await verifyFo13Page5CurrentOwnerCrops({page:p,list,request,OPS,current:binding.current})).sourceOnly);
  assert.equal(fo13TargetParts(reading.text).join(' '),reading.text);
  assert.ok(boundedScopedSaveWorkerRequest({source,sourceSha:fo13NativeEdition,scopedPage:request},'a'.repeat(64)));
  // An inherited array method is untrusted even if the visible own
  // numeric coordinates agree. Reject before any custom slice/map runs.
  let inheritedCalls=0;
  class ForeignArray extends Array{
   slice(){inheritedCalls++;return [0,0,1,1];}
   map(){inheritedCalls++;return [];}
  }
  const viewProto=ForeignArray.from(request.view),rowProto=ForeignArray.from(request.rows),boxProto=ForeignArray.from(binding.row.boxes);
  for(const bad of [{...request,view:viewProto},{...request,rows:rowProto},{...request,rows:[{...binding.row,boxes:boxProto}]}]){
   assert.equal(exactFo13NativeRequest(fo13NativeEdition,bad),false);
   assert.equal(boundedScopedSaveWorkerRequest({source,sourceSha:fo13NativeEdition,scopedPage:bad},'a'.repeat(64)),null);
  }
  assert.equal(exactFo13NativeScopes(ForeignArray.from(fo13NativeScopes)),false);
  assert.equal(exactFo13NativeScopes([ForeignArray.from(fo13NativeScopes[0]),fo13NativeScopes[1]]),false);
  assert.equal(inheritedCalls,0);

  assert.equal(exactFo13NativeRequest(fo13NativeEdition,{...request,rows:[{...binding.row,boxes:[binding.row.boxes[0]]}]}),false);
  assert.equal(exactFo13NativeRequest(fo13NativeEdition,{...request,rows:[{...binding.row,current:reading.text+'!'}]}),false);
  assert.equal(exactFo13NativeRequest('0'.repeat(64),request),false);
  // Exact full page graph rejects foreign additions and mutation even
  // when the selected row reference and its translation are unchanged.
  const bind=()=>fo13HostReading({edition:fo13NativeEdition,section,sections:sourceDoc.sections,revision:()=>revision,current:()=>active});
  for(const mode of ['append','replace','source-text','source-box','source-run','sections']){
   const check=bind();assert.ok(check?.current());
   let undo;
   if(mode==='append'){section.units.push({...section.units[0]});undo=()=>section.units.pop();}
   if(mode==='replace'){const old=section.units[0];section.units[0]={...old};undo=()=>{section.units[0]=old;};}
   if(mode==='source-text'){const old=section.units[0].text;section.units[0].text+='!';undo=()=>{section.units[0].text=old;};}
   if(mode==='source-box'){const box=section.units[0].boxes[0],old=box.x;box.x+=1;undo=()=>{box.x=old;};}
   if(mode==='source-run'){const run=section.units[0].boxes[0].styleRuns[0],old=run.w;run.w+=1;undo=()=>{run.w=old;};}
   if(mode==='sections'){sourceDoc.sections.push({p:7});undo=()=>sourceDoc.sections.pop();}
   assert.equal(check.current(),false);undo();assert.equal(check.current(),false);
  }
  revision++;assert.equal(binding.current(),false);active=false;
  const blocked=await preparePublicTechnicalPhrasePage(sourceDoc,section,{overridden:r=>r===u});assert.equal(publicTechnicalPhraseReading(blocked,u),null);

  // Actual same-page intersecting generic rows do not have a
  // deterministic reviewed native paint target; a preliminary geometry candidate
  // must not prevent this exact group from being tested independently.
  const raster=rasterBounds(list,OPS),nativePageLines=raw.items.filter(q=>typeof q.str==='string').map(q=>q.str);
  const other=section.units.flatMap((q,i)=>q.boxes.length===1&&hitsRaster(q.boxes,raster,1)?[i]:[]);
  assert.deepEqual(other,[13,16,17,18,19,20]);
  const pv=p.getViewport({scale:1.5}),project=(q,halo=0)=>{const [x,y]=pv.convertToViewportPoint(q[0],q[3]),[X,Y]=pv.convertToViewportPoint(q[2],q[1]);return [Math.floor(x)-halo,Math.floor(y)-halo,Math.ceil(X)+halo,Math.ceil(Y)+halo];};
  const protect=[...fo13NativeScopes.map(q=>project(q)),...raster.map(q=>project(q,1))],intersects=(a,b)=>Math.min(a[2],b[2])>Math.max(a[0],b[0])&&Math.min(a[3],b[3])>Math.max(a[1],b[1]);
  assert.deepEqual(section.units.flatMap((q,i)=>i!==8&&q.boxes.some(b=>protect.some(t=>intersects(t,project([b.x,b.y-b.h*.22,b.x+b.w,b.y+b.h]))))?[i]:[]),[6,13,14,16,17,18,19,20,21]);

  for(const i of other){let calls=0;const result=await renderText(section.units[i].orig,parseGlossary(defaultTerms('fab')),async()=>{calls++;return '';},{maintenanceContext:true,documentMaintenanceContext:true,allowSentenceRetry:false,allowInstructionRetry:false,nativePageLines});if(!calls&&!result.issue&&!result.untranslated){const approved=readPositiveApprovedSense(section.units[i].orig);assert.equal(approved?.scope,'unique-approved-technical-sense');assert.equal(result.text,approved.translation);assert.equal(result.sourceOnlyCandidate,true);assert.equal(result.verifiedProcedure,false);assert.equal(result.review,true);assert.equal(approved.paintAuthority,false);assert.equal(approved.saveAuthority,false);assert.equal(approved.automaticStore,false);}else assert.ok(calls||result.issue||result.untranslated);}
  const actualShows=list.fnArray.slice(225,280).flatMap((op,i)=>op===OPS.showText?[i+225]:[]);
  assert.deepEqual(actualShows,[228,232,234,238,241,245,249,252,255,259,263,267,271,274,279]);
  const selected=groups.flat();
  assert.deepEqual(actualShows.filter(i=>!selected.includes(i)),[228,232,234,245,255,279]);
  preceding=raw.items.filter(q=>H(q.str??'')===adjacentSHA).map(q=>[H(q.str),q.transform,q.width,q.height]);
  assert.equal(preceding.length,1);
 }finally{await task.destroy();}
 const admitted=await readFo13NativeCandidateInputs({source,sourceSha:fo13NativeEdition,request,open,OPS});
 assert.ok(admitted);assert.equal(admitted.rows.length,2);assert.equal(admitted.sourceOnly,true);assert.equal(admitted.paintAuthority,false);
 assert.equal(admitted.rasters.length,7);assert.deepEqual(admitted.rows[0].inkExclusion,[]);assert.deepEqual(admitted.rows[1].inkExclusion,[[103,436,146,475.3333333333333]]);
 assert.ok(admitted.rows[1].inkExclusion[0][3]>fo13ProtectedOverlap[3]);
 // The newly typed refusal must cross the actual exact source worker request
 // boundary, never create a receipt. Foreign nonce/stage stay generic held.
 for(const [stage,nonceDrift,expected] of [
  ['fo13-pixel-protected-raster-6-s15',false,'fo13-pixel-protected-raster-6-s15'],
  ['fo13-pixel-protected-raster-8-s15',false,'worker-reply-admission'],
  ['fo13-pixel-protected-raster-6-s15',true,'worker-reply-admission']
 ]){
  let channel;const phases=[],version='a'.repeat(64);
  const c=createNativePdfWorkerClient({version,newChannel:()=>channel={port1:{start(){},close(){}},port2:{close(){}}},start:()=>({terminate(){},postMessage(req){channel.port1.onmessage({data:{kind:'scoped-no-op',version,nonce:nonceDrift?'f'.repeat(32):req.nonce,sourceSha:fo13NativeEdition,pageNumber:5,stage}});}})});
  assert.equal(await c({source,sourceSha:fo13NativeEdition,scopedPage:request,onStage:s=>phases.push(s)}),null);assert.equal(phases.at(-1),expected);
 }

 assert.equal(await readFo13NativeCandidateInputs({source,sourceSha:fo13NativeEdition,request:{...request,displayRotation:90},open,OPS}),null);
 // Old oversized path dispatched the caller's slice before checking cap.
 // Actual source-only admission now ignores an overridden method completely.
 let slices=0,opens=0;
 const oversized=new Uint8Array(8*1024*1024+1);oversized.set([37,80,68,70,45]);oversized.slice=()=>{slices++;return source;};
 assert.equal(await prepareFo13TwoLineNativeCandidate({source:oversized,sourceSha:fo13NativeEdition,request,open:()=>{opens++;throw Error('must not open');},OPS,createCanvas:()=>{throw Error('must not render');}}),null);
 assert.equal(boundedScopedSaveWorkerRequest({source:oversized,sourceSha:fo13NativeEdition,scopedPage:request},'a'.repeat(64)),null);
 assert.equal(slices,0);assert.equal(opens,0);
 const valid=new Uint8Array(source);valid.slice=()=>{slices++;throw Error('caller slice');};
 assert.ok(await readFo13NativeCandidateInputs({source:valid,sourceSha:fo13NativeEdition,request,open,OPS}));
 assert.ok(boundedScopedSaveWorkerRequest({source:valid,sourceSha:fo13NativeEdition,scopedPage:request},'a'.repeat(64)));assert.equal(slices,0);
 const drift=new Uint8Array(source);
 assert.equal(await readFo13NativeCandidateInputs({source:drift,sourceSha:fo13NativeEdition,request,open:data=>{drift[0]^=1;return open(data);},OPS}),null);
 // The actual source annotation is requested with all intents; malformed
 // bounds/ref drift is rejected without rendering.
 for(const rect of [[0,0,NaN,5],[3,0,2,4],[0,0,612,792]]){
  let intent=null;
  const malformed=data=>{const task=open(data),promise=task.promise.then(doc=>{
    const get=doc.getPage.bind(doc);doc.getPage=async n=>{const page=await get(n);page.getAnnotations=async opts=>{intent=opts?.intent;return [{rect}];};return page;};return doc;
  });return {promise,destroy:()=>task.destroy()};};
  assert.equal(await readFo13NativeCandidateInputs({source,sourceSha:fo13NativeEdition,request,open:malformed,OPS}),null);assert.equal(intent,'any');
 }

 // Small synthetic pixel comparison: changed foreground inside a raster
 // vetoes, unchanged pixels outside remain a separate real render gate.
 const mk=()=>({w:10,h:10,pixels:new Uint8ClampedArray(400).fill(255),point:(x,y)=>[x,y]});
 const a=mk(),b=mk(),raster=Array.from({length:7},()=>[1,1,4,4]);
 assert.equal(fo13ProtectedForegroundUnchanged(a,b,raster),true);
 b.pixels[(2*10+2)*4]=0;assert.equal(fo13ProtectedForegroundUnchanged(a,b,raster),false);
 const q=(7*10+7)*4;a.pixels[q]=b.pixels[q]=200;b.pixels[(2*10+2)*4]=255;b.pixels[q]=10;assert.equal(fo13ProtectedForegroundUnchanged(a,b,raster),false);
 const stages=[],args={source,sourceSha:fo13NativeEdition,pageNumber:5,targets,displayRotation:0,open,OPS};
 const result=await prepareSourceBoundPageOmission({...args,onStage:s=>stages.push(s)});
 assert.ok(result);assert.equal(result.binding.operators,9);assert.equal(result.binding.changedStreams,1);assert.deepEqual(result.binding.scopes,fo13NativeScopes);
 assert.equal(stages.at(-1),'native-omission-proved');
 assert.equal(await sameFo13ResourceClosure(await PDFDocument.load(result.bytes,{updateMetadata:false,throwOnInvalidObject:true}),5),true);
 // The actual host omission helper independently reopens the original,
 // exact canonical request and all 9 raw operators; no renderer needed.
 const hostClean=await prepareFo13HostCleanSource({source,request,open,OPS,current:()=>true});
 assert.ok(hostClean);assert.equal(hostClean.binding.operators,9);assert.deepEqual(hostClean.binding.scopes,fo13NativeScopes);
 assert.equal(hostClean.binding.sha,H(hostClean.bytes));assert.equal(hostClean.binding.sha,result.binding.sha);
 let staleOpened=0;assert.equal(await prepareFo13HostCleanSource({source,request,OPS,current:()=>false,open:()=>{staleOpened++;throw Error('stale');}}),null);assert.equal(staleOpened,0);

 task=open(result.bytes.slice());
 try{const p=await (await task.promise).getPage(5),raw=await p.getTextContent();
  assert.deepEqual(raw.items.filter(q=>H(q.str??'')===adjacentSHA).map(q=>[H(q.str),q.transform,q.width,q.height]),preceding);
  assert.ok(!raw.items.some(q=>lineSHA.includes(H(q.str?.trim()??''))));
 }finally{await task.destroy();}
 for(const altered of [
  {...args,targets:[targets[0]]},
  {...args,targets:[targets[1],targets[0]]},
  {...args,targets:[{...targets[0],scope:[targets[0].scope[0]-.001,...targets[0].scope.slice(1)]},targets[1]]},
  {...args,targets:[{...targets[0],original:targets[0].original+'x'},targets[1]]},
  {...args,sourceSha:'0'.repeat(64)},
  {...args,displayRotation:90},
 ])assert.equal(await prepareSourceBoundPageOmission(altered),null);
 const changing=targets.map(q=>({...q,scope:q.scope.slice()}));
 assert.equal(await prepareSourceBoundPageOmission({...args,targets:changing,onStage:()=>{changing[0].scope[0]+=.001;}}),null);
 assert.equal(exactFo13OperatorGroups(groups),true);
 assert.equal(exactFo13OperatorGroups([[228,...groups[0]],groups[1]]),false);
 assert.equal(exactFo13OperatorGroups([groups[0],[...groups[1],279]]),false);
 const phases=[];
 const painted=await prepareFo13TwoLineNativeCandidate({source,sourceSha:fo13NativeEdition,request,open,OPS,createCanvas,onStage:p=>phases.push(p)});
 assert.ok(painted,'exact Fo13 page5 native paint: '+phases.join(' / '));
 assert.equal(phases.at(-1),'pixel-proof');assert.equal(H(painted.bytes),painted.binding.sha);
 const graph=await fo13ExteriorRetainedGraph({source,clean:hostClean,candidate:painted.bytes,current:()=>true});assert.ok(graph?.current(),'exact source stroke remains unchanged in actual candidate graph');
 assert.ok(admitted.retainedStrokes.some(r=>r.index===942&&r.pathSHA===fo13ExteriorStroke942SHA&&JSON.stringify(r.scope)===JSON.stringify(fo13ExteriorStroke942Scope)));
 assert.ok(graph.strokes.some(r=>JSON.stringify(r)===JSON.stringify(fo13ExteriorStroke942Scope)));assert.ok(graph.strokes.length>=2);
 for(const invalid of [{current:()=>false},{clean:{...hostClean}},{candidate:result.bytes},{source:new Uint8Array(14)}])assert.equal(await fo13ExteriorRetainedGraph({source,clean:hostClean,candidate:painted.bytes,current:()=>true,...invalid}),null);
 for(const streamIndex of [1,3]){
  const changed=await PDFDocument.load(painted.bytes,{updateMetadata:false,throwOnInvalidObject:true}),refs=changed.getPage(4).node.get(PDFName.of('Contents'));
  assert.ok(refs?.asArray);const old=changed.context.lookup(refs.asArray()[streamIndex]),decoded=decodePDFRawStream(old).decode(),foreign=new Uint8Array([...decoded, ...new TextEncoder().encode('\nq 0 0 9 9 re f Q\n')]);
  refs.set(streamIndex,changed.context.register(changed.context.flateStream(foreign)));
  const corrupt=await changed.save({useObjectStreams:false});assert.equal(await sameFo13OriginalResourceSubset(await PDFDocument.load(corrupt,{updateMetadata:false,throwOnInvalidObject:true}),5,'carrier'),true);
  assert.equal(await fo13ExteriorRetainedGraph({source,clean:hostClean,candidate:corrupt,current:()=>true}),null,'changed retained source/foreign appended paint cannot borrow exterior graph');
 }


 const attribution=readFo13RasterAttribution(painted.rasterAttribution);assert.ok(attribution,'missing exact worker original-to-clean/final raster attribution');
 assert.ok(painted.binding.changes.length===2&&painted.binding.changes.every(v=>['removed','written','finalDelta'].every(k=>v[k].length===2&&v[k].every(n=>n>=20))));
 // A legitimate inward fit cannot replace or erase the exact source
 // protected geometry or the original source placement evidence.
 const row=admitted.rows[1],paintArgs={omissionPdf:result.bytes,omissionSha:result.binding.sha,pageNumber:5,displayRotation:0};
 for(const bad of [{...row,inkExclusion:[row.box.slice()]},{...row,inkExclusion:[],placement:{...row.placement,y:row.box[1]+.1}}]){
  assert.equal(await paintDisplayNativeCjkCandidate({...paintArgs,rows:[{...bad,createCanvas}]}),null);
 }
 const page4=await verifyFo13Page4Source({source,prior:result,priorRequest:request,painted,open,OPS});
 return {nativeOmission:true,operators:9,page4,negative:13,precedingOwnerRetained:true,physicalPlacement:false,workerSourceAdmission:2,nativePaintProof:painted.binding.changes,inwardFitNegatives:2,foregroundProtectionSynthetic:true,otherNativeReadingRejected:6,resourceSubsetSynthetic:6,hostGraphNegative:6,sourceCopyAndAnnotationNegative:5,arrayPrototypeNegative:5};
}

async function verifyFo13Page4Source({source,prior,priorRequest,painted,open,OPS}){
 const original=new Uint8Array(source),doc=await PDFDocument.load(original,{updateMetadata:false,throwOnInvalidObject:true});
 assert.equal(await readNativePageResourceWitness({document:doc,pageNumber:4,ordered:true}),null);
 const witness=await readNativePageResourceWitness({document:doc,pageNumber:4,ordered:true,scopedOriginalSha:fo13NativeEdition});
 assert.equal(witness?.exactFo13ResourceClosure,'3fc40b0596ddd5576094a4542d55ae2a492373f390eaeafd699564a521381001');assert.equal(witness?.decodedSha,'d022777c9bf5131d201fea1c6f39d258e07019c9d48e8fc75d7c0aa3b15eac36');
 const task=open(original.slice()),version='a'.repeat(64);let request,targets;
 try{
  const p=await(await task.promise).getPage(4),raw=await p.getTextContent(),list=await p.getOperatorList(),{section}=await extractNativePdfPageText({pg:p,raw,view:p.getViewport({scale:1}),p:4,OPS});
  const sections=Array.from({length:6},(_,i)=>({p:i+1}));sections[3]=section;const u=section.units[11];assert.equal(H(u.orig),fo13Page4Source);
  const reading=publicTechnicalPhraseReading(await preparePublicTechnicalPhrasePage({fileDigest:fo13NativeEdition,sections},section),u);assert.equal(reading?.targetSHA,fo13Page4Target);u.put(reading.text);
  let revision=0;const bound=fo13Page4HostReading({edition:fo13NativeEdition,sections,section,revision:()=>revision,current:()=>true});assert.ok(bound?.current());request={pageNumber:4,view:section.view.viewBox.slice(),displayRotation:0,rows:[bound.row]};assert.equal(exactFo13Page4Request(fo13NativeEdition,request,fo13NativeEdition),true);assert.ok(boundedScopedSaveWorkerRequest({source:original,sourceSha:fo13NativeEdition,contextualEdition:fo13NativeEdition,scopedPage:request},version));
  const text=i=>list.argsArray[i][0].map(g=>g?.unicode??'').join('');assert.equal(H([420,423,431].map(text).join('').replace(/\s/gu,'')),H(u.orig.replace(/\s/gu,'')));assert.equal(text(416).trim()+text(427).trim(),'');
  const ownerFilter=fo13Page4CurrentOwnerFilter({page:p,edition:fo13NativeEdition,request,list,OPS,current:bound.current});
  assert.ok(ownerFilter?.current());assert.equal(ownerFilter.complete(),false);
  const suppressed=list.fnArray.flatMap((_,i)=>ownerFilter.filter(i,list)?[]:[i]);assert.deepEqual(suppressed,[420,423,431]);assert.equal(ownerFilter.complete(),true);
  const wrongList={...list,fnArray:list.fnArray.slice()};wrongList.fnArray[420]=OPS.endText;
  assert.equal(fo13Page4CurrentOwnerFilter({page:p,edition:fo13NativeEdition,request,list:wrongList,OPS,current:bound.current}),null);
  assert.equal(fo13Page4CurrentOwnerFilter({page:p,edition:fo13NativeEdition,request,list,OPS,current:()=>false}),null);
  // Actual original owner crop, no whole-page repaint. Place only this
  // authentic crop into an isolation surface with a synthetic exterior
  // marker, then verify the local same-page source omission preserves it.
  const v=p.getViewport({scale:1.5}),project=q=>{const [x,y]=v.convertToViewportPoint(q[0],q[3]),[X,Y]=v.convertToViewportPoint(q[2],q[1]);return [Math.floor(x),Math.floor(y),Math.ceil(X),Math.ceil(Y)];};
  const [l,t,r,b]=project(fo13Page4Scope),crop=createCanvas(r-l,b-t),before=createCanvas(Math.ceil(v.width),Math.ceil(v.height));let local;
  try{
   await p.render({canvas:crop,viewport:v,transform:[1,0,0,1,-l,-t],background:'white'}).promise;
   const ctx=before.getContext('2d');ctx.fillStyle='#fff';ctx.fillRect(0,0,before.width,before.height);ctx.drawImage(crop,l,t);ctx.fillStyle='#1e90ff';ctx.fillRect(20,20,5,5);
   local=await prepareFo13Page4CurrentOwnerClean({page:p,edition:fo13NativeEdition,request,OPS,viewport:v,before,createCanvas,current:bound.current});assert.ok(local?.current());
   const a=ctx.getImageData(0,0,before.width,before.height).data,z=local.canvas.getContext('2d').getImageData(0,0,before.width,before.height).data;let removed=0,foreign=0;
   for(let y=0;y<before.height;y++)for(let x=0;x<before.width;x++){const k=(y*before.width+x)*4;if([0,1,2,3].every(i=>a[k+i]===z[k+i]))continue;removed++;if(x<l||x>=r||y<t||y>=b)foreign++;}
   assert.ok(removed>0);assert.equal(foreign,0);
  }finally{crop.width=crop.height=1;before.width=before.height=1;if(local)local.canvas.width=local.canvas.height=1;}

  targets=[{original:u.orig,scope:fo13Page4Scope.slice()}];revision++;assert.equal(bound.current(),false);assert.equal(ownerFilter.current(),false);
 }finally{await task.destroy();}
 const opts={source:original,sourceSha:fo13NativeEdition,request,open,OPS};const admitted4=await readFo13Page4CandidateInputs(opts);assert.ok(admitted4);assert.deepEqual(admitted4.rows[0].inkExclusion,[[107,56,171.33333333333334,98]]);
 const args={source:original,sourceSha:fo13NativeEdition,pageNumber:4,displayRotation:0,targets,open,OPS};
 const r=await prepareSourceBoundPageOmission(args);assert.ok(r);assert.equal(r.binding.operators,3);assert.equal(r.binding.changedStreams,1);assert.equal(exactFo13Page4Scopes(r.binding.scopes),true);assert.equal(await sameFo13NonselectedPages(doc,await PDFDocument.load(r.bytes,{updateMetadata:false,throwOnInvalidObject:true})),true);
 const hostClean4=await prepareFo13HostCleanSource({...opts,current:()=>true});assert.ok(hostClean4);assert.equal(hostClean4.binding.operators,3);assert.equal(hostClean4.binding.sha,r.binding.sha);assert.deepEqual(hostClean4.bytes,r.bytes);
 assert.equal((await proveNativeGenericOmissionPreservation({source:original,sourceSha:fo13NativeEdition,candidate:r.bytes,selectedPage:4,current:()=>true}))?.candidateSHA,r.binding.sha,'actual source graph uses exact generic preservation, not legacy bounded native object inventory');
 let forbiddenOpen=0;for(const change of [{current:()=>false},{request:{...request,pageNumber:3}},{request:{...request,rows:[{...request.rows[0],localized:'foreign'}]}}])assert.equal(await prepareFo13HostCleanSource({...opts,current:()=>true,open:()=>{forbiddenOpen++;throw Error('unbound p4');},...change}),null);assert.equal(forbiddenOpen,0);

 const derivative={source:prior.bytes,sourceSha:prior.binding.sha,fo13Page4Original:original};
 assert.equal(await sameFo13NonselectedPages(doc,await PDFDocument.load(prior.bytes,{updateMetadata:false,throwOnInvalidObject:true}),5),true);
 assert.equal(boundedScopedSaveWorkerRequest({source:prior.bytes,sourceSha:prior.binding.sha,contextualEdition:fo13NativeEdition,contextualOriginal:original,scopedPage:request},version),null);
 // Even the genuine source-only p5 omission is not a completed visual/carrier transaction.
 assert.equal(await prepareSourceBoundPageOmission({...args,...derivative,fo13PriorPage5:prior}),null);
 const forgedDoc=await PDFDocument.load(original,{updateMetadata:false,throwOnInvalidObject:true});forgedDoc.getPage(0).setCropBox(1,1,610,790);
 const forgedBytes=await forgedDoc.save({useObjectStreams:false}),forgedSha=H(forgedBytes);
 assert.equal(await sameFo13NonselectedPages(doc,forgedDoc,5),false);
 assert.equal(await prepareSourceBoundPageOmission({...args,source:forgedBytes,sourceSha:forgedSha,fo13Page4Original:original,fo13PriorPage5:{bytes:forgedBytes,binding:{sha:forgedSha}}}),null);
 const joint={source:original,sourceSha:fo13NativeEdition,contextualEdition:fo13NativeEdition,scopedPage:request,priorFo13Page:priorRequest};
 assert.ok(boundedScopedSaveWorkerRequest(joint,version));assert.equal(boundedScopedSaveWorkerRequest({...joint,priorFo13Page:{...priorRequest,pageNumber:3}},version),null);
 // Wire proof is separately typed for each page; these are synthetic protocol tests only.
 const counts=n=>[1,1.5].map(scale=>({scale,removed:Array(n).fill(42),written:Array(n).fill(43),finalDelta:Array(n).fill(44)})),out=new TextEncoder().encode('%PDF-1.7\nsynthetic joint fixture');
 const resultProof={sourceSha:fo13NativeEdition,finalSha:'b'.repeat(64),pageNumber:5,displayRotation:0,scopes:fo13NativeScopes.map(r=>r.slice()),proofs:counts(2)};
 const rasterAttribution=[1,1.5].map(scale=>({scale,rasters:Array.from({length:7},(_,i)=>({removed:i===5?1:0,finalDelta:i===5?1:0,retainedDelta:0}))}));
 for(const change of [null,{pageNumber:4},{sourceSha:'c'.repeat(64)},{scopes:[fo13Page4Scope.slice()]},{proofs:counts(1)},{finalSha:H(out)}]){
  let channel;const c=createNativePdfWorkerClient({version,newChannel:()=>channel={port1:{start(){},close(){}},port2:{close(){}}},start:()=>({terminate(){},postMessage(req){channel.port1.onmessage({data:{kind:'scoped-reviewed',version,nonce:req.nonce,sourceSha:fo13NativeEdition,finalSha:H(out),bytes:out,pageNumber:4,displayRotation:0,scopes:[fo13Page4Scope.slice()],proofs:counts(1),fo13Prior:{...resultProof,...change},fo13RasterAttribution:rasterAttribution}});}})});
  const receipt=await c(joint);if(change)assert.equal(receipt,null);else {assert.ok(isNativeWorkerReceipt(receipt));assert.equal(receipt.fo13Prior.pageNumber,5);assert.ok(Object.isFrozen(receipt.fo13Prior.proofs[0].removed));assert.deepEqual(receipt.fo13RasterAttribution,rasterAttribution);assert.ok(Object.isFrozen(receipt.fo13RasterAttribution[0].rasters[0]));}
 }
 for(const change of [{targets:[{...targets[0],scope:[fo13Page4Scope[0]-.001,...fo13Page4Scope.slice(1)]}]},{targets:[{...targets[0],original:targets[0].original+'x'}]},{source:prior.bytes,sourceSha:prior.binding.sha},{...derivative,fo13Page4Original:new Uint8Array(14)}])assert.equal(await prepareSourceBoundPageOmission({...args,...change}),null);
 const bad=await PDFDocument.load(original,{updateMetadata:false,throwOnInvalidObject:true}),ext=bad.getPage(3).node.Resources().lookup(PDFName.of('ExtGState'));ext.lookup(ext.keys()[0]).set(PDFName.of('ca'),PDFNumber.of(.12345));assert.equal(await sameFo13ResourceClosure(bad,4),false);
 const phases=[],jointPaint=await prepareFo13Page4NativeCandidate({source:painted.bytes,sourceSha:painted.binding.sha,original,priorPage5:painted,request,open,OPS,createCanvas,onStage:p=>phases.push(p)});
 assert.ok(jointPaint,'exact Fo13 chained page4 native paint: '+phases.join(' / '));assert.equal(phases.at(-1),'pixel-proof');
 assert.equal(H(jointPaint.bytes),jointPaint.binding.sha);assert.ok(jointPaint.binding.changes.length===2&&jointPaint.binding.changes.every(v=>['removed','written','finalDelta'].every(k=>v[k].length===1&&v[k].every(n=>n>=20))));
 // New material route: independent selected p4/p5 worker artifacts
 // already have exact original omission, visible ink and native readback.
 // Reuse their bytes as a whole Save graph, not another painter invocation.
 const standalone4=await prepareFo13Page4NativeCandidate({...opts,createCanvas});assert.ok(standalone4,'independent p4 current native preview artifact');
 assert.equal(H(standalone4.cleanBytes),standalone4.cleanSha);
 const brand=async(p,artifact,cleanLayer=null)=>{
  const scopedPage=p===4?request:priorRequest;let channel;
  const client=createNativePdfWorkerClient({version,newChannel:()=>channel={port1:{start(){},close(){}},port2:{close(){}}},start:()=>({terminate(){},postMessage(req){channel.port1.onmessage({data:{kind:'scoped-reviewed',version,nonce:req.nonce,sourceSha:fo13NativeEdition,finalSha:artifact.binding.sha,bytes:artifact.bytes,pageNumber:p,displayRotation:0,scopes:artifact.binding.scopes,proofs:artifact.binding.changes,...(cleanLayer?{fo13Clean:cleanLayer}:{})}});}})});
  return client({source:original,sourceSha:fo13NativeEdition,...(p===4?{contextualEdition:fo13NativeEdition}:{}),scopedPage});
 };
 const worker4=await brand(4,standalone4,{bytes:standalone4.cleanBytes,sha:standalone4.cleanSha}),worker5=await brand(5,painted);
 assert.ok(isNativeWorkerReceipt(worker4)&&isNativeWorkerReceipt(worker5)&&worker4.readFo13Clean);
 assert.equal(await brand(4,standalone4,{bytes:standalone4.cleanBytes,sha:'0'.repeat(64)}),null,'altered clean custody cannot be branded');
 assert.equal(await brand(5,painted,{bytes:standalone4.cleanBytes,sha:standalone4.cleanSha}),null,'foreign page clean payload rejected');
 const start=(r)=>({section:{p:r.pageNumber,view:{viewBox:r.view}},unit:{orig:r.rows[0].original},row:r.rows[0],current:()=>true}),a=start(request),b=start(priorRequest);
 let epoch=0;const keeper=createFo13NativePreviewCustody({revision:()=>epoch});
 assert.equal(keeper.remember({start:a,receipt:worker4,previewCurrent:()=>false}),false);
 assert.equal(keeper.remember({start:a,receipt:worker5,previewCurrent:()=>true}),false);
 assert.equal(keeper.remember({start:a,receipt:worker4,previewCurrent:()=>true}),true);
 assert.equal(keeper.remember({start:b,receipt:worker5,previewCurrent:()=>true}),true);
 const joined=await keeper.join({source:original,page4:a,page5:b,current:()=>true});assert.ok(joined?.current(),'same current verified source owner artifacts join without native painter');
 const bytes=joined.read();assert.equal(H(bytes),joined.finalSha);const finalDoc=await PDFDocument.load(bytes,{updateMetadata:false,throwOnInvalidObject:true});assert.equal(finalDoc.getPageCount(),6);
 assert.equal(await sameFo13OriginalResourceSubset(finalDoc,4,'carrier'),true);assert.equal(await sameFo13OriginalResourceSubset(finalDoc,5,'carrier'),true);
 const tasks=[open(bytes.slice()),open(standalone4.bytes.slice()),open(painted.bytes.slice())];
 try{
  const [merged,p4,p5]=await Promise.all(tasks.map(t=>t.promise));
  for(const [n,priorDoc] of [[4,p4],[5,p5]]){
   const [x,y]=await Promise.all([merged.getPage(n),priorDoc.getPage(n)]),[xt,yt]=await Promise.all([x.getTextContent(),y.getTextContent()]);
   const items=r=>r.items.map(i=>[i.str,i.transform,i.width,i.height]);assert.deepEqual(items(xt),items(yt),'all prior native searchable rows unchanged in joined page');
   const view=x.getViewport({scale:1}),other=y.getViewport({scale:1});assert.deepEqual([view.width,view.height,view.transform],[other.width,other.height,other.transform]);
   const cx=createCanvas(Math.ceil(view.width),Math.ceil(view.height)),cy=createCanvas(Math.ceil(other.width),Math.ceil(other.height));
   try{await x.render({canvas:cx,viewport:view,background:'white'}).promise;await y.render({canvas:cy,viewport:other,background:'white'}).promise;
    assert.deepEqual(cx.getContext('2d').getImageData(0,0,cx.width,cx.height).data,cy.getContext('2d').getImageData(0,0,cy.width,cy.height).data,'same already rendered native target and protected original pixels preserved across structural join');
   }finally{cx.width=cx.height=cy.width=cy.height=1;x.cleanup();y.cleanup();}
  }
 }finally{await Promise.all(tasks.map(t=>t.destroy()));}
 assert.equal(await keeper.join({source:original,page4:{...a,unit:{...a.unit}},page5:b,current:()=>true}),null,'foreign source row identity rejected');
 assert.equal(await keeper.join({source:original,page4:{...a,row:{...a.row,localized:'錯誤'}},page5:b,current:()=>true}),null,'changed target rejected');
 epoch++;assert.equal(joined.current(),false);assert.equal(await keeper.join({source:original,page4:a,page5:b,current:()=>true}),null,'stale source owner revision rejected');

 return {nativeOmission:true,operators:3,unverifiedPriorRejected:true,forgedPageRejected:true,jointWireProof:true,retainedPreviewNativeJoin:true,workerSourceAdmission:true,physicalPlacement:false,nativePaintProof:jointPaint.binding.changes};
}
