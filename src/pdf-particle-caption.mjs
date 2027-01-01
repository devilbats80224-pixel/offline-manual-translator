import {readComparisonFigureCaption} from './supply-labels.mjs';

const near=(a,b,d=.22)=>Number.isFinite(a)&&Number.isFinite(b)&&Math.abs(a-b)<=d;
const flat=m=>m?.length===6&&[...m].every(Number.isFinite)&&m[0]===m[3]&&m[0]>=8&&m[0]<=13&&m[1]===0&&m[2]===0;
const clean=s=>s.trim().replace(/\s+/gu,' ');
const codePattern=String.raw`(HT\d{4,8}[A-Z]{0,3}(?:-\d+)?)`;
const bodyPattern=new RegExp(String.raw`^particles picked up using `+codePattern+String.raw` (MiraWIPEs?[®™]?) after completely wiping with current fab wiper$`,'iu');

// The original pure first admission check, reusable before creating an
// expensive protected detached owner transaction. It grants no paint proof.
export function nativeParticleCaptionAttemptEligible(unit,rotation){
 return !rotation&&/^Fig\.? \d{1,3}[a-z]?\s*:\s+Particles picked up using /iu.test(unit.orig);
}

// Source-bound description with a native underlined SKU. The blue glyphs and
// the two possible underline segments never move: the painter may only
// replace the adjacent black text inside the original five source boxes.
export function planParticleCaptionNativeSku({fnArray,argsArray},ops,marks,boxes,source,translation){
 const figure=source.trim().match(/^Fig\.? (\d{1,3}[a-z]?)\s*:\s*(.+)$/iu),role=figure?.[2].match(bodyPattern);
 if(!role||translation!=='圖 '+figure[1]+'：'+readComparisonFigureCaption(figure[2])||
    boxes?.length!==5||boxes.some(b=>!b||b.noOverlay||![b.x,b.y,b.h,b.w].every(Number.isFinite)||b.h<8||b.h>14||b.w<30||b.w>180))return null;
 const [,sku,brand]=role;
 const raw=boxes.map(b=>clean(b.text).replace(/\s*:\s*/u,': ')),fig=raw[0].match(/^Fig\.? (\d{1,3}[a-z]?): (Particles picked|Particles)$/iu);
 if(!fig||fig[1]!==figure[1]||boxes.some((b,i)=>Math.abs(b.x-boxes[0].x)>.8||
     i>0&&(boxes[i-1].y-b.y<8||boxes[i-1].y-b.y>20)))return null;
 const end=raw[1]==='up using '+sku&&raw[2]===brand+' after'&&raw[3]==='completely wiping with'&&raw[4]==='current fab wiper'&&fig[2]==='Particles picked';
 const start=raw[1]==='picked up using'&&raw[2]===sku+' '+brand&&raw[3]==='after completely wiping'&&raw[4]==='with current fab wiper'&&fig[2]==='Particles';
 if(end===start)return null;
 const heading=boxes[0].styleRuns?.[0],firstBody=boxes[0].styleRuns?.[1];
 const figureHeading=heading?.text?.trim().match(/^Fig\.? (\d{1,3}[a-z]?)(:)?$/iu);
 if(boxes[0].styleRuns?.length!==2||figureHeading?.[1]!==figure[1]||
    !Number.isFinite(firstBody?.x)||!Number.isFinite(firstBody?.w)||
    !/^(?::\s*)?Particles(?: picked)?$/iu.test(firstBody?.text?.trim()??'')||
    !near(firstBody.y,boxes[0].y)||(!figureHeading[2])!==/^:/u.test(firstBody.text.trim()))return null;
 const key=end?1:2,b=boxes[key];
 const rowMarks=marks.filter(m=>m.ink==='#0070c0'&&Number.isInteger(m.pathIndex)&&
  m.box?.[0]>=b.x-.25&&m.box?.[2]<=b.x+b.w+.3&&m.box?.[2]-m.box?.[0]>=25&&
  b.y-m.box?.[3]>.2&&b.y-m.box?.[1]<3.9&&m.box?.[3]-m.box?.[1]>.2&&m.box?.[3]-m.box?.[1]<1.6);
 if(rowMarks.length!==1)return null;
 const mark=rowMarks[0],i=mark.pathIndex,[l,bottom,r,top]=mark.box;
 const seq=(at,names)=>names.every((n,j)=>fnArray[at+j]===ops[n]);
 const arg=k=>argsArray[i+k]?.[0],glyphs=k=>arg(k)?.map?.(g=>g?.unicode??'').join('');
 let cutoff,skuOperator;
 if(end){
  if(!seq(i-2,['showText','endText','constructPath','beginText'])||glyphs(-2)!==sku||
     glyphs(-7)?.trim()!=='up using'||arg(-6)!==mark.ink)return null;
  const old=seq(i-7,['showText','setFillRGBColor','setCharSpacing','setWordSpacing','moveText','showText','endText','constructPath','beginText','setFillRGBColor','setCharSpacing','setTextMatrix','showText']);
  const recent=seq(i-7,['showText','setFillRGBColor','setLeadingMoveText','setCharSpacing','setWordSpacing','showText','endText','constructPath','beginText','setTextMatrix','setFillRGBColor','setCharSpacing','showText']);
  if(old===recent||arg(old?2:3)!=='#000000'||glyphs(5)?.trim()!=='')return null;
  const move=argsArray[i+(old?-3:-5)],restart=arg(old?4:2);
  if(!flat(restart)||!near(restart[4],r)||!near(restart[5],b.y)||move?.length!==2||move[1]!==0||move[0]<=1||
     !near(b.x+restart[0]*move[0],l)||!near(r,b.x+b.w,.8))return null;
  cutoff=l;skuOperator=i-2;
 }else{
  if(!near(l,b.x))return null;
  const ordinary=seq(i-6,['showText','setFillRGBColor','setLeadingMoveText','setWordSpacing','showText','endText','constructPath','beginText','setTextMatrix','setFillRGBColor','setCharSpacing','setWordSpacing','showText']);
  const dual=seq(i-11,['showText','setFillRGBColor','setWordSpacing','nextLine','showText','setFillRGBColor','setCharSpacing','moveText','showText','endText','setFillRGBColor','constructPath','setFillRGBColor','constructPath','beginText','setFillRGBColor','setCharSpacing','setTextMatrix','showText']);
  if(ordinary===dual||glyphs(ordinary?-6:-11)?.trim()!=='picked up using'||glyphs(ordinary?-2:-7)!==sku||arg(ordinary?-5:-10)!==mark.ink||
     arg(ordinary?3:4)!=='#000000'||glyphs(ordinary?6:7)?.trim()!=='MiraWIPES')return null;
  const restart=arg(ordinary?2:6);
  if(!flat(restart)||!near(restart[5],b.y))return null;
  cutoff=r;skuOperator=i+(ordinary?-2:-7);
  if(dual){
   // The companion whitespace underline is too narrow to count as
   // an ordinary mark; validate its exact native rectangle, then keep it.
   const [paint,paths,second]=argsArray[i+2]??[],path=paths?.[0];
   if(paint!==ops.fill||paths?.length!==1||path?.length!==13||path[0]!==0||path[3]!==1||path[6]!==1||path[9]!==1||path[12]!==4||
      !second||!near(second[0],r)||!near(second[1],bottom)||!near(second[3],top)||second[2]-second[0]<=1||second[2]-second[0]>=5||
      arg(-6)!=='#0000ff'||arg(1)!=='#0000ff'||glyphs(-3)?.trim()!=='')return null;
   cutoff=second[2];
  }
  if(!near(restart[4],cutoff)||cutoff>=b.x+b.w-25)return null;
 }
 // Keep every original SKU pixel. The Chinese words are assigned in reading
 // order to the surviving areas, not drawn over the original blue band.
 const prefix=figureHeading[2]?'':'：';
 const text=end?[prefix+'廠內原有的擦拭布','擦完後，再用',brand+' 高纖無塵布','擦下的微粒。','']:
  [prefix+'廠內原有的','擦拭布擦完後，再用',brand,'高纖無塵布擦下的','微粒。'];
 const tiles=boxes.map((line,j)=>{
  const preserveHeadingRule=j===0&&!figureHeading[2];
  const x=j===0?firstBody.x+(preserveHeadingRule ? .08 : -.45):j===key&&start?cutoff+.35:line.x-.9;
  const right=j===key&&end?cutoff-.45:line.x+line.w+.8;
  return {rect:[x,line.y-line.h*.23,right,line.y+line.h*.91],text:text[j],baseline:line.y,ceilLeft:preserveHeadingRule};
 });
 // Bind all black glyph operators by re-assembling only the complete
 // visible, contiguous caption. A neighboring subtitle, a duplicate, or
 // incomplete wording can never be erased by the white paper proof.
 const normalize=s=>clean(s).replace(/\s+([:®™.,])/gu,'$1');
 const target=normalize(source);
 const normalizeNative=s=>normalize(s).replace(/\bfab wi p er\b/gu,'fab wiper');
 const shows=[];
 for(let j=Math.max(0,i-55);j<=Math.min(fnArray.length-1,i+80);j++){
  if(fnArray[j]!==ops.showText)continue;
  const chars=argsArray[j]?.[0]?.map?.(g=>g?.unicode??'').join('');
  if(chars?.trim())shows.push([j,chars]);
 }
 const matches=[];
 for(let head=0;head<shows.length;head++){
  if(!/^\s*Fig\.?\s+\d/iu.test(shows[head][1])||shows[head][0]>=skuOperator)continue;
  let aggregate='';
  for(let tail=head;tail<Math.min(head+15,shows.length);tail++){
   aggregate+=' '+shows[tail][1];
   if(normalizeNative(aggregate)!==target)continue;
   const indices=shows.slice(head,tail+1).map(([op])=>op);
   const figureColon=shows[head+1]?.[1].trim()===':'?shows[head+1][0]:-1;
   if(indices.includes(skuOperator))matches.push(indices.filter(op=>op!==skuOperator&&op!==shows[head][0]&&op!==figureColon));
   break;
  }
 }
 if(matches.length!==1||matches[0].length<6||matches[0].length>13)return null;
 return {sku,tiles,blackOperators:matches[0],skuOperator,protectedX:[l,r],layout:end?'line-end-sku':'line-leading-sku'};
}
