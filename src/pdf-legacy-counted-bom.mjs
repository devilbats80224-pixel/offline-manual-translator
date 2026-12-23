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
