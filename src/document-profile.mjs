// Classify each document from its extracted text, never from the uploaded filename.
// Require distinct context clues; an isolated brand, "target", or a generic "track"
// is not evidence of lithography.
const litho=[
 /\b(?:twinSCAN|yieldstar|PAS\s*5500|CLEAN TRACK ACT[- ]?\d+|LITHIUS Pro)\b/iu,
 /\b(?:wafer|reticle|mask) alignment\b/iu,
 /\b(?:overlay metrology|overlay measurement|alignment mark)\b/iu,
 /\b(?:stepper exposure|projection lithography|projection optics|scanner exposure)\b/iu,
 /\b(?:photoresist|resist) (?:coating|exposure|development)\b/iu,
 /\b(?:post[- ]exposure bake|edge bead removal|reticle stage)\b/iu,
];
const film=[
 /\b(?:endura|sabre\s*(?:3d|next)|degas heater|degas chamber)\b/iu,
 /\b(?:sputter(?:ing)? target|copper electroplating|physical vapor deposition)\b/iu,
 /\b(?:PVD chamber|RF matching network|process kit|chamber PM)\b/iu,
];
// Title-level signatures require a known model AND its equipment or module
// family. Ordinary prose and vendor mentions cannot select a profile.
const titleModels=[
 {group:'litho',pattern:/^(?:(?:Karl\s+Suss|Suss(?:\s+MicroTec)?)\s+)?MA\s*6(?:\s*[/–-]\s*BA\s*6)?\s+Mask Aligner(?:\s+(?:SOP|Operating Procedures?))?$/iu},
 {group:'litho',pattern:/^(?:(?:KLA[- ]?)?Tencor\s+)P[- ]?(?:7|16|17)\s+(?:Stylus\s+)?Profilometer(?:\s+(?:SOP|Operating Procedures?))?$/iu},
 {group:'fab',pattern:/^(?:(?:AMAT|Applied Materials)\s+)?Endura[®™]?(?:\s+PVD)?\s+(?:Degas|Preclean)\s+Chamber(?:\s+(?:PM\s+)?(?:SOP|Procedures?))?$/iu},
];
function titleProfile(sections){
 const titleLines=sections.slice(0,3).flatMap(s=>s.units.slice(0,35).map(u=>u.text)).join('\n').normalize('NFKC').split('\n');
 const found=new Set(titleModels.filter(({pattern})=>titleLines.some(line=>pattern.test(line.trim().replace(/\s+/gu,' ')))).map(x=>x.group));
 return found.size===1?[...found][0]:found.size>1?'mixed':null;
}
export function detectDocumentProfile(sections){
 const text=sections.slice(0,80).flatMap(s=>s.units.slice(0,120).map(u=>u.text)).join('\n').slice(0,250_000).normalize('NFKC');
 const hits=rules=>rules.reduce((n,p)=>n+Number(p.test(text)),0);
 const a=hits(litho), b=hits(film);
 const title=titleProfile(sections);
 if(title==='mixed')return 'fab';
 if(title==='fab'&&!(a>=3&&a>b+1))return 'fab';
 if(title==='litho'&&!(b>=2&&b>a))return 'litho';
 return a>=2&&a>b?'litho':'fab';
}
