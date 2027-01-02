import test from 'node:test';import assert from 'node:assert/strict';import {readFile} from 'node:fs/promises';import {createHash} from 'node:crypto';
import {getDocument,OPS,VerbosityLevel} from 'pdfjs-dist/legacy/build/pdf.mjs';
import {pdfDirectSourceSession,beginPdfUploadIdentity} from '../src/pdf-preview-session.mjs';
import {readAdaptiveUploadSourcePage,createAdaptivePreviewSourceSession,acquireAdaptivePreviewSourcePage,closeAdaptivePreviewSourceSession} from '../src/adaptive-preview-source-session.mjs';
import {bindNativeItemOwnershipDocument,nativeOwnedPrimaryLineIndicesForDocument} from '../src/native-item-ownership.mjs';
import {captureOrdinaryVisualLogicalSourceTranscript,matchOrdinaryAffineVisualSource,readOrdinaryAffineVisualSource,ordinaryVisualSelectedModeZeroShowsDisjoint} from '../src/pdf-native-scoped-omission.mjs';
import {currentOrdinaryCompleteSupplementGroups,prepareOrdinaryCompleteSupplementSource} from '../src/ordinary-complete-supplement-source.mjs';
import {parseGlossary,glossarySeed} from '../src/core.mjs';
import packs from '../src/public-draft-result-pack.json' with {type:'json'};
import {readOrdinarySourceSceneGeometry} from '../src/ordinary-source-scene-geometry.mjs';
import {matchOwnedSharedShowLine} from '../src/native-shared-show-owner-source.mjs';
const fixture=process.env.FO03_AFFINE_SOURCE??(process.env.ORDINARY_CURRENT_FOOTER_FIXTURES?process.env.ORDINARY_CURRENT_FOOTER_FIXTURES+'/foamtec-03.pdf':null);
test('unissued affine claim cannot relax strict native selected owner admission',()=>{const trace={out:[{i:7,eligible:true,bounds:[0,0,2,2]}]};assert.equal(ordinaryVisualSelectedModeZeroShowsDisjoint(trace,[7]),true);assert.equal(ordinaryVisualSelectedModeZeroShowsDisjoint(trace,[7],[{show:7,current:()=>true}]),false);assert.equal(readOrdinaryAffineVisualSource({show:7,current:()=>true}),null);});
test('actual original Fo03 authored affine two native owners and shared prefix only receive exact ordinary source proof',{skip:!fixture},async()=>{
 const source=new Uint8Array(await readFile(fixture)),edition=createHash('sha256').update(source).digest('hex');assert.equal(edition,'7aa52f4996f7c78b6d61d3768cba3408fa5bb1f2b7af23d18c473ad967b6c451');
 const identity=beginPdfUploadIdentity(source);assert.equal(await identity.digest,edition);
 const open=(data,extra={})=>getDocument({data:new Uint8Array(data),verbosity:VerbosityLevel.ERRORS,disableFontFace:false,fontExtraProperties:true,...extra});
 const direct=pdfDirectSourceSession({open:()=>open(source),sourceBytes:source,readEdition:()=>edition,uploadIdentity:identity.token,openSource:open});let doc;
 try{
 await direct.withDocument(async(pdf,lease)=>{const sections=Array.from({length:9},(_,i)=>({p:i+1}));doc={fileDigest:edition,sections};const a=await readAdaptiveUploadSourcePage({directLease:lease,source,edition,page:1,sections,OPS});assert.ok(a?.retained);sections[0]=a.extracted.section;doc.nativeSourceItemAt=bindNativeItemOwnershipDocument(sections,edition);});
 await direct.withDocumentShared(async(pdf,lease)=>{const page=await pdf.getPage(1),session=createAdaptivePreviewSourceSession({doc,source,page:1,edition,open,OPS,directLease:lease,borrowedPage:page,ordinaryVisual:true});assert.ok(session);try{
 const scene=await acquireAdaptivePreviewSourcePage(session,{doc,source,page:1,edition}),section=doc.sections[0],trace=captureOrdinaryVisualLogicalSourceTranscript(scene.page,scene.list,OPS,scene);assert.ok(trace);const proofs=[];
 for(const ordinal of [18,19]){const box=section.units[ordinal].boxes[0],indices=nativeOwnedPrimaryLineIndicesForDocument(doc,1,ordinal).lines[0].indices;const p=matchOrdinaryAffineVisualSource({trace,scene,box,indices,ordinal,current:scene.current});
 assert.ok(p?.current(),'exact affine owned source '+ordinal+' geometry '+JSON.stringify({raw:scene.raw.items[indices[0]].transform,width:scene.raw.items[indices[0]].width,affine:trace.out.find(r=>r.i===(ordinal===18?540:544)).ordinaryAffine}));assert.equal(p.show,ordinal===18?540:544);assert.equal(trace.out[p.rowIndex].eligible,false);assert.equal(ordinaryVisualSelectedModeZeroShowsDisjoint(trace,[p.show]),false);assert.equal(ordinaryVisualSelectedModeZeroShowsDisjoint(trace,[p.show],[p]),true);assert.equal(readOrdinaryAffineVisualSource({...p},{trace,scene}),null);assert.equal(matchOrdinaryAffineVisualSource({trace,scene,box,indices:[74],ordinal,current:scene.current}),null);assert.equal(matchOrdinaryAffineVisualSource({trace,scene,box:{...box,x:box.x+1},indices,ordinal,current:scene.current}),null);proofs.push(p);}
 const b=section.units[17].boxes[0],indices=nativeOwnedPrimaryLineIndicesForDocument(doc,1,17).lines[0].indices,scope=[b.x,b.y-b.h*.22,b.x+b.w,b.y+b.h*.88],partial=matchOwnedSharedShowLine(trace.out,scope,b,scene.raw.items,indices,scene.current);assert.ok(partial?.current());assert.equal(partial.entries[0].operatorIndex,536);assert.ok(partial.entries[0].prefix);assert.equal(partial.paintAuthority,false);assert.equal(partial.saveAuthority,false);
 const pack=packs.find(x=>x.rawSHA===edition),body=structuredClone(pack.body[0]),terms=parseGlossary(glossarySeed);
 for(const [i,target] of [[17,'使用豐美國際，耗時 1-2 小時'],[18,'高'],[19,'精密預防保養技術']]){body.result[i]=target;body.unresolved[i]=false;section.units[i].tr=target;}
 const args={doc,section,body,terms,current:scene.current};const group=currentOrdinaryCompleteSupplementGroups(args).find(g=>g.ordinals.join(',')==='17,18,19');assert.ok(group?.current(),'exact reviewed group');
 const refusals=[],sourceProof=await prepareOrdinaryCompleteSupplementSource({...args,ordinals:group.ordinals,target:group.target,preparedReading:group,source,edition,sourceSession:session,OPS,onRefusal:r=>refusals.push(r)});
 assert.ok(sourceProof?.current(),'complete affine+shared source proof: '+refusals.join(','));
 assert.deepEqual(sourceProof.selectedShows,[536,540,544]);assert.equal(sourceProof.sharedShowSources.length,1);assert.equal(sourceProof.affineSources.length,2);assert.equal(sourceProof.paintAuthority,false);assert.equal(sourceProof.saveAuthority,false);
 const selected=new Set(sourceProof.selectedRawIndices);assert.equal(readOrdinarySourceSceneGeometry(scene,selected,scene.view.viewBox,OPS),null);const geometry=readOrdinarySourceSceneGeometry(scene,selected,scene.view.viewBox,OPS,{affineSources:sourceProof.affineSources});assert.ok(geometry?.current());
 assert.ok(sourceProof.stylePlan.styles.some(r=>r.italic));
 for(const i of [20,21]){section.units[i].tr=body.result[i];body.unresolved[i]=false;}
 const compound=currentOrdinaryCompleteSupplementGroups(args).find(g=>g.ordinals.join(',')==='20,21');assert.ok(compound?.current(),'exact approved shared compound');
 const miss=[],joint=await prepareOrdinaryCompleteSupplementSource({...args,ordinals:compound.ordinals,target:compound.target,preparedReading:compound,source,edition,sourceSession:session,OPS,onRefusal:x=>miss.push(x)});
 assert.ok(joint?.current(),'current native shared compound '+miss.join(','));assert.deepEqual(joint.selectedShows,[556]);assert.deepEqual(joint.selectedRawIndices,[78,80]);assert.equal(joint.rows.length,1);assert.equal(joint.target,'機台恢復時間：<24 小時');assert.equal(joint.exactApprovedNativeVisual,true,'both exact approved native compound readings may use existing independent foreign-only counterfactual');assert.equal(joint.paintAuthority,false);assert.equal(joint.saveAuthority,false);
 const original=body.result[21];body.result[21]='<25 小時';assert.equal(compound.current(),false);assert.equal(currentOrdinaryCompleteSupplementGroups(args).some(g=>g.ordinals.join(',')==='20,21'),false);body.result[21]=original;
 }finally{await closeAdaptivePreviewSourceSession(session);}});
 }finally{await direct.close();}
});
