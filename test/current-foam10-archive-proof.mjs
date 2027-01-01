import {createHash} from 'node:crypto';
import {PDFDocument,PDFName,PDFDict,PDFRawStream,decodePDFRawStream}from'pdf-lib';
import {getDocument,VerbosityLevel}from'pdfjs-dist/legacy/build/pdf.mjs';
import reconstructed from '../src/public-reconstructed-body-catalog.json'with{type:'json'};
import packs from '../src/public-draft-result-pack.json'with{type:'json'};
import {readRetainedSearchablePage}from'../src/retained-searchable-archive.mjs';
import {readEarlyBundledDraft,readBundledCompletedVisualFrame,readVerifiedInstalledVisualArchive}from'../src/reviewed-results-pack.mjs';
import {pngPixels,rgbaDiff,verifyExactSearchCarrier}from'./oxs-current-archive-proof.mjs';
const H=x=>createHash('sha256').update(x).digest('hex'),N=PDFName.of,norm=x=>String(x??'').replace(/\s+/gu,'').normalize('NFC');
const need=(ok,msg)=>{if(!ok)throw Error(msg);};
const edition='e0d1ddd1ce70631d6b9eec37859238098472c962a8028444de849a10c5d07acf';
const pins=new Map([[1,'3bd43267b1322fbc0a828c290000a2ff186840ccecfa157c3b17124a5f89d907'],[2,'8f876329e2c29850d2636a2e4d6a68703e797ab7c742484ea9e80dacf81d9749'],[5,'9b57cb61629c859490d1f6078992127ae0721e1c425a38b04297a811190ec6fc'],[7,'68cc005e2d0c5a90a909309817cb179de72d488f56d2b694e44c1851b9148034']]);
export async function readCurrentFo10Archive({sha,bytes,pages,sop=false}){
 const p=packs.find(x=>x.rawSHA===sha);need(sha===edition&&p?.rawBytes===bytes&&pages===7&&p.pages===pages,'exact Fo10 original identity');
 const prior=readEarlyBundledDraft({sha,bytes,recipe:p.recipe}),frames=[],primary=[];
 for(const [page,pin]of pins){
  const q=readRetainedSearchablePage(p,page),body=prior.body[page-1],image=prior.images[page-1],f=await readBundledCompletedVisualFrame(prior,page,{body,image,current:()=>true});
  need(q?.proofSHA===pin&&f?.current()&&readVerifiedInstalledVisualArchive(f,{page,body,image})?.current()&&!f.paintAuthority&&!f.saveAuthority&&!f.automaticStore,'exact Fo10 reviewed source/target current archive proof');
  need(body.lines.length===body.result.length&&!body.unresolved.some(Boolean),'complete current Fo10 body');
  for(const [index,source]of body.lines.entries())primary.push({page,index,sourceSHA:H(source),targetSHA:H(body.result[index])});
  frames.push({f,body,image,q});
 }
 need(primary.length===66&&frames[0].f.graphicRows.length===3&&frames[0].q.record.tiledCoverReview.protected.length===6,'exact Fo10 current source and graphic census');
 const g=reconstructed.find(x=>x.edition===edition&&x.page===7);need(H(JSON.stringify(g))==='7f991c1c3d24665385585668aafaaf96f1d74b1295de1532a9d489b01d86a1dc','exact retained alternate p7 logical reading');
 const supplementalPins=new Map([[2,'dfa6e6290f511b47a72afa28d49acd7150080242c5d1ef3c020be48f7f9f8eff'],[5,'71ca54d2c1ccfa178ec8a34a02bca33daac6b3b2f2e67fe80f1117bb0bcafb3a'],[7,'7f991c1c3d24665385585668aafaaf96f1d74b1295de1532a9d489b01d86a1dc']]);
 const supplemental=sop?[2,5,7].map(page=>{const group=reconstructed.find(x=>x.edition===edition&&x.page===page);need(group&&H(JSON.stringify(group))===supplementalPins.get(page)&&group.members.length===(page===7?2:1),'exact supplemental source-only owner shape');return {page,members:group.members};}):[];
 return {frames,roles:{primary,supplemental,members:primary.length+supplemental.reduce((n,r)=>n+r.members.length,0)},pages};
}
export async function verifyFo10MountedCover(archive,actual){
 const {f,q}=archive.frames[0],old=await pngPixels(f.before,f.width,f.height),target=await pngPixels(f.after,f.width,f.height);
 for(const [side,expected]of [['before',old],['after',target]])need(rgbaDiff(await pngPixels(Buffer.from(actual[side],'base64'),f.width,f.height),expected,f.width)===0,'exact current Fo10 mounted cover '+side);
 for(const o of q.record.tiledCoverReview.protected)need(rgbaDiff(old,target,f.width,o.pixelBox)===0,'protected original source photo/logo/rule');
 return {rows:f.rows.length,protectedRows:6};
}
export async function verifyFo10SavedCover(archive,output){
 const {f}=archive.frames[0],pdf=await PDFDocument.load(output,{updateMetadata:false}),page=pdf.getPage(0),xs=page.node.Resources().lookup(N('XObject'));
 need(pdf.getPageCount()===archive.pages&&xs instanceof PDFDict,'exact Fo10 saved page geometry');
 const images=xs.entries().map(([,r])=>pdf.context.lookup(r)).filter(x=>x instanceof PDFRawStream&&String(x.dict.get(N('Subtype')))==='/Image');need(images.length===1&&xs.keys().length===1,'one exact saved Fo10 visual cover');
 const im=images[0],w=im.dict.lookup(N('Width')).asNumber(),h=im.dict.lookup(N('Height')).asNumber(),rgb=decodePDFRawStream(im).decode(),target=await pngPixels(f.after,f.width,f.height);
 need(w===f.width&&h===f.height&&rgb.length===w*h*3,'saved Fo10 cover image dimensions');
 for(let i=0,j=0;i<target.length;i+=4,j+=3)need(target[i]===rgb[j]&&target[i+1]===rgb[j+1]&&target[i+2]===rgb[j+2]&&target[i+3]===255,'exact Fo10 saved visual RGB');
 const rows=verifyExactSearchCarrier(page,f.rows,1),t=getDocument({data:new Uint8Array(output),verbosity:VerbosityLevel.ERRORS});try{const doc=await t.promise,p=await doc.getPage(1),joint=norm((await p.getTextContent()).items.map(x=>x.str??'').join(' '));need(f.rows.every(r=>joint.includes(norm(r.translation))),'independently reopened Fo10 complete body and graphic targets');p.cleanup();}finally{await t.destroy();}
 return {rows,protectedRows:6};
}
