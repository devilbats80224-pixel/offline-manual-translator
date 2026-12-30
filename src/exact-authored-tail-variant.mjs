// Source-only effective reading for two independently recovered printed tail
// owners. The captured original pack and whole-document skeleton/archives
// remain immutable. This is not native source, paint, learning or Save authority.
import {boundedSourceSHA256 as sha} from './bounded-source-sha.mjs';
import {nativeItemOwnershipForPage,nativeOwnedLineIndicesForPage} from './native-item-ownership.mjs';
import {readNativeRecoveredLegacyOwnerMap} from './native-page-text.mjs';
import {printedNumericInvariant} from './printed-literal-policy.mjs';
const pins=[
 {edition:'e39aad0ef6b51cc4a807fc5705a3cc2367cd511fea639813693fff9104ed5ee3',identity:'0864348a288f0ec17afa224e7e00eb60b0a8893b84d012264f9d1dfeef291394',bytes:1433086,page:5,count:9,oldPage:'d967cc8ac8baa06f1f428cbdb1e265300f09e51f92bbc18af3b50428a7224e3e',oldSkeleton:'2e60e165b8ae4c97ecb3207568001c0f2965614e82032548b196f9c2b96bf214',oldSource:'87191298c54f1424b167000914e60ff55787f1276b6cfcd615ccfae1f3ed6350',currentSource:'fed6d3a3367f3fdc6fa1a215d83bd4c9e0aea18f90d9cc492ff386d7a67b6b2e',ordinal:5,oldCount:13,rawCount:48,rawGraph:'72eee8422f6ba42ae8d84f76b6023e7f35b51bcabfab6f5af68cd4c27ee4dac1',oldOwners:[[12,14,16,17]],owner:[12,14,16,17,18],tail:{str:'& 16)',transform:[12,0,0,12,126,662.2199999999999],width:29.559600000000035,height:12},oldTargets:['持續重複步驟 4 至 7 所述的刷洗、擦拭、沖洗程序，處理 LAM 2300 氧化物蝕刻零件 其餘區域（見圖 14、15）。'],target:'持續重複步驟 4 至 7 所述的刷洗、擦拭、沖洗程序，處理 LAM 2300 氧化物蝕刻零件其餘區域（見圖 14、15、16）。'},
 {edition:'cdbbb2b056c4b96c6743f881d3f8bfde0c1ede949a8d6f70f1948b507b293178',identity:'24a16b786a480dc1ee1de0244bfea41472ffc1eec9b8354c98f2cf7b55c4d8c7',bytes:1315898,page:4,count:10,oldPage:'e406b2d2fdb0d9b2cccae5f59079b41703e251ebbe3d7b61ac52722cee69c49b',oldSkeleton:'99e844c479b9e2e270676d864de8f60f82a2b3863c4330594150f54b59a3df46',oldSource:'f14c7b5ff86b16af04b20295071c753c5c705d0396b271a190da00f16b9939bd',currentSource:'9b88ea2f1902ff85295e46afc39e9c778a2187d6b95c54df9476ba4f28e38fb3',ordinal:14,oldCount:19,rawCount:90,rawGraph:'c7fa5e6779a3637211ebd48f88480762d5a0367da95ba79449195f1fef8fbf61',oldOwners:[[67,68,70,71,72,73],[74]],owner:[67,68,70,71,72,73,74],tail:{str:'water',transform:[10.02,0,0,10.02,83.93955,328.740132],width:28.384656000000007,height:10.02},oldTargets:['圖 8：用去離子水清除 UltraSOLV® 無塵清潔海綿上的沉積物。','水'],target:'圖 8：用去離子水清除 UltraSOLV® 無塵清潔海綿上的沉積物。'}
];
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b),digest=a=>sha(JSON.stringify(a));
const selected=edition=>pins.find(p=>p.edition===edition);
export function hasExactAuthoredTailVariant(edition,page){const p=selected(edition);return !!p&&(page===undefined||p.page===page);}
// Only this installed source capture and the changed original member(s)
// match. Copy old boxes unchanged and append exactly the authored new line.
export function readExactAuthoredTailVariant(pack){
 try{
  const p=selected(pack?.rawSHA);if(!p||pack.edition!==p.identity||pack.rawBytes!==p.bytes||pack.pages!==p.count||pack.nativeSkeletonSHA!==p.oldSkeleton||pack.paintAuthority!==false||pack.automaticStore!==false)return null;
  const old=pack.nativeSkeleton?.[p.page-1],body=pack.body?.[p.page-1],n=p.ordinal,d=p.oldOwners.length;
  if(!old||!body||old.p!==p.page||old.label!==body.label||digest(old)!==p.oldPage||digest(body.lines)!==p.oldSource||old.units.length!==p.oldCount||!same(old.units.map(u=>u.orig),body.lines)||old.units.some(u=>u.orig!==u.text)||!Array.isArray(body.unresolved)||body.unresolved.length!==p.oldCount||!same(body.result.slice(n,n+d),p.oldTargets)||body.unresolved.slice(n,n+d).some(Boolean))return null;
  const section=structuredClone(old),next=structuredClone(body),u=section.units[n],last=u.boxes.at(-1);
  if(!last||!last.styleRuns?.length)return null;
  let box;
  if(d===2){const tail=section.units[n+1];if(tail.orig!==p.tail.str||tail.text!==p.tail.str||tail.boxes.length!==1)return null;box=tail.boxes[0];}
  else{
   const t=p.tail,run=last.styleRuns.at(-1);
   box={x:t.transform[4],y:t.transform[5],w:29.559600000000046,h:t.height,text:t.str,orig:t.str,noOverlay:false,styleRuns:[{text:t.str,fontName:run.fontName,x:t.transform[4],y:t.transform[5],w:t.width}],tr:null};
  }
  u.boxes.push(box);u.text=u.orig=u.orig+' '+p.tail.str;
  section.units.splice(n,d,u);next.lines.splice(n,d,u.orig);next.result.splice(n,d,p.target);next.unresolved.splice(n,d,false);
  if(digest(next.lines)!==p.currentSource||!same(section.units.map(x=>x.orig),next.lines)||!printedNumericInvariant(u.orig,p.target).exact)return null;
  return Object.freeze({page:p.page,section,body:next,sourceOnly:true,semanticApproved:false,paintAuthority:false,automaticStore:false,saveAuthority:false});
 }catch{return null;}
}
// Optional exact actual hydration check: rely on the real extractor's
// native raw-object custody, not arbitrary geometry or caller strings.
export function verifyCurrentAuthoredTailVariant({edition,page,raw,section}={}){
 try{
  const p=selected(edition);if(!p||p.page!==page||section?.p!==page||raw?.items?.length!==p.rawCount||digest(raw.items.map(x=>[x.str,x.transform,x.width,x.height,x.dir,x.hasEOL]))!==p.rawGraph||digest(section.units.map(u=>u.orig))!==p.currentSource||section.units.some(u=>u.orig!==u.text))return false;
  const legacy=readNativeRecoveredLegacyOwnerMap(raw,section),actual=nativeItemOwnershipForPage(section),previous=legacy&&nativeItemOwnershipForPage(legacy.legacy),n=p.ordinal,d=p.oldOwners.length;
  if(!legacy?.current()||!actual||!previous||digest(legacy.legacy.units.map(u=>u.orig))!==p.oldSource||!same(actual.rows[n]?.indices,p.owner)||!same(nativeOwnedLineIndicesForPage(section,n,raw)?.flat(),p.owner)||legacy.map([n])!==null||p.oldOwners.some((inds,i)=>!same(previous.rows[n+i]?.indices,inds)))return false;
  const t=raw.items[p.owner.at(-1)],before=raw.items[p.owner.at(-2)];
  if(!t||t.str!==p.tail.str||!same(t.transform,p.tail.transform)||t.height!==p.tail.height||t.width!==p.tail.width||t.fontName!==before?.fontName||actual.rows.some((r,i)=>i!==n&&r?.indices.some(k=>p.owner.includes(k))))return false;
  return legacy.legacy.units.every((u,i)=>i>=n&&i<n+d||same(legacy.map([i]),[i>=n+d?i-d+1:i]));
 }catch{return false;}
}
