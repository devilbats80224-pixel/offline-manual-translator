// Separate source-derived visual SEARCH custody. Neither a body/native owner
// nor a fresh raster renderer is needed: same exact original and final
// archive PNG, current source reading, and independently measured actual ink
// bands must agree. This never grants native paint, semantic or Save authority.
import proof from './public-retained-graphic-search-proof.json' with {type:'json'};
import {readRetainedSearchablePage} from './retained-searchable-archive.mjs';
import {boundedSourceSHA256 as sha} from './bounded-source-sha.mjs';
const pin='696d4f751b7056dd238ec60b202ec07af7cb65d504fb3b7077321cf996de87fd';
const valid=proof.schema==='exact-retained-graphic-search-v1'&&proof.sourceOnly===true&&proof.paintAuthority===false&&proof.saveAuthority===false&&proof.automaticStore===false&&Array.isArray(proof.records)&&proof.records.every(r=>/^[a-f0-9]{64}$/u.test(sha(JSON.stringify(r))??''))&&sha(JSON.stringify({...proof,records:proof.records.map(r=>sha(JSON.stringify(r)))}))===pin;
const hex=x=>typeof x==='string'&&/^[a-f0-9]{64}$/u.test(x);
const box=b=>Array.isArray(b)&&b.length===4&&b.every(Number.isSafeInteger)&&b[0]>=0&&b[1]>=0&&b[2]>b[0]&&b[3]>b[1];
const contains=(a,b)=>a[0]<=b[0]&&a[1]<=b[1]&&a[2]>=b[2]&&a[3]>=b[3];
const intersects=(a,b)=>a[0]<b[2]&&b[0]<a[2]&&a[1]<b[3]&&b[1]<a[3];
export function readRetainedGraphicSearchRows({pack,frame,image,bodyRows,sourceDerivedProofSHA}={}){
 try{
  if(!valid||!pack||!frame||!image||!Array.isArray(bodyRows)||frame.localCapture===true||frame.edition!==pack.rawSHA)return [];
  const matches=proof.records.filter(r=>r.edition===frame.edition&&r.page===frame.page);
  if(matches.length!==1)return [];
  const r=matches[0],bounds=[0,0,frame.width,frame.height],regions=r.regions??[r.region];
  if(r.sourceCaptureSHA!==pack.captureSHA||r.beforeSHA!==frame.beforeSHA||r.afterSHA!==frame.afterSHA||r.captureRecipe!==frame.captureRecipe||r.packageSHA!==frame.packageSHA||r.imageSHA!==frame.imageSHA||r.sourceProofSHA!==sourceDerivedProofSHA||!(r.priorWhite===true||r.priorWhite===false&&r.localGraphicCustody===true)||!Array.isArray(regions)||!regions.length||regions.some(b=>!box(b)||!contains(bounds,b))||r.rows.length!==image.lines?.length||r.rows.length!==image.result?.length||image.unresolved?.some(Boolean))return [];
  const sourceDerived=r.localGraphicCustody===true?readRetainedSearchablePage(pack,frame.page):null;
  if(r.localGraphicCustody===true&&(!sourceDerived||sourceDerived.proofSHA!==sourceDerivedProofSHA||!Array.isArray(sourceDerived.record.graphics)))return [];
  const occupied=bodyRows.flatMap(r=>r.boxes),out=[];
  for(const [i,row] of r.rows.entries()){
   const region=row.region??r.region;if(!regions.some(b=>b.every((v,k)=>v===region?.[k])))return [];
   if(sourceDerived){const g=sourceDerived.record.graphics[i];if(!g||g.source!==row.source||g.target!==row.target||JSON.stringify(g.boxes)!==JSON.stringify(row.boxes)||JSON.stringify(g.changedInkPixels)!==JSON.stringify(row.changedInkPixels)||JSON.stringify(g.afterCropRGBASHA)!==JSON.stringify(row.afterCropRGBASHA)||g.background==='exact-reviewed-local-graphic'&&(!hex(row.positionEvidenceSHA)||row.positionEvidenceSHA!==g.positionEvidenceSHA))return [];}
   if(row.ordinal!==i||row.source!==image.lines[i]||row.target!==image.result[i]||!row.target.trim()||row.source===row.target||!Array.isArray(row.boxes)||!row.boxes.length||row.boxes.length!==row.changedInkPixels.length||row.boxes.length!==row.afterCropRGBASHA.length||row.boxes.some(b=>!box(b)||!contains(region,b)||occupied.some(a=>intersects(a,b)))||row.changedInkPixels.some((n,k)=>!Number.isSafeInteger(n)||n<20||n>(row.boxes[k][2]-row.boxes[k][0])*(row.boxes[k][3]-row.boxes[k][1]))||row.afterCropRGBASHA.some(x=>!hex(x)))return [];
   occupied.push(...row.boxes);out.push({rowId:'graphic:'+i,source:row.source,translation:row.target,boxes:row.boxes.map(b=>b.slice())});
  }
  return out;
 }catch{return [];}
}
