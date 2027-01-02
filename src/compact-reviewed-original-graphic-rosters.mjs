// Source-only compact independent review of original photo/wordmark roles.
// Current exact PDF identity plus complete original occurrence graph is
// required. No prior target page image, body reading, or OCR observation.
import catalogue from './compact-reviewed-original-graphic-rosters.json' with {type:'json'};
import {boundedSourceSHA256 as H} from './bounded-source-sha.mjs';
import {verifiedCanonicalPublicSourceOrigin} from './verified-public-query.mjs';
import {readAcceptedPageAssociation,readPositiveApprovedSense} from './reviewed-accepted-page-associations.mjs';
const sha=x=>typeof x==='string'&&/^[a-f0-9]{64}$/u.test(x),same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const box=(a,b)=>Array.isArray(a)&&Array.isArray(b)&&a.length===4&&b.length===4&&a.every((x,i)=>Number.isFinite(x)&&Number.isFinite(b[i])&&Math.abs(x-b[i])<=.0001); // same PDF point coordinates, independently serialized float roundoff
const roles=new Set(['original-source-unreadable-preserve','original-readable-graphic-preserve','original-graphic-no-independent-readable-text-preserve']);
function source(edition,page){
 if(catalogue.schema!=='compact-current-original-reviewed-graphic-roster-v1'||catalogue.sourceOnly!==true||catalogue.semanticApproved!==false||catalogue.automaticStore!==false||catalogue.paintAuthority!==false||catalogue.saveAuthority!==false)return null;
 const a=catalogue.entries.filter(e=>e.edition===edition&&e.page===page);return a.length===1?a[0]:null;
}
export const hasCompactReviewedOriginalGraphicRoster=(edition,page)=>!!source(edition,page);
export function readCompactReviewedOriginalGraphicRoster({doc,page,bytes,current,overridden}={}){
 try{
  const edition=doc?.fileDigest,e=source(edition,page),sections=doc?.sections,native=sections?.[page-1],inventory=doc?.graphicInventoryAt?.(page),raster=doc?.rasterAt?.(page),named=doc?.originalNamedRasterOwnersAt?.(page)??doc?.namedRasterOwnersAt?.(page);
  if(!e||![e.sourceReviewSHA,e.sourceEvidenceSHA,e.sourceCaptureSHA].every(sha)||typeof current!=='function'||!current()||typeof overridden!=='function'||bytes!==e.sourceBytes||sections?.length!==e.pageCount||!verifiedCanonicalPublicSourceOrigin(edition,bytes,e.pageCount)||native?.p!==page||native.view?.rotation!==e.rotation||native.view?.userUnit!==e.userUnit||!same(native.view?.viewBox,e.viewBox)||inventory?.annotationUnknown!==false||inventory.unboundRaster!==false||inventory.rasterCount!==e.owners.length||!Array.isArray(raster)||raster.length!==e.owners.length||!Array.isArray(named)||named.length!==e.owners.length)return null;
  const pairs=[],usedRaster=new Set(),usedNamed=new Set();
  for(const o of e.owners){
   if(!sha(o.rgbaSHA)||!roles.has(o.role)||!Number.isSafeInteger(o.xref)||!Number.isSafeInteger(o.width)||!Number.isSafeInteger(o.height)||o.width<=0||o.height<=0)return null;
   const r=raster.flatMap((b,i)=>!usedRaster.has(i)&&box(b,o.box)?[i]:[]),n=named.flatMap((x,i)=>!usedNamed.has(i)&&Number.isSafeInteger(x.operatorIndex)&&x.width===o.width&&x.height===o.height&&box(x.anchor,o.box)?[i]:[]);
   if(r.length!==1||n.length!==1)return null;usedRaster.add(r[0]);usedNamed.add(n[0]);
   // Current native anchor supplies actual source extent; the independent
   // metadata is used only to bind identity, never as target coordinates.
   pairs.push(Object.freeze({...o,box:Object.freeze(named[n[0]].anchor.slice()),operatorIndex:named[n[0]].operatorIndex}));
  }
  const sourceCurrent=()=>e.duplicateRows.every(r=>{const u=native.units?.[r.ordinal];return typeof u?.orig==='string'&&u.text===u.orig&&H(u.orig)===r.sourceSHA;})&&e.rows.every(r=>{const a=readAcceptedPageAssociation({edition,page,kind:'image',source:r.source}),p=readPositiveApprovedSense(r.source,{edition,page,kind:'image'});return !overridden(r.source)&&e.owners.some(o=>o.rgbaSHA===r.ownerRGBA)&&a?.translation===r.target&&a.sourceSHA===r.sourceSHA&&a.targetSHA===r.targetSHA&&a.evidenceSHA===r.evidenceSHA&&H(r.source)===r.sourceSHA&&H(r.target)===r.targetSHA&&p?.scope==='exact-source-origin'&&p.targetSHA===r.targetSHA;});
  if(!sourceCurrent())return null;
  const identity=JSON.stringify([raster,named,inventory,native.view]);let valid=true;
  const live=()=>{try{return valid=valid&&current()===true&&doc.fileDigest===edition&&doc.sections===sections&&sections[page-1]===native&&doc.graphicInventoryAt(page)===inventory&&doc.rasterAt(page)===raster&&(doc.originalNamedRasterOwnersAt?.(page)??doc.namedRasterOwnersAt?.(page))===named&&JSON.stringify([raster,named,inventory,native.view])===identity&&sourceCurrent();}catch{return valid=false;}};
  return live()?Object.freeze({rows:Object.freeze(e.rows.map(r=>Object.freeze({source:r.source,target:r.target,literal:false}))),owners:Object.freeze(pairs),unreadable:Object.freeze(pairs.filter(o=>o.role==='original-source-unreadable-preserve')),current:live,sourceOnly:true,paintAuthority:false,saveAuthority:false,automaticStore:false}):null;
 }catch{return null;}
}
