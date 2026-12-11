// Distinguish table label/value rows from word spacing, and read wide centered text as a paragraph.
export function isPdfSuperscriptOrdinal(prior,run){
 const rise=run.transform[5]-prior.transform[5],gap=run.transform[4]-prior.transform[4]-prior.width;
 return /\d$/u.test(prior.str.trim())&&/^(st|nd|rd|th)$/iu.test(run.str.trim())&&rise>1&&rise<=prior.height*.65
  &&gap>=-1.5&&gap<=Math.max(3,prior.height*.35)&&run.height<=prior.height*.9;
}
export function hasPdfColumnBreak(prior,run){
 const gap=run.transform[4]-prior.transform[4]-prior.width;
 return /[:：]$/u.test(prior.str.trim())&&gap>=Math.max(4,prior.height*.35);
}
export function sharesPdfAlignment(a,b){
 if(Math.abs(a.x-b.x)<=12)return true;
 return Math.min(a.w,b.w)>=225&&Math.min(a.w,b.w)>=Math.max(a.w,b.w)*.72&&Math.abs((a.x+a.w/2)-(b.x+b.w/2))<=8;
}
