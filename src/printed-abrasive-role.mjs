// Explicit printed abrasive grade and product role precede SKU inference.
// The four abrasive shapes share one source grammar. Preserve the complete
// numeric grade text and original brand, never select a catalogue material
// when the line states one. A bare SKU/brand without a printed grade keeps
// the existing verified catalogue route.
export function readPrintedAbrasiveRole(source){
 const m=source.trim().match(/^((?:[•●]\s*)?\(\d{1,4}\)\s+)?([A-Z]{1,8}[-_]?\d[A-Z0-9-]{0,20})\s+(\d{1,4}\s+Grit)\s+((?:(Diamond|Silicon Carbide)\s+)?Scrub(PAD|BELT|TIP|DISK)s?[®™]?)$/iu);
 if(!m)return null;
 const material=m[5]?.toLowerCase(),role={pad:'研磨墊',belt:'研磨帶',tip:'研磨頭',disk:'研磨盤'}[m[6].toLowerCase()];
 return (m[1]??'')+m[2]+' '+m[3]+' '+(material==='diamond'?'鑽石':material==='silicon carbide'?'碳化矽':'')+role+'（'+m[4]+'）';
}
