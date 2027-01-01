// The printed access side is not the wiping axis. These text roles operate on
// complete instructions, never on adjacent captions or assumed tool behaviour.
const tool=String.raw`(HT\d{4,8}[A-Z]{0,3}(?:-\d+)? RPS\d{1,3})`;
const inlet=new RegExp(String.raw`^From the top of the RPS unit\. Utilize lightly dampened `+tool+String.raw` Flexible Tips Swab w\/DI Water and begin to wipe throughout RPS unit top inlet in a Top-\s*to-\s*Down and focusing on cleaning the plasma ignition head at the bottom of the tube\. Employ a rotating motion of the swab head while doing so\.$`,'iu');
const outlet=new RegExp(String.raw`^From the bottom of the RPS unit\. Utilize lightly dampened `+tool+String.raw` Flexible Tips Swab w\/DI Water and begin to wipe throughout RPS unit Outlet in a Top-\s*to-\s*bottom, employ a rotating motion of the swab head while doing so\.$`,'iu');
const thread=new RegExp(String.raw`^Gently place a string of the lightly dampened `+tool+String.raw` (Linear MiraWIPE[®™]?) sponge w\/DI Water on the inlet of the RPS unit\. Employ an air gun to direct the string from one end to the other, preparing it for the cleaning process\.$`,'iu');
const final=new RegExp(String.raw`^Execute the final cleaning step using the `+tool+String.raw` (MiraWIPE[®™]?) w\/string\.$`,'iu');
// One catalog kit can name multiple distinct printed consumables. Bind
// each occurrence to its actual role and the adjacent continuation, never
// to an invented single SKU-to-product mapping.
const overview=new RegExp(String.raw`^Use `+tool+String.raw` (MiraSWAB[®™]?) Flexible Tips Swab lightly dampened w\/DI water to clean the RPS unit, reducing black particle levels\. Follow by `+tool+String.raw` (Linear MiraWIPE[®™]?) Sponge cleaner to effectively remove particles from the edge and RPS ignitor\. Finish the cleaning process with `+tool+String.raw` (MiraWIPE[®™]?) w\/ string to eliminate any remaining$`,'iu');
const overviewTail=/^particles\. Utilize an (N2) gun to blow into the inlet and outlet of the RPS area for approximately (\d{1,3}-\d{1,3}) minutes to ensure comprehensive drying\. Foamtec's specially designed RPS Kit products are tailored for cleaning heavy buildup, while their specialty tools make it easy to access the RPS edge and ignitor areas\.$/iu;
const norm=s=>typeof s==='string'?s.trim().replace(/\s+/gu,' '):'';
// Modal restrictions belong to the referenced work, regardless of whether
// the writer uses an imperative, a passive, or a nominal approval condition.
const limits=/\b(?:only|unless|until|do not|should not|must not|may not|not to be|never|avoid|not (?:permitted|allowed|approved)|cannot|forbidden|prohibit(?:ed|ion)?|restrict(?:ed|ion|ions)?|conditional on|subject to|approv(?:al|ed)|permissions?|clearance|sign[- ]?off|signs? off)\b/iu;
const swabTarget=/\b(?:RPS (?:unit )?(?:top )?(?:inlet|outlet)|swab(?:\s+head)?|wip(?:e|ing)|rotat(?:e|ing|ion)|de-ionized water|DI water)\b/iu;
const threadTarget=/\b(?:air[- ]gun|thread(?:ing)?|(?:guide|lead|the) string|inlet pull-through)\b/iu;
const finalTarget=/\b(?:final clean(?:ing)?|MiraWIPE[®™]?[^.]{0,25}\bstring|string|air[- ]gun)\b/iu;
export function readRpsMaintenanceBody(source,page){
 const s=norm(source);
 if(Array.isArray(page)){
  const lines=page.map(norm),at=lines.indexOf(s),head=s.match(overview),tail=s.match(overviewTail);
  // A native reader may preserve the complete authored paragraph as one
  // owner rather than the previous two adjacent units. Only the exact same
  // head and tail grammars, unique role heading and neighboring restrictions
  // can authorize the composite kit reading. Do not infer a standalone SKU.
  const split=s.search(/ particles\. Utilize an N2 gun\b/iu);
  const wholeHead=split<0?null:s.slice(0,split).match(overview),wholeTail=split<0?null:s.slice(split+1).match(overviewTail);
  if(at>=1&&lines.lastIndexOf(s)===at&&wholeHead&&wholeTail&&/^Improved Procedure:$/iu.test(lines[at-1]??'')&&
     lines.filter(x=>overview.test(x)||x.search(/ particles\. Utilize an N2 gun\b/iu)>=0&&overview.test(x.slice(0,x.search(/ particles\. Utilize an N2 gun\b/iu)))).length===1&&
     lines.filter(x=>overviewTail.test(x)||x.search(/ particles\. Utilize an N2 gun\b/iu)>=0&&overviewTail.test(x.slice(x.search(/ particles\. Utilize an N2 gun\b/iu)+1))).length===1){
   const a=wholeHead,b=wholeTail;
   const text='用去離子水稍微沾濕 '+a[1]+' '+a[2]+' 可彎式清潔棉棒，清潔 RPS 模組以減少黑色粒子。接著用 '+a[3]+' '+a[4]+' 條形清潔海綿，仔細清掉邊緣與 RPS 點火器上的粒子。最後用 '+a[5]+' '+a[6]+' 帶繩高纖無塵布，清除剩餘的粒子。使用 '+b[1]+' 吹氣槍向 RPS 區域的入口及出口吹氣約 '+b[2]+' 分鐘，確保完全乾燥。Foamtec 專門設計的 RPS 清潔套組適合清除大量堆積物，專用工具可輕鬆接觸 RPS 邊緣和點火器部位。';
   const context=[lines[at-2],lines[at+1]];
   return {text,conflict:context.some(t=>t&&limits.test(t)&&(swabTarget.test(t)||threadTarget.test(t)||finalTarget.test(t)||/\b(?:RPS|N2)\b/iu.test(t)))};
  }
  const first=head?head:tail&&lines[at-1]?.match(overview),last=tail?tail:head&&lines[at+1]?.match(overviewTail);
  const heading=head?at-1:at-2,unique=lines.lastIndexOf(s)===at&&at>=1;
  if(unique&&first&&last&&/^Improved Procedure:$/iu.test(lines[heading]??'')&&
     lines.filter(x=>overview.test(x)).length===1&&lines.filter(x=>overviewTail.test(x)).length===1){
   const text=head?'用去離子水稍微沾濕 '+first[1]+' '+first[2]+' 可彎式清潔棉棒，清潔 RPS 模組以減少黑色粒子。接著用 '+first[3]+' '+first[4]+' 條形清潔海綿，仔細清掉邊緣與 RPS 點火器上的粒子。最後用 '+first[5]+' '+first[6]+' 帶繩高纖無塵布，清除剩餘的':
    '粒子。使用 '+last[1]+' 吹氣槍向 RPS 區域的入口及出口吹氣約 '+last[2]+' 分鐘，確保完全乾燥。Foamtec 專門設計的 RPS 清潔套組適合清除大量堆積物，專用工具可輕鬆接觸 RPS 邊緣和點火器部位。';
   const context=[lines[heading-1],lines[head?at+2:at+1]];
   return {text,conflict:context.some(t=>t&&limits.test(t)&&(swabTarget.test(t)||threadTarget.test(t)||finalTarget.test(t)||/\b(?:RPS|N2)\b/iu.test(t)))};
  }
 }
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

// The two printed diagram abbreviations are the same physical equipment
// name, not two model-generated translations. Require both complete printed
// diagram sequences, the named unit and actual drying operation on this
// source page; an arbitrary standalone acronym or prose never inherits it.
export function readRpsDiagramLiteralRole(source,lines,ordinal=null){
 try{
  if(source!=='RPS'||!Array.isArray(lines)||lines.some(s=>typeof s!=='string'))return null;
  const ids=lines.flatMap((s,i)=>s==='RPS'?[i]:[]);
  if(ids.length!==2||ordinal!==null&&(!Number.isSafeInteger(ordinal)||!ids.includes(ordinal))||!ids.every(i=>lines[i-1]==='Internal'))return null;
  const [a,b]=ids;
  if(b!==a+3||!['outlet','outle'].includes(lines[a+1])||lines[b+1]!=='Inlet'||!lines.slice(0,a).includes('Inlet')||!lines.slice(0,a).includes('outlet'))return null;
  if(lines.filter(s=>s==='AMAT Producer® SE RPS Unit').length!==1||lines.filter(s=>/^Finally Utilize an N2 gun to blow into the inlet and outlet of the RPS unit for approximately 3-5 minutes to ensure comprehensive drying\.$/u.test(s)).length!==1||lines.filter(s=>/^Fig 11: N2 Gun blowing show the direction of the air movement\.$/u.test(s)).length!==1)return null;
  return source;
 }catch{return null;}
}
