// Independent candidate-only probe, invoked after the unchanged mandatory
// six-owner fit gate with real CI CJK fonts. It does not enter the app
// worker/host path, change the old protected neighbor or grant placement.
import {createHash} from 'node:crypto';
import {PDFDocument,PDFName,PDFRef,PDFDict,PDFRawStream} from 'pdf-lib';
import {extractNativePdfPageText} from '../src/native-page-text.mjs';
import {renderText,parseGlossary} from '../src/core.mjs';
import {defaultTerms} from '../src/glossary.mjs';
import {maintenanceContext} from '../src/translation-quality.mjs';
import {nativeDisplayFrame,artworkLiteralsMatch} from '../src/native-artwork-source.mjs';
import {pdfFontTraits,pdfVectorMarks} from '../src/pdf-style.mjs';
import {prepareTelSeventhOwnerOmission} from '../src/pdf-native-scoped-omission.mjs';
import {paintDisplayNativeCjkCandidate,appendDisplayScopedPageCarriers} from '../src/pdf-native-chinese-carrier.mjs';
import {sameTelOriginalResourceSubset} from '../src/pdf-native-resource-witness.mjs';
import {isVerifiedTelComposite,telCompositeEdition,telCompositeScopes,telCompositeProtectedNeighbor,exactTelCompositeFit} from '../src/public-tel-composite.mjs';
const H=x=>createHash('sha256').update(x).digest('hex'),J=x=>H(JSON.stringify(x)),N=PDFName.of;
const sourceHash='05835ccb253f5efd06b65dbe4955b4976a2bb40d942e6653700062b56bf5dc13',targetHash='7b494f9b0023807580a83ef87aaacd4a666bc18b882cbff91698393f1bec0fdc';
const whiteSHA='134672a201451110470f040ce68b734228d1410688e981707e6bce2ee299a0e6';
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b),flat=x=>x.normalize('NFC').replace(/\s/gu,'');
const scopes=[...telCompositeScopes,telCompositeProtectedNeighbor];
const painterStages=new Set(['visible-source-font-probe','visible-fit-floor','visible-ink-boundary','visible-ink-density','visible-encoding','visible-tel-fit-scope','visible-tel-member-admission','visible-tel-output-size','visible-tel-painter-exception']);
const stageValue=x=>painterStages.has(x)?x:'other-held';
export function exactSeventhDelta(before,after,ranges){
 if(!before||!after||before.width!==after.width||before.height!==after.height||before.pixels.length!==after.pixels.length||before.pixels.length!==before.width*before.height*4||!ranges.length)return null;
 const {width,height}=before,counts=ranges.map(()=>0);
 if(ranges.some(([l,t,r,b])=>![l,t,r,b].every(Number.isSafeInteger)||l<0||t<0||r>width||b>height||l>=r||t>=b))return null;
 for(let i=0;i<before.pixels.length;i+=4){
  if([0,1,2,3].every(j=>before.pixels[i+j]===after.pixels[i+j]))continue;
  const x=i/4%width,y=Math.floor(i/4/width),owners=ranges.flatMap(([l,t,r,b],j)=>x>=l&&x<r&&y>=t&&y<b?[j]:[]);
  if(owners.length!==1)return null;
  counts[owners[0]]++;
 }
 return counts.every(n=>n>0)?counts:null;
}
const rects=(vp,boxes)=>boxes.map(([l,b,r,t])=>{const [x,y]=vp.convertToViewportPoint(l,t),[X,Y]=vp.convertToViewportPoint(r,b);return [Math.floor(x),Math.floor(y),Math.ceil(X),Math.ceil(Y)];});
const samePixels=(a,b)=>a.width===b.width&&a.height===b.height&&a.pixels.every((v,i)=>v===b.pixels[i]);
async function reopened(open,bytes,createCanvas,scales,OPS){
 const task=open(new Uint8Array(bytes));try{
  const doc=await task.promise,page=await doc.getPage(1),raw=await page.getTextContent(),list=await page.getOperatorList(),white=pdfVectorMarks(list,OPS).find(x=>x.pathIndex===3);
  if(doc.numPages!==7||page.rotate!==0||!same(page.view,[0,0,612,792])||white?.ink!=='#ffffff'||!same(white.box,[0,0,612,792])||J(list.argsArray[3])!==whiteSHA)return null;
  const frames=[];for(const scale of scales){
   const vp=page.getViewport({scale}),width=Math.ceil(vp.width),height=Math.ceil(vp.height),canvas=createCanvas(width,height);
   try{await page.render({canvas,viewport:vp,background:'white'}).promise;const ctx=canvas.getContext('2d',{willReadFrequently:true});frames.push({width,height,pixels:new Uint8ClampedArray(ctx.getImageData(0,0,width,height).data),ranges:rects(vp,scopes)});}
   finally{canvas.width=canvas.height=1;}
  }
  return {items:raw.items.filter(i=>typeof i.str==='string'&&i.str.trim()).map(i=>[i.str,i.transform,i.width,i.height]),frames};
 }finally{await task.destroy();}
}
async function exactAliases(bytes,phase){
 const doc=await PDFDocument.load(bytes,{updateMetadata:false,throwOnInvalidObject:true});
 if(!await sameTelOriginalResourceSubset(doc,1,'host-final'))return false;
 const resources=doc.getPage(0).node.Resources(),seen=new Set();
 for(const [table,original] of [['XObject',['/Im0','/Im1','/Im2']],['Font',['/C2_0','/C2_1','/TT0']],['ExtGState',['/GS0','/GS1']]]){
  const dict=resources.lookup(N(table)),extras=dict.keys().filter(k=>!original.includes(String(k))),expected=table==='XObject'||phase==='carrier'?7:0;
  if(extras.length!==expected)return false;
  for(const key of extras){const ref=dict.get(key),value=dict.lookup(key),name=String(key);
   if(!(ref instanceof PDFRef)||seen.has(String(ref)))return false;seen.add(String(ref));
   if(table==='XObject'&&(!/^\/Image-\d+$/u.test(name)||!(value instanceof PDFRawStream)||String(value.dict.get(N('Subtype')))!=='/Image'||String(value.dict.get(N('Type')))!=='/XObject'))return false;
   if(table==='Font'&&(!/^\/LocalDisplayCjkText[0-6]$/u.test(name)||!(value instanceof PDFDict)||String(value.get(N('Type')))!=='/Font'||String(value.get(N('Subtype')))!=='/Type3'))return false;
   if(table==='ExtGState'&&(!/^\/LocalDisplayCjkAlpha[0-6]$/u.test(name)||!(value instanceof PDFDict)||String(value.get(N('Type')))!=='/ExtGState'||String(value.get(N('CA')))!=='0'||String(value.get(N('ca')))!=='0'))return false;
  }
 }
 return true;
}
function carrierMatch(items,rows){
 for(const [i,row] of rows.entries()){
  const [l,b,r,t]=scopes[i],found=items.filter(x=>x[1][4]>=l-.2&&x[1][4]<=r+.2&&x[1][5]>=b-.2&&x[1][5]<=t+.2);
  if(H(flat(found.map(x=>x[0]).join('')))!==H(flat(row.localized))||found.some(x=>H(x[0])===H(row.original)))return false;
 }
 return true;
}
export async function diagnoseTelSeventhPainter({source,worker,sixCandidate,open,OPS,createCanvas}){
 let phase='source-admission',lastPainter='not-dispatched';
 const hold=()=>({state:'held',phase,painterStage:lastPainter,sourceOnly:false,visualWorkerCandidate:false,ordinarySopSave:false,placementAuthority:false});
 try{
  if(H(source)!==telCompositeEdition||!isVerifiedTelComposite(worker,{sourceSha:telCompositeEdition,pageNumber:1})||!same(sixCandidate?.binding?.scopes,telCompositeScopes)||!exactTelCompositeFit(sixCandidate.binding.telFit))return hold();
  let seventh;const task=open(source.slice());
  try{
   const page=await (await task.promise).getPage(1),raw=await page.getTextContent(),list=await page.getOperatorList(),{section}=await extractNativePdfPageText({pg:page,p:1,view:page.getViewport({scale:1}),raw,OPS}),unit=section.units[14],lines=section.units.map(u=>u.orig);
   if(H(unit.orig)!==sourceHash||unit.boxes.length!==1)return hold();
   let calls=0;const reading=await renderText(unit.orig,parseGlossary(defaultTerms('fab')),()=>{calls++;throw Error('no model');},{nativePageLines:lines,sourcePage:1,documentDigest:telCompositeEdition,maintenanceContext:maintenanceContext(lines),documentMaintenanceContext:true});
   if(calls||H(reading.text)!==targetHash||!reading.verifiedProcedure||!artworkLiteralsMatch(unit.orig,reading.text))return hold();
   const frame=nativeDisplayFrame({source:unit.orig,target:reading.text,box:unit.boxes[0],items:raw.items,list,ops:OPS,viewport:page.getViewport({scale:2}),rotation:0});
   const item=raw.items.filter(r=>r.str===unit.orig);if(!frame||!same(frame.frame.group??[frame.frame.only],[409,411,413])||frame.ink!=='#2c2e35'||item.length!==1)return hold();
   seventh={kind:'display',original:unit.orig,localized:reading.text,box:telCompositeProtectedNeighbor,placement:{x:item[0].transform[4],y:item[0].transform[5],size:item[0].height},ink:frame.ink,traits:pdfFontTraits(page.commonObjs.get(frame.font)),createCanvas};
  }finally{await task.destroy();}
  const six=worker.boxes.map((m,i)=>({kind:'display',original:m.original,localized:m.localized,box:telCompositeScopes[i],placement:{x:m.box.x,y:m.box.y,size:m.box.h},ink:m.ink,traits:m.traits,createCanvas}));
  const rows=[...six,seventh];
  phase='seventh-source-omission';
  const omission=await prepareTelSeventhOwnerOmission({source,sourceSha:telCompositeEdition,pageNumber:1,displayRotation:0,targets:rows.map(r=>({original:r.original,scope:r.box.slice()})),seventhTarget:seventh.localized,open,OPS});
  if(!omission||omission.binding.operators!==13||omission.binding.paintAuthority!==false)return hold();
  phase='six-existing-optical-paint';
  const sixPaint=await paintDisplayNativeCjkCandidate({omissionPdf:omission.bytes,omissionSha:omission.binding.sha,pageNumber:1,displayRotation:0,rows:six,telCompositeTarget:worker,onStage:s=>{lastPainter=stageValue(s);}});
  if(!sixPaint||!exactTelCompositeFit(sixPaint.rows.map(r=>r.telFit))||!same(sixPaint.rows.map(r=>r.telFit),sixCandidate.binding.telFit))return hold();
  phase='seventh-ordinary-fit';lastPainter='not-dispatched';
  // No TEL width-factor exception for the seventh. Use the ordinary
  // authored owner and its physical bounds/clipping, not a font-size floor.
  const painted=await paintDisplayNativeCjkCandidate({omissionPdf:sixPaint.visiblePdf,omissionSha:H(sixPaint.visiblePdf),pageNumber:1,displayRotation:0,rows:[seventh],onStage:s=>{lastPainter=stageValue(s);}});
  if(!painted||painted.rows.length!==1||!Number.isFinite(painted.rows[0].placement.size)||painted.rows[0].placement.size<=0||painted.rows[0].telFit!==undefined)return hold();
  phase='seven-visible-aliases';if(!await exactAliases(painted.visiblePdf,'visible'))return hold();
  phase='seven-search-carriers';
  const final=await appendDisplayScopedPageCarriers({visiblePdf:painted.visiblePdf,visibleSha:H(painted.visiblePdf),pageNumber:1,displayRotation:0,rows:[...sixPaint.rows,...painted.rows]});
  if(!final||!await exactAliases(final,'carrier'))return hold();
  phase='independent-reopen';
  const scales=[1,1.5],a=await reopened(open,source,createCanvas,scales,OPS),b=await reopened(open,omission.bytes,createCanvas,scales,OPS),
   v=await reopened(open,painted.visiblePdf,createCanvas,scales,OPS),f=await reopened(open,final,createCanvas,scales,OPS),base=await reopened(open,sixCandidate.bytes,createCanvas,scales,OPS);
  if(!a||!b||!v||!f||!base||!same(b.items,v.items)||!carrierMatch(f.items,rows))return hold();
  let cursor=0;const additions=[];for(const item of f.items){if(cursor<b.items.length&&same(item,b.items[cursor]))cursor++;else additions.push(item);}
  if(cursor!==b.items.length||additions.length!==7)return hold();
  phase='seventh-exterior-and-six-pixels';
  const changes=[];for(const [i,scale] of scales.entries()){
   const removed=exactSeventhDelta(a.frames[i],b.frames[i],a.frames[i].ranges),written=exactSeventhDelta(b.frames[i],v.frames[i],a.frames[i].ranges),
    finalDelta=exactSeventhDelta(a.frames[i],f.frames[i],a.frames[i].ranges),onlySeventh=exactSeventhDelta(base.frames[i],f.frames[i],[a.frames[i].ranges[6]]);
   if(!removed||!written||!finalDelta||!onlySeventh||!samePixels(v.frames[i],f.frames[i]))return hold();
   changes.push({scale,removed,written,finalDelta,onlySeventh});
  }
  return {state:'candidate-proved',phase:'complete',groups:7,points:painted.rows[0].placement.size,changes,whiteBackgroundPreserved:true,oldSixPixelsUnchanged:true,visualWorkerCandidate:true,ordinarySopSave:false,placementAuthority:false};
 }catch{return hold();}
}
