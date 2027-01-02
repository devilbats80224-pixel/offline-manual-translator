// Compact, original-source-only disposition used with or without historical
// archive catalogues. No prior target frame, OCR text, or body translation.
import p3 from './current-fo13-p3-original-photo-source.json' with {type:'json'};
import p5 from './fo13-partial-original-photo-source.json' with {type:'json'};
import {boundedSourceSHA256 as sha} from './bounded-source-sha.mjs';
import {verifiedCanonicalPublicSourceOrigin} from './verified-public-query.mjs';
const h=x=>sha(JSON.stringify(x)),same=(a,b,eps)=>Array.isArray(a)&&Array.isArray(b)&&a.length===b.length&&a.every((n,i)=>Number.isFinite(n)&&Number.isFinite(b[i])&&Math.abs(n-b[i])<=eps);
const p3Pin='56c57ed9fd0e8c8be623cb3279f8e20650ab9b89addad18c9efa8db05631aa4a',p5Pin='32564bb8cc6da0a82afedaf12a97f23d763a6222004667fd04864a4c31cb80a9';
export function readCompactFo13P3OriginalPhotoSource(edition,page){
 if(edition!==p3.edition||page!==p3.page||h(p3)!==p3Pin)return null;
 return Object.freeze({geometry:structuredClone(p3.geometry),sourceRowsSHA:p3.sourceRowsSHA,sourceRowsCount:p3.sourceRowsCount,owners:structuredClone(p3.owners),sourceOnly:true,automaticStore:false,paintAuthority:false,saveAuthority:false});
}
export function readCompactFo13PartialPhotoSource({doc,page,bytes,inventory,current}={}){
 try{
  if(doc?.fileDigest!==p5.edition||page!==p5.page||bytes!==p5.sourceBytes||typeof current!=='function'||!current()||h(p5)!==p5Pin||!verifiedCanonicalPublicSourceOrigin(p5.edition,bytes,p5.pageCount))return null;
  const sections=doc.sections,native=sections?.[page-1],raster=doc.rasterAt?.(page),named=doc.originalNamedRasterOwnersAt?.(page);
  if(sections?.length!==p5.pageCount||native?.p!==page||native.view?.rotation!==0||doc.graphicInventoryAt?.(page)!==inventory||inventory?.unboundRaster!==false||inventory.rasterCount!==p5.owners.length||!Array.isArray(raster)||raster.length!==p5.owners.length||!Array.isArray(named)||named.length!==p5.owners.length)return null;
  const roster=()=>{const usedRaster=new Set(),usedNamed=new Set();for(const o of p5.owners){
   const ri=raster.findIndex((b,i)=>!usedRaster.has(i)&&same(b,o.box,.0001)),ni=named.findIndex((n,i)=>!usedNamed.has(i)&&n.operatorIndex===o.operatorIndex&&n.width===o.width&&n.height===o.height&&same(n.anchor,o.box,.0001)&&same(n.matrix,o.matrix,1e-7));
   if(ri<0||ni<0)return false;usedRaster.add(ri);usedNamed.add(ni);
  }return true;};
  if(!roster())return null;
  const owners=Object.freeze(p5.owners.map(o=>Object.freeze({...o,box:Object.freeze(o.box.slice()),matrix:Object.freeze(o.matrix.slice())}))),stamp=JSON.stringify([inventory,named,raster,native.view]);let valid=true;
  const live=()=>{try{return valid=valid&&current()===true&&doc.fileDigest===p5.edition&&doc.sections===sections&&sections.length===p5.pageCount&&sections[page-1]===native&&doc.graphicInventoryAt(page)===inventory&&doc.rasterAt(page)===raster&&doc.originalNamedRasterOwnersAt(page)===named&&JSON.stringify([inventory,named,raster,native.view])===stamp&&roster();}catch{return valid=false;}};
  return live()?Object.freeze({edition:p5.edition,page,owners,sourceOnly:true,sourceComplete:false,semanticApproved:false,automaticStore:false,paintAuthority:false,saveAuthority:false,current:live}):null;
 }catch{return null;}
}
