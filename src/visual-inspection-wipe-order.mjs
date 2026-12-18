// Reviewable closed grammar; separates observed material identity, checked
// object, decision label, and the subsequent wipe. No implied thresholds.
export function visualInspectionWipeOrder(source){
 const t=source.trim().replace(/\s+/gu,' ');
 return t.match(/^(\d{1,3})\. Visual Inspection: Use the Black (PolyCHECK®) Wiper for a (?:“(GO\/NO-GO)”|"(GO\/NO-GO)") test around the (ESC)\. Follow up with a (MiraSAT®) after (PolyCHECK®) to ensure complete cleaning\.$/u);
}
export function verifiedVisualInspectionWipeOrder(source,nativeDocumentLines){
 const m=visualInspectionWipeOrder(source);
 if(!m||!Array.isArray(nativeDocumentLines))return null;
 const original=nativeDocumentLines.join(' ').replace(/\s+/gu,' ');
 if(!/\bElectrostatic Chuck\s*\(ESC\)/iu.test(original)||!/\bBlack PolyCHECK® Wipers?\b/u.test(original)||
    !/\bMiraSAT®/u.test(original))return null;
 return m[1]+'. 目視檢查：以黑色 '+m[2]+' 擦拭布在靜電吸盤（'+m[5]+'）周圍做 '+(m[3]??m[4])+'（合格／不合格）判定。完成 '+m[7]+' 檢查後，再用 '+m[6]+' 擦拭，確認清潔完整。';
}
