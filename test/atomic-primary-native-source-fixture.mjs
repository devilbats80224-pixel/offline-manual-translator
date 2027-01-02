import {currentAtomicOrdinaryRemainder} from '../src/ordinary-exact-recovered-visual.mjs';
import {verifyAtomicPrimaryNativeHostCandidate} from '../src/pdf-native-display-replacement.mjs';
import {atomicPrimaryWireRequest,atomicPrimaryWireProof,atomicPrimaryHostStage} from '../src/pdf-native-atomic-primary-wire.mjs';
import {boundedScopedSaveWorkerRequest,createNativePdfWorkerClient,isNativeWorkerReceipt} from '../src/pdf-native-worker-boundary.mjs';
import {fitMixedNativeMember,mixedCarrierLineReceipt} from '../src/pdf-native-mixed-member-fit.mjs';
// Exact authorized original source proof only; no page raster, browser,
// model, output publication or assertion that a translated PDF was produced.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {PDFDocument,PDFName,PDFArray,PDFDict,PDFRef} from 'pdf-lib';
import {readFile} from 'node:fs/promises';
import {getDocument,OPS,VerbosityLevel} from 'pdfjs-dist/legacy/build/pdf.mjs';
import {prepareAtomicPrimaryNativeSource,atomicPrimaryNativeSourceCurrent,prepareAtomicPrimaryNativeSourceVisibility,atomicPrimaryNativeSourceVisibilityCurrent} from '../src/pdf-native-primary-group-source.mjs';
import {readNativePageResourceWitness,sameAtomicPrimaryNonselectedPages,sameAtomicPrimaryResourceSubset} from '../src/pdf-native-resource-witness.mjs';
import {prepareDisplayBoundPageOmission,prepareAtomicPrimarySourceOmission} from '../src/pdf-native-scoped-omission.mjs';
const H=x=>createHash('sha256').update(x).digest('hex'),N=PDFName.of;
const open=(data,extra={})=>getDocument({data,isEvalSupported:false,disableFontFace:true,useSystemFonts:false,verbosity:VerbosityLevel.ERRORS,...extra});
// Structural regression only: actual exact original resource graph and
// independently embedded invented 1x1 images. No page/native pixel render.
async function verifyAtomicPrimaryResourceProjection(source,omitted){
 const original=await PDFDocument.load(source),d=await PDFDocument.load(omitted),p=d.getPage(6);
 const code=await readFile(new URL('../src/pdf-native-mixed-primary-carrier.mjs',import.meta.url),'utf8');
 const extract=(start,end,keys,values)=>new Function(...keys,code.slice(code.indexOf(start),code.indexOf(end))+'return '+start.split('(')[0].replace('function ','')+';')(...values);
 const restore=extract('function restoreGeneratedEmptyAtomicAnnots(','// This is candidate construction',['PDFArray','N'],[PDFArray,N]);
 const {nativeType3LastCode,nativeType3CodeSpace}=await import('../src/pdf-native-type3-code-range.mjs');
 const attach=extract('function attachMixedOccurrenceCarrier(','// Raw independently reopened proof',['PDFDict','N','hex','nativeType3LastCode','nativeType3CodeSpace'],[PDFDict,N,(v,n)=>v.toString(16).toUpperCase().padStart(n,'0'),nativeType3LastCode,nativeType3CodeSpace]);
 assert.equal(p.node.has(N('Annots')),false);
 const props=p.node.Resources().clone(d.context);props.set(N('XObject'),d.context.obj({}));p.node.set(N('Resources'),props);
 const lines=[];
 for(let i=0;i<3;i++){
  const img=await d.embedPng(Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+aN1sAAAAASUVORK5CYII=','base64'));
  p.drawImage(img,{x:20,y:30+i,width:1,height:1});
  lines.push({box:[20,30+i,20.25,30.25+i],localized:'A中',glyphs:[{text:'A',advance:400},{text:'中',advance:1000}],placement:{x:20,y:30+i,size:10}});
 }
 const generated=p.node.get(N('Annots'));assert.ok(generated instanceof PDFArray);assert.equal(generated.size(),0);
 const oldVisible=await PDFDocument.load(await d.save({useObjectStreams:false}));
 assert.equal(await sameAtomicPrimaryResourceSubset(original,oldVisible,7,lines),false,'prior real PDF-lib empty annotation normalization remains forbidden in output');
 // A genuine annotation or even indirect empty array is never deleted.
 const invalid=await PDFDocument.load(await d.save({useObjectStreams:false})),invalidPage=invalid.getPage(6);invalidPage.node.set(N('Annots'),invalid.context.obj([invalid.context.register(invalid.context.obj({Type:'Annot',Subtype:'Text',Rect:[1,1,3,3]}))]));
 const annot=invalidPage.node.get(N('Annots'));assert.equal(restore(invalidPage),false);assert.equal(invalidPage.node.get(N('Annots')),annot);
 invalidPage.node.set(N('Annots'),invalid.context.register(invalid.context.obj([])));const indirect=invalidPage.node.get(N('Annots'));assert.equal(restore(invalidPage),false);assert.equal(invalidPage.node.get(N('Annots')),indirect);
 assert.equal(restore(p),true);assert.equal(p.node.has(N('Annots')),false);
 const visibleBytes=await d.save({useObjectStreams:false}),visible=await PDFDocument.load(visibleBytes),page=visible.getPage(6),r=page.node.Resources(),origin=original.getPage(6).node.Resources();
 for(const key of ['Font','ExtGState']){assert.ok(origin.get(N(key)) instanceof PDFRef);assert.ok(r.get(N(key)) instanceof PDFDict);assert.equal(String(visible.context.lookup(origin.get(N(key)))),String(r.get(N(key))));}
 assert.equal(await sameAtomicPrimaryResourceSubset(original,visible,7,lines),true,'exact retained original reference graph');
 assert.equal(await sameAtomicPrimaryNonselectedPages(original,visible,7),true);
 const contents=page.node.get(N('Contents')),refs=contents instanceof PDFArray?contents.asArray():[contents],codes=lines.map((l,i)=>attach(visible,page,l,i));assert.ok(codes.every(Boolean));
 page.node.set(N('Contents'),visible.context.obj([...refs,visible.context.register(visible.context.flateStream(codes.join('')))]));
 const finalBytes=await visible.save({useObjectStreams:false}),final=await PDFDocument.load(finalBytes);
 assert.equal(await sameAtomicPrimaryResourceSubset(original,final,7,lines,true),true);assert.equal(await sameAtomicPrimaryNonselectedPages(original,final,7),true);
 for(const mutate of [
  (x,q)=>x.context.lookup(origin.get(N('Font'))).delete(N('R12')),
  (x,q)=>q.lookup(N('Font')).delete(N('R12')),
  (x,q)=>q.set(N('Font'),x.context.register(q.lookup(N('Font')).clone(x.context))),
  (x,q)=>q.lookup(N('ExtGState')).set(N('Foreign'),x.context.register(x.context.obj({Type:'ExtGState',ca:0,CA:0}))),
  (x,q)=>x.context.lookup(origin.get(N('ExtGState'))).set(N('Unknown'),x.context.obj(1)),
  (x,q)=>q.lookup(N('Font')).set(N('R12'),x.context.register(x.context.obj({Type:'Font',Subtype:'Type1'}))),
 ]){
  const changed=await PDFDocument.load(finalBytes);mutate(changed,changed.getPage(6).node.Resources());
  assert.equal(await sameAtomicPrimaryResourceSubset(original,changed,7,lines,true),false);
 }
 return {resourceProjection:2,resourceProjectionNegatives:9};
}
export async function verifyAtomicPrimaryWire(source,sourceSha,request,plan,{receiptOnly=false}={}){
 const version='a'.repeat(64),atomicPrimary={group:'public-primary-'+sourceSha+':'+request.pageNumber+':0',revision:7},scopedPage={...request,displayRotation:0,atomicPrimary};
 const input={source,sourceSha,scopedPage};
 const wire=atomicPrimaryWireRequest(sourceSha,scopedPage);assert.ok(wire);assert.deepEqual(wire.scopes,plan.omitted.binding.scopes);
 assert.ok(boundedScopedSaveWorkerRequest(input,version));
 // Controlled, invented metrics exercise only the typed receipt; actual
 // font fit and two-scale pixels remain separately mandatory physical CI.
 const metric=(c,{bold},size)=>({width:size*(bold?.36:.28),left:0,right:size*.25,ascent:size*.65,descent:size*.08});
 const fitted=plan.members.map(m=>fitMixedNativeMember({...m,measure:metric}));assert.ok(fitted.every(Boolean));
 const lines=fitted.flatMap((m,i)=>m.lines.map(r=>({...r,rowIndex:plan.members[i].rowIndex}))).map(l=>({rowIndex:l.rowIndex,...mixedCarrierLineReceipt(l),chars:l.localized.length,placement:l.placement,advances:l.glyphs.map(g=>g.advance)}));
 const receipt={...atomicPrimary,members:plan.members.map(m=>({rowIndex:m.rowIndex,sourceSHA:m.sourceSHA,targetSHA:m.targetSHA,scopes:m.scopes.length,boldSpans:m.spans.length})),lines,sourceOnly:true,hostAdmitted:false,paintAuthority:false};
 const proofs=[1,1.5].map(scale=>({scale,removed:[20,20,20],written:[20,20,20],finalDelta:[20,20,20]}));
 assert.deepEqual(atomicPrimaryWireProof(scopedPage,sourceSha,wire.scopes,proofs,receipt),receipt);
 const bad=(f)=>{const x=structuredClone(scopedPage);f(x);assert.equal(boundedScopedSaveWorkerRequest({...input,scopedPage:x},version),null);};
 for(const f of [x=>x.pageNumber=6,x=>x.atomicPrimary.group+='x',x=>x.atomicPrimary.revision=-1,x=>x.rows.pop(),x=>x.rows.reverse(),x=>x.rows[0].localized+='x',x=>x.rows[1].original+='x',x=>x.rows[1].boxes[0].w=0,x=>x.rows[0].boxes[0].h=0,x=>x.rows[1].boxes[1]={...x.rows[0].boxes[0]},x=>x.displayRotation=90,x=>x.atomicPrimary.paintAuthority=true])bad(f);
 let getters=0;const getter=structuredClone(scopedPage);Object.defineProperty(getter.rows[0],'localized',{get(){getters++;return request.rows[0].localized;},enumerable:true});assert.equal(boundedScopedSaveWorkerRequest({...input,scopedPage:getter},version),null);assert.equal(getters,0);
 const wrong=(mutate)=>{const r=structuredClone(receipt);mutate(r);assert.equal(atomicPrimaryWireProof(scopedPage,sourceSha,wire.scopes,proofs,r),null);};
 for(const f of [r=>r.group+='x',r=>r.revision++,r=>r.hostAdmitted=true,r=>r.paintAuthority=true,r=>r.members.reverse(),r=>r.members[0].sourceSHA='0'.repeat(64),r=>r.members[0].scopes++,r=>r.lines.pop(),r=>r.lines[0].chars++,r=>r.lines[0].targetSHA='0'.repeat(64),r=>r.lines[0].placement.x+=1,r=>r.lines[0].width+=1,r=>r.lines[0].advances[0]++])wrong(f);
 const badScopes=structuredClone(wire.scopes);badScopes[0][0]+=.01;assert.equal(atomicPrimaryWireProof(scopedPage,sourceSha,badScopes,proofs,receipt),null);
 const badProofs=structuredClone(proofs);badProofs[1].removed[0]=2_000_000;assert.equal(atomicPrimaryWireProof(scopedPage,sourceSha,wire.scopes,badProofs,receipt),null);
 const messageBytes=new TextEncoder().encode('%PDF-1.7\ncontrolled wire fixture');let endpoint,port;
 const client=createNativePdfWorkerClient({version,newChannel:()=>({port1:port={close(){},start(){}},port2:{close(){}}}),start:()=>endpoint={terminate(){},postMessage(r){this.request=r;}}});
 const workerStages=[];
 const send=async(mutation,afterSnapshot)=>{workerStages.length=0;const promise=client({...input,onStage:s=>workerStages.push(s)});await Promise.resolve();assert.ok(endpoint.request);const data={kind:'scoped-reviewed',version,nonce:endpoint.request.nonce,bytes:messageBytes.slice(),sourceSha,finalSha:H(messageBytes),pageNumber:request.pageNumber,displayRotation:0,scopes:structuredClone(wire.scopes),proofs:structuredClone(proofs),atomicPrimaryProof:structuredClone(receipt)};
  mutation?.(data);port.onmessage({data});afterSnapshot?.(data);return promise;};
 const ok=await send();assert.ok(isNativeWorkerReceipt(ok)&&Object.isFrozen(ok.atomicPrimary.lines[0].advances));assert.equal(isNativeWorkerReceipt({...ok}),false);assert.deepEqual(workerStages,['worker-receipt-verified'],'actual authenticated successful atomic wire reply emits its distinct host-side receipt stage');
 for(const mutate of [d=>d.nonce='0'.repeat(32),d=>d.version='0'.repeat(64),d=>d.finalSha='0'.repeat(64),d=>d.atomicPrimaryProof.revision++,d=>d.atomicPrimaryProof.paintAuthority=true,d=>d.urlProof={}]){assert.equal(await send(mutate),null);assert.ok(!workerStages.includes('worker-receipt-verified'));}
 assert.equal(await send(null,d=>{d.atomicPrimaryProof.lines[0].placement.x+=1;}),null,'same-reference post-await wire receipt mutation must not survive');assert.ok(!workerStages.includes('worker-receipt-verified'));
 if(receiptOnly)return {workerReceiptPositive:1,workerReceiptNegatives:7,sourceRenderCount:0};
 // Both real native source configurations must prove identical original
 // omission; host must not change its production PDF.js configuration to
 // force a green font/physical acceptance.
 const hostOpen=(data,extra={})=>getDocument({data,isEvalSupported:false,disableFontFace:false,useSystemFonts:true,verbosity:VerbosityLevel.ERRORS,...extra});
 const hostPlan=await prepareAtomicPrimaryNativeSource({source,sourceSha,request:structuredClone(request),open:hostOpen,OPS});
 assert.ok(hostPlan);assert.equal(hostPlan.omitted.binding.sha,plan.omitted.binding.sha);assert.deepEqual(hostPlan.members.map(m=>m.spans),plan.members.map(m=>m.spans));
 // This intentionally uses only the independently omitted PDF and synthetic
 // typed receipt, never claims actual host pixels. It reaches the real
 // host verifier's precise held stage with zero local canvas rendering.
 const candidate=plan.omitted.bytes.slice(),hostReceipt={sourceSha,finalSha:H(candidate),scopes:wire.scopes,atomicPrimary:receipt};
 const observed=[],run=overrides=>verifyAtomicPrimaryNativeHostCandidate({source,sourceSha,request:structuredClone(request),candidate,receipt:structuredClone(hostReceipt),open:hostOpen,OPS,createCanvas(){return null;},current:()=>true,onStage:s=>observed.push(atomicPrimaryHostStage(s)),...overrides});
 assert.equal(await run(),false);assert.equal(observed.at(-1),'host-font-fit-held');
 observed.length=0;assert.equal(await run({receipt:{...hostReceipt,finalSha:'0'.repeat(64)}}),false);assert.equal(observed.at(-1),'host-admission-held');
 const wrongScope=structuredClone(hostReceipt);wrongScope.scopes[0][0]+=.01;observed.length=0;assert.equal(await run({receipt:wrongScope}),false);assert.equal(observed.at(-1),'host-source-scopes-held');
 const wrongLine=structuredClone(hostReceipt);wrongLine.atomicPrimary.lines[0].targetSHA='0'.repeat(64);observed.length=0;assert.equal(await run({receipt:wrongLine}),false);assert.equal(observed.at(-1),'host-carrier-target-held');
 const wrongStyle=structuredClone(hostReceipt);wrongStyle.atomicPrimary.members[0].boldSpans++;observed.length=0;assert.equal(await run({receipt:wrongStyle}),false);assert.equal(observed.at(-1),'host-carrier-style-held');
 for(const wrong of ['raw secret','host-pixels-unknown-held','host-font-fit-held raw',null,1,{}])assert.equal(atomicPrimaryHostStage(wrong),'unknown');
 return {wirePositive:2,wireNegative:35,sourceHostOptions:2,hostStageNegatives:11};
}
export async function verifyAtomicPrimaryNativeSource({args,entry}){
 if(entry?.semanticRole!=='reticle-unload-ui-pair-v1')return {groups:0,negatives:0};
 const source=new Uint8Array(args.source),sourceSha=entry.edition,section=args.section;
 const request={pageNumber:section.p,view:section.view.viewBox.slice(),rows:entry.primaryGroups[0].rows.map(r=>({rowIndex:r.index,original:section.units[r.index].orig,localized:r.target,boxes:section.units[r.index].boxes.map(({x,y,w,h})=>({x,y,w,h}))}))};
 const input={source,sourceSha,request,open,OPS};
 const plan=await prepareAtomicPrimaryNativeSource(input);assert.ok(plan,'exact complete group native source omission + mixed native style');
 assert.equal(plan.paintAuthority,false);assert.equal(plan.visualAccepted,false);assert.equal(plan.sourceOnly,true);assert.equal(H(source),sourceSha);
 assert.deepEqual(plan.omitted.binding.soleOverprintModeResourceClosure,{digest:'eab1dec4551afc01e6ee9cea4e187fa3d8112b3decabd07319965909b23b7a83',refs:18,bytes:17535});
 assert.deepEqual(plan.omitted.binding.sourceStyles.map(g=>g.map(r=>r.operatorIndex)),[[170,172,175,178,181],[186,189,192,195],[200,202]]);
 assert.ok(Array.isArray(plan.protectedSource)&&plan.protectedSource.length>0&&plan.protectedSource.every(q=>q.length===4&&q.every(Number.isFinite)&&q[0]<q[2]&&q[1]<q[3]),'independent original native/vector protection geometry');
 // Reuse this actual source plan's exact atomic owner roster to test
 // the early disjoint ordinary admission. A source-only worker plan by
 // itself is still not host proof; the separate protected-host witness
 // must be current (here the route interface is tested without a render).
 const units=request.rows.map(r=>section.units[r.rowIndex]),displayRows=request.rows.flatMap((r,i)=>r.boxes.map((_,line)=>({unit:units[i],kind:'atomic-primary',line,current:()=>true}))),[vx,vy,vR,vT]=request.view,routeWidth=Math.ceil((vR-vx)*1.5),routeHeight=Math.ceil((vT-vy)*1.5),ranges=plan.omitted.binding.scopes.map(q=>[Math.floor((q[0]-vx)*1.5),Math.floor((vT-q[3])*1.5),Math.ceil((q[2]-vx)*1.5),Math.ceil((vT-q[1])*1.5)]);
 const displayPage={page:section.p,atomicPrimary:true,rows:displayRows},atomicStart={section,units,current:()=>true},scopedDirect={ranges},guard=()=>true,routeArgs={displayPage,displayRows,atomicStart,scopedDirect,ownerFootprints:ranges,verifyProtectedOwners:guard,width:routeWidth,height:routeHeight},route=currentAtomicOrdinaryRemainder(routeArgs);
 assert.ok(route?.current());assert.equal(route.protectedBoxes.length,2*ranges.length);assert.deepEqual(section.units.filter(u=>route.owns(u)),units);assert.equal(section.units.filter(u=>!route.owns(u)).length,section.units.length-units.length);
 assert.equal(currentAtomicOrdinaryRemainder({...routeArgs,verifyProtectedOwners:()=>false}),null);assert.equal(currentAtomicOrdinaryRemainder({...routeArgs,displayPage:{...displayPage,atomicPrimary:false}}),null);assert.equal(currentAtomicOrdinaryRemainder({...routeArgs,displayRows:[...displayRows,{unit:section.units[0],kind:'atomic-primary',current:()=>true}]}),null);assert.equal(currentAtomicOrdinaryRemainder({...routeArgs,ownerFootprints:[[0,0,routeWidth+1,routeHeight]]}),null);
 assert.equal(plan.omitted.binding.operators,11);assert.equal(H(plan.omitted.bytes),plan.omitted.binding.sha);
 assert.deepEqual(plan.members.map(m=>[m.rowIndex,m.sourceSHA,m.targetSHA,m.scopes.length]),entry.primaryGroups[0].rows.map((r,i)=>[r.index,r.sourceSHA,r.targetSHA,i+1]));
 assert.deepEqual(plan.members.map(m=>m.spans.map(s=>[s.start,s.end,s.sourceSHA.slice(0,8)])),[[[22,31,'35f9896e'],[40,47,'d440eff3']],[[13,37,'61f32a51'],[56,62,'4ac709aa']]]);
 for(const m of plan.members)for(const span of m.spans){assert.equal(H(m.target.slice(span.start,span.end)),span.sourceSHA);assert.equal(span.bold,true);assert.equal(span.italic,false);}
 // The separately authorized source-only visibility derivation never
 // accepts a copied plan, has exactly one use, and preserves all nonselected
 // source semantics and resource identities before the caller can render.
 const visibilityArgs={open,OPS,current:()=>true};
 assert.equal(await prepareAtomicPrimaryNativeSourceVisibility(structuredClone(plan),visibilityArgs),null);
 const visibility=await prepareAtomicPrimaryNativeSourceVisibility(plan,visibilityArgs);
 assert.ok(visibility);assert.equal(visibility.sourceOnly,true);assert.equal(visibility.paintAuthority,false);assert.equal(visibility.sourceSha,sourceSha);assert.equal(visibility.omissionSHA,plan.omitted.binding.sha);assert.equal(visibility.pageNumber,7);
 assert.deepEqual(visibility.variants.map(v=>v.showCount),[5,4,2]);assert.equal(new Set(visibility.variants.map(v=>v.sha)).size,3);
 for(const v of visibility.variants){assert.equal(H(v.bytes),v.sha);assert.notEqual(v.sha,sourceSha);assert.notEqual(v.sha,plan.omitted.binding.sha);}
 assert.equal(atomicPrimaryNativeSourceVisibilityCurrent(plan,visibility),true);
 assert.equal(atomicPrimaryNativeSourceVisibilityCurrent(plan,structuredClone(visibility)),false);
 const otherPlan=await prepareAtomicPrimaryNativeSource(input);assert.ok(otherPlan);
 assert.equal(atomicPrimaryNativeSourceVisibilityCurrent(otherPlan,visibility),false);
 assert.equal(await prepareAtomicPrimaryNativeSourceVisibility(plan,visibilityArgs),null);
 const variantByte=visibility.variants[0].bytes[0];visibility.variants[0].bytes[0]^=1;
 assert.equal(atomicPrimaryNativeSourceVisibilityCurrent(plan,visibility),false);visibility.variants[0].bytes[0]=variantByte;
 assert.equal(atomicPrimaryNativeSourceVisibilityCurrent(plan,visibility),false);
 const staleRequest=structuredClone(request),stalePlan=await prepareAtomicPrimaryNativeSource({...input,request:staleRequest});assert.ok(stalePlan);
 const pendingVisibility=prepareAtomicPrimaryNativeSourceVisibility(stalePlan,visibilityArgs);staleRequest.rows[0].boxes[0].x+=.01;assert.equal(await pendingVisibility,null);staleRequest.rows[0].boxes[0].x-=.01;
 assert.equal(await prepareAtomicPrimaryNativeSourceVisibility(stalePlan,visibilityArgs),null);
 const abortedPlan=await prepareAtomicPrimaryNativeSource(input),controller=new AbortController();assert.ok(abortedPlan);controller.abort();assert.equal(await prepareAtomicPrimaryNativeSourceVisibility(abortedPlan,{...visibilityArgs,signal:controller.signal}),null);
 const changedPlan=await prepareAtomicPrimaryNativeSource(input);assert.ok(changedPlan);changedPlan.omitted.bytes[0]^=1;assert.equal(await prepareAtomicPrimaryNativeSourceVisibility(changedPlan,visibilityArgs),null);
 // A restored throwing live callback or same-value typed-array length
 // accessor must not revive either visibility or original source custody.
 let mode='live';const throwPlan=await prepareAtomicPrimaryNativeSource(input);assert.ok(throwPlan);
 const thrownVisibility=await prepareAtomicPrimaryNativeSourceVisibility(throwPlan,{open,OPS,current:()=>{if(mode==='throw')throw Error('test-current');return true;}});
 assert.ok(thrownVisibility);assert.equal(atomicPrimaryNativeSourceVisibilityCurrent(throwPlan,thrownVisibility),true);
 mode='throw';assert.equal(atomicPrimaryNativeSourceVisibilityCurrent(throwPlan,thrownVisibility),false);mode='live';assert.equal(atomicPrimaryNativeSourceVisibilityCurrent(throwPlan,thrownVisibility),false);
 let accessorCalls=0;const accessPlan=await prepareAtomicPrimaryNativeSource(input),accessVisibility=await prepareAtomicPrimaryNativeSourceVisibility(accessPlan,visibilityArgs);assert.ok(accessVisibility);
 const variant=accessVisibility.variants[0].bytes,variantLength=variant.length;Object.defineProperty(variant,'length',{configurable:true,get(){accessorCalls++;return variantLength;}});
 assert.equal(atomicPrimaryNativeSourceVisibilityCurrent(accessPlan,accessVisibility),false);delete variant.length;assert.equal(atomicPrimaryNativeSourceVisibilityCurrent(accessPlan,accessVisibility),false);assert.equal(accessorCalls,0);
 const oldPlan=await prepareAtomicPrimaryNativeSource(input);assert.ok(oldPlan);const oldBytes=oldPlan.omitted.bytes,oldLength=oldBytes.length;
 Object.defineProperty(oldBytes,'length',{configurable:true,get(){accessorCalls++;throw Error('test-length');}});assert.equal(atomicPrimaryNativeSourceCurrent(oldPlan),false);delete oldBytes.length;assert.equal(oldBytes.length,oldLength);assert.equal(atomicPrimaryNativeSourceCurrent(oldPlan),false);assert.equal(accessorCalls,0);
 const alteredSource=source.slice();Object.defineProperty(alteredSource,'length',{configurable:true,get(){accessorCalls++;return source.length;}});assert.equal(await prepareAtomicPrimaryNativeSource({...input,source:alteredSource}),null);assert.equal(accessorCalls,0);
 const projection=await verifyAtomicPrimaryResourceProjection(source,plan.omitted.bytes),wire=await verifyAtomicPrimaryWire(source,sourceSha,request,plan);
 const rest=await readNativePageResourceWitness({document:await PDFDocument.load(plan.omitted.bytes),pageNumber:7,ordered:true,soleOverprintModeResources:true});assert.deepEqual(rest.soleOverprintModeResourceClosure,plan.omitted.binding.soleOverprintModeResourceClosure);
 assert.equal(await sameAtomicPrimaryNonselectedPages(await PDFDocument.load(source),await PDFDocument.load(plan.omitted.bytes),7),true);
 const badOther=await PDFDocument.load(plan.omitted.bytes),other=badOther.getPage(0);other.node.set(N('Contents'),badOther.context.register(badOther.context.flateStream('q Q')));
 assert.equal(await sameAtomicPrimaryNonselectedPages(await PDFDocument.load(source),badOther,7),false);
 assert.equal(atomicPrimaryNativeSourceCurrent(plan),true);const byte=plan.omitted.bytes[0];plan.omitted.bytes[0]^=1;assert.equal(atomicPrimaryNativeSourceCurrent(plan),false);plan.omitted.bytes[0]=byte;assert.equal(atomicPrimaryNativeSourceCurrent(plan),false);
 const changed=mutate=>{const r=structuredClone(request);mutate(r);return r;};let negatives=2;
 for(const r of [changed(r=>r.rows.pop()),changed(r=>r.rows.reverse()),changed(r=>r.rows[1].localized=r.rows[0].localized),changed(r=>r.rows[0].original+='x'),changed(r=>r.rows[0].boxes[0].x+=.01),changed(r=>r.rows[1].boxes.pop()),changed(r=>r.pageNumber=6),changed(r=>r.view[2]+=1)]){assert.equal(await prepareAtomicPrimaryNativeSource({...input,request:r}),null);negatives++;}
 const bad=source.slice();bad[0]^=1;assert.equal(await prepareAtomicPrimaryNativeSource({...input,source:bad}),null);negatives++;
 let calls=0;const getter=changed(()=>{});Object.defineProperty(getter.rows[0].boxes[0],'x',{get(){calls++;return 0;},enumerable:true});assert.equal(await prepareAtomicPrimaryNativeSource({...input,request:getter}),null);assert.equal(calls,0);negatives++;
 const live=changed(()=>{}),pending=prepareAtomicPrimaryNativeSource({...input,request:live});live.rows[0].boxes[0]={...live.rows[0].boxes[0]};assert.equal(await pending,null);negatives++;
 const sourceLive=source.slice(),stale=prepareAtomicPrimaryNativeSource({...input,source:sourceLive});sourceLive[0]^=1;assert.equal(await stale,null);negatives++;
 // A read-only source proof from exact direct graphics defaults is not an
 // unknown ExtGState exemption. Verify representative actual resource drift
 // in memory, without rewriting the original or any private data.
 for(const mutation of [
  (d,p,s)=>s.set(N('OP'),d.context.obj(true)),(d,p,s)=>s.set(N('ca'),d.context.obj(.5)),(d,p,s)=>s.set(N('OPM'),d.context.obj(0)),
  (d,p,s)=>p.node.Resources().lookup(N('ExtGState')).set(N('Extra'),d.context.register(s)),
  (d,p)=>p.node.Resources().set(N('XObject'),d.context.obj({})),(d,p)=>p.node.set(N('Group'),d.context.obj({S:'Transparency'})),
  (d,p)=>p.node.set(N('Annots'),d.context.obj([]))]){
  const d=await PDFDocument.load(source),p=d.getPage(6),s=p.node.Resources().lookup(N('ExtGState')).lookup(N('R7'));mutation(d,p,s);
  assert.equal(await readNativePageResourceWitness({document:d,pageNumber:7,ordered:true,soleOverprintModeResources:true}),null);negatives++;
 }
 // Preserve all blank quote operands; nonblank quote, arbitrary Tr and
 // source resource drift cannot borrow the actual numeric omission proof.
 const original=await PDFDocument.load(source),w=await readNativePageResourceWitness({document:original,pageNumber:7,ordered:true,soleOverprintModeResources:true});
 const raw=Array.from(w.decodedBytes,b=>String.fromCharCode(b)).join('');
 const scopes=plan.omitted.binding.scopes,targets=section.units.slice(16,18).flatMap(u=>u.boxes.map(b=>b.text)).map((original,i)=>({original,scope:scopes[i]}));
 assert.equal(await prepareDisplayBoundPageOmission({source,sourceSha,pageNumber:7,displayRotation:0,targets,open,OPS}),null,'old generic source route remains held');negatives++;
 assert.equal(await readNativePageResourceWitness({document:original,pageNumber:7,ordered:true}),null,'old generic resource witness remains held');negatives++;
 for(const modify of [t=>t.replace("( )'","(X)'"),t=>t.replace("( )'",'0 Tr ( ) Tj')]){
  const d=await PDFDocument.load(source),p=d.getPage(6),text=modify(raw);assert.notEqual(text,raw);
  p.node.set(N('Contents'),d.context.register(d.context.flateStream(Uint8Array.from(text,c=>c.charCodeAt(0)))));
  const b=await d.save({useObjectStreams:false});assert.equal(await prepareAtomicPrimarySourceOmission({source:b,sourceSha:H(b),pageNumber:7,displayRotation:0,targets,open,OPS}),null);negatives++;
 }
 return {groups:1,negatives,...projection,...wire,visibilityVariants:3,visibilityNegatives:17};
}
