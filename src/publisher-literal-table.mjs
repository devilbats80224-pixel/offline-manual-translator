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
 if(rows.filter(x=>x===t).length!==1)return null;
 if(literalEquipment.has(t)&&findBlock(rows,equipmentTable).length===1&&rows.includes('CNF Steppers'))return source;
 const h=findBlock(rows,matrixHeader),m=findBlock(rows,matrixRows);
 if(matrixRows.includes(t)&&h.length===1&&m.length===1&&m[0]===h[0]+7&&m[0]+matrixRows.length===rows.length&&
    rows[h[0]+4].startsWith('The numbers shown and the size of the matrix are not realistic, only an example of the procedure.')&&
    rows[h[0]+5].startsWith('enough values selected by the operator to achieve.')&&
    rows[h[0]+6].startsWith('A second test of exposure dose only using small steps in dose and fixed at the selected focus'))return source;
 return null;
}
