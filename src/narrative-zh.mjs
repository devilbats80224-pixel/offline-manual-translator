// Render a small, verifiable maintenance-explanation grammar without translating
// “it” as a noun or losing the reason for the second clause.
const scopes={processes:'各製程產生的',chambers:'各腔室的'};
const quantities={
 'process induced residues':'製程殘留物（Process-Induced Residue）多寡',
 'process-induced residues':'製程殘留物（Process-Induced Residue）多寡',
 'dust':'粉塵量','residue':'殘留物的多寡'
};
const actions={'remove all residue':'清除所有殘留物','remove all dust':'清除所有粉塵'};
const reasons={'efficient tool performance':'維持機台的運作效率','stable equipment operation':'讓設備穩定運作'};
const normalize=text=>text.trim().replace(/\s+/gu,' ').replace(/\.$/u,'');
export function readSharedConsumableOutcome(text){
 // Descriptive supplier sentence repeated across independently checked
 // manuals; its meaning does not depend on the equipment's chamber.
 const wiper=normalize(text).match(/^(MiraWIPES®?) are the key step for defect reduction and improved tool recovery$/iu);
 return wiper?'使用高纖無塵布（'+wiper[1]+'）是減少缺陷並改善復機的關鍵步驟。':null;
}
export function verifiedConsumablePhaseDescription(text,nativePageLines){
 if(!Array.isArray(nativePageLines))return null;
 const context=nativePageLines.join(' ');
 if(!/\b(?:etch|chamber|wafer|degas)\b/iu.test(context)||
    !/\b(?:wipe|scrub)\b/iu.test(context)||!/\bUltraSOLV® Sponge\b/u.test(context))return null;
 const source=normalize(text);
 const subject=String.raw`(?:the use of|using) (?:the )?(UltraSOLV[®™]? Sponge)`;
 const absence=String.raw`(?:eliminates|removes) the need for (MiraWIPES?[®™]?)`;
 const phase=String.raw`during (?:the )?(gross|initial|preliminary) cleaning phase`;
 const suffix=source.match(new RegExp('^'+subject+' '+absence+' '+phase+'$','iu'));
 const prefix=source.match(new RegExp('^'+phase+', '+subject+' '+absence+'$','iu'));
 if(!suffix&&!prefix)return null;
 const [sponge,cloth,scope]=suffix?suffix.slice(1):[prefix[2],prefix[3],prefix[1]];
 return '在'+(scope.toLowerCase()==='gross'?'粗清潔':'初步清潔')+'階段，使用無塵清潔海綿（'+sponge+'）就不必使用高纖無塵布（'+cloth+'）。';
}
export function readNarrativeZh(text,{maintenanceContext=false}={}){
 const t=normalize(text);
 if(maintenanceContext){const shared=readSharedConsumableOutcome(text);if(shared)return shared;}
 const r=t.match(/^it is common for different ([a-z]+) to have different levels of ([\w -]+?),? but (?:it is )?important to ([\w -]+?) for ([\w -]+?)(?: \(see (?:fig(?:ure)?s?\.?\s+)(\d+[a-z]?(?:\s*(?:&|and|,)\s*\d+[a-z]?){0,3})\))?$/iu);
 if(!r)return null;
 const [where,measure,action,why]=[scopes,quantities,actions,reasons].map((d,i)=>d[r[i+1].toLowerCase()]);
 if(!where||!measure||!action||!why)return null;
 const figures=r[5]?'（見圖 '+r[5].split(/\s*(?:&|and|,)\s*/iu).join('、')+'）':'';
 return where+measure+'不同，是常見的情況。不過，為了'+why+'，仍須'+action+'。'+figures;
}

// Complete explanatory paragraph, not an instruction inferred from
// fragments. A whole native owner must establish the actual source group.
export function readNitrideResidueExplanation(source){
 if(typeof source!=='string'||source.length>850)return null;
 const parts=source.trim().replace(/\s+/gu,' ').split(/\.\s+/u);
 if(parts.length!==3||!parts[2].endsWith('.'))return null;
 const deposit=/^processes that deposit (?:a )?nitride passivation layer develop (?:a )?residue (?:on the inside of|inside) the chamber that is (?:very|extremely) difficult to remove$/iu;
 const choice=/^this (?:layer|residue) is so difficult to remove that many users (?:elect|choose) to (?:merely|only) wet wipe the chamber$/iu;
 const tradeoff=parts[2].match(/^the (film|residue) is so (?:tough|difficult) and time[- ]consuming to remove with (Scotch[-‑– ]?Brite[®™]?)\s*,?\s*that its removal is not worth the contamination that would be introduced by (Scotch[-‑– ]?Brite[®™]?)\.$/iu);
 if(!deposit.test(parts[0])||!choice.test(parts[1])||!tradeoff||tradeoff[2]!==tradeoff[3])return null;
 const material=tradeoff[1].toLowerCase()==='film'?'薄膜':'殘留物';
 return '沉積氮化物鈍化層的製程會在腔室內部形成極難清除的殘留物。由於這層殘留物非常難清除，許多使用者選擇僅對腔室進行濕擦。使用 '+tradeoff[2]+' 清除這層'+material+'非常困難又耗時，因此不值得為了清除'+material+'而承擔 '+tradeoff[3]+' 可能帶來的污染。';
}
