// Exact ordinary OXS retained-frame acceptance. No native/SOP authority.
import {createHash} from 'node:crypto';
import {PDFDocument,PDFName,PDFDict,PDFRawStream,decodePDFRawStream} from 'pdf-lib';
import {createCanvas,loadImage} from '@napi-rs/canvas';
import {getDocument,VerbosityLevel} from 'pdfjs-dist/legacy/build/pdf.mjs';
import packs from '../src/public-draft-result-pack.json' with {type:'json'};
import {readEarlyBundledDraft,readBundledCompletedVisualFrame} from '../src/reviewed-results-pack.mjs';
import {readRetainedOxsCombinedPage} from '../src/retained-oxs-combined-archive.mjs';
import {publicCompositedSourceGroups} from '../src/public-composited-source-claims.mjs';
const H=x=>createHash('sha256').update(x).digest('hex'),N=PDFName.of;
const norm=x=>String(x??'').replace(/\s+/gu,'').normalize('NFC');
const need=(ok,code,details={})=>{if(!ok){const e=Error(code);e.archiveFailure={code,...details};throw e;}};
const edition='74e5101041acbe79c79ffbb571f20b04756fec4f42e5b6223520d47c49321e03';
export function oxsOrdinaryArchiveLane(lane,sha,{authenticatedSop=false}={}){return sha===edition&&(lane==='raster-oxs-ordinary'||lane==='raster-oxs-sop'&&authenticatedSop===true);}
export async function readCurrentOxsArchive({sha,bytes,pages}){
 const pack=packs.find(p=>p.rawSHA===sha);need(sha===edition&&pack?.rawBytes===bytes&&pages===7,'exact OXS source identity');const r=readEarlyBundledDraft({sha,bytes,recipe:pack.recipe});
 need(r?.completedFramePages.join(',')==='1,2,3,4,5,6,7','all seven current OXS archives');const frames=[];
 for(let page=1;page<=7;page++){const q=readRetainedOxsCombinedPage(pack,page),f=await readBundledCompletedVisualFrame(r,page,{current:()=>true});need(q&&f?.current()&&f.saveAuthority===false&&f.paintAuthority===false&&f.automaticStore===false&&f.saveVerified===false&&f.searchable===true&&H(f.before)===q.record.beforeSHA&&H(f.after)===q.record.combinedSHA,'authenticated OXS source/target/frame',{page});frames.push({f,q});}
 need(frames.reduce((n,{f})=>n+f.rows.length,0)===92&&frames.reduce((n,{f})=>n+f.bodyRows.length,0)===73,'exact OXS search totals');
 need(frames[2].q.images.result.filter(t=>H(t)==='fdfdfc7361f8bb19b732ab4f8bc76ca2f07b957591e65e596c2e50f66459f37c').length===1,'current revised safety note');
 return {frames,body:r.body,images:r.images};
}
// The independently source-qualified composited label and retained archive
// differ only in whether the original printed words are appended or the
// Chinese wording is explicitly introduced as the original label. Both
// preserve the full energy-isolation status. This never changes the physical
// frame or the independent searchable-PDF verification below.
function sameOxsArchiveReading(source,actual,expected,kind,page){
 if(actual===expected)return true;
 if(kind!=='image'||typeof actual!=='string'||typeof expected!=='string')return false;
 const claims=publicCompositedSourceGroups.filter(g=>g.edition===edition&&g.page===page).flatMap(g=>g.claims).filter(c=>c.source===source&&c.sourceSHA===H(source)&&c.targetSHA===H(c.target));
 if(claims.length!==1||actual!==claims[0].target)return false;
 const suffix='（'+source+'）';
 return actual.endsWith(suffix)&&expected==='原標籤：'+actual.slice(0,-suffix.length);
}
export function verifyOxsArchivePairs(actual,expected,kind){
 need(Object.keys(actual).length===expected.length,'exact archive reading page count',{kind,actual:Object.keys(actual).length,expected:expected.length});let count=0;
 for(const [i,r] of expected.entries()){const a=actual[i+1];need(a?.source.length===r.lines.length&&a?.target.length===r.result.length,'exact archive pair shape',{kind,page:i+1,expectedSourceCount:r.lines.length,expectedTargetCount:r.result.length,actualSourceCount:a?.source?.length??null,actualTargetCount:a?.target?.length??null,missingSources:r.lines.filter(s=>!a?.source?.includes(s)).map(H),extraSources:(a?.source??[]).filter(s=>!r.lines.includes(s)).map(H)});for(let j=0;j<r.lines.length;j++){need(a.source[j]===r.lines[j]&&sameOxsArchiveReading(a.source[j],a.target[j],r.result[j],kind,i+1),'exact archive current reading',{kind,page:i+1,index:j,expectedSourceSHA:H(r.lines[j]),actualSourceSHA:H(a.source[j]??''),expectedTargetSHA:H(r.result[j]),actualTargetSHA:H(a.target[j]??'')});count++;}}
 return count;
}
export async function pngPixels(bytes,w,h){const image=await loadImage(bytes);need(image.width===w&&image.height===h,'exact PNG dimensions');const canvas=createCanvas(w,h),g=canvas.getContext('2d');g.drawImage(image,0,0);return g.getImageData(0,0,w,h).data;}
export function rgbaDiff(a,b,w,rect=[0,0,w,a.length/(4*w)]){need(a.length===b.length&&a.length%(4*w)===0,'RGBA size');let changed=0;for(let y=rect[1];y<rect[3];y++)for(let x=rect[0];x<rect[2];x++){const i=4*(y*w+x);if(a[i]!==b[i]||a[i+1]!==b[i+1]||a[i+2]!==b[i+2]||a[i+3]!==b[i+3])changed++;}return changed;}
export async function verifyOxsMountedFrame(archive,actual,page=3){const {f,q}=archive.frames[page-1];let protectedRows=0;const original=await pngPixels(f.before,f.width,f.height),target=await pngPixels(f.after,f.width,f.height);
 for(const [side,v] of [['before',original],['after',target]]){const a=await pngPixels(Buffer.from(actual[side],'base64'),f.width,f.height),changed=rgbaDiff(a,v,f.width);need(changed===0,'actual archived mounted PNG changed',{page,side,changed});}
 for(const photo of q.record.photos){need(rgbaDiff(original,target,f.width,photo.interiorPixelBox)===0,'protected photo changed',{page});protectedRows++;}
 return {protectedRows,rows:f.rows.length};
}
const decoded=s=>Buffer.from(decodePDFRawStream(s).decode()).toString('ascii');
export function verifyExactSearchCarrier(page,rows,ordinal){
 const fonts=page.node.Resources().lookup(N('Font')),contents=page.node.Contents();
 need(fonts instanceof PDFDict&&contents?.size()===2,'visual-only page resource shape',{page:ordinal});
 const primary=decoded(contents.lookup(0)),commands=decoded(contents.lookup(1)).trim().split('\n');
 need(!/\b(?:BT|Tj|TJ|Tr)\b/u.test(primary),'unexpected original/native text stream',{page:ordinal});
 const expected=rows.flatMap(r=>{const letters=[...r.translation.replace(/[\r\n\t]+/gu,' ')],parts=[];for(let i=0;i<letters.length;i+=120)parts.push(letters.slice(i,i+120).join(''));return parts;});
 need(commands.length===expected.length&&fonts.keys().length===expected.length,'exact search segment count',{page:ordinal,expected:expected.length,actual:commands.length});
 for(const [i,line] of commands.entries()){
  const m=/^q BT \/(VisualDraftSearch\d+) ([\d.]+) Tf ([\d.]+) Tz 3 Tr (?:-?[\d.]+ ){5}-?[\d.]+ Tm <([A-F0-9]+)> Tj ET Q$/u.exec(line);
  need(m&&m[1]==='VisualDraftSearch'+i,'invisible isolated search command',{page:ordinal,index:i});
  const [,id,,,encoded]=m,font=fonts.lookup(N(id)),cmap=font?.lookup(N('ToUnicode')),procs=font?.lookup(N('CharProcs'));
  need(font instanceof PDFDict&&String(font.get(N('Subtype')))==='/Type3'&&cmap instanceof PDFRawStream&&procs instanceof PDFDict&&procs.keys().length>0,'blank searchable Type3 font',{page:ordinal,index:i});
  for(const name of procs.keys())need(decoded(procs.lookup(name)).trim()==='1000 0 0 0 1000 1000 d1','nonblank searchable glyph carrier',{page:ordinal,index:i});
  const map=new Map([...decoded(cmap).matchAll(/^<([0-9A-F]{2})> <((?:[0-9A-F]{4})+)>$/gmu)].map(x=>[x[1],String.fromCharCode(...x[2].match(/.{4}/gu).map(v=>parseInt(v,16)))]));
  const actual=encoded.match(/.{2}/gu)?.map(k=>map.get(k)).join('');
  need(actual===expected[i],'exact ordered searchable target',{page:ordinal,index:i,expectedTargetSHA:H(expected[i]),actualTargetSHA:H(actual??'')});
 }
 return rows.length;
}

