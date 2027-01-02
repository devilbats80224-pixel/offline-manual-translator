// Some native PDF fonts decode a visible list bullet as U+0083. Restore its
// role only for a complete, known counted supply row, never inside prose.
const marker='\u0083';
const sku=String.raw`[A-Z]{1,8}\d[A-Z0-9]*(?:-[A-Z0-9]+){0,4}`;
const prefix=new RegExp('^'+marker+String.raw`\s*(\([1-9]\d{0,3}\))\s+(`+sku+String.raw`)(?:\s+or\s+(`+sku+String.raw`))?\s+(.+)$`,'iu');
export function readLegacyCountedBomRow(input){
 const m=typeof input==='string'&&input.trim().match(prefix);
 if(!m)return null;
 const [,count,part,alternate,body]=m;
 if(alternate&&alternate.toLowerCase()===part.toLowerCase())return null;
 const lead='• '+count+' '+part+(alternate?' 或 '+alternate:'')+' ';
 const pad=body.match(/^(\d{2,4} Grit) (UltraSOLV[®™]?) (ScrubPAD[®™]?)$/iu);
 if(pad)return lead+pad[1]+' '+pad[2]+' '+pad[3]+' 研磨墊';
 if(alternate)return null;
 const tool=body.match(/^(UltraSOLV[®™]?) (Sponge|Wipers?)(?: \(([1-9]\d{0,3}) Wipers\))?$/iu);
 if(tool){
  const sponge=/^Sponge$/iu.test(tool[2]);
  if(sponge&&tool[3])return null;
  return lead+tool[1]+' '+(sponge?'無塵清潔海綿':'無塵泡棉擦拭片')+(tool[3]?' ('+tool[3]+' 片)':'');
 }
 const tip=body.match(/^(ScrubTIP[®™]?)$/iu);
 return tip?lead+tip[1]+' 研磨頭':null;
}

export function isNativeLegacyCountedBomBox(box){
 if(!box||box.noOverlay||!readLegacyCountedBomRow(box.text))return false;
 const {x,y,w,h,styleRuns}=box;
 // Membership is the original single upright native baseline with its
 // font-bearing body, not a copied string or geometry from a neighboring row.
 if(![x,y,w,h].every(Number.isFinite)||h<7||h>22||w<h*6||w>h*44||!styleRuns?.length)return false;
 const row=box.text.trim().match(prefix);
 const first=styleRuns.find(run=>run?.text?.includes(row[1]));
 return !!first?.fontName&&Number.isFinite(first.x)&&Number.isFinite(first.y)
   &&first.x>=x-.3&&first.x-x<=h*1.99&&Math.abs(first.y-y)<=.35;
}

// Exact counted parts may have an ordinary printed bullet, no bullet, or
// an independently recognized native legacy bullet. Read the same quantity
// and unbroken SKU, without changing the actual original glyph prefix. Only
// the translated description is eligible for the existing visual tail path.
export function countedBomReadingPair(source,target,box=null){
 const re=/^((?:[•●]\s*)?\(\d+(?:-\d+)?\)\s+)([A-Z][A-Z0-9-]*\d[A-Z0-9-]*)\s+(.+)$/u;
 if(typeof source!=='string'||typeof target!=='string')return null;
 const legacy=source.startsWith(marker)&&box?.text===source&&isNativeLegacyCountedBomBox(box);
 const s=(legacy?'•'+source.slice(1):source).match(re),t=target.match(re);
 const range=s?.[1].match(/\((\d+)-(\d+)\)/u);
 if(range&&BigInt(range[1])>BigInt(range[2]))return null;
 if(!s||!t||s[1]!==t[1]||s[2]!==t[2]||!/\p{Script=Han}/u.test(t[3]))return null;
 return {sourcePrefix:(legacy?marker+s[1].slice(1):s[1])+s[2],targetPrefix:t[1]+t[2],code:s[2],description:t[3],legacy};
}

// Native owner may legally contain several independent counted list items.
// Preserve its source item boundaries even when the approved reading stores
// them in one space-separated string. No text or style offsets are changed.
const itemPrefix=/^[•●\u0083]\s*(\(\d+(?:-\d+)?\))\s+([A-Z][A-Z0-9-]*\d[A-Z0-9-]*)\s+(.+)$/u;
export function nativeCountedItemGroup(source,boxes){
 if(!Array.isArray(boxes)||boxes.length<2||typeof source!=='string'||boxes.map(b=>b.text).join(' ')!==source)return false;
 return boxes.every((b,i)=>!b.noOverlay&&[b.x,b.y,b.w,b.h].every(Number.isFinite)&&b.w>0&&b.h>0&&itemPrefix.test(b.text)&&(!i||b.y<boxes[i-1].y));
}
export function readNativeCountedItemBoundaries({source,target,boxes}={}){
 if(!nativeCountedItemGroup(source,boxes)||typeof target!=='string')return null;
 const starts=[...target.matchAll(/(?:^|\s)([•●])(?=\s*\()/gu)].map(m=>m.index+m[0].length-1);
 if(starts.length!==boxes.length||starts[0]!==0)return null;
 const texts=starts.map((n,i)=>target.slice(n,starts[i+1]??target.length).trimEnd());
 for(const [i,b] of boxes.entries()){
  const a=b.text.match(itemPrefix),z=texts[i].match(itemPrefix);
  if(!a||!z||a[1]!==z[1]||a[2]!==z[2]||!/\p{Script=Han}/u.test(z[3]))return null;
 }
 const snapshots=boxes.map(b=>[b,b.text,b.x,b.y,b.w,b.h,b.noOverlay]);
 return Object.freeze({breaks:Object.freeze(starts.slice(1)),current:()=>nativeCountedItemGroup(source,boxes)&&snapshots.every(([b,...v],i)=>boxes[i]===b&&[b.text,b.x,b.y,b.w,b.h,b.noOverlay].every((x,k)=>x===v[k]))});
}
