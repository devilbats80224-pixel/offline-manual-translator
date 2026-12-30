import test from 'node:test';import assert from 'node:assert/strict';
import {readFile,writeFile} from 'node:fs/promises';import {createHash} from 'node:crypto';import {basename,join} from 'node:path';import {fileURLToPath} from 'node:url';
import {getDocument,OPS,VerbosityLevel} from 'pdfjs-dist/legacy/build/pdf.mjs';
import {pdfDirectSourceSession,beginPdfUploadIdentity} from '../src/pdf-preview-session.mjs';
import {readAdaptiveUploadSourcePage,createAdaptivePreviewSourceSession,acquireAdaptivePreviewSourcePage,closeAdaptivePreviewSourceSession} from '../src/adaptive-preview-source-session.mjs';
import {bindNativeItemOwnershipDocument} from '../src/native-item-ownership.mjs';
import {currentOrdinaryCompleteSupplementGroups} from '../src/ordinary-complete-supplement-source.mjs';
import {prepareOrdinaryCompleteSupplementPreview} from '../src/ordinary-recovered-group-preview.mjs';
import {parseGlossary,glossarySeed} from '../src/core.mjs';
const root=process.env.SUPPLEMENT_RETAINED_PAIRS,fixtures=process.env.ORDINARY_CURRENT_FOOTER_FIXTURES,h=x=>createHash('sha256').update(x).digest('hex');
const cases=[
 ['foamtec-10',7,[6,7],'8435a0bea86c4545','c7bf3962224a10f85765bfe40a077ff4ccdaa13fb17d90bf0adea2fc257afcbb'],
 ['foamtec-22',1,[13,14],'0508c3684daf4c57','948ab203ceaa90d696576fedfe00e6a4ff670da86e73a24f4e4b8c4a33806b6f']];
test('real held complete supplement groups use retained original and only one selected-clean local crop',{skip:!root||!fixtures},async()=>{
 const {createCanvas,loadImage,ImageData}=await import('@napi-rs/canvas');globalThis.ImageData=ImageData;
 for(const [id,pn,ids,suffix,beforeSHA] of cases){
  const row=JSON.parse(await readFile(join(root,'provisional',id+'-'+pn+'-'+suffix+'.json'),'utf8')),source=new Uint8Array(await readFile(join(fixtures,id+'.pdf'))),edition=h(source);assert.equal(row.edition,edition);assert.equal(row.beforeSHA,beforeSHA);
  const originalBytes=await readFile(join(root,'frames',beforeSHA+'.png'));assert.equal(h(originalBytes),beforeSHA);
  const retainedAfter=await readFile(join(root,'frames',basename(row.translatedFrame.path)));assert.equal(h(retainedAfter),row.afterSHA);
  const identity=beginPdfUploadIdentity(source);assert.equal(await identity.digest,edition);let rawCalls=0,opsCalls=0,renderCalls=0;const seen=new WeakSet();
  const open=(data,extra={})=>{const task=getDocument({data:new Uint8Array(data),disableFontFace:false,fontExtraProperties:true,useSystemFonts:false,verbosity:VerbosityLevel.ERRORS,standardFontDataUrl:fileURLToPath(new URL('../node_modules/pdfjs-dist/standard_fonts/',import.meta.url)),...extra});return {promise:task.promise.then(pdf=>{const get=pdf.getPage.bind(pdf);pdf.getPage=async n=>{const pg=await get(n);if(!seen.has(pg)){seen.add(pg);for(const method of ['getTextContent','getOperatorList','render']){const f=pg[method].bind(pg);pg[method]=(...args)=>{if(method==='getTextContent')rawCalls++;if(method==='getOperatorList')opsCalls++;if(method==='render')renderCalls++;return f(...args);};}}return pg;};return pdf;}),destroy:()=>task.destroy()};};
  const direct=pdfDirectSourceSession({open:()=>open(source),sourceBytes:source,readEdition:()=>edition,uploadIdentity:identity.token,openSource:open});
  try{await direct.withDocument(async(pdf,lease)=>{
   const sections=Array.from({length:pdf.numPages},(_,i)=>({p:i+1})),doc={fileDigest:edition,sections,renderComparison(){assert.fail('no full-page render');}};
   const start=await readAdaptiveUploadSourcePage({directLease:lease,source,edition,page:pn,sections,OPS});assert.ok(start?.retained);sections[pn-1]=start.extracted.section;const section=sections[pn-1],pg=await pdf.getPage(pn);
   const token=createAdaptivePreviewSourceSession({doc,source,page:pn,edition,open,OPS,directLease:lease,borrowedPage:pg,ordinaryVisual:true});assert.ok(token);
   try{const a=await acquireAdaptivePreviewSourcePage(token,{doc,source,page:pn,edition});assert.ok(a?.current());doc.nativeSourceItemAt=bindNativeItemOwnershipDocument(sections,edition);
    const terms=parseGlossary(glossarySeed),body=row.body;for(const i of ids)if(!body.unresolved[i])section.units[i].put(body.result[i]);
    const current=()=>true,args={doc,section,body,terms,current},group=currentOrdinaryCompleteSupplementGroups(args).find(g=>g.ordinals.join()===ids.join());assert.ok(group?.current(),id+' group');
    const vp=pg.getViewport({scale:row.height/a.view.height}),before=createCanvas(Math.ceil(vp.width),Math.ceil(vp.height)),after=createCanvas(before.width,before.height),host=after.getContext('2d'),img=await loadImage(originalBytes);assert.equal(img.width,before.width);assert.equal(img.height,before.height);before.getContext('2d').drawImage(img,0,0);host.drawImage(before,0,0);
    const original=host.getImageData(0,0,before.width,before.height).data,stages=[];
    const proof=await prepareOrdinaryCompleteSupplementPreview({...args,source,edition,sourceSession:token,OPS,ordinals:ids,target:group.target,viewport:vp,before,host,createCanvas,onStage:x=>stages.push(x)});
    console.log('ACTUAL_RETAINED_SUPPLEMENT',id,stages,rawCalls,opsCalls,renderCalls);assert.ok(proof?.current(),id+' '+stages.join(','));
    assert.equal(proof.placements[0].target,group.target);assert.equal(proof.plan.lines.map(x=>x.text).join(''),group.target);
    host.putImageData(proof.imageData,proof.x,proof.y);assert.ok(proof.readbackCurrent()&&proof.sealMounted()?.current());
    const pixels=host.getImageData(0,0,before.width,before.height).data;let changed=0,outside=0;
    for(let k=0;k<pixels.length;k+=4){if(original.subarray(k,k+4).every((v,i)=>v===pixels[k+i]))continue;changed++;const x=k/4%before.width,y=Math.floor(k/4/before.width);if(!proof.boxes.some(q=>q[0]<=x&&x<q[2]&&q[1]<=y&&y<q[3]))outside++;}
    assert.ok(changed>100);assert.equal(outside,0);assert.equal(rawCalls,1);assert.equal(opsCalls,1);assert.equal(renderCalls,1);
    console.log('ACTUAL_RETAINED_SUPPLEMENT_RESULT',id,{changed,outside,lines:proof.plan.lines.length,size:proof.plan.size,boxes:proof.boxes});
    if(process.env.SUPPLEMENT_RETAINED_OUTPUT)await writeFile(join(process.env.SUPPLEMENT_RETAINED_OUTPUT,id+'-local.png'),after.toBuffer('image/png'));
   }finally{await closeAdaptivePreviewSourceSession(token);}
  });}finally{await direct.close();}
 }
});
