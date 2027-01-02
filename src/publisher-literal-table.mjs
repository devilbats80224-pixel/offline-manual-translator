// These actual intact native table cells contain only printed machine IDs,
// numerical values/units or matrix coordinate labels. Preserve the literal
// only when the complete table/figure context independently matches. Headers
// (e.g. Field Size, Wavelength, Resolution, Focus, Dose) are NOT exempt.
const equipmentTable=[
 'GCA 5X','GCA AS200','ASML /300C','Field Size','15 mm','15 mm','22 mm','Wavelength','436 nm','365 nm','248 nm','N.A.','Resolution',
 'k1 = 0.8 k1 = 0.6','1.16 μm 0.87 μm','0.65 μm 0.49 μm','0.25 μm* 0.15 μm*',
 'Depth of Focus ± 2.420 μm','± 0.870 μm','± 0.250 μm','Alignment','± 0.250 μm','± 0.120 μm','± 0.045 μm','*k1 values different for DUV photoresists',
];
const literalEquipment=new Set([0,1,2,13,14,15,16].map(i=>equipmentTable[i]));
const matrixHeader=['Below is an example Focus/Dose Matrix layout of 5 rows and 5 columns:','Dose','Focus','Example: for B2 the values are Focus = +5, Dose = 0.9'];
const matrixRows=['+10 A1 A2 A3 A4 A5','+5 B1 B2 B3 B4 B5','0 C1 C2 C3 C4 C5','-5 D1 D2 D3 D4 D5','-10 E1 E2 E3 E4 E5'];
const norm=x=>x.trim().replace(/\s+/gu,' ');
const findBlock=(rows,block)=>rows.flatMap((_,i)=>block.every((v,j)=>rows[i+j]===v)?[i]:[]);
export function readPublisherLiteralTable(source,lines){
 if(typeof source!=='string'||!Array.isArray(lines)||lines.some(x=>typeof x!=='string'))return null;
 const rows=lines.map(norm),t=norm(source);
 // Count-only supply cells are literals, not untranslated prose. Require
 // every repeated occurrence to be within the one printed Required Supplies
 // section, immediately followed by original part ID(s) and consumable label.
 const productAt=i=>{const at=rows[i+2]==='www.foamtecintlwcc.com'&&rows[i+3]==='This Document For Reference Only'?i+4:i+2;return /^(?:UltraSOLV|MiraWIPES?|MiraSWABS?)[®™]? (?:ScrubPAD|Wipers?|Swabs?|Sponge)$/u.test(rows[at]??'');};
 const quantity=t.match(/^([1-9]\d{0,3})(?:[-–]([1-9]\d{0,3}))? ea[.]$/u),headers=rows.flatMap((v,i)=>v==='Required Supplies:'?[i]:[]),positions=rows.flatMap((v,i)=>v===t?[i]:[]);
 if(quantity&&(!quantity[2]||Number(quantity[1])<=Number(quantity[2]))&&headers.length===1&&positions.length&&positions.every(i=>i>headers[0]&&i<=headers[0]+40&&
  /^HT[0-9][A-Z0-9-]*(?: and HT[0-9][A-Z0-9-]*)?$/u.test(rows[i+1]??'')&&productAt(i)))return source;
 // Complete printed consumable SKU cell, not a generic uppercase
 // exception. The connector in a compound label remains translatable;
 // its printed IDs are separately protected. Both the preceding quantity and following authored product
 // label must establish the actual table role, uniquely under the header.
 if(/^HT[0-9][A-Z0-9-]*$/u.test(t)&&headers.length===1&&positions.length===1){
  const i=positions[0],count=rows[i-1]?.match(/^([1-9]\d{0,3})(?:[-–]([1-9]\d{0,3}))? ea[.]$/u);
  if(i>headers[0]+1&&i<=headers[0]+40&&count&&(!count[2]||Number(count[1])<=Number(count[2]))&&productAt(i-1))return source;
 }
 // Authored PM-kit identifier is a literal only beside the actual P/N
 // heading and its immediately following kit/component cell. Mere SKU shape
 // (including an unknown ID in an unrelated page/image) is not authority.
 if(/^HT[0-9][A-Z0-9-]*$/u.test(t)&&positions.length===1){
  const i=positions[0],next=rows[i+1]??'';
  if(rows[i-1]==='PM Kit P/N:'&&rows.filter(x=>x==='PM Kit P/N:').length===1&&
    (/^(?:AMAT|LAM) [A-Za-z0-9®™ .–-]+ PM Kit$/u.test(next)||/^• \([1-9][0-9]*\) HT[0-9][A-Z0-9-]* [0-9]+ Grit Diamond ScrubPAD[®™]?$/u.test(next)))return source;
 }
 // Repeated exact part label completing both authored before/after captions.
 // A standalone identifier or unrelated single caption is not this role.
 if(/^[A-Z]{3,12}-[1-9][0-9]{0,5}$/u.test(t)&&positions.length===2){
  const previous=positions.map(i=>rows[i-1]?.match(/^Fig [1-9][0-9]*: (.+) (before|after) scrubbing with$/u));
  if(previous.every(Boolean)&&previous[0][1]===previous[1][1]&&previous[0][2]==='before'&&previous[1][2]==='after')return source;
 }
 // Exact printed chamber identity cells: the value between the unique
 // chamber/residue/components field labels is a manufacturer/model name,
 // not an instruction. Do not exempt any other bare acronym or model prose.
 // Original manufacturer/model identity in its independently printed
 // Tool field; this trademarked name is not CVD instruction prose.
 if(t==='*AMAT PRODUCER® CVD'&&positions.length===1&&rows.filter(x=>x==='Tool:').length===1&&rows.includes('AMAT Producer® SE RPS Unit')&&rows.includes('*Producer® is a registered trademark of Applied Materials, Inc.')&&rows.includes('REMOTE PLASMA SOURCE (RPS) CLEANING')){
  const i=positions[0];if(rows[i-1]==='Tool:'&&rows[i+1]==='Surface Build-up:'&&rows[i+2]==='FLIM PARTICLE RESIDUES'&&rows[i+3]==='Tool Parts:'&&rows[i+4]==='REMOTE PLASMA SOURCE (RPS)')return source;
 }
 const chamber='Vacuum Chamber:',residue='Vacuum Chamber Process Residue:',components='Vacuum Chamber Components:';
 if(['AMAT','AMAT WxP'].includes(source)&&positions.length===1&&[chamber,residue,components].every(v=>rows.filter(x=>x===v).length===1)){
  const i=positions[0];if(rows[i-1]===chamber&&rows[i+1]===residue&&rows[i+2]?.trim()&&rows[i+3]===components&&rows[i+4]?.trim())return source;
 }
 // A revision/date cell may be split away from the originator by a
 // native line merge. Keep the exact printed revision code/date, only
 // inside a uniquely identified authored revision record.
 const revision=t.match(/^([A-Z])-(0[1-9]|1[0-2])\/(0[1-9]|[12][0-9]|3[01])\/(\d{4})$/u);
 if(revision&&positions.length===1){
  const headings=findBlock(rows,['REVISION RECORD','Summary of Changes','Originator','Rev/Date']),i=positions[0];
  const actual=new Date(Date.UTC(Number(revision[4]),Number(revision[2])-1,Number(revision[3])));
  const previous=rows[i-1]??'';
  if(headings.length===1&&i>headings[0]+3&&actual.getUTCMonth()===Number(revision[2])-1&&actual.getUTCDate()===Number(revision[3])&&/^\p{L}[\p{L}’.'/-]*(?: \p{L}[\p{L}’.'/-]*){0,2}$/u.test(previous)&&rows.slice(headings[0]+4,i-1).some(v=>/\b[A-Z]-\d{2}\/\d{2}\/\d{4}$/u.test(v)))return source;
 }
 if(positions.length!==1)return null;
 if(literalEquipment.has(t)&&findBlock(rows,equipmentTable).length===1&&rows.includes('CNF Steppers'))return source;
 const h=findBlock(rows,matrixHeader),m=findBlock(rows,matrixRows);
 if(matrixRows.includes(t)&&h.length===1&&m.length===1&&m[0]>h[0]+matrixHeader.length){
  // The matrix role follows the authored explanatory paragraphs, not the
  // number of PDF-extracted lines. A joined paragraph or footer does not
  // change the printed coordinates; the complete signed matrix must match.
  const text=rows.slice(h[0]+matrixHeader.length,m[0]).join(' '),first='The numbers shown and the size of the matrix are not realistic, only an example of the procedure.',middle='enough values selected by the operator to achieve.',last='A second test of exposure dose only using small steps in dose and fixed at the selected focus';
  const a=text.indexOf(middle),b=text.indexOf(last);
  if(text.startsWith(first)&&a>=first.length&&b>a+middle.length&&text.indexOf(middle,a+middle.length)===-1&&text.indexOf(last,b+last.length)===-1)return source;
 }
 return null;
}

