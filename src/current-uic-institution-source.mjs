import compactUI from './compact-uic-current-ui-source.json' with {type:'json'};
import {readPositiveApprovedSense} from './reviewed-accepted-page-associations.mjs';
// Exact current UIC residual source owners only. The independently verified
// p7 institution reading provides semantic source custody for the same
// original raster, not paint, Store or Save authority. Historical frames
// omitting this visible wordmark remain audit-only.
import sourceCatalog from './current-photo-source-reading-a1-third.json' with {type:'json'};
import catalogue from './public-embedded-image-draft-catalog.json' with {type:'json'};
import recovered from './recovered-reviewed-preview-data.mjs';
import {validateRecoveredInstitutionWordmark,readInstitutionWordmarkRelation} from './recovered-institution-wordmark.mjs';
import {boundedSourceSHA256 as sha} from './bounded-source-sha.mjs';
import {readAcceptedPageAssociation} from './reviewed-accepted-page-associations.mjs';
const edition='1fc24e00b119b576b8fe56a7b13c539096d820d99dc533d3c910b3b56aa44f51',h=x=>sha(JSON.stringify(x)),same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const pins=new Map([
 [1,['6228f67bd9f76e59e34a19d2581caf85d111ba1c5f6b3dbeff0d4282fbbf1385','c22011ac9d19a891ba865d714877992e6695977e00509b2945297fe5710b1bc9','be25c2dd49b3047d7945136e4a6dac64971fb33f032ac75805ff5b410df6d18f','3ee7d91733d67884a73f89dd03222287e053440b52ce47222257b6cabdbdb706']],
 [2,['42d822e51cf15bf78280b8176747e7f77f782a8c89275fa83e9f90851df6f52a','e595cdbbaa2b6e07b95c9af27a78131dc216f278a5ee769757a2801edd4d1905','b6eabb04c2e6e2518e2adb1ed8fed68d2ce5a6571e754803bbbd233c1379300a','c338accca04c16970782804f1c9b0349d6278e0b40538674689381356f2b3c6d']],
 [3,['888b1929c919fce9fc99b8587768f17eb19c79f0a7cf3f70bc09a8a4cbb8c14b','5efa4ad05d880baa4fc2e80468a726e669ed53646e69a1a2cc48f877b0dcdd48','ceb58bd052b19e84c7caa544de7602e774a03fdacb573752acad3d8ddec193e0','6fa44df7cf29e9bb4b3c57ec676c9af3c9855373a7c906434d715c86c4bacfc9']],
 [4,['e9c3221da37437f884bdbd3b85a9e246f6d10839526ea4c40da367271088a291','3a9e382b4f0e95bd6e6c7257dc9c39abb8aadce7b10969713bb44f2d92aa3fda','d22b493a6ce35c86d08d11ccf258adcb0a3e11b07f484487d689cbbd5a3939f9','c322fe75d0a470c42037cf02caf3543b57755443d47277cd00838ab46103466c']]
]);
const reference=sourceCatalog.entries.find(e=>e.edition===edition&&e.page===7),referenceRecord=recovered.find(e=>e.edition===edition&&e.page===7),referenceCatalogue=catalogue.pages.find(e=>e.edition===edition&&e.page===7);
const ownerFields=['xref','width','height','box','rgbaSHA','rawAssetSHA','originalRGBSHA','opaque','nonOpaquePixels'];
const compactReviews=new WeakMap(),hex=x=>typeof x==='string'&&/^[a-f0-9]{64}$/u.test(x);
const compactHeader=()=>compactUI.schema==='compact-uic-current-ui-source-v1'&&compactUI.sourceOnly===true&&compactUI.automaticStore===false&&compactUI.paintAuthority===false&&compactUI.saveAuthority===false;
// Rebind compact exact source-cell geometry to the existing independently
// accepted source relation. No historical page image or output coordinates.
export function readCurrentUICCompactUIReview(source){
 try{
  if(!compactHeader()||source?.edition!==edition||source.sourceMatches!==true)return null;
  const rows=compactUI.entries.filter(x=>x.edition===edition&&x.page===source.page);if(rows.length!==1)return null;
  const pin=rows[0],observed=source.sourceReviewEvidence?.sourceGraphicRows;
  if(h(source)!==pin.sourceMetadataSHA||source.sourceReviewEvidence.currentUILocalizationSHA!==pin.currentUILocalizationSHA||!hex(pin.reviewEvidenceSHA)||!Array.isArray(observed)||pin.cells.length!==observed.length)return null;
  const graphics=pin.cells.map((cell,i)=>{
   const r=observed[i],owners=source.objects.filter(o=>o.xref===cell.ownerXref&&o.rgbaSHA===cell.ownerRGBA),owner=owners[0],box=cell.sourceAssetBox;
   if(cell.ordinal!==i||r.ownerXref!==cell.ownerXref||r.ownerRGBA!==cell.ownerRGBA||owners.length!==1||!hex(cell.sourceAssetCropSHA)||!Array.isArray(box)||box.length!==4||!box.every(Number.isSafeInteger)||box[0]<0||box[1]<0||box[2]>owner.width||box[3]>owner.height||box[0]>=box[2]||box[1]>=box[3])return null;
   const a=readAcceptedPageAssociation({edition,page:source.page,kind:'image',source:r.source}),v=readPositiveApprovedSense(r.source,{edition,page:source.page,kind:'image'});
   if(a?.sourceSHA!==cell.sourceSHA||a.targetSHA!==cell.targetSHA||a.evidenceSHA!==cell.evidenceSHA||a.translation!==r.target||v?.scope!=='exact-source-origin'||v.targetSHA!==cell.targetSHA)return null;
   return Object.freeze({...r,sourceAssetBox:Object.freeze(box.slice()),sourceAssetCropSHA:cell.sourceAssetCropSHA});
  });
  if(graphics.some(r=>!r))return null;
  const record=Object.freeze({geometry:Object.freeze({viewBox:Object.freeze(source.view.slice()),rotation:source.rotation}),image:Object.freeze({lines:Object.freeze(graphics.map(r=>r.source)),imageReview:Object.freeze({images:source.objects.length})}),localGraphicReview:Object.freeze({schema:'actual-current-source-ui-localization-v1'}),graphics:Object.freeze(graphics),sourceOnly:true,paintAuthority:false,saveAuthority:false});
  compactReviews.set(record,{source,pin});return record;
 }catch{return null;}
}
// The independently reviewed original institution artwork on p7 is
// also a standalone source role, not only a reference for other pages.
// Its compact exact source proof survives the stripped private frames.
export function readCurrentUICOriginalInstitutionRoster(editionValue,page){
 try{
  if(editionValue!==edition||page!==7||!compactHeader()||!reference?.sourceMatches||reference.sourceOnly!==true||reference.paintAuthority!==false||reference.saveAuthority!==false||reference.automaticStore!==false||reference.objects.length!==1||reference.inventory.rasterCount!==1||reference.inventory.annotation!==false||reference.inventory.annotationUnknown!==false||reference.inventory.unboundRaster!==false)return null;
  const q=compactUI.reference,o=reference.objects[0],lines=['UIC Nanotechnology','UNIVERSITY OF ILLINOIS','AT CHICAGO','Core Facility','COLLEGE OF ENGINEERING'],r=readInstitutionWordmarkRelation(o.rgbaSHA,lines);
  if(h(q)!=='f7336d351b861ee6f4951dc3c10b3a5439464614d471a4331b782788b764259a'||h(reference)!==q.sourceMetadataSHA||o.rgbaSHA!==q.originalAssetSHA||o.disposition!=='original-institution-wordmark-complete-adjacent-reading'||o.opaque!==true||o.nonOpaquePixels!==0||o.ref!==undefined&&o.ref!==String(o.xref)+'R'||!r||sha(r.lines.join(' '))!==q.sourceSHA||sha(r.target)!==q.targetSHA)return null;
  const row=Object.freeze({source:r.lines.join(' '),target:r.target,literal:false}),group=Object.freeze({operatorIndex:o.operatorIndex,width:o.width,height:o.height,anchor:Object.freeze(o.box.slice()),ref:String(o.xref)+'R',assetSHA:o.rgbaSHA,rawAssetSHA:o.rawAssetSHA,rgbaSHA:o.rgbaSHA,originalRGBSHA:o.originalRGBSHA,decodedOpaque:true,rows:Object.freeze([Object.freeze({source:row.source,translation:row.target,ink:'#141414'})])});
  return Object.freeze({source:reference,row,group,sourceOnly:true,automaticStore:false,paintAuthority:false,saveAuthority:false});
 }catch{return null;}
}
export function readCurrentUICInstitutionSource(source,record){
 try{
  const p=pins.get(source?.page),compact=compactReviews.get(record);
  if(!p||source.edition!==edition||h(source)!==p[0]||source.sourceMatches!==true||source.sourceBytes!==reference.sourceBytes||source.pageCount!==reference.pageCount||source.rotation!==reference.rotation||!same(source.view,reference.view))return null;
  const lines=compact?['UIC Nanotechnology','UNIVERSITY OF ILLINOIS','AT CHICAGO','Core Facility','COLLEGE OF ENGINEERING']:referenceCatalogue?.section?.lines;
  if(compact){
   const q=compactUI.reference,r=readInstitutionWordmarkRelation(reference.objects[0].rgbaSHA,lines);
   // The graphic's independently reviewed exact p7 artwork note is not a
   // standalone native model candidate. Its historical accepted source pair
   // differs from p6 only in layout spacing; do not offer either as a model
   // option. Bind this exact p7 origin, known source artwork and target to
   // the local graphic source proof; all live owner and placement validation
   // below remains separately required.
   // The compact public source receipt is independently approved and
   // hash-bound. Retired model alternatives are intentionally absent from
   // public derived associations; artwork custody must not depend on them.
   if(compact.source!==source||compact.pin.sourceMetadataSHA!==p[0]||compact.pin.reviewEvidenceSHA!==p[1]||!compactHeader()||h(q)!=='f7336d351b861ee6f4951dc3c10b3a5439464614d471a4331b782788b764259a'||h(reference)!==q.sourceMetadataSHA||reference.objects[0].rgbaSHA!==q.originalAssetSHA||!r||sha(r.lines.join(' '))!==q.sourceSHA||sha(r.target)!==q.targetSHA)return null;
  }else if(h(record)!==p[1]||record.sourceReviewSHA!==p[0]||record.beforeSHA!==p[2]||record.afterSHA!==p[3]||!validateRecoveredInstitutionWordmark({q:referenceRecord,source:reference,cat:referenceCatalogue}))return null;
  const [ro]=reference.objects,owners=source.objects.filter(o=>o.disposition==='exact-source-protected-raster-preserved-without-localization'&&ownerFields.every(k=>same(o[k],ro[k])));
  if(owners.length!==1)return null;
  const o=owners[0],relation=readInstitutionWordmarkRelation(o.rgbaSHA,lines);
  if(o.opaque!==true||o.nonOpaquePixels!==0||o.ref!==String(o.xref)+'R'||!relation)return null;
  const row=Object.freeze({source:relation.lines.join(' '),target:relation.target,literal:false}),group=Object.freeze({operatorIndex:o.operatorIndex,width:o.width,height:o.height,anchor:Object.freeze(o.box.slice()),ref:o.ref,assetSHA:o.rgbaSHA,rawAssetSHA:o.rawAssetSHA,rgbaSHA:o.rgbaSHA,originalRGBSHA:o.originalRGBSHA,decodedOpaque:true,rows:Object.freeze([Object.freeze({source:row.source,translation:row.target,ink:'#141414'})])});
  if(record.graphics.some(g=>g.ownerXref===o.xref&&g.ownerRGBA===o.rgbaSHA)||record.image.lines.includes(row.source))return null;
  return Object.freeze({row,group,completeRoster:source.inventory.rasterCount===source.objects.length,sourceOnly:true,automaticStore:false,paintAuthority:false,saveAuthority:false});
 }catch{return null;}
}
export function readCurrentUICInstitutionEditionPage(editionValue,page){
 if(editionValue!==edition||!pins.has(page))return null;const source=sourceCatalog.entries.find(e=>e.edition===edition&&e.page===page),record=recovered.find(e=>e.edition===edition&&e.page===page);return readCurrentUICInstitutionSource(source,record);
}
const oldFrameSHA=new Map([[1,'d7732364624d1ac0d6994ae5cb26b38818ce22e613a90837473a2e790621bf90'],[2,'17eb47c0ccd7169d3ad9bcbc3d8824a7437f946b301dbcfb5ff069177cb69e51'],[3,'660b84cb6c1bc6a385d68bef4b9de136a2a164e426db95622b64ab925a740d5b'],[4,'25811ce85468ebfa88ff39358aef8ab8608398e8e9c95c8afb16e5346cb4cbc6']]);
export function isAuditOnlyIncompleteUICInstitutionFrame(f,frameSHA){
 const p=pins.get(f?.page);return !!p&&(frameSHA===undefined||frameSHA===oldFrameSHA.get(f.page))&&f.sourceOnly===true&&f.paintAuthority===false&&f.saveAuthority===false&&f.edition===edition&&f.schema==='public-draft-page-frame-v1'&&f.retainedSearchableProofSHA===p[1]&&f.beforeSHA===p[2]&&f.afterSHA===p[3]&&!!readCurrentUICInstitutionEditionPage(edition,f.page);
}
// Exact current UIC p3 control source variants. The micro sign character
// represents the same physical unit in one actual source cell. Only these
// earlier reviewed meanings may be superseded by the exact approved current
// image association, not arbitrary differing source/target strings.
const priorVariants=new Map([
 ['Applied Force (mg):',['觸針施力（mg）：','Applied Force (mg):','施力 (mg)：']],
 ['Stylus Radius (µm):',['觸針半徑（µm）：','Stylus Radius (μm):','探針半徑 (μm)：']],
 ['Vertical Ranging:',['垂直量程設定：','Vertical Ranging:','垂直量程：']],
 ['Range/Resolution:',['量程／解析度：','Range/Resolution:','量程／解析度：']]
]);
export function currentUICReviewedCellVariant(c,r){
 if(c.edition!==edition||c.page!==3||c.group!=='uic-form-fields'||c.operatorIndex!==769||c.rgbaSHA!=='bee156d3f5d5c61a594905a0211e78a6bc70ce9b6c753381ae980d42e3e6a0fe')return false;
 const p=priorVariants.get(c.source);if(!p||c.target!==p[0]||r.source!==p[1]||r.target!==p[2])return false;
 return readAcceptedPageAssociation({edition,page:3,kind:'image',source:r.source})?.translation===r.target;
}

