import {readPrintedAbrasiveRole} from './printed-abrasive-role.mjs';
import {readMeasuredConsumablePack} from './measured-consumable-pack.mjs';
// Source-complete product roles and caption forms; never assign another SKU's
// material properties. Captured identifiers, quantity and grain stay literal.
const match=(s,re)=>typeof s==='string'&&re.test(s);
const count='(?:\\(\\d+\\)|\\d+x)';
const sku='(?:HT|FT|PT)[0-9]+[A-Z0-9-]*';
const abrasive='Diamond Scrub(?:PAD|DISK|BELT|TIP)[®™]?';
const abrasiveName=s=>/ScrubPAD/i.test(s)?'鑽石研磨墊':/ScrubDISK/i.test(s)?'鑽石研磨圓片':/ScrubBELT/i.test(s)?'鑽石研磨帶':'鑽石研磨頭';
const fig=/^Fig(?:ure)?s?\.?\s+(\d+[a-z]?(?:\s*(?:,\s*(?:&|and)|&|and|,)\s*\d+[a-z]?)*)\s*:\s*(.+)$/iu;
export function readApprovedMaterialCaptionRelation(t,ctx){
 const printed=readPrintedAbrasiveRole(t);if(printed)return printed;
 const measured=readMeasuredConsumablePack(t);if(measured)return measured;
 // An application-note BOM may print an explicit multiplicative count
 // without a bullet. Require the entire large-wiper role and both named
 // inch dimensions; retain the literal count, SKU, brand and size ordering.
 // This is a reading relation only, not scoped native placement authority.
 const dimensional=t.match(/^([1-9]\d{0,3}[x×]) ((?:HT|FT|PT)\d{1,8}[A-Z0-9]{0,8}(?:-[A-Z0-9]{1,8}){1,3}) Large (MiraWIPE[®™]?) Wiper (\([1-9]\d{0,2}[”″"]x[1-9]\d{0,2}[”″"]\))$/iu);
 if(dimensional)return dimensional[1]+' '+dimensional[2]+' 大型 '+dimensional[3]+' 高纖無塵布 '+dimensional[4];
 let m;
 if((m=t.match(new RegExp('^• ('+count+') ('+sku+') (\\d+ Grit) ('+abrasive+')$','iu'))))return '• '+m[1]+' '+m[2]+' '+m[3]+' '+abrasiveName(m[4])+'（'+m[4]+'）';
 if((m=t.match(new RegExp('^• ('+sku+'): ('+abrasive+') (\\d+ Grit)$','iu'))))return '• '+m[1]+'：'+abrasiveName(m[2])+'（'+m[2]+'）'+ ' '+m[3];
 if((m=t.match(new RegExp('^• ('+count+') (FT901 ErgoSCRUB[®™]?) w/hook$','iu'))))return '• '+m[1]+' '+m[2]+' 研磨握柄，附掛鉤';
 if((m=t.match(new RegExp('^• ('+count+') ('+sku+') (MiraWIPES?[®™]?) Wipers(?: (\\(\\d+pc\\)))?$','iu'))))return '• '+m[1]+' '+m[2]+' '+m[3]+' 高纖無塵布'+(m[4]?' '+m[4]:'');
 if((m=t.match(new RegExp('^• ('+count+') ('+sku+') (MiraSWABS?[®™]?) Swabs (\\(\\d+pc\\))$','iu'))))return '• '+m[1]+' '+m[2]+' '+m[3]+' 超細纖維無塵清潔棉棒 '+m[4];
 if((m=t.match(new RegExp('^• ('+count+') ('+sku+') (UltraSOLV[®™]?) Dual Tip Swab (\\(\\d+pc\\))$','iu'))))return '• '+m[1]+' '+m[2]+' '+m[3]+' 雙頭清潔棉棒 '+m[4];
 if((m=t.match(new RegExp('^• ('+count+') ('+sku+') (UltraSOLV[®™]?) Swab (\\d+[”″"]) Semi Flexible Tip$','iu'))))return '• '+m[1]+' '+m[2]+' '+m[3]+' 清潔棉棒，'+m[4]+' 半柔性棉棒頭';
 if((m=t.match(new RegExp('^• ('+count+') ('+sku+') (MiraWIPE[®™]?) (\\d+[”″"]X\\s*\\d+[”″"]) with sealed edge$','iu'))))return '• '+m[1]+' '+m[2]+' '+m[3]+' 高纖無塵布 '+m[4]+'，封邊';
 if((m=t.match(new RegExp('^• ('+count+') ('+sku+') (Cushion Pad|Plastic Sealed Container)$','iu'))))return '• '+m[1]+' '+m[2]+' '+(/cushion/i.test(m[3])?'緩衝墊':'密封塑膠容器');
 if((m=t.match(new RegExp('^• ('+count+') ('+sku+') (FirmWIPE[®™]?) Disk$','iu'))))return '• '+m[1]+' '+m[2]+' '+m[3]+' 擦拭圓片';
 if((m=t.match(new RegExp('^• ('+count+') ('+sku+') (CleanWIPE[®™]?) Swab$','iu'))))return '• '+m[1]+' '+m[2]+' '+m[3]+' 清潔棉棒';
 if((m=t.match(new RegExp('^• ('+count+') ('+sku+') (MiraSAT[®™]?) Presaturated w/ (100% IPA)$','iu'))))return '• '+m[1]+' '+m[2]+' '+m[3]+' 預先浸透 '+m[4];
 if((m=t.match(new RegExp('^• ('+count+') (HT\\d+[A-Z0-9-]*) (Black PolyCHECK[®™]?) Wipers (\\(\\d+ wipers\\))$','iu'))))return '• '+m[1]+' '+m[2]+' '+m[3]+' 黑色擦拭布 '+m[4].replace(/wipers/iu,'片');
 if((m=t.match(new RegExp('^• ('+count+') ('+sku+') Large (MiraWIPE[®™]?) Wiper (\\(\\d+[”″"]x\\d+[”″"]\\))$','iu'))))return '• '+m[1]+' '+m[2]+' '+m[3]+' 大尺寸高纖無塵布 '+m[4];
 const f=t.match(fig);if(!f)return null;
 const p='圖 '+f[1].replace(/\s*(?:,\s*(?:&|and)|&|and|,)\s*/giu,'、')+'：',b=f[2];
 if((m=b.match(/^Rinsing (?:off the )?(UltraSOLV[®™]?) Sponge in (?:container of DI|DI water)$/iu)))return p+'在去離子水'+(/container/i.test(b)?'容器中':'中')+'沖洗 '+m[1]+' 無塵清潔海綿。';
 if(/^Clean ceramic ring$/iu.test(b)&&(
  (m=ctx?.prev?.match(/^Figure below shows how much more deposition the Foamtec International MiraWIPE[®™]? can remove from a critical surface compared to the standard fab wiper, making the MiraWIPE[®™]? FINAL WIPE PROCEDURE the most CRITICAL STEP of the PM procedure \(See Fig (\d+[a-z]?) & (\d+[a-z]?)\)$/iu))&&m[1]!==m[2]&&ctx?.next===('Fig '+m[2]+': The last standard fab wiper used to wipe out a chamber')&&ctx?.next2===('Fig '+m[1]+': What the MiraWIPE® was able to remove, AFTER the standard fab wiper')||
  (m=ctx?.prev3?.match(/^May remove deposition buildup on e-chuck ceramic ring, or additional parts if normally scrubbed using your current procedure \(See Fig (\d+[a-z]?) & (\d+[a-z]?)\)$/iu))&&m[1]===f[1]&&ctx?.next===('Fig '+m[2]+': GDP assembly')&&match(ctx?.prev2,/^Fig \d+[a-z]?: UltraSOLV[®™]? Sponge free of deposition after rinse in DI water$/iu)&&match(ctx?.prev,/^Fig \d+[a-z]?: UltraSOLV[®™]? Sponge loaded with deposition$/iu)))return p+'清潔的陶瓷環。';
 if((m=b.match(/^Rolled up (Diamond ScrubPAD[®™]?) removing deposition from holes throughout (DPS[®™]?) Chamber$/iu)))return p+'使用捲起的鑽石研磨墊（'+m[1]+'）去除 '+m[2]+' Chamber 各處孔洞內的沉積物。';
 if((m=b.match(/^DI water saturated (MiraWIPE[®™]?) wiping down entire (DPS[®™]?) Chamber$/iu)))return p+'使用浸透去離子水的 '+m[1]+' 高纖無塵布擦拭整個 '+m[2]+' Chamber。';
 if((m=b.match(/^Removing access plates around (DPS[®™]?) Chamber$/iu)))return p+'拆下 '+m[1]+' Chamber 周圍的檢修板。';
 if((m=b.match(/^Scrubbing remaining deposition from (DPS[®™]?) Chamber$/iu)))return p+'刷除 '+m[1]+' Chamber 上剩餘的沉積物。';
 if((m=b.match(/^(MiraSWAB[®™]?) wiping out o-ring area of (DPS[®™]?) Chamber$/iu)))return p+'用 '+m[1]+' 清潔棉棒擦拭 '+m[2]+' Chamber 的 O-ring 區域。';
 if((m=b.match(/^Particles picked up using (HT\d+[A-Z0-9-]* MiraWIPES?[®™]?) after completely wiping chamber with current fab wiper$/iu)))return p+'使用廠內原有擦拭布擦完整個 Chamber 後，再用 '+m[1]+' 高纖無塵布擦下的微粒。';
 if((m=b.match(/^Decel Column after being wiped with (UltraSOLV[®™]?) Sponge$/iu)))return p+'使用 '+m[1]+' 無塵清潔海綿擦拭後的減速柱。';
 if((m=b.match(/^(ErgoSCRUB[®™]?) w\/(\d+ Grit) (Diamond ScrubDISK[®™]?) scrubbing decel column$/iu)))return p+'使用裝有 '+m[2]+' 鑽石研磨圓片（'+m[3]+'）的 '+m[1]+' 握柄刷洗減速柱。';
 if((m=b.match(/^Additional deposition (MiraSWAB[®™]?) was able to remove from openings$/iu)))return p+'用 '+m[1]+' 清潔棉棒從開口處另外去除的沉積物。';
 if((m=b.match(/^Lightly dampened (UltraSOLV[®™]?) Sponge removing loose buildup on top of hot plate$/iu)))return p+'使用微濕的 '+m[1]+' 無塵清潔海綿去除加熱盤頂部鬆動的堆積物。';
 if((m=b.match(/^Placing (MiraSWABS?[®™]?) into a (MiraWIPE[®™]?) and saturating with IPA$/iu)))return p+'將 '+m[1]+' 清潔棉棒放入 '+m[2]+' 高纖無塵布中，再用 IPA 浸透。';
 if((m=b.match(/^Excess water droplets left behind using standard fab wipe with DI Water$/iu)))return p+'使用廠內一般擦拭布搭配去離子水後留下的多餘水滴。';
 if((m=b.match(/^Clean & clear surface using (MiraWIPE[®™]?) lightly dampened with DI water$/iu)))return p+'使用去離子水微微沾濕的 '+m[1]+' 高纖無塵布擦拭後，乾淨清澈的表面。';
 if((m=b.match(/^Rinsing Nozzle Head with acetone over folded (MiraWIPE[®™]?)$/iu)))return p+'在折好的 '+m[1]+' 高纖無塵布上方，用丙酮沖洗噴嘴頭。';
 return null;
}