// The original Utah Tencor table prints a paired vertical range/resolution
// setting, not a physical quotient and not an ampere conversion. Admit only
// the exact unchanged print in its complete, native table-cell role.
export function readPublisherRangeResolutionLiteral(source,units,ordinal){return source==='327um/0.1953125A'?readPublisherProfilometerTableLiteral(source,units,ordinal):null;}
export function readPublisherProfileTypeLiteral(source,units,ordinal){return source==='-I¯I_I-'?readPublisherProfilometerTableLiteral(source,units,ordinal):null;}
function readPublisherProfilometerTableLiteral(source,units,ordinal){
 try{
  const code='327um/0.1953125A',block=['Table 1, Default Recipe Parameters','Scan Length','Scan Speed','Sampling Rate','Multiscan Avg.','Stylus Force','Contact Speed','Range/Resolution',code,'Profile Type','-I¯I_I-'];
  if(![code,'-I¯I_I-'].includes(source)||!Array.isArray(units)||!Number.isSafeInteger(ordinal)||units[ordinal]?.orig!==source)return null;
  const rows=units.map(u=>u?.orig);if(rows.filter(x=>x===source).length!==1||rows.filter(x=>x===code).length!==1)return null;
  const at=findBlock(rows,block);if(at.length!==1||ordinal!==at[0]+(source===code?8:10)||rows[at[0]-1]!=='7.6 Tables'||!['8. Revision History','Recipe'].includes(rows[at[0]+block.length]))return null;
  const selected=units.slice(at[0],at[0]+block.length),box=selected.map((u,i)=>{
   if(u.orig!==block[i]||u.text!==u.orig||!Array.isArray(u.boxes)||u.boxes.length!==1)return null;
   const b=u.boxes[0];return b?.noOverlay===false&&[b.x,b.y,b.w,b.h].every(Number.isFinite)&&b.w>0&&b.h>0?b:null;
  });if(box.some(b=>!b))return null;
  // Independently visible same-row left label/right setting and following
  // Profile Type cell, with the ordered preceding parameter labels.
  const paired=(l,r)=>l.y===r.y&&l.h===r.h&&l.x+l.w<r.x;
  if(!paired(box[7],box[8])||!paired(box[9],box[10])||box[8].x<box[7].x+box[7].w||
     ![0,1,2,3,4,5,6,7,9].every((n,i,a)=>i===0||box[a[i-1]].y>box[n].y))return null;
  return source;
 }catch{return null;}
}
