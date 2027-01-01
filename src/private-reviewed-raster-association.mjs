const hex=/^[a-f0-9]{64}$/u;
const rect=a=>Array.isArray(a)&&a.length===4&&a.every(v=>typeof v==='number'&&Number.isFinite(v)&&Math.abs(v)<=16384)&&a[0]<a[2]&&a[1]<a[3];
const required=['version','state','role','edition','page','rotation','unitSha','approvalSha','box','figure'];
const optional=['inwardPad','glyphInk','rasterGroup','rasterGroupSignature','cropSha','cropWitnesses','wordmarkLines','embeddedOwner'];
const owned=(a,k)=>Object.hasOwn(a,k);
export function reviewedRasterAssociation(value,scope){
 if(!value||Object.keys(value).some(k=>!required.includes(k)&&!optional.includes(k))||!required.every(k=>owned(value,k)))return null;
 const {version,state,role,edition,page,rotation,unitSha,approvalSha,cropSha,cropWitnesses,box,figure,inwardPad,glyphInk,rasterGroup,rasterGroupSignature,wordmarkLines,embeddedOwner}=value;
 if(version!==1||state!=='owner-approved'||role!=='rotated-raster'||
  ![edition,unitSha,approvalSha].every(x=>typeof x==='string'&&hex.test(x))||
  (embeddedOwner?cropSha!==undefined||cropWitnesses!==undefined:(cropSha===undefined)===(cropWitnesses===undefined))||cropSha!==undefined&&(typeof cropSha!=='string'||!hex.test(cropSha))||
  cropWitnesses!==undefined&&!reviewedRasterWitnesses(cropWitnesses)||
  !Number.isInteger(page)||page<1||page>400||![90,180,270].includes(rotation)||!rect(box)||!rect(figure)||
  (scope!=='fab:document-'+edition&&scope!=='litho:document-'+edition)||
  inwardPad!==undefined&&(!Array.isArray(inwardPad)||inwardPad.length!==4||inwardPad.some(x=>!Number.isFinite(x)||x<.5||x>2.4))||
  glyphInk!==undefined&&(!Array.isArray(glyphInk)||glyphInk.length!==3||glyphInk.some(x=>!Number.isInteger(x)||x<0||x>255))||
  embeddedOwner!==undefined&&(!reviewedEmbeddedOwner(embeddedOwner)||!wordmarkLines||rasterGroup!==undefined)||
  wordmarkLines!==undefined&&(!wordmarkLineShape(wordmarkLines)||!glyphInk||!rasterGroup&&!embeddedOwner)||
  Boolean(rasterGroup)!==Boolean(rasterGroupSignature)||rasterGroup!==undefined&&(!Array.isArray(rasterGroup)||
   rasterGroup.length<(wordmarkLines?1:2)||rasterGroup.length>8||rasterGroup.some((x,i)=>!Number.isSafeInteger(x)||x<0||i>0&&x<=rasterGroup[i-1])||
   typeof rasterGroupSignature!=='string'||!hex.test(rasterGroupSignature)))return null;
 return {...value,box:box.slice(),figure:figure.slice(),...(inwardPad?{inwardPad:inwardPad.slice()}:{}),
  ...(embeddedOwner?{embeddedOwner:reviewedEmbeddedOwner(embeddedOwner)}:{}),...(wordmarkLines?{wordmarkLines:wordmarkLines.slice()}:{}),...(glyphInk?{glyphInk:glyphInk.slice()}:{}),...(rasterGroup?{rasterGroup:rasterGroup.slice()}:{}),
  ...(cropWitnesses?{cropWitnesses:reviewedRasterWitnesses(cropWitnesses)}:{})};
}
export function reviewedRasterWitnesses(rows){
 if(!Array.isArray(rows)||rows.length<1||rows.length>8||rows.some(w=>!w||Object.keys(w).length!==3||
  typeof w.pdfjs!=='string'||!/^\d{1,3}\.\d{1,3}\.\d{1,5}$/u.test(w.pdfjs)||
  !['browser-canvas','node-canvas'].includes(w.canvas)||typeof w.cropSha!=='string'||!hex.test(w.cropSha)))return null;
 const keys=rows.map(q=>[q.pdfjs,q.canvas,q.cropSha].join(':'));
 return new Set(keys).size===keys.length?rows.map(q=>({pdfjs:q.pdfjs,canvas:q.canvas,cropSha:q.cropSha})):null;
}
export function validCurrentRasterWitness({pdfjs,canvas,cropHash},legacy,witnesses){
 return legacy!==undefined?legacy===cropHash:reviewedRasterWitnesses(witnesses)?.some(x=>
  x.pdfjs===pdfjs&&x.canvas===canvas&&x.cropSha===cropHash)===true;
}
export function reviewedEmbeddedOwner(value){
 if(!value||Object.keys(value).sort().join()!=='digest,height,matrix,width'||!hex.test(value.digest??'')||
  ![value.width,value.height].every(x=>Number.isSafeInteger(x)&&x>0)||!Number.isSafeInteger(value.width*value.height*4)||
  value.matrix?.length!==6||!value.matrix.every(x=>Number.isFinite(x)&&Math.abs(x)<=16384))return null;
 const [a,b,c,d]=value.matrix,axis=(x,y)=>(Math.abs(x)<1e-7)!==(Math.abs(y)<1e-7);
 return axis(a,b)&&axis(c,d)&&a*d-b*c>1e-7?{...value,matrix:value.matrix.slice()}:null;
}
const wordmarkLineShape=rows=>Array.isArray(rows)&&rows.length===2&&rows.every(x=>typeof x==='string'&&x.length>=1&&x.length<=20&&/^[\p{Script=Han}\dA-Za-z]+$/u.test(x))&&rows.every(x=>/\p{Script=Han}/u.test(x));
export const reviewedWordmarkLines=(rows,translation)=>wordmarkLineShape(rows)&&rows.join('')===translation?rows.slice():null;
const digest=async s=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s))),x=>x.toString(16).padStart(2,'0')).join('');
export const validReviewedRasterWords=(source,translation)=>
 typeof source==='string'&&/^[\p{L}\d*＊][^\r\n]{1,84}$/u.test(source)&&
 typeof translation==='string'&&/^[^\r\n]{1,70}$/u.test(translation)&&/\p{Script=Han}/u.test(translation);
