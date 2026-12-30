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
   const {createCanvas,loadImage,ImageData}=await import('@napi-rs/canvas');globalThis.ImageData=ImageData;
   const {prepareOrdinarySelectedLabelGroupPreview,ordinaryAdjacentSelectedLabelCohorts}=await import('../src/ordinary-selected-label-group-preview.mjs');
   const section=doc.sections[0],pack=JSON.parse(await readFile(new URL('../src/public-draft-result-pack.json',import.meta.url),'utf8')).find(q=>q.rawSHA===edition).body[0],ordinals=[16,19,22,27,30];
   for(const n of ordinals)section.units[n].put(pack.result[n]);
   const cohorts=ordinaryAdjacentSelectedLabelCohorts(ordinals.map(ordinal=>({ordinal,unit:section.units[ordinal],source:section.units[ordinal].orig,target:section.units[ordinal].tr,current:()=>true})));assert.deepEqual(cohorts.map(g=>g.map(r=>r.ordinal)),[ordinals]);
   const vp=a.page.getViewport({scale:1200/a.view.height}),before=createCanvas(Math.ceil(vp.width),Math.ceil(vp.height)),after=createCanvas(before.width,before.height),host=after.getContext('2d'),retained=process.argv[3];
   if(retained){const img=await loadImage(await readFile(retained));assert.equal(img.width,before.width);assert.equal(img.height,before.height);before.getContext('2d').drawImage(img,0,0);}else await a.page.render({canvas:before,viewport:vp,background:'white'}).promise;
   host.drawImage(before,0,0);const original=host.getImageData(0,0,before.width,before.height).data;
   const proof=await prepareOrdinarySelectedLabelGroupPreview({doc,section,source,edition,sourceSession:token,OPS,ordinals,viewport:vp,before,host,createCanvas,current:()=>true,onStage:x=>console.log('GROUP_STAGE',x)});
   assert.ok(proof?.current());assert.equal(proof.placements.length,5);assert.deepEqual(proof.placements.map(q=>q.target),ordinals.map(n=>pack.result[n]));assert.equal(proof.paintAuthority,false);assert.equal(proof.saveAuthority,false);
   host.putImageData(proof.imageData,proof.x,proof.y);assert.ok(proof.readbackCurrent());
   const final=host.getImageData(0,0,before.width,before.height).data;let changed=0,outside=0;
   for(let k=0;k<final.length;k+=4){if(original.subarray(k,k+4).every((v,i)=>v===final[k+i]))continue;changed++;const x=k/4%before.width,y=Math.floor(k/4/before.width);if(!proof.boxes.some(q=>q[0]<=x&&x<q[2]&&q[1]<=y&&y<q[3]))outside++;}
   assert.ok(changed>5000);assert.equal(outside,0);assert.equal(counts.paint,retained?1:2);assert.equal(counts.raw,1);assert.equal(counts.ops,1);
   const mounted=proof.sealMounted();assert.ok(mounted?.current());proof.dispose();assert.equal(proof.readbackCurrent(),false);assert.equal(await closeAdaptivePreviewSourceSession(token),true);assert.ok(mounted.current(),'mounted exact group survives parser disposal');const oldTarget=section.units[16].tr;section.units[16].put(oldTarget+'!');assert.equal(mounted.current(),false);section.units[16].put(oldTarget);assert.equal(mounted.current(),false);
   console.log('GROUP_RESULT',JSON.stringify({changed,outside,placements:proof.placements.map(q=>({ordinal:q.ordinal,boxes:q.boxes,size:q.size})),counts}));
  }finally{await closeAdaptivePreviewSourceSession(token);}
 });
}finally{await direct.close();}
