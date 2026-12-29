// Actual fresh OCR label owner; caller supplies its existing page/OCR revision
// fence. No reading-only, held, unbound, cropped, or low confidence OCR is
// eligible for an external source query or cross-document draft association.
const rect=x=>Array.isArray(x)&&x.length===4&&x.every(Number.isFinite)&&x[2]>x[0]&&x[3]>x[1];
const sourceText=x=>typeof x?.text==='string'?x.text:null;
export function captureAutomaticImageOwner(doc,owner){
 const {page,labels,pageSection,ordinal,unit,current}=owner??{};
 if(!Number.isSafeInteger(page)||page<1||doc?.sections?.[page-1]!==pageSection||!pageSection||!Array.isArray(labels)||!Number.isSafeInteger(ordinal)||labels[ordinal]!==unit||labels.filter(x=>x===unit).length!==1||
  typeof current!=='function'||unit?.kind!=='label'||unit.readingOnly||unit.lowConfidenceSourceObservation||unit.maskedOwnerGapReading||unit.bulkImageSourceHeld||unit.sourceGroupedObservation||!Number.isFinite(unit.confidence)||unit.confidence<85||unit.confidence>100||
  !rect(unit.box)||!rect(unit.figure)||unit.figure[0]>unit.box[0]+1||unit.figure[1]>unit.box[1]+1||unit.figure[2]<unit.box[2]-1||unit.figure[3]<unit.box[3]-1)return null;
 const text=sourceText(unit),snapshot=labels.map(sourceText),pageText=pageSection.units?.map(sourceText)??[],box=unit.box.slice(),figure=unit.figure.slice(),confidence=unit.confidence;
 if(!text||snapshot.some(x=>x===null)||pageText.some(x=>x===null))return null;
 const equal=(a,b)=>a.length===b.length&&a.every((v,i)=>v===b[i]);
 const live=()=>current()&&doc.sections?.[page-1]===pageSection&&labels[ordinal]===unit&&labels.filter(x=>x===unit).length===1&&unit.kind==='label'&&!unit.readingOnly&&!unit.lowConfidenceSourceObservation&&!unit.maskedOwnerGapReading&&!unit.bulkImageSourceHeld&&!unit.sourceGroupedObservation&&unit.confidence===confidence&&
  rect(unit.box)&&rect(unit.figure)&&equal(unit.box,box)&&equal(unit.figure,figure)&&equal(labels.map(sourceText),snapshot)&&equal(pageSection.units?.map(sourceText)??[],pageText);
 return live()?{source:text,labels:snapshot,pageText,adjacent:[snapshot[ordinal-1]??'',snapshot[ordinal+1]??''],current:live}:null;
}
