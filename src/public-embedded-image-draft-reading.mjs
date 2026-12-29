import catalogue from './public-embedded-image-draft-catalog.json' with {type:'json'};
import {verifiedCanonicalPublicSourceOrigin} from './verified-public-query.mjs';
import {readReceipt} from './workspace.mjs';
import {prepareGraphicDraftPreviewWithReason,bindGraphicDraftPreview} from './graphic-draft-preview.mjs';
const isSHA=s=>typeof s==='string'&&/^[a-f0-9]{64}$/u.test(s);
const sameBox=(a,b)=>Array.isArray(a)&&Array.isArray(b)&&a.length===4&&b.length===4&&a.every((x,i)=>Number.isFinite(x)&&Number.isFinite(b[i])&&Math.abs(x-b[i])<1e-5);
let pages;
const lookup=(edition,page)=>{
 if(!pages){pages=new Map();if(catalogue.schema==='public-exact-embedded-image-reading-v1'&&catalogue.semanticApproved===false&&catalogue.automaticStore===false&&catalogue.paintAuthority===false)for(const r of catalogue.pages){const k=r.edition+':'+r.page,a=pages.get(k)??[];a.push(r);pages.set(k,a);}}
 const a=pages.get(edition+':'+page)??[];return a.length===1?a[0]:null;
};
// This source reading comes from previously observed exact original bitmap
// SHA and source owner matrices, not a recognition/pixel-placement receipt.
// Same raw document bytes and normalized current page identity are required.
// Any unmatched actual source is explicit; nothing here allows drawing,
// automatic learning, reviewed status, or a successful Save.
export function readBundledEmbeddedImageDraftPage({doc,page,bytes,current,allowUnmatched=false}={}){
 try{
  if(typeof __LITE__!=='undefined'&&__LITE__||!doc||typeof current!=='function'||current()!==true||!Number.isSafeInteger(page)||page<1||!Number.isSafeInteger(bytes)||bytes<1||!isSHA(doc.fileDigest))return null;
  const edition=doc.fileDigest,section=doc.sections?.[page-1],origin=verifiedCanonicalPublicSourceOrigin(edition,bytes,doc.sections?.length),r=lookup(edition,page);
  if(!origin||!r||origin.sha256!==edition||r.sourceOnly!==true||r.edition!==edition||r.page!==page||section?.p!==page||section.view?.rotation!==r.rotation||!Array.isArray(r.sourceOwners)||!allowUnmatched&&r.unmatched!==0)return null;
  const raster=doc.rasterAt?.(page);
  if(Array.isArray(raster)&&r.sourceOwners.some(o=>!raster.some(b=>sameBox(o.box,b))))return null;
  const reading=readReceipt([r.section])[0];if(reading.labelBoxes?.length||reading.imageAnchor||reading.publicImageSourceReadings?.length||current()!==true||doc.fileDigest!==edition||doc.sections[page-1]!==section)return null;
  let valid=true;const live=()=>{try{return valid=valid&&current()===true&&doc.fileDigest===edition&&doc.sections[page-1]===section;}catch{return valid=false;}};
  return live()?Object.freeze({section:reading,current:live,sourceOnly:true,observedCount:r.observedCount,unmatched:r.unmatched,negativeObserved:r.negativeObserved,paintAuthority:false,automaticStore:false}):null;
 }catch{return null;}
}

