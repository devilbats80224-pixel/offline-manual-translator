import {verifiedNativeManufacturerRecovery} from './native-contextual-heading.mjs';
import {bindOpenedPdfJsSplitRow} from './native-split-row-pdfjs-adapter.mjs';

const drafts=new WeakMap();
const closed=/^Follow (?:proper|appropriate) tool recovery guidelines as (?:outlined|specified) by (LAM Research Corporation)\.?$/iu;
const normalize=t=>t.trim().replace(/[ \u00a0]+/gu,' ');

// Accept only in the native page loop, after ordinary grouping. Keep the
// closed row decision, never the witness, PDF objects or raw glyph arguments.
export async function recordNativeUnnumberedRecovery({p,raw,section,digest,OPS,operatorList,signal}={}){
 if(!digest||p?.rotate!==0||signal?.aborted||!Array.isArray(section?.units))return;
 const lines=section.units.map(u=>normalize(u.text));
 const candidates=lines.flatMap((line,i)=>i>0&&/^tool recovery:$/iu.test(lines[i-1])&&closed.test(line)?[i]:[]);
 if(candidates.length!==1)return;
 const i=candidates[0],unit=section.units[i],source=lines[i],m=source.match(closed);
 if(lines.indexOf(source)!==lines.lastIndexOf(source)||verifiedNativeManufacturerRecovery(unit.text,lines)||
    !m||unit.boxes?.length!==1||unit.boxes[0].noOverlay)return;
 const sourceSha=await digest;
 if(signal?.aborted||!/^[0-9a-f]{64}$/u.test(sourceSha??''))return;
 const w=await bindOpenedPdfJsSplitRow({p,raw,sourceSha,pageNumber:section.p,expectedHeading:lines[i-1],
  expectedRow:source,OPS,operatorList,signal});
 if(!w||signal?.aborted)return;
 const box=unit.boxes[0],near=(a,b)=>Number.isFinite(a)&&Math.abs(a-b)<=.5;
 if(!near(box.x,w.rowBox[0])||!near(box.y,w.rowBox[1]+2)||!near(box.x+box.w,w.rowBox[2])||
    !near(box.y+box.h,w.rowBox[3]))return;
 drafts.set(section,Object.freeze({sourceSha,page:section.p,unit,source:unit.text,
  text:'請依照 '+m[1]+' 所列的正確設備復機指引操作。'}));
}

export function verifiedRecoveryForPdfUnit(section,unit,digest){
 const draft=drafts.get(section);
 if(!draft||draft.sourceSha!==digest||draft.page!==section.p||draft.unit!==unit||
    unit.text!==draft.source||!section.units.includes(unit))return null;
 return {text:draft.text,caution:true,review:false,verifiedProcedure:true,pageBoundRecovery:true};
}
