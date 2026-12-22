// The printed access side is not the wiping axis. These text roles operate on
// complete instructions, never on adjacent captions or assumed tool behaviour.
const tool=String.raw`(HT\d{4,8}[A-Z]{0,3}(?:-\d+)? RPS\d{1,3})`;
const inlet=new RegExp(String.raw`^From the top of the RPS unit\. Utilize lightly dampened `+tool+String.raw` Flexible Tips Swab w\/DI Water and begin to wipe throughout RPS unit top inlet in a Top-\s*to-\s*Down and focusing on cleaning the plasma ignition head at the bottom of the tube\. Employ a rotating motion of the swab head while doing so\.$`,'iu');
const outlet=new RegExp(String.raw`^From the bottom of the RPS unit\. Utilize lightly dampened `+tool+String.raw` Flexible Tips Swab w\/DI Water and begin to wipe throughout RPS unit Outlet in a Top-\s*to-\s*bottom, employ a rotating motion of the swab head while doing so\.$`,'iu');
const thread=new RegExp(String.raw`^Gently place a string of the lightly dampened `+tool+String.raw` (Linear MiraWIPE[®™]?) sponge w\/DI Water on the inlet of the RPS unit\. Employ an air gun to direct the string from one end to the other, preparing it for the cleaning process\.$`,'iu');
const final=new RegExp(String.raw`^Execute the final cleaning step using the `+tool+String.raw` (MiraWIPE[®™]?) w\/string\.$`,'iu');
const norm=s=>typeof s==='string'?s.trim().replace(/\s+/gu,' '):'';
// Modal restrictions belong to the referenced work, regardless of whether
// the writer uses an imperative, a passive, or a nominal approval condition.
const limits=/\b(?:only|unless|until|do not|should not|must not|may not|not to be|never|avoid|not (?:permitted|allowed|approved)|cannot|forbidden|prohibit(?:ed|ion)?|restrict(?:ed|ion|ions)?|conditional on|subject to|approv(?:al|ed)|permissions?|clearance|sign[- ]?off|signs? off)\b/iu;
const swabTarget=/\b(?:RPS (?:unit )?(?:top )?(?:inlet|outlet)|swab(?:\s+head)?|wip(?:e|ing)|rotat(?:e|ing|ion)|de-ionized water|DI water)\b/iu;
const threadTarget=/\b(?:air[- ]gun|thread(?:ing)?|(?:guide|lead|the) string|inlet pull-through)\b/iu;
const finalTarget=/\b(?:final clean(?:ing)?|MiraWIPE[®™]?[^.]{0,25}\bstring|string|air[- ]gun)\b/iu;
export function readRpsMaintenanceBody(source,page){
 const s=norm(source);
 const lead=s.match(inlet),exit=s.match(outlet),strand=s.match(thread),last=s.match(final);
 if(!lead&&!exit&&!strand&&!last||!Array.isArray(page))return null;
 const lines=page.map(norm),at=lines.indexOf(s);
 if(at<1||lines.lastIndexOf(s)!==at||!/^Step \d{1,3}:$/iu.test(lines[at-1]))return null;
 // Hold this automatic reading if the nearby prose explicitly qualifies the
 // action. Leave unrelated warnings, figures and the regular translator intact.
 const nearby=[lines[at-2],lines[at+1],lines[at+2]];
 const affected=lead||exit?swabTarget:strand?threadTarget:finalTarget;
 const conflict=nearby.some(t=>t&&limits.test(t)&&affected.test(t));
 const text=lead?'從 RPS 模組上方操作。用去離子水稍微沾濕 '+lead[1]+' 可彎式清潔棉棒，從上往下擦拭頂部入口內部，重點清潔管底的電漿點火頭。擦拭時旋轉棉棒頭。':
   exit?'從 RPS 模組下方操作。用去離子水稍微沾濕 '+exit[1]+' 可彎式清潔棉棒，從上往下擦拭出口內部。擦拭時旋轉棉棒頭。':
   strand?'用去離子水稍微沾濕 '+strand[1]+' '+strand[2]+' 條形清潔海綿，再把引繩輕放到 RPS 模組入口。用吹氣槍把引繩從一端送到另一端，為後續清潔做準備。':
   '使用 '+last[1]+' '+last[2]+' 帶繩高纖無塵布進行最後一道清潔。';
 return {text,conflict};
}