// Exact prior observed text is only a candidate for the existing ordinary
// preview renderer. Match real current named raster operator, size, geometry
// and one current reading ordinal. Never synthesize approval or Save boxes.
const sourceRect=(b,a)=>{if(!Array.isArray(b)||b.length!==4||!b.every(Number.isFinite)||b[2]<=0||b[3]<=0||!Number.isSafeInteger(a.width)||!Number.isSafeInteger(a.height)||a.width<1||a.height<1||b[0]<-1/a.width||b[1]<-1/a.height||b[0]+b[2]>1+1/a.width||b[1]+b[3]>1+1/a.height)return null;const x=Math.max(0,b[0]),y=Math.max(0,b[1]),w=Math.min(1,b[0]+b[2])-x,h=Math.min(1,b[1]+b[3])-y;return w>0&&h>0?[x,y,w,h]:null;};
let assets;
const assetAt=key=>{assets??=new Map(catalogue.assets.map(a=>[a.key,a]));return assets.get(key);};
export function bindBundledEmbeddedImagePreview({doc,page,bytes,section,current,maintenance}={}){
 try{
  const prior=readBundledEmbeddedImageDraftPage({doc,page,bytes,current,allowUnmatched:true}),r=lookup(doc?.fileDigest,page),source=doc?.sections?.[page-1];
  if(!prior?.current()||!r||r.rotation!==0||!section||section.imageAnchor||section.labelBoxes?.length||section.publicImageSourceReadings?.length||!Array.isArray(section.unresolved)||!Array.isArray(section.lines)||!Array.isArray(section.result))return false;
  const named=doc.namedRasterOwnersAt?.(page),raster=doc.rasterAt?.(page);
  if(!Array.isArray(named)||!Array.isArray(raster)||!named.length)return false;
  const live=()=>prior.current()&&doc.sections[page-1]===source&&doc.namedRasterOwnersAt?.(page)===named&&doc.rasterAt?.(page)===raster&&current()===true;
  const items=[];
  for(const o of r.sourceOwners){
   const a=assetAt(o.key),m=o.matrix;
   if(!a||o.sub!==null||!Array.isArray(m)||m.length!==6||!m.every(Number.isFinite)||m[0]<=0||m[3]<=0||Math.abs(m[1])+Math.abs(m[2])>=1e-7||!sameBox(o.box,[m[4],m[5],m[4]+m[0],m[5]+m[3]])||!Array.isArray(a.rows)||!a.rows.length||a.rows.some(q=>!sourceRect(q.box,a)))continue;
   const actual=named.filter(q=>q.operatorIndex===o.operatorIndex&&q.width===a.width&&q.height===a.height&&sameBox(q.anchor,o.box));
   if(actual.length!==1||raster.filter(b=>sameBox(b,o.box)).length!==1)continue;
   const labels=a.rows.map(q=>{const [x,y,w,h]=sourceRect(q.box,a),b=[m[4]+x*m[0],m[5]+(1-y-h)*m[3],m[4]+(x+w)*m[0],m[5]+(1-y)*m[3]];const words=Array.isArray(q.wordBoxes)?q.wordBoxes.map(z=>sourceRect(z,a)).map(z=>z&&[z[0],z[1],z[0]+z[2],z[1]+z[3]]):null;const sourceWordRects=words?.length&&words.every(z=>z&&z[0]>=x&&z[1]>=y&&z[2]<=x+w&&z[3]<=y+h)?Object.freeze(words.map(z=>Object.freeze(z))):undefined;return Object.freeze({kind:'label',text:q.visualSource??q.source,confidence:q.confidence*100,box:Object.freeze(b),figure:Object.freeze(o.box.slice()),rect:Object.freeze({x,y,w,h}),...(sourceWordRects?{sourceWordRects}:{})});});
   for(const [index,q] of a.rows.entries()){
    if(items.length>=24)break;
    const sourceText=q.visualSource??q.source;
    if(q.status!=='draft'||q.confidence<.82||q.visualSource&&q.visualSource!==q.source&&!isSHA(q.cropSHA)||/logo|wordmark/u.test(q.reason??'')||/partial|packag|product|brand/u.test(q.reason??'')&&!isSHA(q.cropSHA))continue;
    // An identical visible label may occur in multiple real images. The
    // catalogue rows and exact retained page reading share source-order
    // occurrences. Rebind each occurrence to its own actual named image,
    // never reuse a global first-match label or a changed reading.
    const samePair=x=>(x.visualSource??x.source)===sourceText&&x.target===q.target&&x.status==='draft';
    const ordered=r.sourceOwners.flatMap(owner=>(assetAt(owner.key)?.rows??[]).filter(samePair).map(row=>({owner,row}))),position=ordered.findIndex(x=>x.owner===o&&x.row===q);
    const expected=r.section.lines.flatMap((s,i)=>s===sourceText&&r.section.result[i]===q.target&&r.section.unresolved[i]===false?[i]:[]);
    if(position<0||expected.length!==ordered.length)continue;const ordinal=expected[position];
    if(section.lines[ordinal]!==sourceText||section.result[ordinal]!==q.target||section.unresolved[ordinal]!==false)continue;
    const res=prepareGraphicDraftPreviewWithReason({entry:labels[index],draft:Object.freeze({text:q.target}),labels,ordinal,maintenance,current:live,paperWordFit:true});
    if(res.token)items.push(res.token);
   }
  }
  return items.length>0&&live()&&bindGraphicDraftPreview(section,items);
 }catch{return false;}
}