export function exactCurrentUICFormCellGroup(claims){return Array.isArray(claims)&&claims.length===priorVariants.size&&new Set(claims.map(c=>c.source)).size===priorVariants.size&&claims.every(c=>c.edition===edition&&c.page===3&&c.group==='uic-form-fields'&&c.operatorIndex===769&&priorVariants.get(c.source)?.[0]===c.target);}

// UIC p4's historical source-review manifest counted six raster paints but
// only five upright names. Preserve the immutable old review; this separate
// source-only closure binds the actual mirrored nontext navigation graphic
// plus the existing actual physical vacuum switch's three readable labels.
const reflectedP4=Object.freeze({operatorIndex:1249,xref:48,ref:'48R',width:215,height:216,box:Object.freeze([370.119,245.74,434.8,310.86]),matrix:Object.freeze([-64.681,0,0,65.12,434.8,245.74]),rgbaSHA:'728967209f5e216453b96895d4a4226eb6a064dd15fef5d785cd67ab0d0f5eea',originalRGBSHA:'d6f35d0db2f935e3b3384c3ce8cc04997c1e47f3f87239c2b94fa8e09fdbe715',rawAssetSHA:'50ca51a53699df614837487897e2cec3e1f7ca0877c54e526c89cd94d6effecf',opaque:true,nonOpaquePixels:0,disposition:'exact-source-reflected-navigation-map-nontext-preserve-original'});
const vacuumP4=Object.freeze({operatorIndex:1228,xref:45,ref:'45R',width:324,height:203,rgbaSHA:'0efa1c18f957113cbff94c358e0251c07b7a7576ba628c77bfebea973b348cc2',originalRGBSHA:'68c091d56e4446c12ea382b4ca0dece8d161345e1bb0c1d4c423d7c2e3d14b2b',decodedAssetSHA:'3cbe9b32ddf2e7a356cdd31a43ffd2d2ee46d09cfbb74f2b20513e41f54a765a',rows:Object.freeze([Object.freeze({source:'ON',target:'開啟',literal:false}),Object.freeze({source:'STAGE VAC',target:'載台真空',literal:false}),Object.freeze({source:'OFF',target:'關閉',literal:false})])});
export function readCurrentUICReflectedSourceClosure({source,record,reflected,current,native}={}){
 try{
  const institution=readCurrentUICInstitutionSource(source,record);
  if(current?.()!==true||!institution||institution.completeRoster||source.page!==4||source.objects.length!==5||source.inventory.rasterCount!==6||record.image.imageReview.images!==5||!Array.isArray(reflected)||reflected.length!==1)return null;
  const [live]=reflected,near=(a,b)=>Array.isArray(a)&&a.length===b.length&&a.every((v,i)=>Math.abs(v-b[i])<=1e-6);
  if(live.operatorIndex!==reflectedP4.operatorIndex||live.width!==reflectedP4.width||live.height!==reflectedP4.height||!near(live.anchor,reflectedP4.box)||!near(live.matrix,reflectedP4.matrix)||typeof live.name!=='string'||!live.name||source.objects.some(o=>o.operatorIndex===live.operatorIndex))return null;
  const candidates=source.objects.filter(o=>['operatorIndex','xref','width','height','rgbaSHA','originalRGBSHA','ref'].every(k=>o[k]===vacuumP4[k])&&o.opaque===true&&o.nonOpaquePixels===0&&o.rawAssetSHA===vacuumP4.decodedAssetSHA&&o.disposition==='exact-source-protected-raster-preserved-without-localization');
  const compact=compactReviews.get(record),sourceSHA='6154e80dda314328936f0be36f7e1d94a691438b4db8078acf8a378854e36f2a',targetSHA='ed7adfb6e12f4ecfd3d18215bcf764c728458e6c43ba500c8912ed08b2678251';
  const nativeContext=()=>compact?compact.source===source&&compact.pin.firstBodySourceSHA===sourceSHA&&compact.pin.firstBodyTargetSHA===targetSHA&&native?.p===4&&native.units?.[0]?.orig===native.units?.[0]?.text&&sha(native.units[0].orig)===sourceSHA:sha(record.body?.lines?.[0])===sourceSHA&&sha(record.body?.result?.[0])===targetSHA;
  if(candidates.length!==1||!nativeContext())return null;const [o]=candidates;
  const group=Object.freeze({operatorIndex:o.operatorIndex,width:o.width,height:o.height,anchor:Object.freeze(o.box.slice()),ref:o.ref,assetSHA:o.rgbaSHA,rgbaSHA:o.rgbaSHA,originalRGBSHA:o.originalRGBSHA,rawAssetSHA:o.rawAssetSHA,decodedOpaque:true,rows:Object.freeze(vacuumP4.rows.map(r=>Object.freeze({source:r.source,translation:r.target,ink:'#141414'})))});
  const reflectedStamp=JSON.stringify(reflected);let valid=true;
  const liveCurrent=()=>{try{return valid=valid&&current()===true&&nativeContext()&&JSON.stringify(reflected)===reflectedStamp;}catch{return valid=false;}};
  return liveCurrent()?Object.freeze({owner:reflectedP4,institution,rows:vacuumP4.rows,group,completeRoster:true,current:liveCurrent,sourceOnly:true,paintAuthority:false,saveAuthority:false,automaticStore:false}):null;
 }catch{return null;}
}
