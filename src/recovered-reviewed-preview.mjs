// Reuse a captured complete page after independent source/meaning and
// readability review. The original/corrected snapshot is bound to exact
// original source and actual output. No OCR, rendering, or fixed pixel gates.
import records from './recovered-reviewed-preview-data.mjs';
import sources from './current-photo-source-reading-a1-third.json' with {type:'json'};
import priorSources from './current-photo-source-reading-a1-second.json' with {type:'json'};
import vectorSource from './recovered-vector-source-review.json' with {type:'json'};
import {boundedSourceSHA256 as sha} from './bounded-source-sha.mjs';
import {printedNumericInvariant} from './printed-literal-policy.mjs';
import {conditionScreen} from './whole-source-operational-screen.mjs';
const H=x=>sha(JSON.stringify(x)),same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const pins=new Set(['db1e65f10dff9df0501e55401df8e9439155244160e06cf75783d4f26db09ed8','23e1661b73de9e89fcd6ba8d1ac99c276da7e0f25cebc13c4fec6c0961cf00a5','a4749459ec3146ebc5c549aaf6024b720989bdcdb09f6b06c3d559dccbfecd16','16b2bf051ddf2401b03b2c85c38e67360c22e20fc84eb806c177252069464920',"5fc5a2e08f3f2cb7758c806c5ea4514c077e7eb55ce6b989bc6475d73fcf1352","1b2d064abafa4f9c354d2e8a8ddbc5e8f551bfb3627928731d68f06d827ab59c","5c537be8857dca27f2c6bd17ef52fdbb7a104c661a88d23f6c776392187dca24","a03033be9bf0d64004312bfa0990de11de85d231fd250aba24bae34fadacd808"]);
const checked=records.filter(r=>pins.has(H(r)));
const closed=r=>r?.sourceOnly===true&&r.automaticStore===false&&r.paintAuthority===false&&r.saveAuthority===false;
export function readRecoveredReviewedPreviewPage(pack,page){
 try{
  const q=checked.find(r=>r.edition===pack?.rawSHA&&r.page===page);
  if(!q||!closed(q)||pack.paintAuthority!==false||pack.automaticStore!==false||pack.rawBytes!==q.rawBytes||pack.pages!==q.documentPageCount)return null;
  const isVector=q.graphics?.kind==='native-vector-table'&&q.photoOnly===false;
  const source=isVector?vectorSource:[...sources.entries,...priorSources.entries].find(s=>s.edition===q.edition&&s.page===page);
  if(!source||source.edition!==q.edition||source.page!==page||!closed(source)||H(source)!==q.sourceReviewSHA||source.sourceBytes!==q.rawBytes||source.pageCount!==q.documentPageCount||!same(source.view,q.geometry.viewBox)||source.rotation!==q.geometry.rotation||source.semanticApproved!==false)return null;
  if(isVector){
   // No raster/OCR claim. A real native source proof and an independently
   // reviewed exact existing table bitmap must both be present.
   if(source.schema!=='actual-native-revision-table-source-only-v1'||source.originalFullPageSHA!==q.beforeSHA||source.actualBeforeOutputSHA!==q.afterSHA||!same(source.sourceUnits,q.body.lines)||!(source.operators?.constructPath>0)||!(source.operators?.showText>0)||Object.keys(source.operators??{}).some(k=>/paint.*image/i.test(k))||source.sourceOwners?.length!==q.body.lines.length||source.sourceOwners.some((o,i)=>o.sourceSHA!==sha(q.body.lines[i]))||q.image.imageReview.images!==0||q.image.imageReview.labels!==0)return null;
  }else if((source.sourceReviewEvidence?(source.sourceReviewEvidence.originalFullPageSHA!==q.beforeSHA||source.sourceReviewEvidence.actualBeforeOutputSHA!==q.afterSHA):!(/^[a-f0-9]{64}$/u.test(q.terminalReceiptSHA??'')&&/^[a-f0-9]{64}$/u.test(q.independentReviewSHA??'')))||source.objects.length!==q.image.imageReview.images||source.inventory.unboundRaster!==false||source.inventory.annotationUnknown!==false)return null;
  const section=pack.nativeSkeleton?.[page-1],body=q.body,native=section?.units;
  if(!native||!same(section.view.viewBox,q.geometry.viewBox)||section.view.rotation!==q.geometry.rotation||section.view.userUnit!==q.geometry.userUnit||!same(native.map(u=>u.orig),body.lines)||native.some(u=>u.text!==u.orig)||body.unresolved?.some(Boolean)||body.result.length!==native.length)return null;
  // The independent review already assessed readability and semantics.
  // Literal quantities/identifiers and complete source membership are cheap
  // integrity checks; no comparison of line wrapping, font or pixel identity.
  if(body.lines.some((s,i)=>!body.result[i]?.trim()||!printedNumericInvariant(s,body.result[i]).exact||!conditionScreen(s,body.result[i])))return null;
  const seen=new Set();for(const r of q.rows){
   const i=r.rowId;if(seen.has(i)||!same(r.memberOrdinals,[i])||r.source!==body.lines[i]||r.translation!==body.result[i]||!r.boxes?.length||r.boxes.some(b=>b.length!==4||!b.every(Number.isFinite)||b[0]<0||b[1]<0||b[2]>q.width||b[3]>q.height||b[0]>=b[2]||b[1]>=b[3]))return null;seen.add(i);
  }
  if(seen.size!==native.length||q.image.imageReview.graphicSourceUnknown!==0)return null;
  return {body:structuredClone(body),images:structuredClone(q.image),rows:structuredClone(q.rows),record:structuredClone(q),proofSHA:H(q),basePackageSHA:q.basePackageSHA,concealedOrdinals:[],unreadableImageOrdinals:[]};
 }catch{return null;}
}