export async function verifyOxsArchiveOutput(archive,output){
 const pdf=await PDFDocument.load(output,{updateMetadata:false});need(pdf.getPageCount()===7&&pdf.getTitle()?.includes('視覺草稿')&&pdf.getSubject()?.includes('非原生'),'explicit seven-page visual draft');
 const task=getDocument({data:new Uint8Array(output),verbosity:VerbosityLevel.ERRORS});
 let rows=0,protectedRows=0;
 try{const doc=await task.promise;need(doc.numPages===7,'independent seven page count');
  for(const {f,q} of archive.frames){const page=f.page,p=pdf.getPage(page-1),size=p.getSize(),xs=p.node.Resources().lookup(N('XObject'));need(size.width===612&&size.height===792&&p.getRotation().angle===0&&xs instanceof PDFDict,'exact output geometry',{page});
   const media=p.getMediaBox(),crop=p.getCropBox(),primary=p.node.Contents()?.lookup(0);
   need(media.x===0&&media.y===0&&crop.x===0&&crop.y===0&&media.width===size.width&&media.height===size.height&&crop.width===size.width&&crop.height===size.height&&primary instanceof PDFRawStream&&decoded(primary).trim()===['q','1 0 0 1 0 0 cm','1 0 0 1 0 0 cm',size.width+' 0 0 '+size.height+' 0 0 cm','1 0 0 1 0 0 cm',String(xs.keys()[0])+' Do','Q'].join('\n'),'exact OXS visible drawing/geometry and no foreign paint',{page});
   const images=xs.entries().map(([,r])=>pdf.context.lookup(r)).filter(x=>x instanceof PDFRawStream&&String(x.dict.get(N('Subtype')))==='/Image');need(images.length===1&&xs.keys().length===1,'one exact retained visible image',{page});
   const im=images[0],w=im.dict.lookup(N('Width')).asNumber(),h=im.dict.lookup(N('Height')).asNumber(),rgb=decodePDFRawStream(im).decode();
   need(w===f.width&&h===f.height&&rgb.length===w*h*3,'exact embedded RGB geometry',{page});
   const a=await pngPixels(f.after,w,h),old=await pngPixels(f.before,w,h);let changed=0;for(let i=0,j=0;i<a.length;i+=4,j+=3)if(a[i]!==rgb[j]||a[i+1]!==rgb[j+1]||a[i+2]!==rgb[j+2]||a[i+3]!==255)changed++;
   need(changed===0,'download RGB differs from verified archive',{page,changed});
   for(const photo of q.record.photos){need(rgbaDiff(old,a,w,photo.interiorPixelBox)===0,'unchanged exact source photo',{page});protectedRows++;}
   rows+=verifyExactSearchCarrier(p,f.rows,page);
   const reopened=await doc.getPage(page),items=(await reopened.getTextContent()).items.map(x=>x.str??''),joint=norm(items.join(' '));need(f.rows.every(r=>joint.includes(norm(r.translation))),'independent PDF.js missing current searchable target',{page});
   need(!f.rows.some(r=>norm(r.source)!==norm(r.translation)&&norm(r.source).length>=10&&joint.includes(norm(r.source))),'old replaced source searchable',{page});reopened.cleanup();
  }
 }finally{await task.destroy();}
 need(rows===92&&protectedRows===36,'all output search/photograph rows',{rows,protectedRows});return {rows,protectedRows,pages:7};
}
