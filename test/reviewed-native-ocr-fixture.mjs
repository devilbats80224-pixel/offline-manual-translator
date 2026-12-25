import {guardDomainSenseDraft} from '../src/domain-candidate-admission.mjs';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFile,lstat,realpath} from 'node:fs/promises';
import path from 'node:path';
import {getDocument,OPS,VerbosityLevel} from 'pdfjs-dist/legacy/build/pdf.mjs';
import {extractNativePdfPageText} from '../src/native-page-text.mjs';
import {verifyReviewedNativeOcrGeometry,observeOriginalNativeOcrReadings,readOriginalNativeOcrReading,replaceFreshNativeOcrSection} from '../src/reviewed-native-ocr-reading.mjs';
const H=x=>createHash('sha256').update(x).digest('hex');
const sha='1e08aa896827a0c5a06e2613b4bb6e219e44bd714dcf86987429a4cc84d64122';
const cases=[
 [3,3,0,[57.51880611222273,718.3255814057278,495.81201171875,12.662790679931554],'9c6af228bba384031c95dac777856d69d453e292af2b7414b7c95d41f2b8f452','4d6248cea1a6f8211e672a65f98ac1444bafc0bde48ccbaf37eaa518964ee29f'],
 [4,5,1,[116.18798272423628,680.3372094378249,438.293212890625,12.662790679931554],'003a6d8cc7b9980c87104cc8d7d9c9c337bfbbe96da6544b0a8fa5e70ae9e6e7','cabed03b66534225e2957941b1c819d5160e403d3a987f7671feb6befd749d43'],
 [16,8,0,[67.87219232444367,265.91860462596634,476.255615234375,11.681395339965807],'e2a11fa1f402e7aa63d110dd9c0e27dac5c1478ebcaf6487c33e27dae6565194','12334620a27f0c80ac01900dce7dc90ac6267aeee6da8dc1b1d3bf5dc33c638c']
];
const rectangle=([x,y,w,h])=>[x,y,x+w,y+h];
const pixelRect=(v,b)=>{const a=v.convertToViewportPoint(b[0],b[1]),z=v.convertToViewportPoint(b[2],b[3]);return {x:Math.min(a[0],z[0]),y:Math.min(a[1],z[1]),w:Math.abs(a[0]-z[0]),h:Math.abs(a[1]-z[1])};};
export async function verifyReviewedNativeOcrFixture(root){
 const manifest=await readFile(path.join(root,'manifest.json'));assert.equal(H(manifest),'18712042fed9d8f5d6cf903f365b2892f6be934f14910747b55de0e0e0e498a5');
 const row=JSON.parse(manifest).rows.find(r=>r.id==='tel-lithius-pm');assert.equal(row.sha256,sha);assert.equal(row.pages,17);
 const fixtures=await realpath(path.join(root,'fixtures')),file=path.join(fixtures,row.id+'.pdf'),st=await lstat(file);
 assert.ok(st.isFile()&&!st.isSymbolicLink());assert.equal(await realpath(file),file);
 const bytes=new Uint8Array(await readFile(file));assert.equal(bytes.length,row.bytes);assert.equal(H(bytes),sha);
 const task=getDocument({data:bytes,isEvalSupported:false,disableFontFace:true,useSystemFonts:false,verbosity:VerbosityLevel.ERRORS});
 let positive=0,negative=0;
 try{const doc=await task.promise;assert.equal(doc.numPages,row.pages);
 for(const [page,owner,box,b,sourceSHA,targetSHA] of cases){
  const pg=await doc.getPage(page);
  try{
   const view=pg.getViewport({scale:1}),{section}=await extractNativePdfPageText({pg,raw:await pg.getTextContent(),view,p:page,OPS});
   const source=section.units[owner].boxes[box].orig;assert.equal(H(source),sourceSHA);
   const pdfRect=rectangle(b),label={text:source,kind:'label',confidence:95,rect:pixelRect(view,pdfRect)},labels=[label];
   const args={digest:sha,page,rotation:0,section,labels,label,pdfRect};
   const proof=await verifyReviewedNativeOcrGeometry(args);assert.ok(proof);assert.equal(proof.sourceSHA,sourceSHA);assert.equal(proof.targetSHA,targetSHA);assert.equal(proof.requiresLiveOriginal,true);assert.equal(proof.paintAuthority,false);
   const reader={...args,current:()=>true};assert.equal(readOriginalNativeOcrReading(reader),null);negative++;
   for(const bad of [
    {...args,digest:'0'.repeat(64)},{...args,page:page+1},{...args,rotation:90},
    {...args,pdfRect:pdfRect.map((x,i)=>x+(i%2?14:0))},{...args,pdfRect:[pdfRect[0]+30,pdfRect[1],pdfRect[2],pdfRect[3]]},
    {...args,label:{...label,text:'Synthetic foreign'},labels:[{...label,text:'Synthetic foreign'}]},
    {...args,labels:[label,{...label}]},{...args,section:{...section,units:section.units.slice(1)}},
    {...args,section:{...section,units:section.units.map((u,i)=>i===owner?{...u,orig:u.orig+' ',text:u.text+' '}:u)}},
    {...args,section:{...section,units:section.units.map((u,i)=>i===owner?{...u,boxes:u.boxes.map((v,k)=>k===box?{...v,x:v.x+1}:v)}:u)}},
    {...args,section:{...section,units:section.units.map((u,i)=>i===owner-1?{...u,boxes:[...u.boxes,{...section.units[owner].boxes[box]}]}:u)}},
   ]){assert.equal(await verifyReviewedNativeOcrGeometry(bad),null);negative++;}
   // Synthetic bounded pixel array, not an actual source render: tests the
   // ephemeral issuance/read/replay and stale guards only. Actual hosted
   // normal/SOP upload still must prove the recognized original crop.
   const canvas={width:Math.ceil(view.width),height:Math.ceil(view.height),getContext:()=>({getImageData(_x,_y,w,h){
    const data=new Uint8ClampedArray(w*h*4).fill(255);for(let i=0;i<40;i+=4)data[i]=data[i+1]=data[i+2]=0;return {data};
   }})};
   const issuer={...reader,canvas,view};
   assert.equal(await observeOriginalNativeOcrReadings({...issuer,current:()=>false}),0);negative++;
   assert.equal(await observeOriginalNativeOcrReadings({...issuer,canvas:{...canvas,getContext:()=>({getImageData(_x,_y,w,h){return {data:new Uint8ClampedArray(w*h*4).fill(255)};}})}}),0);negative++;
   const fresh=()=>{const x={...label,rect:{...label.rect}},arr=[x];let active=true;return {...issuer,label:x,labels:arr,current:()=>active,invalidate:()=>{active=false;}};};
   const live=fresh();assert.equal(await observeOriginalNativeOcrReadings(live),1);
   const read=readOriginalNativeOcrReading(live);assert.ok(read);assert.equal(H(read.text),proof.targetSHA);assert.equal(read.readingOnly,true);assert.equal(read.paintAuthority,false);assert.equal(read.automaticStore,false);assert.equal(read.verifiedProcedure,false);assert.equal(guardDomainSenseDraft(source,read),read);
   assert.equal(readOriginalNativeOcrReading(live),null);negative++;
   assert.equal(await observeOriginalNativeOcrReadings(live),0);negative++;
   for(const mode of ['stale','foreign-array','unit','unit-array','label-rect']){
    const q=fresh();assert.equal(await observeOriginalNativeOcrReadings(q),1);
    const originalUnit=section.units[owner],originalUnits=section.units,originalRect=q.label.rect;
    const argument={...q};
    if(mode==='stale')argument.current=()=>false;
    if(mode==='foreign-array')argument.labels=[...q.labels];
    if(mode==='unit')section.units[owner]={...originalUnit};
    if(mode==='unit-array')section.units=section.units.slice();
    if(mode==='label-rect')q.label.rect={...q.label.rect,x:q.label.rect.x+1};
    assert.equal(readOriginalNativeOcrReading(argument),null);negative++;
    section.units=originalUnits;section.units[owner]=originalUnit;q.label.rect=originalRect;
    assert.equal(readOriginalNativeOcrReading(q),null,'a rejected witness must not become current again');negative++;
   }
   // Concurrent calls have the exact same live native owner and scan label.
   const race=fresh(),issued=await Promise.all([observeOriginalNativeOcrReadings(race),observeOriginalNativeOcrReadings(race)]);
   assert.equal(issued.reduce((x,y)=>x+y,0),1);assert.ok(readOriginalNativeOcrReading(race));assert.equal(readOriginalNativeOcrReading(race),null);negative++;
   for(const drift of ['cancel','native-ref']){
    const q=fresh(),oldUnit=section.units[owner];let liveCurrent=true;
    const changedCanvas={...canvas,getContext:()=>({getImageData(x,y,w,h){
     if(drift==='cancel')liveCurrent=false;else section.units[owner]={...oldUnit};
     return canvas.getContext().getImageData(x,y,w,h);
    }})};
    assert.equal(await observeOriginalNativeOcrReadings({...q,canvas:changedCanvas,current:()=>liveCurrent}),0);negative++;
    section.units[owner]=oldUnit;assert.equal(readOriginalNativeOcrReading(q),null);negative++;
   }
   // Only a live one-use reading can replace one prior unresolved row.
   // All unrelated source/target/geometry data is retained exactly. These
   // are synthetic cache sections; the native source text remains exact.
   const name='PDF 第 '+page+' 頁 · 圖片辨識待校（2 段）';
   const makeCache=reading=>{
    const prior={label:name,lines:['Synthetic other source',source,'另有 1 段圖中文字尚未譯出。'],
     result:['其他已核對文字',source,'圖中文字尚未確認；已保留原圖。'],unresolved:[false,true,false],
     imageReview:{images:1,labels:2,uncertain:0,untranslated:1,unplaced:1},review:true,caution:false,labelBoxes:[{i:0,box:[1,2,3,4],figure:[0,0,8,8]}]};
    const next={...prior,lines:prior.lines.slice(0,2),result:[prior.result[0],reading.text],unresolved:[false,false],
     imageReview:{...prior.imageReview,untranslated:0,unplaced:2}};
    const pages=Array.from({length:17},()=>({synthetic:true}));pages[page-1]=prior;return {prior,next,pages};
   };
   for(const mode of ['success','no-match','zero','uncertain','segmented','missing-other','other-target','other-marker','target-marker','already-verified','duplicate','stale','wrong-reading','foreign-callback','post-read-label','post-read-native-ref','post-read-native-graph']){
    const q=fresh();assert.equal(await observeOriginalNativeOcrReadings(q),1);
    const reading=readOriginalNativeOcrReading(q);assert.ok(reading);
    const {prior,next,pages}=makeCache(reading);
    const originalRect=q.label.rect,originalUnit=section.units[owner],originalText=originalUnit.text;
    switch(mode){
     case 'no-match':next.lines[1]='Synthetic different source';break;
     case 'zero':next.imageReview.labels=0;next.lines=[];next.result=[];next.unresolved=[];break;
     case 'uncertain':next.imageReview.uncertain=1;break;
     case 'segmented':next.imageReview.labels=3;next.lines.push('Synthetic fragment');next.result.push('分段');next.unresolved.push(false);break;
     case 'missing-other':next.imageReview.labels=1;next.lines.shift();next.result.shift();next.unresolved.shift();break;
     case 'other-target':next.result[0]='新版本';break;
     case 'other-marker':next.labelBoxes=[{...next.labelBoxes[0],box:[1,2,4,5]}];break;
     case 'target-marker':next.labelBoxes=[...next.labelBoxes,{i:1,box:[1,2,3,4],figure:[0,0,8,8]}];break;
     case 'already-verified':prior.result[1]='已另行核對';prior.unresolved[1]=false;break;
     case 'duplicate':prior.lines[0]=source;next.lines[0]=source;break;
     case 'stale':q.invalidate();break;
     case 'post-read-label':q.label.rect={...originalRect,x:originalRect.x+5};break;
     case 'post-read-native-ref':section.units[owner]={...originalUnit};break;
     case 'post-read-native-graph':originalUnit.text=originalText+' ';break;
    }
    const snapshot=JSON.stringify(prior),refs=pages.slice();
    const options={digest:sha,page,rotation:0,start:18,sections:pages,section:next,reading:mode==='wrong-reading'?{...reading}:reading,current:mode==='foreign-callback'?()=>true:q.current};
    assert.equal(replaceFreshNativeOcrSection(options),mode==='success'?'replaced':'held',mode);
    assert.equal(pages.length,17);assert.ok(pages.every((v,i)=>i===page-1||v===refs[i]));
    if(mode==='success'){assert.equal(pages[page-1],next);assert.equal(next.labelBoxes,prior.labelBoxes);assert.ok(next.result[0]===prior.result[0]);}
    else{assert.equal(pages[page-1],prior);assert.ok(JSON.stringify(prior)===snapshot);negative++;}
    q.label.rect=originalRect;section.units[owner]=originalUnit;originalUnit.text=originalText;
    if(mode!=='wrong-reading'){assert.equal(replaceFreshNativeOcrSection({...options,current:q.current}),'held');negative++;}
   }
   // Mutation during the last synchronous recheck must also hold.
   // Keep the exact callback identity from the original reading, toggling
   // only after read so the earlier source scan's predicate is unchanged.
   for(const mode of ['cache','label','native']){
    const changing=fresh();let cache=null,checks=0,armed=false;
    const oldUnit=section.units[owner],oldText=oldUnit.text,oldRect=changing.label.rect;
    changing.current=()=>{
     if(armed&&++checks===2){
      if(mode==='cache')cache.next.result[0]='changed during recheck';
      if(mode==='label')changing.label.rect={...oldRect,x:oldRect.x+5};
      if(mode==='native')oldUnit.text=oldText+' ';
     }
     return true;
    };
    assert.equal(await observeOriginalNativeOcrReadings(changing),1);
    const reading=readOriginalNativeOcrReading(changing);assert.ok(reading);
    cache=makeCache(reading);const snapshot=JSON.stringify(cache.prior);armed=true;
    const options={digest:sha,page,rotation:0,start:18,sections:cache.pages,section:cache.next,reading,current:changing.current};
    assert.equal(replaceFreshNativeOcrSection(options),'held');assert.equal(cache.pages[page-1],cache.prior);assert.ok(JSON.stringify(cache.prior)===snapshot);negative++;
    oldUnit.text=oldText;changing.label.rect=oldRect;armed=false;cache.next.result[0]=cache.prior.result[0];
    assert.equal(replaceFreshNativeOcrSection(options),'held');negative++;
   }
   positive++;
  }finally{pg.cleanup();}
 }
 }finally{await task.destroy();}
 return {positive,negative,sourceOnly:true,simulatedPixels:true,model:0,paintAuthority:false,liveBrowserVerified:false};
}
