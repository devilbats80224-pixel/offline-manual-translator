// Source-only recovery of a broken ToUnicode ligature. Shape/width records
// independently checked against the original embedded glyph tables and the
// exact constituent mappings; no font bytes, vendor font, or word guessing.
// The existing source and physical owner remain unchanged. Each result must
// be handled by the source-only reading route, never the ordinary TM key.
import {boundedSourceSHA256 as sha} from './bounded-source-sha.mjs';
import {verifiedEmbeddedBoldTi} from './native-embedded-ti-constituent.mjs';
import {adjacentOperatorSnapshot} from './rotated-native-frame.mjs';
import {nativeItemOwnershipForPage,nativeLineSourceProjection} from './native-item-ownership.mjs';
const pins=Object.freeze([
 Object.freeze({reading:'ti',width:557,shape:'a81d01419011d745388dce25f83877f0a2c3f7779c8e2b9430ab7f87c49e9298',t:[335,'a6a173465119c0d13799fd4cb4d60931461437f9b38766c5b6f05e4cf273dd17'],i:[229,'60d5fa05dd348bbb51dc93f20207a502f76943e8929b486f433bb575723504ee']}),
 Object.freeze({reading:'ti',width:585,shape:'29cc0ee3d901a1c0ca5b8b1262153facab1a03e55fda8db4190e6d1bb991ab5e',t:[347,'e5e98c0bf024396b1a6c9dcff17e24051ce755ee616afb22bbab9b9b9c67ff1a'],i:[246,'f9e56f1f88d3b18f2ed3c560dd26d4fcc2dfecd7d68133be23d709767055e40c']}),
 // Independently decoded outlines from the original embedded Calibri
 // GID 014C (ft) and GID 01A9 (tt); its ToUnicode entry was FFFD.
 // The required t/f identity is independently witnessed in the same font.
 Object.freeze({reading:'ft',width:616,shape:'52ca5dbb2698f4806be59cc423ab77a8feb94d4137c2c9e587d89c523833feb3',t:[335,'a6a173465119c0d13799fd4cb4d60931461437f9b38766c5b6f05e4cf273dd17'],f:[305,'6f11d6f13f38f0c5226a13951f657e2cda015c6a2d8bc7dbee1234c9ee6f52b5']}),
 Object.freeze({reading:'tt',width:634,shape:'8f13a8284fd0d9b375bf68eb7638b51e0ea64014631a1198c13d3ff31f002645',t:[335,'a6a173465119c0d13799fd4cb4d60931461437f9b38766c5b6f05e4cf273dd17']})
]);
// Only the standard printed Latin ligatures that PDF.js text extraction
// already decomposes are normalized for matching; no arbitrary NFKC.
const lexical=s=>s.replace(/\s/gu,'').replace(/[\uFB00-\uFB06]/gu,c=>c.normalize('NFKC'));
const count=s=>s.match(/\ufffd/gu)?.length??0;
const glyphOK=g=>g&&typeof g.fontChar==='string'&&typeof g.unicode==='string'&&g.isInFont===true&&g.isSpace===false&&g.isRotated===false&&!g.accent&&!g.vmetric&&Number.isFinite(g.width)&&g.width>0;
export const possibleDamagedLigatureGlyph=g=>glyphOK(g)&&g.unicode==='\ufffd'&&pins.some(p=>p.width===g.width);
const fontOK=(f,id)=>f&&f.loadedName===id&&f.disableFontFace===true&&f.missingFile===false&&f.isInvalidPDFjsFont===false&&f.isType3Font===false&&f.vertical===false&&!f.remeasure&&JSON.stringify(f.fontMatrix)==='[0.001,0,0,0.001,0,0]';
const pathSHA=(path)=>{
 if(!ArrayBuffer.isView(path)||![Float32Array,globalThis.Float16Array].filter(Boolean).some(T=>Object.getPrototypeOf(path)===T.prototype))return null;
 const length=Object.getOwnPropertyDescriptor(Object.getPrototypeOf(Uint8Array.prototype),'length').get.call(path);
 if(!Number.isSafeInteger(length)||length<4||length>4096||Reflect.ownKeys(path).length!==length)return null;
 const v=[];for(let i=0;i<length;i++){const d=Object.getOwnPropertyDescriptor(path,String(i));if(!d||!Object.hasOwn(d,'value')||!Number.isFinite(d.value))return null;v.push(d.value);}
 return sha(JSON.stringify(v));
};
// Pair the exact independent native row with its live original raw page.
// This is intentionally synchronous; no cached shape/reading is authority.
function recoverNativeDamagedLigature({section,unit,raw,list,OPS,resolveFont,resolvePath}={},textOnly=false){
 try{
  if(!section||section.view?.rotation!==0||!unit||typeof unit.orig!=='string'||unit.text!==unit.orig||!count(unit.orig)||unit.orig.length>4096||!Array.isArray(raw?.items)||raw.items.length>1500||typeof resolveFont!=='function'||typeof resolvePath!=='function')return null;
  const ordinal=section.units.indexOf(unit),pageOwner=nativeItemOwnershipForPage(section),owner=pageOwner?.rows[ordinal];
  if(!owner||owner.sourceSHA!==sha(unit.orig)||owner.role!=='native-extraction-source-items-only'||!owner.indices.length)return null;
  const snap=adjacentOperatorSnapshot(list);if(!snap)return null;
  const units=section.units,unitRefs=units.slice(),rawItems=raw.items,rawRefs=rawItems.slice(),boxes=unit.boxes,boxRefs=boxes.slice(),view=section.view,source=unit.orig;
  // Seal all original raw item data, including unclaimed source items, and
  // the entire authenticated native page association, not only the damaged
  // row. Recheck after each external PDF.js font/path callback. Once observed
  // stale, this invocation can never be revived by restoring prior values.
  const rawSeal=()=>adjacentOperatorSnapshot({fnArray:rawItems.map(()=>0),argsArray:rawItems})?.seal;
  const rawBound=rawSeal(),ownerBound=JSON.stringify(pageOwner),viewBound=JSON.stringify([view.viewBox,view.transform,view.width,view.height,view.rotation]);
  if(!rawBound)return null;
  let revoked=false;
  const sameRefs=(a,b)=>a===b[0]&&a.length===b[1].length&&b[1].every((v,i)=>a[i]===v);
  const current=()=>{
   if(revoked)return false;
   try{
    if(section.view!==view||JSON.stringify([view.viewBox,view.transform,view.width,view.height,view.rotation])!==viewBound||
      !sameRefs(section.units,[units,unitRefs])||section.units[ordinal]!==unit||unit.orig!==source||unit.text!==source||
      !sameRefs(unit.boxes,[boxes,boxRefs])||!sameRefs(raw.items,[rawItems,rawRefs])||
      JSON.stringify(nativeItemOwnershipForPage(section))!==ownerBound||rawSeal()!==rawBound||adjacentOperatorSnapshot(list)?.seal!==snap.seal)revoked=true;
   }catch{revoked=true;}
   return !revoked;
  };
  // Each unique font/path is read at most once per invocation; callbacks are
  // not repeatedly called on every authored t/i character. Cache contents
  // never escape and are usable only while the exact original state is live.
  const fonts=new Map(),paths=new Map();
  const readFont=id=>{
   if(!fonts.has(id)){if(!current())return null;const f=resolveFont(id);if(!current())return null;fonts.set(id,f);}
   return fonts.get(id);
  };
  const readPath=(f,c)=>{
   const k=f.loadedName+'|'+c;
   if(!paths.has(k)){if(!current())return null;const p=pathSHA(resolvePath(f,c));if(!current())return null;paths.set(k,p);}
   return paths.get(k);
  };
  const {fnArray:fn,argsArray:a}=snap.list,seq=[],seen=new Map();let font=null,stack=[];
  for(let n=0;n<fn.length;n++){
   const op=fn[n];
   if(op===OPS.save)stack.push(font);
   else if(op===OPS.restore){if(!stack.length)return null;font=stack.pop();}
   else if(op===OPS.setFont){const x=a[n];if(!Array.isArray(x)||x.length!==2||typeof x[0]!=='string'||!Number.isFinite(x[1])||x[1]<=0)return null;font=x[0];}
   else if(op===OPS.paintFormXObjectBegin||op===OPS.paintFormXObjectEnd||op===OPS.beginGroup||op===OPS.endGroup)return null;
   else if(op===OPS.showText){
    if(!font||!Array.isArray(a[n]?.[0]))return null;
    for(const g of a[n][0]){
     if(typeof g==='number')continue;
     if(!g||typeof g.unicode!=='string')return null;
     for(const c of lexical(g.unicode)){if(seq.length>=30000)return null;seq.push({c,g,font,n});}
     if(['i','t','f'].includes(g.unicode)){
      const f=readFont(font),k=font+'|'+g.unicode,old=seen.get(k);
      const h=glyphOK(g)&&fontOK(f,font)?readPath(f,g.fontChar):null;
      const signature=h?g.width+'|'+h:null;
      seen.set(k,old===undefined?signature:old===signature?old:null);
     }
    }
   }
  }
  if(stack.length)return null;
  const literal=seq.map(x=>x.c).join(''); // UTF16 offsets must match stream indices.
  if(literal.length!==seq.length)return null;
  const fixed=new Map(),occurrences=[],replacements=[];let lastEnd=-1;
  for(const rawIndex of owner.indices){
   const item=raw.items[rawIndex];if(typeof item?.str!=='string')return null;
   if(!count(item.str))continue;
   const needle=lexical(item.str),positions=[];
   for(let j=literal.indexOf(needle);j>=0;j=literal.indexOf(needle,j+1)){
    if(seq.slice(j,j+needle.length).every(x=>x.font===item.fontName))positions.push(j);
    if(!textOnly&&positions.length>1)return null;
   }
   if(!positions.length||!textOnly&&(positions.length!==1||positions[0]<lastEnd))return null;
   if(!textOnly)lastEnd=positions[0]+needle.length;
   // A repeated raw label can have unresolved physical operator placement
   // while its authored text is uniquely determined. For the text-only lane
   // independently prove the embedded glyph at EVERY matching same-font
   // occurrence and require identical replacement classes. Never choose an
   // operator, return placement evidence, or grant paint / Save authority.
   let rowReplacements=null;
   for(const position of positions){
    const damaged=seq.slice(position,position+needle.length).filter(x=>x.c==='\ufffd');
    if(damaged.length!==count(item.str))return null;
    const candidate=[];
    for(const x of damaged){
     const g=x.g,f=readFont(x.font);if(!glyphOK(g)||g.unicode!=='\ufffd'||!fontOK(f,x.font))return null;
     const h=readPath(f,g.fontChar),pin=pins.find(p=>p.width===g.width&&p.shape===h);
     if(!pin)return null;
     const constituent=[...new Set(pin.reading)],mismatch=constituent.filter(c=>seen.get(x.font+'|'+c)!==pin[c].join('|'));
     if(mismatch.length&&(mismatch.some(c=>seen.has(x.font+'|'+c))||pin.width!==585||!current()||!verifiedEmbeddedBoldTi(f,g)||!current()))return null;
     candidate.push(pin.reading);
     if(!textOnly)occurrences.push(Object.freeze({rawIndex,operator:x.n}));
    }
    if(rowReplacements&&JSON.stringify(rowReplacements)!==JSON.stringify(candidate))return null;
    rowReplacements=candidate;
   }
   replacements.push(...rowReplacements);
   let rowAt=0;fixed.set(rawIndex,{...item,str:item.str.replace(/\ufffd/gu,()=>rowReplacements[rowAt++])});
   if(rowAt!==rowReplacements.length)return null;
  }
  if(replacements.length!==count(unit.orig)||!textOnly&&occurrences.length!==count(unit.orig)||!fixed.size)return null;
  // Reconstruct exactly the existing row's raw owned box grouping. Each box
  // has its own independent raw span hash; no source character beyond the
  // proven replacement is changed and no old row key is reused.
  let replacementAt=0;const replaced=unit.orig.replace(/\ufffd/gu,()=>replacements[replacementAt++]);
  if(replacementAt!==replacements.length)return null;
  if(count(replaced)||replaced===unit.orig||sha(replaced)===owner.sourceSHA)return null;
  // Validate full source partition against original box boundaries and
  // independently repeated projection before offering the new source.
  let at=0,lines=[],lineIndex=0;
  for(const b of unit.boxes){
   let hits=[];
   for(let end=at+1;end<=owner.indices.length;end++){
    const ids=owner.indices.slice(at,end),p=nativeLineSourceProjection(ids.map(i=>raw.items[i]));
    if(['text','orig','x','y','w','h'].every(k=>p[k]===b[k]))hits.push(end);
   }
   if(hits.length!==1)return null;
   const end=hits[0],ids=owner.indices.slice(at,end);
   const fields=ids.map(i=>{const x=raw.items[i];return [x.str,x.dir,x.transform,x.width,x.height,x.hasEOL,x.fontName];});
   if(sha(JSON.stringify(fields))!==owner.lineItemSHAs[lineIndex++])return null;
   const q=nativeLineSourceProjection(ids.map(i=>fixed.get(i)??raw.items[i]));
   lines.push(q.text);at=end;
  }
  if(at!==owner.indices.length||lineIndex!==owner.lineItemSHAs.length||lines.join(' ')!==replaced||!current())return null;
  return textOnly?Object.freeze({source:replaced,sourceSHA:sha(replaced),previousSourceSHA:owner.sourceSHA,sourceOnly:true,physicalOwnerUnresolved:true,paintAuthority:false,saveAuthority:false,automaticStore:false,reusePreviousMemory:false}):Object.freeze({source:replaced,sourceSHA:sha(replaced),previousSourceSHA:owner.sourceSHA,sourceGeometrySHA:owner.geometrySHA,occurrences:Object.freeze(occurrences),sourceOnly:true,paintAuthority:false,automaticStore:false,reusePreviousMemory:false});
 }catch{return null;}
}

export function recoverNativeDamagedLigatureSource(options){return recoverNativeDamagedLigature(options,false);}
export function recoverNativeDamagedLigatureText(options){return recoverNativeDamagedLigature(options,true);}
