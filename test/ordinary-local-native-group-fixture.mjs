import test from 'node:test';import assert from 'node:assert/strict';
import {readFile,writeFile} from 'node:fs/promises';import {createHash} from 'node:crypto';import {fileURLToPath} from 'node:url';import {join} from 'node:path';
import {currentOrdinaryCompleteSupplementGroups,prepareOrdinaryCompleteSupplementSource,captureOrdinarySupplementVisualBody} from '../src/ordinary-complete-supplement-source.mjs';
import {captureOrdinaryArchiveBody,readOrdinaryArchiveBody} from '../src/ordinary-archive-body.mjs';
import {readCurrentApprovedNativeWholeGroups} from '../src/approved-native-group-source.mjs';
import {pdfDirectSourceSession,beginPdfUploadIdentity} from '../src/pdf-preview-session.mjs';
import {readAdaptiveUploadSourcePage,createAdaptivePreviewSourceSession,acquireAdaptivePreviewSourcePage,closeAdaptivePreviewSourceSession,currentOrdinaryVisualOperatorScene} from '../src/adaptive-preview-source-session.mjs';
import {bindNativeItemOwnershipDocument} from '../src/native-item-ownership.mjs';
import {preparePublicReconstructedBodyReading,readPublicReconstructedBodyReading,sealPublicReconstructedBodyDocument} from '../src/public-reconstructed-body-reading.mjs';
import {prepareOrdinaryCompleteSupplementPreview} from '../src/ordinary-recovered-group-preview.mjs';
import {getDocument,OPS,VerbosityLevel} from 'pdfjs-dist/legacy/build/pdf.mjs';
const fixture=process.env.FO16_RESOURCE_FIXTURE;
const h=b=>createHash('sha256').update(b).digest('hex');
test('Fo16 real current groups mount with one selected page source scene per page: no archive/Save promotion', {skip:!fixture}, async()=>{
 const source=new Uint8Array(await readFile(fixture)),edition=h(source);
 assert.equal(edition,'9cc7212b1dedfa326e8af25b61a2944b3e675587e27ac4bf5da8cdf9694a41ac');
 const identity=beginPdfUploadIdentity(source);assert.equal(await identity.digest,edition);
 const pack=JSON.parse(await readFile(new URL('../src/public-draft-result-pack.json',import.meta.url),'utf8')).find(p=>p.rawSHA===edition);
 const {createCanvas,loadImage,ImageData}=await import('@napi-rs/canvas');globalThis.ImageData=ImageData;
 const counts={opens:0,raw:0,ops:0,paint:0,closes:0},seen=new WeakSet(),results=[];
 const open=(data,extra={})=>{counts.opens++;const t=getDocument({data:new Uint8Array(data),disableFontFace:false,fontExtraProperties:true,useSystemFonts:false,verbosity:VerbosityLevel.ERRORS,standardFontDataUrl:fileURLToPath(new URL('../node_modules/pdfjs-dist/standard_fonts/',import.meta.url)),...extra});return {promise:t.promise.then(p=>{const get=p.getPage.bind(p);p.getPage=async n=>{const q=await get(n);if(!seen.has(q)){seen.add(q);for(const [method,key] of [['getTextContent','raw'],['getOperatorList','ops'],['render','paint']]){const f=q[method].bind(q);q[method]=(...a)=>{counts[key]++;return f(...a);};}}return q;};return p;}),destroy:async()=>{counts.closes++;await t.destroy();}}};
 const direct=pdfDirectSourceSession({open:()=>open(source),sourceBytes:source,readEdition:()=>edition,uploadIdentity:identity.token,openSource:open});
 let expectedPaint=0;
 try{
  await direct.withDocument(async(pdf,lease)=>{
   for(const [pageNo,definitions,retained,retainedSHA] of [
    [5,[{ordinals:[5,6],heading:'步驟 12：',contains:'360 Grit 鑽石研磨墊'},{ordinals:[9,10,11,12],heading:'圖 12、13：',contains:'完成刷洗保養後的狀態'}],process.env.FO16_RETAINED_P5_FRAME,'ec5e28387ecbbc08704f43338f4f94246521b2f4776470c7cf5d0ab9bf38b300'],
    [6,[{ordinals:[5,6],heading:null,contains:'豐美國際'}],process.env.FO16_RETAINED_P6_FRAME,'a79fe622feab4e19e699698b0c931c81eb811f79dd485b8e2b49ed8ff904ab43']]){
    const sectionCount=pdf.numPages,sections=Array.from({length:sectionCount},(_,i)=>({p:i+1})),doc={fileDigest:edition,sections};
    const initial=await readAdaptiveUploadSourcePage({directLease:lease,source,edition,page:pageNo,sections,OPS});assert.ok(initial?.retained);sections[pageNo-1]=initial.extracted.section;
    const section=sections[pageNo-1],page=await pdf.getPage(pageNo),token=createAdaptivePreviewSourceSession({doc,source,page:pageNo,edition,open,OPS,directLease:lease,borrowedPage:page,ordinaryVisual:true});assert.ok(token);
    try{
     const a=await acquireAdaptivePreviewSourcePage(token,{doc,source,page:pageNo,edition});assert.ok(a?.current());assert.equal(currentOrdinaryVisualOperatorScene(a,{page,list:a.list}),a);
     doc.renderComparison=()=>{};doc.scannedPages=[];doc.nativeSourceItemAt=bindNativeItemOwnershipDocument(sections,edition);
     const installed=await preparePublicReconstructedBodyReading({source,edition,pageCount:sections.length,raw:a.raw,section,sections,OPS});
     if(installed){sealPublicReconstructedBodyDocument(installed,sections);doc.publicReconstructedBodyReadingAt=n=>n===pageNo?readPublicReconstructedBodyReading(installed):null;}
     const prior=pack.body[pageNo-1],body={lines:prior.lines.slice(),result:prior.result.slice(),unresolved:prior.unresolved?.slice()??prior.lines.map(()=>false)},terms=new Map(),current=()=>true;
     const selected=definitions.flatMap(r=>r.ordinals);
     for(const n of selected)if(!body.unresolved[n])section.units[n].put(body.result[n]);
     const groups=currentOrdinaryCompleteSupplementGroups({doc,section,body,terms,current});
     assert.equal(groups.filter(g=>g.localVisualOnly).length,definitions.length);
     const first=definitions[0].ordinals[0],sameOrd=(a,b)=>a.join()===b.join(),wanted=()=>currentOrdinaryCompleteSupplementGroups({doc,section,body,terms,current}).find(g=>sameOrd(g.ordinals,definitions[0].ordinals));
     assert.ok(wanted());
     assert.equal(currentOrdinaryCompleteSupplementGroups({doc,section,body,terms,current,blocked:u=>u===section.units[first]}).some(g=>sameOrd(g.ordinals,definitions[0].ordinals)),false);
     const fakeDoc={...doc,nativeSourceItemAt:()=>({rows:[]})};assert.equal(currentOrdinaryCompleteSupplementGroups({doc:fakeDoc,section,body,terms,current}).some(g=>sameOrd(g.ordinals,definitions[0].ordinals)),false);
     terms.userKeys=new Set(['chamber']);assert.equal(wanted(),undefined);terms.userKeys.clear();
     const keep=[body.result[first],body.unresolved[first],section.units[first].tr];body.result[first]='使用者自己校正';body.unresolved[first]=false;section.units[first].put(body.result[first]);assert.equal(wanted(),undefined);
     body.result[first]=body.lines[first];body.unresolved[first]=true;section.units[first].put(null);
     assert.ok(wanted(),'an exact source-held group may be offered only for visual proof');
     const archiveArgs={doc,page:pageNo,body,readings:[],terms,blocked:()=>false,current},sourceGroups=readCurrentApprovedNativeWholeGroups(doc,pageNo),candidate=wanted(),independent=sourceGroups.find(g=>g.current()&&g.approvedCurrentGroup===true&&sameOrd(g.ordinals,candidate.ordinals)&&g.source===candidate.source&&g.expectedTarget===candidate.target),tokenArchive=captureOrdinaryArchiveBody(archiveArgs);
     // Local visual offers alone remain held. An independently approved
     // whole source may already give a logical reading projection, but does
     // not certify any actual painted, mounted or saved page.
     if(independent&&body.unresolved.every((held,i)=>!held||sourceGroups.some(g=>g.current()&&g.ordinals.includes(i)))){
      const archive=readOrdinaryArchiveBody(tokenArchive,archiveArgs);assert.ok(archive?.current());assert.equal(archive.effective.result[first],independent.expectedTarget);assert.equal(archive.effective.unresolved[first],false);assert.equal(body.result[first],body.lines[first]);assert.equal(body.unresolved[first],true);assert.equal(section.units[first].tr,null);assert.equal(independent.sourceOnly,true);assert.equal(independent.paintAuthority,false);assert.equal(independent.automaticStore,false);assert.equal(captureOrdinaryArchiveBody({...archiveArgs,blocked:u=>u===section.units[first]}),null);
     }else assert.equal(tokenArchive,null,'no purely local visual candidate grants archive reading authority');
     body.result[first]=keep[0];body.unresolved[first]=keep[1];section.units[first].put(keep[2]);
     const vp=page.getViewport({scale:1200/a.view.height}),before=createCanvas(Math.ceil(vp.width),Math.ceil(vp.height)),after=createCanvas(before.width,before.height),host=after.getContext('2d');
     if(retained){const bytes=await readFile(retained);assert.equal(h(bytes),retainedSHA);const img=await loadImage(bytes);assert.equal(img.width,before.width);assert.equal(img.height,before.height);before.getContext('2d').drawImage(img,0,0);}else{await page.render({canvas:before,viewport:vp,background:'white'}).promise;expectedPaint++;}
     host.drawImage(before,0,0);const original=host.getImageData(0,0,before.width,before.height).data,placements=[],mounted=[],allBoxes=[];
     for(const def of definitions){
      const ordinals=def.ordinals,g=currentOrdinaryCompleteSupplementGroups({doc,section,body,terms,current}).find(q=>sameOrd(q.ordinals,ordinals));
      assert.ok(g?.current());assert.equal(g.localVisualOnly,true);assert.ok(g.target.includes(def.contains));
      const args={doc,section,body,ordinals,target:g.target,terms,source,edition,sourceSession:token,OPS,current};
      assert.equal(await prepareOrdinaryCompleteSupplementSource({...args,target:g.target+'x'}),null);
      const painted=await prepareOrdinaryCompleteSupplementPreview({...args,viewport:vp,before,host,createCanvas,onStage:x=>console.log('LOCAL_GROUP_STAGE',pageNo,ordinals.join(),x)});expectedPaint++;
      assert.ok(painted?.current(),'actual selected source and local rendered pixel proof required');
      if(def.heading){const bold=painted.plan.lines.flatMap(x=>x.runs).filter(r=>r.bold).map(r=>g.target.slice(r.start,r.end)).join('');assert.ok(def.heading.startsWith(bold)&&bold.length>=def.heading.length-1,bold);}
      host.putImageData(painted.imageData,painted.x,painted.y);assert.ok(painted.readbackCurrent());const receipt=painted.sealMounted();assert.ok(receipt?.current());assert.equal(receipt.saveAuthority,false);
      const row=painted.placements[0];placements.push({source:row.source,translation:row.target,memberOrdinals:row.ordinals,boxes:row.boxes});mounted.push(receipt);allBoxes.push(...painted.boxes);
      results.push({page:pageNo,ordinals,target:g.target,removed:painted.removed,boxes:row.boxes});
     }
     assert.ok(mounted.every(r=>r.current()));
     const effective=captureOrdinarySupplementVisualBody({doc,section,body,terms,rows:placements,current});assert.ok(effective?.current());assert.equal(effective.groups.length,definitions.length);
     const final=host.getImageData(0,0,before.width,before.height).data;let changed=0,outside=0;
     for(let k=0;k<final.length;k+=4){if(original.subarray(k,k+4).every((v,i)=>v===final[k+i]))continue;changed++;const x=k/4%before.width,y=Math.floor(k/4/before.width);if(!allBoxes.some(q=>q[0]<=x&&x<q[2]&&q[1]<=y&&y<q[3]))outside++;}
     assert.ok(changed>100);assert.equal(outside,0);console.log('LOCAL_PAGE_RESULT',JSON.stringify({page:pageNo,changed,outside,counts}));
     if(process.env.FO16_LOCAL_GROUP_PROOF_DIR)await writeFile(join(process.env.FO16_LOCAL_GROUP_PROOF_DIR,'fo16-product-local-selected-p'+pageNo+'.png'),after.toBuffer('image/png'));
     body.result[first]+='x';assert.equal(mounted[0].current(),false);
    }finally{await closeAdaptivePreviewSourceSession(token);}
   }
  });
  assert.equal(counts.opens,1);assert.equal(counts.raw,2);assert.equal(counts.ops,2);assert.equal(counts.paint,expectedPaint);assert.equal(results.length,3);console.log('LOCAL_GROUP_FINAL',JSON.stringify({results,counts}));
 }finally{await direct.close();}
});