export async function resolveReviewedRasterPage(entries,doc,page){
 if(!Array.isArray(entries)||entries.length>500||typeof doc?.prepareReviewedRotatedRasterSlot!=='function'||
  !hex.test(doc.fileDigest??'')||!Number.isSafeInteger(page)||!doc.sections?.[page-1]||!globalThis.crypto?.subtle)return null;
 const accepted=[];
 for(const row of entries){
  if(row?.association?.role!=='rotated-raster'||row.association.page!==page||row.association.edition!==doc.fileDigest)continue;
  const a=reviewedRasterAssociation(row.association,row.scope);
  if(!a||a.wordmarkLines&&!reviewedWordmarkLines(a.wordmarkLines,row.translation)||!validReviewedRasterWords(row.source,row.translation)||await digest(row.source)!==a.unitSha||a.rotation!==doc.sections[page-1].view?.rotation)continue;
  const p=await doc.prepareReviewedRotatedRasterSlot({sourceSha:a.edition,page,rotation:a.rotation,source:row.source,translation:row.translation,
   cropSha:a.cropSha,cropWitnesses:a.cropWitnesses,box:a.box,figure:a.figure,inwardPad:a.inwardPad,glyphInk:a.glyphInk,rasterGroup:a.rasterGroup,rasterGroupSignature:a.rasterGroupSignature,wordmarkLines:a.wordmarkLines,embeddedOwner:a.embeddedOwner}).catch(()=>null);
  if(p)accepted.push(p);
  if(accepted.length===12)break;
 }
 if(!accepted.length)return null;
 return {label:'PDF 第 '+page+' 頁 · 圖片辨識待校（'+accepted.length+' 段）',
  lines:accepted.map(x=>x.source),result:accepted.map(x=>x.translation),
  labelBoxes:accepted.map((x,i)=>({i,box:x.box,figure:x.figure})),review:true,caution:false};
}
export function combineReviewedRasterNotes(prior,reviewed){
 if(!reviewed)return prior;
 if(!prior)return reviewed;
 const kept=(prior.labelBoxes??[]).filter(o=>!reviewed.labelBoxes.some(v=>v.box.every((x,j)=>Math.abs(x-o.box[j])<.5)));
 return {...prior,lines:[...reviewed.lines,...prior.lines],result:[...reviewed.result,...prior.result],
  labelBoxes:[...reviewed.labelBoxes,...kept.map(o=>({...o,i:o.i+reviewed.lines.length}))].slice(0,24)};
}
