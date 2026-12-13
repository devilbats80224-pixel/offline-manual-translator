// Reusable complete cleaning clauses verified against Foamtec's Endura Degas
// maintenance note, p.3. These are independently written maintenance templates;
// a similar clause cannot change the confirmed part, material or restriction.
export function readVerifiedCleaningClause(value){
 const input=value.normalize('NFC').trim().replace(/\s+/gu,' ').replace(/[.]$/u,'');
 const waste=input.match(/^(?:stage a hazardous waste bag next to chamber allowing easy access for rinsing out|place a hazardous waste bag beside the chamber so the) (HT4754) UltraSOLV®? sponge and diamond ScrubPAD (?:with DI water|can be rinsed with DI water)$/iu);
 if(waste)return '先把危害廢棄物袋放在腔室旁、容易拿取的地方，方便用去離子水沖洗 '+waste[1]+' UltraSOLV® 海綿和鑽石研磨墊。';
 const seal=input.match(/^(?:take (HT1732) UltraSOLV®? swab and place into center hole of Degas Heater Assembly to help prevent any moisture from entering into the Degas Heater|insert the (HT1732) UltraSOLV®? swab into the center hole of the Degas Heater Assembly to keep moisture out of the heater)\s*\(see fig(?:ure)?\.? (\d{1,2}[a-z]?)\)$/iu);
 if(seal)return '把 '+(seal[1]??seal[2])+' UltraSOLV® 拭子插入除氣加熱器總成的中央孔，避免水分進入加熱器（見圖 '+seal[3]+'）。';
 const damp=input.match(/^using DI water, lightly dampen UltraSOLV®? sponge and (HT4536D) (360) grit diamond ScrubPAD\. ensure items are only lightly dampened and not dripping with DI water\s*\(see fig(?:ure)?\.? (\d{1,2}[a-z]?)\)$/iu);
 if(damp)return '用去離子水稍微沾濕 UltraSOLV® 海綿和 '+damp[1]+' '+damp[2]+' 號鑽石研磨墊。兩樣都只要微濕，不可滴水（見圖 '+damp[3]+'）。';
 return null;
}
