import {retiredAuthoredInlineVisualFrame} from '../src/current-authored-inline-frame-revision.mjs';
import {isAuditOnlyIncompleteFo13FigureFrame} from '../src/current-fo13-figure-source.mjs';
import {retiredRitExitVisualFrame} from '../src/current-rit-exit-semantic-revision.mjs';
// Lossless full-product transport for actual source-only draft data. JSON
// source files remain the evidence authority. This does not change public
// Lite, confirmed targets, or any reading/paint/Save gate.
import path from 'node:path';
import {createHash} from 'node:crypto';
import {readReceipt} from '../src/workspace.mjs';
import {validateCompletedVisualFrameRecord,validateInstalledImageReadingCorrections} from '../src/reviewed-results-pack.mjs';
import {readFile} from 'node:fs/promises';
import {readSourcePreviewShards} from './source-preview-shards.mjs';
import {encodeLiteReadingCatalogue} from './lite-catalog-pack.mjs';
import {coreFrameModuleContents} from './core-frame-html-transport.mjs';
import {isAuditOnlyIncompleteUICInstitutionFrame} from '../src/current-uic-institution-source.mjs';
import {isAuditOnlyRetiredSemanticFrame} from './retired-semantic-frame-custody.mjs';
export const coreDraftCatalogues=Object.freeze(['src/public-draft-result-pack.json','src/public-historical-draft-catalog.json','src/public-embedded-image-draft-catalog.json']);
const digest=/^[a-f0-9]{64}$/u;
const hash=x=>createHash('sha256').update(x).digest('hex');
const resultPath='src/public-draft-result-pack.json',framePath='src/public-draft-first-preview.mjs';
const positiveAssociationPaths=['src/reviewed-accepted-page-associations.json','src/positive-approved-semantic-reference-index.json'];
function need(v,reason){if(!v)throw Error('Invalid retained reading recipe binding: '+reason);}
export function bindCoreDraftRecipe({packs,frames,manifest,recipe}){
 need(digest.test(recipe)&&Array.isArray(manifest?.rows)&&Array.isArray(packs)&&Array.isArray(frames),'schema');
 need(packs.length===manifest.rows.length&&new Set(packs.map(p=>p.id)).size===packs.length&&new Set(packs.map(p=>p.rawSHA)).size===packs.length,'unique canonical coverage');
 const byEdition=new Map();
 const boundPacks=packs.map(p=>{
  const m=manifest.rows.filter(r=>r.id===p.id&&r.sha256===p.rawSHA&&r.bytes===p.rawBytes&&r.pages===p.pages);
  need(m.length===1&&p.schema==='public-draft-reading-v1'&&p.distribution==='draft'&&p.automaticStore===false&&p.paintAuthority===false&&digest.test(p.edition)&&digest.test(p.recipe)&&digest.test(p.captureRecipe)&&digest.test(p.captureSHA)&&(!p.capturePackageSHA||digest.test(p.capturePackageSHA)),'exact edition/reading authority');
  need(validateInstalledImageReadingCorrections(p),'exact installed source image reading correction provenance');
  const body=readReceipt(p.body),images=readReceipt(p.images);
  need(body.length===p.pages&&images.length===p.pages&&p.nativeSkeletonRole==='source-metadata-only-no-native-ownership'&&Array.isArray(p.nativeSkeleton)&&p.nativeSkeleton.length===p.pages&&digest.test(p.nativeSkeletonSHA)&&hash(JSON.stringify(p.nativeSkeleton))===p.nativeSkeletonSHA,'source geometry');
  need(p.nativeSkeleton.every((s,i)=>s.p===i+1&&s.label===body[i].label&&s.units.length===body[i].lines.length&&s.units.every((u,k)=>u.text===body[i].lines[k]&&u.orig===u.text&&u.tr===null&&Array.isArray(u.boxes)&&u.boxes.every(b=>[b.x,b.y,b.w,b.h].every(Number.isFinite)&&(!Object.hasOwn(b,'tr')||b.tr===null)))),'exact source/target reading shape');
  need(images.every((s,i)=>s.label.startsWith('PDF 第 '+(i+1)+' 頁 · 圖片辨識待校（')),'exact figure page');
  if(p.figureReadingReview!==undefined){
   const r=p.figureReadingReview;need(r.schema==='exact-bitmap-reading-disposition-v1'&&r.sourceSHA===p.rawSHA&&digest.test(r.sourceInventorySHA)&&r.approved===false&&r.paintAuthority===false&&r.pages.length===p.pages,'reviewed bitmap source metadata');
   need(r.pages.every((row,i)=>row.page===i+1&&digest.test(row.visualCaptureSHA)&&Array.isArray(row.items)&&row.items.length===images[i].imageReview?.images&&new Set(row.items.map(x=>x.operatorIndex)).size===row.items.length&&row.items.every(x=>Number.isSafeInteger(x.operatorIndex)&&x.operatorIndex>=0&&digest.test(x.rgbaSHA)&&Array.isArray(x.box)&&x.box.length===4&&x.box.every(Number.isFinite)&&x.box[2]>x.box[0]&&x.box[3]>x.box[1]&&typeof x.disposition==='string'&&x.disposition.length<128)),'reviewed bitmap occurrence coverage');
  }
  byEdition.set(p.rawSHA,p);
  // Only the runtime semantic recipe is changed, never capture identity,
  // source/geometry, translations, unresolved flags or authority.
  return {...p,recipe};
 });
 const archiveOrigins={};
 need(new Set(frames.map(f=>f.edition+':'+(f.schema==='public-draft-page-frame-v1'?'complete:'+f.page:'first'))).size===frames.length,'unique source frame edition/page/role');
 const boundFrames=frames.flatMap(f=>{
  const p=byEdition.get(f.edition);
  if(f.schema==='public-draft-page-frame-v1'){
   const v=p&&validateCompletedVisualFrameRecord(f,p);
   if(!v&&isAuditOnlyRetiredSemanticFrame(f,p))return [];
   if(retiredRitExitVisualFrame(f,p)){need(v&&hash(v.bodyStamp)===f.bodySHA&&hash(v.imageStamp)===f.imageSHA&&hash(v.before)===f.beforeSHA&&hash(v.after)===f.afterSHA,'exact retired RIT semantic frame custody');return [];}
   need(v&&hash(v.bodyStamp)===f.bodySHA&&hash(v.imageStamp)===f.imageSHA&&hash(v.before)===f.beforeSHA&&hash(v.after)===f.afterSHA,'complete frame exact source/target/geometry/PNG');
   if(retiredAuthoredInlineVisualFrame(f,p)){need(retiredAuthoredInlineVisualFrame(f,p,hash(JSON.stringify(f))),'exact retired authored inline frame custody');return [];}
   if(isAuditOnlyIncompleteFo13FigureFrame(f)){need(isAuditOnlyIncompleteFo13FigureFrame(f,hash(JSON.stringify(f))),'exact incomplete Fo13 figure source frame custody');return [];}
   if(isAuditOnlyIncompleteUICInstitutionFrame(f)){need(isAuditOnlyIncompleteUICInstitutionFrame(f,hash(JSON.stringify(f))),'exact incomplete institution source frame custody');return [];}
   if(f.retainedCombinedProofSHA!==undefined||f.retainedSearchableProofSHA!==undefined)archiveOrigins[p.rawSHA]=p.recipe;
   return [{...f,recipe}];
  }
  need(p&&f.recipe===p.recipe&&f.schema==='public-draft-first-preview-v1'&&f.paintAuthority===false&&f.saveAuthority===false&&digest.test(f.captureRecipe)&&digest.test(f.packageSHA)&&digest.test(f.beforeCaptureSHA)&&digest.test(f.afterCaptureSHA)&&Number.isSafeInteger(f.width)&&Number.isSafeInteger(f.height)&&f.width>0&&f.height>0&&f.width<=0x7fffffff&&f.height<=0x7fffffff&&Number.isSafeInteger(f.width*f.height*4),'frame edition or authority');
  for(const kind of ['before','after']){
   need(typeof f[kind]==='string'&&digest.test(f[kind+'SHA']),'frame format');
   const bytes=Buffer.from(f[kind],'base64');
   need(bytes.toString('base64')===f[kind]&&hash(bytes)===f[kind+'SHA']&&bytes.length>=24&&bytes.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10]))&&bytes.readUInt32BE(16)===f.width&&bytes.readUInt32BE(20)===f.height,'frame exact retained PNG');
  }
  return [{...f,recipe}];
 });
 need(new Set(boundFrames.map(f=>f.edition+':'+(f.schema==='public-draft-page-frame-v1'?'complete:'+f.page:'first'))).size===boundFrames.length,'unique frame edition/page/role');
 need(boundPacks.every(p=>p.allowReadingOnly===true||boundFrames.some(f=>f.edition===p.rawSHA&&(f.schema==='public-draft-first-preview-v1'||f.page===1))),'early reading coverage');
 return {packs:boundPacks,frames:boundFrames,archiveBinding:{recipe,origins:archiveOrigins}};
}
export function coreDraftCataloguePlugin({recipe,htmlFrameTransport}={}){
 if(htmlFrameTransport&&!recipe)throw Error('Exact recipe required for inert core frame transport');
 const allowed=new Set([...coreDraftCatalogues,...positiveAssociationPaths,...(recipe?[framePath]:[])].map(p=>path.resolve(p)));
 let bound,frameModule;
 const current=()=>bound??=Promise.all([readFile(resultPath,'utf8').then(JSON.parse),readSourcePreviewShards(),readFile('src/public-manual-source-manifest.json','utf8').then(JSON.parse)]).then(([packs,frames,manifest])=>bindCoreDraftRecipe({packs,frames,manifest,recipe}));
 return {name:'core-lossless-draft-reading-catalogue',setup(api){
  api.onResolve({filter:/^\.\/retained-archive-build-binding\.mjs$/},args=>recipe&&path.resolve(args.resolveDir,args.path)===path.resolve('src/retained-archive-build-binding.mjs')?{path:'retained-archive-build-binding',namespace:'retained-archive-build-binding'}:undefined);
  api.onLoad({filter:/.*/,namespace:'retained-archive-build-binding'},async()=>{const binding=(await current()).archiveBinding;return {loader:'js',contents:'export default Object.freeze({recipe:'+JSON.stringify(binding.recipe)+',origins:Object.freeze('+JSON.stringify(binding.origins)+')});'};});
  api.onResolve({filter:/^\.\/public-(?:draft-result-pack|historical-draft-catalog|embedded-image-draft-catalog)\.json$|^\.\/(?:reviewed-accepted-page-associations|positive-approved-semantic-reference-index)\.json$|^\.\/public-draft-first-preview\.mjs$/},args=>{const target=path.resolve(args.resolveDir,args.path);return allowed.has(target)?{path:target,namespace:'core-draft-catalog'}:undefined;});
  api.onLoad({filter:/.*/,namespace:'core-draft-catalog'},async args=>{
   if(!allowed.has(args.path))throw Error('Core draft source scope mismatch');
   const isResult=args.path===path.resolve(resultPath),isFrame=args.path===path.resolve(framePath);
   const imports='import {gunzipSync,strFromU8} from "fflate";import {decodeCoreCatalogueBytes} from "./src/core-catalogue-decode.mjs";';
   // A known edition must never inflate all other manuals' original and
   // translated frames. The original evidence stays exact ordered source
   // shards, the shipped lossless transport groups only by authenticated
   // raw edition. Diagnostic enumeration preserves exact original order
   // without a second encoded copy; product readers always supply edition.
   if(isFrame){
    // One source manifest and one archive transport per shared build.
    // Multiple entry bundles must not serialize the same original frames again.
    frameModule??=current().then(({frames})=>coreFrameModuleContents(frames,htmlFrameTransport));
    return {loader:'js',resolveDir:path.resolve('.'),contents:await frameModule};
   }
   const raw=recipe&&isResult?JSON.stringify((await current()).packs):await readFile(args.path,'utf8');
   const encoded=encodeLiteReadingCatalogue(raw);
   const decode='JSON.parse(strFromU8(gunzipSync(decodeCoreCatalogueBytes('+JSON.stringify(encoded)+'))))';
   // Source/positive membership data remains one compressed copy. Its
   // actual JSON is reconstructed once only when the source lookup or
   // accepted-archive validation needs it, not when settings open.
   if(positiveAssociationPaths.some(p=>path.resolve(p)===args.path)){
    const keys=Object.keys(JSON.parse(raw));
    const getters=keys.map(k=>'get '+JSON.stringify(k)+'(){return read()['+JSON.stringify(k)+'];}').join(',');
    return {loader:'js',resolveDir:path.resolve('.'),contents:imports+'let memo;const read=()=>memo??='+decode+';export default Object.freeze({'+getters+'});'};
   }
   return {loader:'js',resolveDir:path.resolve('.'),contents:imports+'export default '+decode+';'};
  });
 }};
}
