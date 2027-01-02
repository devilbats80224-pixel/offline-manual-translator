import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {getDocument,OPS,VerbosityLevel} from 'pdfjs-dist/legacy/build/pdf.mjs';
import {pdfDirectSourceSession,beginPdfUploadIdentity} from '../src/pdf-preview-session.mjs';
import {readAdaptiveUploadSourcePage,createAdaptivePreviewSourceSession,acquireAdaptivePreviewSourcePage,closeAdaptivePreviewSourceSession,currentOrdinaryVisualOperatorScene} from '../src/adaptive-preview-source-session.mjs';
import {captureOrdinaryVisualLogicalSourceTranscript} from '../src/pdf-native-scoped-omission.mjs';
import * as ink from '../src/native-adaptive-authored-font.mjs';
const [path]=process.argv.slice(2),source=new Uint8Array(await readFile(path)),edition=createHash('sha256').update(source).digest('hex');
assert.equal(edition,'055856c92056b76851d49f2ca0d54e52104967bdfb3f41f4062098bb4cd91e39');
const identity=beginPdfUploadIdentity(source);assert.equal(await identity.digest,edition);
const counts={opens:0,raw:0,ops:0,paint:0,closes:0},seen=new WeakSet();
const open=(data,extra={})=>{counts.opens++;const t=getDocument({data:new Uint8Array(data),disableFontFace:false,fontExtraProperties:true,useSystemFonts:false,verbosity:VerbosityLevel.ERRORS,standardFontDataUrl:fileURLToPath(new URL('../node_modules/pdfjs-dist/standard_fonts/',import.meta.url)),...extra});return {promise:t.promise.then(p=>{const get=p.getPage.bind(p);p.getPage=async n=>{const q=await get(n);if(!seen.has(q)){seen.add(q);for(const [method,key] of [['getTextContent','raw'],['getOperatorList','ops'],['render','paint']]){const f=q[method].bind(q);q[method]=(...a)=>{counts[key]++;return f(...a);};}}return q;};return p;}),destroy:async()=>{counts.closes++;await t.destroy();}}};
const direct=pdfDirectSourceSession({open:()=>open(source),sourceBytes:source,readEdition:()=>edition,uploadIdentity:identity.token,openSource:open});let doc,initialPdf;
try{
 await direct.withDocument(async(pdf,lease)=>{initialPdf=pdf;assert.equal(pdf.numPages,1);const sections=[{p:1}];doc={fileDigest:edition,sections};const initial=await readAdaptiveUploadSourcePage({directLease:lease,source,edition,page:1,sections,OPS});assert.ok(initial?.retained);sections[0]=initial.extracted.section;const page=await pdf.getPage(1),token=createAdaptivePreviewSourceSession({doc,source,page:1,edition,open,OPS,directLease:lease,borrowedPage:page,ordinaryVisual:true});assert.ok(token);
  try{const a=await acquireAdaptivePreviewSourcePage(token,{doc,source,page:1,edition});assert.ok(a?.current());assert.equal(currentOrdinaryVisualOperatorScene(a,{page,list:a.list}),a);const trace=captureOrdinaryVisualLogicalSourceTranscript(page,a.list,OPS,a);assert.ok(trace);
   const {bindNativeItemOwnershipDocument,nativeOwnedPrimaryLineIndicesForDocument}=await import('../src/native-item-ownership.mjs');
   const {preparePublicReconstructedBodyReading,readPublicReconstructedBodyReading,sealPublicReconstructedBodyDocument,readPublicReconstructedFullRawGroups}=await import('../src/public-reconstructed-body-reading.mjs');
   doc.renderComparison=()=>{};doc.scannedPages=[];doc.nativeSourceItemAt=bindNativeItemOwnershipDocument(doc.sections,edition);
   const section=doc.sections[0],catalogToken=await preparePublicReconstructedBodyReading({source,edition,pageCount:1,raw:a.raw,section,sections:doc.sections,OPS});assert.ok(catalogToken);assert.ok(sealPublicReconstructedBodyDocument(catalogToken,doc.sections));doc.publicReconstructedBodyReadingAt=n=>n===1?readPublicReconstructedBodyReading(catalogToken):null;
   const groups=readPublicReconstructedFullRawGroups(doc.publicReconstructedBodyReadingAt(1),{doc,page:1});const g=groups.find(g=>g.ordinals.join()==='3,4,5,6');assert.ok(g?.current());console.log('GROUP',JSON.stringify({sourceSHA:g.sourceSHA,hasExpectedTarget:!!g.expectedTarget}));
   const {createCanvas,loadImage,ImageData}=await import('@napi-rs/canvas');globalThis.ImageData=ImageData;
   const {prepareOrdinaryCompleteSupplementPreview}=await import('../src/ordinary-recovered-group-preview.mjs');
   const {projectRequiredTerminology}=await import('../src/required-chamber-terminology.mjs');
   const pack=JSON.parse(await readFile(new URL('../src/public-draft-result-pack.json',import.meta.url),'utf8')).find(p=>p.rawSHA===edition).body[0];
   const ordinals=g.ordinals,body={lines:pack.lines.slice(),result:pack.result.slice(),unresolved:pack.unresolved.slice()},terms=new Map(),target=projectRequiredTerminology(g.source,g.expectedTarget,terms);
   for(const n of ordinals)if(!body.unresolved[n])section.units[n].put(body.result[n]);
   const vp=a.page.getViewport({scale:1200/a.view.height}),before=createCanvas(Math.ceil(vp.width),Math.ceil(vp.height)),after=createCanvas(before.width,before.height),host=after.getContext('2d'),retained=process.argv[3];
   if(retained){const img=await loadImage(await readFile(retained));assert.equal(img.width,before.width);assert.equal(img.height,before.height);before.getContext('2d').drawImage(img,0,0);}else await a.page.render({canvas:before,viewport:vp,background:'white'}).promise;
   host.drawImage(before,0,0);const original=host.getImageData(0,0,before.width,before.height).data;
   const {currentOrdinaryCompleteSupplementGroups,captureOrdinarySupplementVisualBody}=await import('../src/ordinary-complete-supplement-source.mjs');
   const currentGroups=currentOrdinaryCompleteSupplementGroups({doc,section,body,terms,current:()=>true});assert.equal(currentGroups.find(g=>g.ordinals.join()===ordinals.join())?.target,target);
   const args={doc,section,body,ordinals,target,terms,source,edition,sourceSession:token,OPS,viewport:vp,before,host,createCanvas,current:()=>true,onStage:x=>console.log('GROUP_STAGE',x)};
   const proof=await prepareOrdinaryCompleteSupplementPreview(args);
   assert.ok(proof?.current());assert.equal(proof.placements.length,1);assert.deepEqual(proof.placements[0].ordinals,[3,4,5,6]);assert.equal(proof.placements[0].target,target);assert.ok(!/Chamber/u.test(target));assert.equal((target.match(/ScotchBrite™/gu)||[]).length,2);assert.equal(proof.saveAuthority,false);
   host.putImageData(proof.imageData,proof.x,proof.y);assert.ok(proof.readbackCurrent());const mounted=proof.sealMounted();assert.ok(mounted?.current());
   const groupRow={rowId:proof.placements[0].ordinal,memberOrdinals:proof.placements[0].ordinals,source:proof.placements[0].source,translation:proof.placements[0].target,boxes:proof.placements[0].boxes};const effective=captureOrdinarySupplementVisualBody({doc,section,body,terms,rows:[groupRow],preparedGroups:currentGroups,current:()=>true});assert.ok(effective?.current());assert.deepEqual(ordinals.map(i=>effective.effective.unresolved[i]),[false,false,false,false]);assert.equal(effective.effective.result[ordinals[0]],target);assert.equal(captureOrdinarySupplementVisualBody({doc,section,body,terms,rows:[{...groupRow,translation:target+'!'}],current:()=>true}),null);
   const final=host.getImageData(0,0,before.width,before.height).data;let changed=0,outside=0;
   for(let k=0;k<final.length;k+=4){if(original.subarray(k,k+4).every((v,i)=>v===final[k+i]))continue;changed++;const x=k/4%before.width,y=Math.floor(k/4/before.width);if(!proof.boxes.some(q=>q[0]<=x&&x<q[2]&&q[1]<=y&&y<q[3]))outside++;}
   assert.ok(changed>5000);assert.equal(outside,0);assert.equal(counts.paint,retained?1:2);assert.equal(counts.raw,1);assert.equal(counts.ops,1);
   assert.equal(await prepareOrdinaryCompleteSupplementPreview({...args,target:target+'!'}),null);const old=body.result[3];body.result[3]+='!';assert.equal(mounted.current(),false);body.result[3]=old;assert.equal(mounted.current(),false);
   console.log('SUPPLEMENT_RESULT',JSON.stringify({changed,outside,placement:{ordinal:proof.placements[0].ordinal,ordinals:proof.placements[0].ordinals,boxes:proof.placements[0].boxes,size:proof.placements[0].size},removed:proof.removed,counts}));
  }finally{await closeAdaptivePreviewSourceSession(token);}
 });
}finally{await direct.close();}
