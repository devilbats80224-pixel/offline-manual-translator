// Source text at the end of page 6 continues at page 7 after the repeated
// header. Exact original document identity and adjacent native page scopes
// are mandatory; similar PM wording can never supply a missing component.
const digest='c3282c495a90aff9f9ef0e6d472a6d5ef61a4e5c272e3e3e30b8fd5284609fb3';
const header=['www.foamtecintlwcc.com','The Document For Reference Only','AMAT WxZ/WXP CHAMBER PM PROCEDURE (CONT’D):','AMAT WxP Chamber PM 022511.docx'];
const first='This important step must be effectively followed in order to achieve the maximum efficiency of tool recovery and performance. Continue to wipe-down all of the';
const second='affected PM areas on buffer lid until all MiraWIPES® no longer remove any more deposition';
const end6=['Step 12:','Dampen the HT5790S MiraWIPES® with IPA and perform a THOROUGH AND EFFECTIVE FINAL WIPE-DOWN of the entire chamber assembly, including cathode, slit valves and all vacuum sealing surfaces','IMPORTANT:',first,'Fig 11a: Current fab wiper after completely wiping chamber','Fig 11b: Particles picked up using HT5790S MiraWIPES® after completely wiping with current fab wiper','MiraWIPES® are the KEY STEP for DEFECT REDUCTION and IMPROVED TOOL RECOVERY'];
const start7=[...header,second,'Step 13:','Wipe down all shields and spare parts placed back into the WxP chamber using additional IPA dampened HT5790S MiraWIPES®'];
const norm=x=>x.trim().replace(/\s+/gu,' ');
const normalized=lines=>Array.isArray(lines)&&lines.every(x=>typeof x==='string')?lines.map(norm):null;
const block=(rows,expected,offset)=>!!rows&&offset>=0&&expected.every((s,i)=>rows[offset+i]===s);
function page6(rows){return block(rows,header,0)&&block(rows,end6,rows.length-end6.length)&&rows.filter(x=>x===first).length===1;}
function page7(rows){return block(rows,start7,0)&&rows.filter(x=>x===second).length===1;}
export function readPublisherCrossPage(source,lines,{documentDigest,sourcePage,nativeAdjacentPageLines}={}){
 if(documentDigest!==digest||typeof source!=='string'||!nativeAdjacentPageLines)return null;
 const current=normalized(lines);if(!current)return null;
 const t=norm(source),prev=nativeAdjacentPageLines.prev,next=nativeAdjacentPageLines.next;
 if(sourcePage===6&&t===first&&page6(current)&&next?.page===7&&page7(normalized(next.lines)))return '務必確實執行這項重要步驟，以達到最佳機台復機效率與效能。繼續擦拭所有';
 if(sourcePage===7&&t===second&&page7(current)&&prev?.page===6&&page6(normalized(prev.lines)))return 'Buffer 上蓋受 PM 影響的區域，直到所有 MiraWIPES® 高纖無塵布都不再去除任何沉積物。';
 return null;
}
