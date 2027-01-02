// Independent source-only expansion of the real photographed toolbar. The
// original image remains protected. This scope does not close the entire
// photographed UI roster, authorize a native action, paint, or Save.
import roster from './az-pecvd-p2-toolbar-source-roster.json' with {type:'json'};
import sourceEvidence from './current-photo-source-reading-a1-third.json' with {type:'json'};
import {boundedSourceSHA256 as hash} from './bounded-source-sha.mjs';
const digest='8214f4dbea07caa2ce32b78872b3a43191996e1e43f8d7970dfcde2057d78c86',same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
export function readAZP2ToolbarSourceRoster(record=roster){
 try{
  if(!record||hash(JSON.stringify(record))!==digest||record.schema!=='exact-verified-original-camera-toolbar-source-v1'||record.complete!==false||record.sourceOnly!==true||record.semanticApproved!==false||record.automaticStore!==false||record.paintAuthority!==false||record.saveAuthority!==false)return null;
  const e=sourceEvidence.entries.find(x=>x.id===record.id&&x.edition===record.edition&&x.page===record.page),o=e?.objects.find(x=>x.operatorIndex===record.owner.operatorIndex&&x.xref===record.owner.xref);
  if(!e||!o||e.sourceMatches!==true||e.sourceBytes!==record.sourceBytes||e.pageCount!==record.pageCount||e.rotation!==record.rotation||e.inventory.rasterCount!==2||e.objects.length!==2||o.opaque!==true||o.nonOpaquePixels!==0||!Object.entries(record.owner).every(([k,v])=>same(o[k],v))||e.sourceReviewEvidence.currentOwnedGraphicReviewSHA!==record.priorSourceReviewSHA||e.sourceReviewEvidence.sourceGraphicRows.length!==19)return null;
  if(record.rows.length!==8||new Set(record.rows.map(r=>r.source)).size!==8||record.rows.some((r,i)=>{const [l,t,v,b]=r.sourceAssetBox;return ![l,t,v,b].every(Number.isSafeInteger)||l<0||t<0||v<=l||b<=t||v>o.width||b>o.height||!r.source||!r.target||!/\p{Script=Han}/u.test(r.target)||!/^[a-f0-9]{64}$/u.test(r.sourceAssetCropSHA)||i&&record.rows[i-1].sourceAssetBox[2]>l||e.sourceReviewEvidence.sourceGraphicRows.some(q=>q.ownerRGBA===o.rgbaSHA&&q.source===r.source);}))return null;
  return JSON.parse(JSON.stringify(record));
 }catch{return null;}
}
