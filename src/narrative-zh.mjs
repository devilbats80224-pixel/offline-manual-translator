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
export function readNarrativeZh(text){
 const t=text.trim().replace(/\s+/gu,' ').replace(/\.$/u,'');
 const r=t.match(/^it is common for different ([a-z]+) to have different levels of ([\w -]+?),? but (?:it is )?important to ([\w -]+?) for ([\w -]+?)(?: \(see (?:fig(?:ure)?s?\.?\s+)(\d+[a-z]?(?:\s*(?:&|and|,)\s*\d+[a-z]?){0,3})\))?$/iu);
 if(!r)return null;
 const [where,measure,action,why]=[scopes,quantities,actions,reasons].map((d,i)=>d[r[i+1].toLowerCase()]);
 if(!where||!measure||!action||!why)return null;
 const figures=r[5]?'（見圖 '+r[5].split(/\s*(?:&|and|,)\s*/iu).join('、')+'）':'';
 return where+measure+'不同，是常見的情況。不過，為了'+why+'，仍須'+action+'。'+figures;
}
