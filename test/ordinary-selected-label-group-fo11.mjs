import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {getDocument,OPS,VerbosityLevel} from 'pdfjs-dist/legacy/build/pdf.mjs';
import {pdfDirectSourceSession,beginPdfUploadIdentity} from '../src/pdf-preview-session.mjs';
import {readAdaptiveUploadSourcePage,createAdaptivePreviewSourceSession,acquireAdaptivePreviewSourcePage,closeAdaptivePreviewSourceSession,currentOrdinaryVisualOperatorScene} from '../src/adaptive-preview-source-session.mjs';
import {captureOrdinaryVisualLogicalSourceTranscript} from '../src/pdf-native-scoped-omission.mjs';
import {prepareOrdinaryRecoveredGroupPreview,prepareOrdinaryCompleteSupplementPreview} from '../src/ordinary-recovered-group-preview.mjs';
import {currentOrdinaryCompleteSupplementGroups,captureOrdinarySupplementVisualBody} from '../src/ordinary-complete-supplement-source.mjs';
import {verifyFo11AdjacentWordmarkActual} from './fo11-adjacent-wordmark-source.mjs';
import {prepareFo11PrimaryLabelReadings} from './ordinary-selected-label-primary-fo11-source.mjs';
const [path]=process.argv.slice(2),source=new Uint8Array(await readFile(path)),edition=createHash('sha256').update(source).digest('hex');
assert.equal(edition,'055856c92056b76851d49f2ca0d54e52104967bdfb3f41f4062098bb4cd91e39');
const identity=beginPdfUploadIdentity(source);assert.equal(await identity.digest,edition);
const counts={opens:0,raw:0,ops:0,paint:0,closes:0},seen=new WeakSet();
const open=(data,extra={})=>{counts.opens++;const t=getDocument({data:new Uint8Array(data),disableFontFace:false,fontExtraProperties:true,useSystemFonts:false,verbosity:VerbosityLevel.ERRORS,standardFontDataUrl:fileURLToPath(new URL('../node_modules/pdfjs-dist/standard_fonts/',import.meta.url)),...extra});return {promise:t.promise.then(p=>{const get=p.getPage.bind(p);p.getPage=async n=>{const q=await get(n);if(!seen.has(q)){seen.add(q);for(const [method,key] of [['getTextContent','raw'],['getOperatorList','ops'],['render','paint']]){const f=q[method].bind(q);q[method]=(...a)=>{counts[key]++;return f(...a);};}}return q;};return p;}),destroy:async()=>{counts.closes++;await t.destroy();}}};
const direct=pdfDirectSourceSession({open:()=>open(source),sourceBytes:source,readEdition:()=>edition,uploadIdentity:identity.token,openSource:open});let doc,initialPdf;
try{
 await direct.withDocument(async(pdf,lease)=>{initialPdf=pdf;assert.equal(pdf.numPages,1);const sections=[{p:1}];doc={fileDigest:edition,sections};const initial=await readAdaptiveUploadSourcePage({directLease:lease,source,edition,page:1,sections,OPS});assert.ok(initial?.retained);sections[0]=initial.extracted.section;const page=await pdf.getPage(1),token=createAdaptivePreviewSourceSession({doc,source,page:1,edition,open,OPS,directLease:lease,borrowedPage:page,ordinaryVisual:true});assert.ok(token);
  try{const a=await acquireAdaptivePreviewSourcePage(token,{doc,source,page:1,edition});assert.ok(a?.current());assert.equal(currentOrdinaryVisualOperatorScene(a,{page,list:a.list}),a);const trace=captureOrdinaryVisualLogicalSourceTranscript(page,a.list,OPS,a);assert.ok(trace);
   const {createCanvas,loadImage,ImageData}=await import('@napi-rs/canvas');globalThis.ImageData=ImageData;
   const {prepareOrdinarySelectedLabelGroupPreview,ordinaryAdjacentSelectedLabelCohorts}=await import('../src/ordinary-selected-label-group-preview.mjs');
   const section=doc.sections[0],{ordinals,readings,body:pack}=await prepareFo11PrimaryLabelReadings({source,edition,doc,section,raw:a.raw,list:a.list});
   doc.renderComparison=()=>{};doc.scannedPages=[];
   // Keep actual installed mixed fragment values and unresolved flags.
   // The independently committed whole-group source must cover them.
   const suppOrdinals=[3,4,5,6],recoveredOrdinals=[9,10];
   assert.deepEqual(suppOrdinals.map(n=>pack.unresolved[n]),[false,true,false,true]);
   assert.ok([4,6].every(n=>pack.result[n]!==pack.lines[n]&&section.units[n].tr===null));
   assert.ok(recoveredOrdinals.every(n=>section.units[n].tr===pack.result[n]&&section.units[n].boxes[0].noOverlay));
   const cohorts=ordinaryAdjacentSelectedLabelCohorts(readings);assert.deepEqual(cohorts.map(g=>g.map(r=>r.ordinal)),[ordinals]);
   const vp=a.page.getViewport({scale:1200/a.view.height}),before=createCanvas(Math.ceil(vp.width),Math.ceil(vp.height)),after=createCanvas(before.width,before.height),host=after.getContext('2d'),retained=process.argv[3];
   if(retained){const img=await loadImage(await readFile(retained));assert.equal(img.width,before.width);assert.equal(img.height,before.height);before.getContext('2d').drawImage(img,0,0);}else await a.page.render({canvas:before,viewport:vp,background:'white'}).promise;
   host.drawImage(before,0,0);const original=host.getImageData(0,0,before.width,before.height).data;
   const proof=await prepareOrdinarySelectedLabelGroupPreview({doc,section,source,edition,sourceSession:token,OPS,ordinals,readings,viewport:vp,before,host,createCanvas,current:()=>true,onStage:x=>console.log('GROUP_STAGE',x)});
   assert.ok(proof?.current());assert.equal(proof.placements.length,5);assert.deepEqual(proof.placements.map(q=>q.target),ordinals.map(n=>pack.result[n]));assert.equal(proof.paintAuthority,false);assert.equal(proof.saveAuthority,false);
   host.putImageData(proof.imageData,proof.x,proof.y);assert.ok(proof.readbackCurrent());
   const final=host.getImageData(0,0,before.width,before.height).data;let changed=0,outside=0;
   for(let k=0;k<final.length;k+=4){if(original.subarray(k,k+4).every((v,i)=>v===final[k+i]))continue;changed++;const x=k/4%before.width,y=Math.floor(k/4/before.width);if(!proof.boxes.some(q=>q[0]<=x&&x<q[2]&&q[1]<=y&&y<q[3]))outside++;}
   assert.ok(changed>5000);assert.equal(outside,0);assert.equal(counts.paint,retained?1:2);assert.equal(counts.raw,1);assert.equal(counts.ops,1);
   const mounted=proof.sealMounted();assert.ok(mounted?.current());
   const logo=await verifyFo11AdjacentWordmarkActual({source,page:a.page,list:a.list,raw:a.raw,annotations:a.annotations,before,host,viewport:vp});
   assert.ok(logo.changed>100&&logo.outside===0);
   assert.ok(proof.boxes.every(q=>Math.min(q[2],logo.pixelBox[2])<=Math.max(q[0],logo.pixelBox[0])||Math.min(q[3],logo.pixelBox[3])<=Math.max(q[1],logo.pixelBox[1])));
   assert.ok(proof.readbackCurrent());assert.ok(mounted.current(),'actual adjacent logo leaves the five mounted owner pixels unchanged');
   assert.equal(counts.paint,retained?1:2);assert.equal(counts.raw,1);assert.equal(counts.ops,1);assert.equal(counts.opens,1);
   console.log('LOGO_RESULT',JSON.stringify(logo));
   // Reuse the same parsed native source, original source pixels and
   // already-painted host. Each additional group gets only its selected
   // local clean crop, no repeated complete-page renderer.
   const changedWithin=(prior,group)=>{
    assert.ok(group?.current());assert.equal(group.paintAuthority,false);assert.equal(group.saveAuthority,false);
    host.putImageData(group.imageData,group.x,group.y);assert.ok(group.readbackCurrent());
    const mounted=group.sealMounted();assert.ok(mounted?.current());
    const result=host.getImageData(0,0,before.width,before.height).data;let changed=0,outside=0;
    for(let k=0;k<result.length;k+=4){if(prior.subarray(k,k+4).every((v,i)=>v===result[k+i]))continue;changed++;const x=k/4%before.width,y=Math.floor(k/4/before.width);if(!group.boxes.some(q=>q[0]<=x&&x<q[2]&&q[1]<=y&&y<q[3]))outside++;}
    assert.ok(changed>5000);assert.equal(outside,0);return {mounted,changed,outside};
   };
   const protect=()=>[...proof.boxes,logo.pixelBox,...(recovered?.boxes??[])].map(q=>q.slice());
   let recovered;
   const shared={doc,section,source,edition,sourceSession:token,OPS,viewport:vp,before,host,createCanvas,current:()=>true,onStage:x=>console.log('GROUP_STAGE',x)};
   let prior=host.getImageData(0,0,before.width,before.height).data;
   recovered=await prepareOrdinaryRecoveredGroupPreview({...shared,ordinal:9,protectedBoxes:protect()});
   assert.ok(recovered?.current());assert.deepEqual(recovered.placements.map(p=>p.ordinal),recoveredOrdinals);
   assert.deepEqual(recovered.placements.map(p=>p.target),recoveredOrdinals.map(n=>pack.result[n]));
   const recoveredResult=changedWithin(prior,recovered);assert.ok(mounted.current());assert.ok(proof.readbackCurrent());
   assert.equal(counts.paint,retained?2:3);
   const terms=new Map(),supp=currentOrdinaryCompleteSupplementGroups({doc,section,body:pack,terms,current:()=>true}).find(g=>g.ordinals.join()===suppOrdinals.join());
   assert.ok(supp?.current());assert.ok(!/Chamber/u.test(supp.target));assert.equal((supp.target.match(/ScotchBrite™/gu)||[]).length,2);
   prior=host.getImageData(0,0,before.width,before.height).data;
   const supplementArgs={...shared,body:pack,ordinals:suppOrdinals,target:supp.target,terms,protectedBoxes:protect()};
   const supplement=await prepareOrdinaryCompleteSupplementPreview(supplementArgs);
   assert.ok(supplement?.current());assert.equal(supplement.placements.length,1);assert.deepEqual(supplement.placements[0].ordinals,suppOrdinals);assert.equal(supplement.placements[0].target,supp.target);
   const suppResult=changedWithin(prior,supplement);
   const pl=supplement.placements[0],groupRow={rowId:pl.ordinal,memberOrdinals:pl.ordinals,source:pl.source,translation:pl.target,boxes:pl.boxes},effective=captureOrdinarySupplementVisualBody({doc,section,body:pack,terms,rows:[groupRow],current:()=>true});
   assert.ok(effective?.current());assert.deepEqual(suppOrdinals.map(i=>effective.effective.unresolved[i]),[false,false,false,false]);assert.equal(effective.effective.result[suppOrdinals[0]],supp.target);
   assert.equal(captureOrdinarySupplementVisualBody({doc,section,body:pack,terms,rows:[{...groupRow,translation:supp.target+'!'}],current:()=>true}),null);
   assert.equal(await prepareOrdinaryCompleteSupplementPreview({...supplementArgs,target:supp.target+'!'}),null);
   assert.ok(proof.readbackCurrent());assert.ok(mounted.current());assert.ok(recovered.readbackCurrent());assert.ok(recoveredResult.mounted.current());assert.ok(suppResult.mounted.current());
   assert.equal(counts.paint,retained?3:4);assert.equal(counts.raw,1);assert.equal(counts.ops,1);assert.equal(counts.opens,1);
   console.log('RECOVERED_RESULT',JSON.stringify({changed:recoveredResult.changed,outside:recoveredResult.outside,placements:recovered.placements.map(p=>({ordinal:p.ordinal,boxes:p.boxes,size:p.size})),counts}));
   console.log('SUPPLEMENT_RESULT',JSON.stringify({changed:suppResult.changed,outside:suppResult.outside,placement:{ordinal:pl.ordinal,ordinals:pl.ordinals,boxes:pl.boxes,size:pl.size},removed:supplement.removed,counts}));
   proof.dispose();assert.equal(proof.readbackCurrent(),false);assert.equal(await closeAdaptivePreviewSourceSession(token),true);assert.ok(mounted.current(),'mounted exact group survives parser disposal');assert.ok(recoveredResult.mounted.current());assert.ok(suppResult.mounted.current());
   assert.equal(section.units[16].tr,null);assert.equal(section.units[19].tr,null);const oldTarget=pack.result[16];pack.result[16]=oldTarget+'!';assert.equal(mounted.current(),false);pack.result[16]=oldTarget;assert.equal(mounted.current(),false);
   const oldRecovered=section.units[9].tr;section.units[9].put(oldRecovered+'!');assert.equal(recoveredResult.mounted.current(),false);section.units[9].put(oldRecovered);assert.equal(recoveredResult.mounted.current(),false);
   const oldSupp=pack.result[3];pack.result[3]=oldSupp+'!';assert.equal(suppResult.mounted.current(),false);pack.result[3]=oldSupp;assert.equal(suppResult.mounted.current(),false);
   console.log('GROUP_RESULT',JSON.stringify({changed,outside,placements:proof.placements.map(q=>({ordinal:q.ordinal,boxes:q.boxes,size:q.size})),counts}));
  }finally{await closeAdaptivePreviewSourceSession(token);}
 });
}finally{await direct.close();}
