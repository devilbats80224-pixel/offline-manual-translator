import {fo10TiledCoverEdition,readFo10TiledCoverVariant,verifyFo10TiledCover} from './fo10-tiled-cover-source.mjs';
import {layoutMarkerEdition,readAuthoredLayoutMarkerVariant,verifyAuthoredLayoutMarkerProjection} from './native-authored-layout-marker.mjs';
// Source-only effective reading for two independently recovered printed tail
// owners. The captured original pack and whole-document skeleton/archives
// remain immutable. This is not native source, paint, learning or Save authority.
import {boundedSourceSHA256 as sha} from './bounded-source-sha.mjs';
import ritOutlinePins from './exact-authored-rit-outline-source-pins.json' with {type:'json'};
import outlinePin from './exact-authored-outline-source-pin.json' with {type:'json'};
import {readApprovedDomainRelation} from './approved-domain-relations.mjs';
import {nativeAuthoredOutlinePrefixes} from './native-outline-prefix.mjs';
import clockPin from './exact-authored-clock-source-pin.json' with {type:'json'};
import {isPdfAuthoredAdjacentClock} from './pdf-grouping.mjs';
import supplierPins from './exact-authored-supplier-source-pins.json' with {type:'json'};
import {readReviewedSupplierMaintenanceRole} from './reviewed-supplier-maintenance-roles.mjs';
import temperaturePins from './exact-authored-temperature-range-pins.json' with {type:'json'};
import {nativeTemperatureRangeSource} from './native-temperature-range-source.mjs';
import {nativeLineSourceProjection,nativeItemOwnershipForPage,nativeOwnedLineIndicesForPage} from './native-item-ownership.mjs';
import {readNativeRecoveredLegacyOwnerMap,readNativePreSopHeadingOwnerMap,readNativePreClockOwnerMap,readNativePreOutlineOwnerMap,readNativePreOutlineRawLease} from './native-page-text.mjs';
import {printedNumericInvariant} from './printed-literal-policy.mjs';
const pins=[
 {"edition":"7aa52f4996f7c78b6d61d3768cba3408fa5bb1f2b7af23d18c473ad967b6c451","identity":"45d501cf953bed856e4a859c750309ea870f5ec49e6c48e4a3bab0bde9283d21","bytes":1082374,"page":5,"count":9,"oldPage":"9d0bb45f3f786520c2c5306a8999252b93ec680bf8bf1ffd0af21e13f303c828","oldSkeleton":"c7d4027104a753c1d0a164f3d79f6010fa829911ca76704cc343aedb8ad57b89","oldSource":"00a9b3bd4062aeccc5181f1d0fe27eff56775bd3a8923236a572df04a3975ee9","currentSource":"b130df56670170b4335f38cd2e740902c3369d0919c9502f73683cc7ae57dc44","ordinal":10,"oldCount":14,"rawCount":69,"rawGraph":"c2e4e827c4d792c2a73eb141b8fe0cc0d05544bdc7e619a4c8adaaa7e733518e","oldOwners":[[46,48,50,51,52,53,55,56]],"owner":[46,48,50,51,52,53,55,56,57],"tail":{"str":"& 11)","transform":[12,0,0,12,107.99999999999997,414.96000000000004],"width":29.54760000000001,"height":12},"tailBoxWidth":29.547600000000017,"oldTargets":["完成 HDP 圓頂刷洗後，將 HT4536DW 360 Grit 鑽石研磨帶（Diamond ScrubBELT®）套於 FTPEN-1 上，並以去離子水稍微沾濕（見圖 10）。"],"target":"完成 HDP 圓頂刷洗後，取 HT4536DW 360 Grit 鑽石研磨帶（Diamond ScrubBELT®），裝到 FTPEN-1 上。以去離子水稍微潤濕（見圖 10、11）。","oldUnresolved":[true],"shareUnchangedReading":true},
 {edition:'e39aad0ef6b51cc4a807fc5705a3cc2367cd511fea639813693fff9104ed5ee3',identity:'0864348a288f0ec17afa224e7e00eb60b0a8893b84d012264f9d1dfeef291394',bytes:1433086,page:5,count:9,oldPage:'d967cc8ac8baa06f1f428cbdb1e265300f09e51f92bbc18af3b50428a7224e3e',oldSkeleton:'2e60e165b8ae4c97ecb3207568001c0f2965614e82032548b196f9c2b96bf214',oldSource:'87191298c54f1424b167000914e60ff55787f1276b6cfcd615ccfae1f3ed6350',currentSource:'fed6d3a3367f3fdc6fa1a215d83bd4c9e0aea18f90d9cc492ff386d7a67b6b2e',ordinal:5,oldCount:13,rawCount:48,rawGraph:'72eee8422f6ba42ae8d84f76b6023e7f35b51bcabfab6f5af68cd4c27ee4dac1',oldOwners:[[12,14,16,17]],owner:[12,14,16,17,18],tail:{str:'& 16)',transform:[12,0,0,12,126,662.2199999999999],width:29.559600000000035,height:12},oldTargets:['持續重複步驟 4 至 7 所述的刷洗、擦拭、沖洗程序，處理 LAM 2300 氧化物蝕刻零件 其餘區域（見圖 14、15）。'],target:'持續重複步驟 4 至 7 所述的刷洗、擦拭、沖洗程序，處理 LAM 2300 氧化物蝕刻零件其餘區域（見圖 14、15、16）。'},
 {edition:'cdbbb2b056c4b96c6743f881d3f8bfde0c1ede949a8d6f70f1948b507b293178',identity:'24a16b786a480dc1ee1de0244bfea41472ffc1eec9b8354c98f2cf7b55c4d8c7',bytes:1315898,page:4,count:10,oldPage:'e406b2d2fdb0d9b2cccae5f59079b41703e251ebbe3d7b61ac52722cee69c49b',oldSkeleton:'99e844c479b9e2e270676d864de8f60f82a2b3863c4330594150f54b59a3df46',oldSource:'f14c7b5ff86b16af04b20295071c753c5c705d0396b271a190da00f16b9939bd',currentSource:'9b88ea2f1902ff85295e46afc39e9c778a2187d6b95c54df9476ba4f28e38fb3',ordinal:14,oldCount:19,rawCount:90,rawGraph:'c7fa5e6779a3637211ebd48f88480762d5a0367da95ba79449195f1fef8fbf61',oldOwners:[[67,68,70,71,72,73],[74]],owner:[67,68,70,71,72,73,74],tail:{str:'water',transform:[10.02,0,0,10.02,83.93955,328.740132],width:28.384656000000007,height:10.02},oldTargets:['圖 8：用去離子水清除 UltraSOLV® 無塵清潔海綿上的沉積物。','水'],target:'圖 8：用去離子水清除 UltraSOLV® 無塵清潔海綿上的沉積物。'},
 {"edition":"cdbbb2b056c4b96c6743f881d3f8bfde0c1ede949a8d6f70f1948b507b293178","identity":"24a16b786a480dc1ee1de0244bfea41472ffc1eec9b8354c98f2cf7b55c4d8c7","bytes":1315898,"page":9,"count":10,"oldPage":"ba80b60c0007641ef55cc6ed7ffd230baca1aeb1e77c9ab7c0d1183300c57f7b","oldSkeleton":"99e844c479b9e2e270676d864de8f60f82a2b3863c4330594150f54b59a3df46","oldSource":"eabdd14d47ee0c1007d6cd79ab3c5b2b71fe13efeae1978a8fd128ce90d42f9a","currentSource":"c7aeafa228b469da2e5551b1e4a125487efbf67fc2cf7f828adddca09ac27bbc","ordinal":17,"oldCount":19,"rawCount":118,"rawGraph":"c76e5c2e81df76d072046d98641d61985b64878f0401e20e006d736a4a1ec224","oldOwners":[[102,103,104,105,106,107]],"owner":[102,103,104,105,106,107,108],"tail":{"str":"9600","transform":[10.02,0,0,10.02,50.39960400000001,200.63880000000006],"width":25.460820000000005,"height":10.02},"tailBoxWidth":25.460820000000012,"oldTargets":["圖 22a：擦遍 LAM 後，原本使用的廠內擦拭布。"],"target":"圖 22a：完全擦拭 LAM 9600 後的廠內原有擦拭布。"},
 {"edition":"c3282c495a90aff9f9ef0e6d472a6d5ef61a4e5c272e3e3e30b8fd5284609fb3","identity":"111164322f64269426a13ea3ee51c7cd99d538443cb73ead11e9fe8a1743105a","bytes":352157,"page":3,"count":7,"oldPage":"dce36c059bb8759b4e04100b6120b41cd721f2a355207b3edb10a49fd6c5fc40","oldSkeleton":"135cf65158e3c195109cc974d8646625dc3caf2c0f66b3400a1c60afffffc071","oldSource":"d2092c0f330c307b82ab2d6aaf9e019ca7668ea1f5f20196c0362ed8574d511d","currentSource":"499ddb2eb0a5f899ef9ea752daba70ec4a39e9f3fc88cbc4c9b9bfbc77869b81","ordinal":16,"oldCount":18,"rawCount":91,"rawGraph":"dc97160eebf8d0aacfefce6c06811d3ea77e84d42ee0f7dd3fabfb2776d86abb","oldOwners":[[83,85,86,87,88,89],[90]],"owner":[83,85,86,87,88,89,90],"tail":{"str":"wall","transform":[10.02,0,0,10.02,73.61955,175.979616],"width":19.661243999999996,"height":10.02},"tailBoxWidth":19.661243999999996,"oldTargets":["圖 4：圖示為用沾濕的無塵清潔海綿（UltraSOLV® Sponge），擦去 WxP 腔室上的沉積物。","牆面"],"target":"圖 4：用沾濕的無塵清潔海綿（UltraSOLV® Sponge）擦去 WxP 腔室內壁的沉積物。"},
 {"edition":"fc1db5e63dbbd88707c247779d1a218aec441c8764069e7e9646553e3f3d0e1f","identity":"eeef45b1c54e55e1d2bdc76078497122e48cb0b0cce0c656fff8b44c4eb90de3","bytes":342075,"page":3,"count":4,"oldPage":"79b0c1cf725a2eda756a03be4fa2637212a96904a2307f644490f421c32ecf06","oldSkeleton":"78e7ba36a39a76614fadd2ae148af63abf71917776ef660cea72e2eb60b52504","oldSource":"20108e1e1a624631a94d045338ce4cc46c048eb2e986b6dae43a51b54aa706cf","currentSource":"728f9be1b461c84c2928584e6ccd230c06fa319024f9af01a8a2e1257ad5c045","ordinal":10,"oldCount":20,"rawCount":102,"rawGraph":"049713248445fa26469608549c4392a4513546c6078940507517a01a3d013102","oldOwners":[[31,32,33,34],[35]],"owner":[31,32,33,34,35],"tail":{"str":"DEFECTS","transform":[11.2898,0,0,11.2898,280.08073254,447.83919768000004],"width":50.5037913199999,"height":11.2898},"tailBoxWidth":50.50379131999989,"oldTargets":["在程序最後一道擦拭中使用 HT5790S MIRAWIPES® 高纖無塵布，是有效去除微粒的關鍵步驟。","防禦"],"target":"在程序最後一道擦拭中使用 HT5790S MIRAWIPES® 高纖無塵布，是有效去除微粒缺陷的關鍵步驟。"}
];
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b),digest=a=>sha(JSON.stringify(a));
const allPins=[...pins,...temperaturePins,...supplierPins,clockPin,outlinePin,...ritOutlinePins];
const selected=(edition,page)=>allPins.find(p=>p.edition===edition&&(page===undefined||p.page===page));
export const exactAuthoredTailPages=edition=>Array.from(new Set([...(edition===layoutMarkerEdition||edition===fo10TiledCoverEdition?[1]:[]),...allPins.filter(p=>p.edition===edition).map(p=>p.page)]));
export function hasExactAuthoredTailVariant(edition,page){return (edition===layoutMarkerEdition||edition===fo10TiledCoverEdition)&&page===1||!!selected(edition,page);}
// A verified same-cardinality source correction can retain other archived
// reading groups. The caller still checks each original member's source and
// target; this does not admit changed members or confer paint/Save authority.
export function matchesExactTailUnchangedReadingPage(edition,page,oldSHA,sources){
 const p=selected(edition,page);
 return !!(p?.shareUnchangedReading===true&&p.oldOwners.length===1&&!p.split&&Array.isArray(sources)&&sources.length===p.oldCount&&oldSHA===p.oldSource&&digest(sources)===p.currentSource);
}
// Only this installed source capture and the changed original member(s)
// match. Copy old boxes unchanged and append exactly the authored new line.
export function readExactAuthoredTailVariant(pack,page){
 try{
  if(pack?.rawSHA===fo10TiledCoverEdition&&page===1)return readFo10TiledCoverVariant(pack,page);
  if(pack?.rawSHA===layoutMarkerEdition&&page===1)return readAuthoredLayoutMarkerVariant(pack,page);
  const p=selected(pack?.rawSHA,page);if(!p||pack.edition!==p.identity||pack.rawBytes!==p.bytes||pack.pages!==p.count||pack.nativeSkeletonSHA!==p.oldSkeleton||pack.paintAuthority!==false||pack.automaticStore!==false)return null;
  const old=pack.nativeSkeleton?.[p.page-1],body=pack.body?.[p.page-1];
  if(p.schema==='exact-authored-outline-source-v1')return effectiveOutlineVariant(p,old,body);
  const n=p.ordinal,d=p.oldOwners.length;
  if(!old||!body||old.p!==p.page||old.label!==body.label||digest(old)!==p.oldPage||digest(body.lines)!==p.oldSource||old.units.length!==p.oldCount||!same(old.units.map(u=>u.orig),body.lines)||old.units.some(u=>u.orig!==u.text)||!Array.isArray(body.unresolved)||body.unresolved.length!==p.oldCount||!same(body.result.slice(n,n+d),p.oldTargets)||!same(body.unresolved.slice(n,n+d),p.oldUnresolved??Array(d).fill(false)))return null;
  const section=structuredClone(old),next=structuredClone(body),u=section.units[n],last=u.boxes.at(-1);
  if(p.split){
   const q=p.split;
   if(d!==1||u.boxes.length!==3||q.sourceParts.length!==2||q.targets.length!==2||q.sourceParts.join(' ')!==u.orig||q.owners.length!==2||!same(q.owners.flat(),p.oldOwners[0])||q.owners[0].length!==2||q.owners[1].length!==1||q.heading.str!==q.sourceParts[1]||last.x!==q.heading.transform[4]||last.y!==q.heading.transform[5]||last.h!==q.heading.height||last.w!==q.heading.transform[4]+q.heading.width-last.x)return null;
   const title={...u,orig:q.sourceParts[0],text:q.sourceParts[0],boxes:u.boxes.slice(0,2)},heading={...u,orig:q.sourceParts[1],text:q.sourceParts[1],boxes:[last]};
   section.units.splice(n,1,title,heading);next.lines.splice(n,1,...q.sourceParts);next.result.splice(n,1,...q.targets);next.unresolved.splice(n,1,false,false);
   if(q.targets.some((t,i)=>readReviewedSupplierMaintenanceRole(q.sourceParts[i],next.lines)!==t)||!Array.isArray(q.amendments)||q.amendments.length!==2||q.amendments.some(a=>!Number.isSafeInteger(a.ordinal)||a.ordinal<=n||body.lines[a.ordinal]!==a.source||body.result[a.ordinal]!==a.oldTarget||next.lines[a.ordinal+1]!==a.source||readReviewedSupplierMaintenanceRole(a.source,next.lines)!==a.target||!printedNumericInvariant(a.source,a.target).exact))return null;
   for(const a of q.amendments)next.result[a.ordinal+1]=a.target;
   if(digest(next.lines)!==p.currentSource||!same(section.units.map(x=>x.orig),next.lines))return null;
   return Object.freeze({page:p.page,section,body:next,sourceOnly:true,semanticApproved:false,paintAuthority:false,automaticStore:false,saveAuthority:false});
  }
  if(!last||!last.styleRuns?.length)return null;
  if(p.inlineClock){
   const c=p.inlineClock,font=last.styleRuns.at(-1).fontName,prior={...c.prior,fontName:font},clock={...c.clock,fontName:font},between=c.between.map(r=>({...r,fontName:font})),style=last.styleRuns.at(-1);
   if(d!==1||c.lineOwner.at(-1)!==p.owner.at(-1)||!same(p.oldOwners[0],p.owner.slice(0,-1))||style.text!==prior.str||style.x!==prior.transform[4]||style.y!==prior.transform[5]||style.w!==prior.width||!last.text.endsWith(prior.str)||last.orig!==last.text||!isPdfAuthoredAdjacentClock(prior,clock,{between})||!same(clock.transform,p.tail.transform)||clock.str!==p.tail.str)return null;
   const text=last.text+' '+clock.str;u.boxes[u.boxes.length-1]={...last,text,orig:text,w:clock.transform[4]+clock.width-last.x,styleRuns:[...last.styleRuns,{text:clock.str,fontName:font,x:clock.transform[4],y:clock.transform[5],w:clock.width}]};
   u.orig=u.text=u.orig+' '+clock.str;next.lines[n]=u.orig;next.result[n]=p.target;next.unresolved[n]=false;
   if(digest(next.lines)!==p.currentSource||!same(section.units.map(x=>x.orig),next.lines)||!printedNumericInvariant(u.orig,p.target).exact)return null;
   return Object.freeze({page:p.page,section,body:next,sourceOnly:true,semanticApproved:false,paintAuthority:false,automaticStore:false,saveAuthority:false});
  }
  if(p.rawRuns){
   if(d!==5||p.rawRuns.length!==5||p.owner.length!==5||p.oldOwners.some((v,i)=>!same(v,[p.owner[i]])))return null;
   const pieces=section.units.slice(n,n+d),font=pieces[0]?.boxes?.[0]?.styleRuns?.[0]?.fontName;
   const runs=p.rawRuns.map(r=>({...r,fontName:font}));
   if(!font||nativeTemperatureRangeSource(runs)?.source!==p.source||pieces.some((v,i)=>{const r=runs[i],b=v.boxes?.[0],s=b?.styleRuns?.[0];return v.orig!==r.str||v.text!==r.str||v.boxes?.length!==1||b.noOverlay!==false||b.styleRuns?.length!==1||s.fontName!==font||s.text!==r.str||s.x!==r.transform[4]||s.y!==r.transform[5]||s.w!==r.width||b.x!==r.transform[4]||b.y!==r.transform[5]||b.w!==nativeLineSourceProjection([r]).w||b.h!==nativeLineSourceProjection([r]).h;}))return null;
   const line={...nativeLineSourceProjection(runs),noOverlay:false,styleRuns:runs.map(r=>({text:r.str,fontName:font,x:r.transform[4],y:r.transform[5],w:r.width})),tr:null};
   // Five legacy printed fragments become exactly one authored measurement.
   u.boxes=[line];u.orig=u.text=p.source;
   section.units.splice(n,d,u);next.lines.splice(n,d,u.orig);next.result.splice(n,d,p.target);next.unresolved.splice(n,d,false);
   if(digest(next.lines)!==p.currentSource||!same(section.units.map(x=>x.orig),next.lines)||!printedNumericInvariant(u.orig,p.target).exact)return null;
   return Object.freeze({page:p.page,section,body:next,sourceOnly:true,semanticApproved:false,paintAuthority:false,automaticStore:false,saveAuthority:false});
  }
  let box;
  if(d===2){const tail=section.units[n+1];if(tail.orig!==p.tail.str||tail.text!==p.tail.str||tail.boxes.length!==1)return null;box=tail.boxes[0];}
  else{
   const t=p.tail,run=last.styleRuns.at(-1);
   box={x:t.transform[4],y:t.transform[5],w:p.tailBoxWidth??29.559600000000046,h:t.height,text:t.str,orig:t.str,noOverlay:false,styleRuns:[{text:t.str,fontName:run.fontName,x:t.transform[4],y:t.transform[5],w:t.width}],tr:null};
  }
  u.boxes.push(box);u.text=u.orig=u.orig+' '+p.tail.str;
  section.units.splice(n,d,u);next.lines.splice(n,d,u.orig);next.result.splice(n,d,p.target);next.unresolved.splice(n,d,false);
  if(digest(next.lines)!==p.currentSource||!same(section.units.map(x=>x.orig),next.lines)||!printedNumericInvariant(u.orig,p.target).exact||p.oldUnresolved?.some(Boolean)&&readApprovedDomainRelation(u.orig,next.lines)!==p.target)return null;
  return Object.freeze({page:p.page,section,body:next,sourceOnly:true,semanticApproved:false,paintAuthority:false,automaticStore:false,saveAuthority:false});
 }catch{return null;}
}
// Restore only the two independently recovered numeric prefix members of
// this exact original page. Every untouched original unit/target and the
// historical skeleton remain byte-identical. Not an original owner proof.
function effectiveOutlineVariant(p,old,body){
 try{
  if(!old||!body||old.p!==p.page||old.label!==body.label||digest(old)!==p.oldPage||digest(body.lines)!==p.oldSource||old.units.length!==p.oldCount||
     !same(old.units.map(u=>u.orig),body.lines)||old.units.some(u=>u.orig!==u.text)||!Array.isArray(body.unresolved)||body.unresolved.length!==p.oldCount)return null;
  const section=structuredClone(old),next=structuredClone(body);
  for(const m of p.members){
   const n=m.ordinal,u=section.units[n],b=u?.boxes?.[0],style=b?.styleRuns?.[0],font=style?.fontName;
   if(!font||body.lines[n]!==m.oldSource||body.result[n]!==m.oldTarget||body.unresolved[n]!==m.oldUnresolved||u.orig!==m.oldSource||!b||b.noOverlay||b.text!==m.first.str||b.orig!==b.text||
      b.styleRuns.length!==1||style.text!==m.first.str||style.x!==m.first.transform[4]||style.y!==m.first.transform[5]||style.w!==m.first.width||b.h!==m.first.height||
      !same(m.owner.slice(1),m.oldOwner)||!same(m.lineOwner,m.owner.slice(0,2)))return null;
   const runs=[m.prefix,m.first].map(r=>({...r,fontName:font})),physical=nativeLineSourceProjection(runs);
   if(!physical||physical.text!==m.prefix.str+' '+m.first.str)return null;
   u.boxes[0]={...physical,noOverlay:false,styleRuns:runs.map(r=>({text:r.str,fontName:font,x:r.transform[4],y:r.transform[5],w:r.width})),tr:null};
   u.orig=u.text=m.prefix.str+' '+m.oldSource;next.lines[n]=u.orig;next.result[n]=m.target;next.unresolved[n]=false;
   if(u.orig!==m.source||!printedNumericInvariant(u.orig,m.target).exact)return null;
  }
  if(!Array.isArray(p.amendments)||p.amendments.some(a=>!Number.isSafeInteger(a.ordinal)||p.members.some(m=>m.ordinal===a.ordinal)||body.lines[a.ordinal]!==a.source||body.result[a.ordinal]!==a.oldTarget||body.unresolved[a.ordinal]!==a.oldUnresolved||next.lines[a.ordinal]!==a.source||readApprovedDomainRelation(a.source,next.lines)!==a.target||!printedNumericInvariant(a.source,a.target).exact))return null;
  for(const a of p.amendments){next.result[a.ordinal]=a.target;next.unresolved[a.ordinal]=false;}
  if(digest(next.lines)!==p.currentSource||!same(section.units.map(u=>u.orig),next.lines))return null;
  return Object.freeze({page:p.page,section,body:next,sourceOnly:true,semanticApproved:false,paintAuthority:false,automaticStore:false,saveAuthority:false});
 }catch{return null;}
}
function verifyOutlineVariant(p,raw,section,previous=null){
 try{
  const legacy=previous??readNativePreOutlineOwnerMap(raw,section),actual=nativeItemOwnershipForPage(section),old=legacy&&nativeItemOwnershipForPage(legacy.legacy),prefixes=nativeAuthoredOutlinePrefixes(raw.items),changed=new Set(p.members.map(m=>m.ordinal)),owners=new Set(p.members.flatMap(m=>m.owner)),strip=({fontName,...v})=>v;
  if(!legacy?.current()||!actual||!old||digest(legacy.legacy.units.map(u=>u.orig))!==p.oldSource||legacy.legacy.units.length!==section.units.length||prefixes.size!==p.members.length)return false;
  for(const m of p.members){
   const [a,b]=m.owner,q=raw.items[a],space=raw.items[a+1],r=raw.items[b];
   if(prefixes.get(b)!==a||!q||!space||!r||q.fontName!==r.fontName||q.fontName!==space.fontName||!same(strip(q),m.prefix)||!same(strip(space),m.between)||!same(strip(r),m.first)||
      !same(old.rows[m.ordinal]?.indices,m.oldOwner)||!same(actual.rows[m.ordinal]?.indices,m.owner)||!same(nativeOwnedLineIndicesForPage(section,m.ordinal,raw)?.[0],m.lineOwner)||legacy.map([m.ordinal])!==null)return false;
  }
  return actual.rows.every((r,i)=>changed.has(i)||!r?.indices.some(n=>owners.has(n)))&&legacy.legacy.units.every((_,i)=>changed.has(i)||same(legacy.map([i]),[i]))&&legacy.current();
 }catch{return false;}
}
// The zero-raster source review may survive a recovered native outline
// only through the exact old/new authored owner map of this real parser
// extraction. Keep the old review fingerprint and recovered proof separate.
export function captureCurrentAuthoredOutlineSource({edition,page,section}={}){
 try{
  const p=selected(edition,page),lease=readNativePreOutlineRawLease(section),raw=lease?.raw;
  if(!p||p.schema!=='exact-authored-outline-source-v1'||p.page!==page||section?.p!==page||!raw||raw.items.length!==p.rawCount||digest(raw.items.map(x=>[x.str,x.transform,x.width,x.height,x.dir,x.hasEOL]))!==p.rawGraph)return null;
  const legacy=readNativePreOutlineOwnerMap(raw,section);
  if(!legacy||!verifyOutlineVariant(p,raw,section,legacy))return null;
  let valid=true;const current=()=>{try{
   if(!valid||!lease.current()||!legacy.current()||digest(section.units.map(u=>u.orig))!==p.currentSource||section.units.some(u=>u.orig!==u.text))return valid=false;
   const rows=nativeItemOwnershipForPage(section)?.rows;
   return valid=!!rows&&p.members.every(m=>same(rows[m.ordinal]?.indices,m.owner)&&same(nativeOwnedLineIndicesForPage(section,m.ordinal,raw)?.[0],m.lineOwner));
  }catch{return valid=false;}};
  return current()?Object.freeze({oldSourceSHA:p.oldSource,currentSourceSHA:p.currentSource,sourceOnly:true,paintAuthority:false,saveAuthority:false,current}):null;
 }catch{return null;}
}
// Optional exact actual hydration check: rely on the real extractor's
// native raw-object custody, not arbitrary geometry or caller strings.
export function verifyCurrentAuthoredTailVariant({edition,page,raw,section}={}){
 try{
  if(edition===fo10TiledCoverEdition&&page===1)return verifyFo10TiledCover(raw,section);
  if(edition===layoutMarkerEdition&&page===1)return verifyAuthoredLayoutMarkerProjection(raw,section);
  const p=selected(edition,page);if(!p||p.page!==page||section?.p!==page||raw?.items?.length!==p.rawCount||digest(raw.items.map(x=>[x.str,x.transform,x.width,x.height,x.dir,x.hasEOL]))!==p.rawGraph||digest(section.units.map(u=>u.orig))!==p.currentSource||section.units.some(u=>u.orig!==u.text))return false;
  if(p.schema==='exact-authored-outline-source-v1')return verifyOutlineVariant(p,raw,section);
  const legacy=(p.inlineClock?readNativePreClockOwnerMap:p.split?readNativePreSopHeadingOwnerMap:readNativeRecoveredLegacyOwnerMap)(raw,section),actual=nativeItemOwnershipForPage(section),previous=legacy&&nativeItemOwnershipForPage(legacy.legacy),n=p.ordinal,d=p.oldOwners.length;
  if(p.split){
   const q=p.split,heading=raw.items[q.owners[1][0]],first=raw.items[q.owners[0][0]];
   return !!legacy?.current()&&!!actual&&!!previous&&digest(legacy.legacy.units.map(u=>u.orig))===p.oldSource&&same(previous.rows[n]?.indices,p.oldOwners[0])&&q.owners.every((a,i)=>same(actual.rows[n+i]?.indices,a)&&same(nativeOwnedLineIndicesForPage(section,n+i,raw)?.flat(),a))&&legacy.map([n])===null&&heading?.str===q.heading.str&&same(heading.transform,q.heading.transform)&&heading.width===q.heading.width&&heading.height===q.heading.height&&heading.fontName===first?.fontName&&actual.rows.every((r,i)=>i===n||i===n+1||!r?.indices.some(k=>q.owners.flat().includes(k)))&&legacy.legacy.units.every((u,i)=>i===n||same(legacy.map([i]),[i>n?i+1:i]));
  }
  if(!legacy?.current()||!actual||!previous||digest(legacy.legacy.units.map(u=>u.orig))!==p.oldSource||!same(actual.rows[n]?.indices,p.owner)||!same(nativeOwnedLineIndicesForPage(section,n,raw)?.flat(),p.owner)||legacy.map([n])!==null||p.oldOwners.some((inds,i)=>!same(previous.rows[n+i]?.indices,inds)))return false;
  if(p.rawRuns){
   const runs=p.owner.map(i=>raw.items[i]),withoutFont=({fontName,...r})=>r;
   if(nativeTemperatureRangeSource(runs)?.source!==p.source||!same(runs.map(withoutFont),p.rawRuns)||actual.rows.some((r,i)=>i!==n&&r?.indices.some(k=>p.owner.includes(k))))return false;
   return legacy.legacy.units.every((u,i)=>i>=n&&i<n+d||same(legacy.map([i]),[i>=n+d?i-d+1:i]));
  }
  if(p.inlineClock){
   const c=p.inlineClock,a=p.owner.at(-2),b=p.owner.at(-1),before=raw.items[a],clock=raw.items[b],between=raw.items.slice(a+1,b),withoutFont=({fontName,...r})=>r;
   if(!same(withoutFont(before),c.prior)||!same(withoutFont(clock),c.clock)||!same(between.map(withoutFont),c.between)||!isPdfAuthoredAdjacentClock(before,clock,{between})||!same(nativeOwnedLineIndicesForPage(section,n,raw)?.at(-1),c.lineOwner)||actual.rows.some((r,i)=>i!==n&&r?.indices.some(k=>p.owner.includes(k))))return false;
   return legacy.legacy.units.every((u,i)=>i===n||same(legacy.map([i]),[i]));
  }
  const t=raw.items[p.owner.at(-1)],before=raw.items[p.owner.at(-2)];
  if(!t||t.str!==p.tail.str||!same(t.transform,p.tail.transform)||t.height!==p.tail.height||t.width!==p.tail.width||t.fontName!==before?.fontName||actual.rows.some((r,i)=>i!==n&&r?.indices.some(k=>p.owner.includes(k))))return false;
  return legacy.legacy.units.every((u,i)=>i>=n&&i<n+d||same(legacy.map([i]),[i>=n+d?i-d+1:i]));
 }catch{return false;}
}
