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
export function detectDocumentProfile(sections){
 const text=sections.slice(0,80).flatMap(s=>s.units.slice(0,120).map(u=>u.text)).join('\n').slice(0,250_000).normalize('NFKC');
 const hits=rules=>rules.reduce((n,p)=>n+Number(p.test(text)),0);
 const a=hits(litho), b=hits(film);
 return a>=2&&a>b?'litho':'fab';
}
