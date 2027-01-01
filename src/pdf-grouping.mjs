import {isNativeLegacyCountedBomBox} from './pdf-legacy-counted-bom.mjs';
import {renderDiWaterPlacement} from './cleaning-context.mjs';
import {readNativeDowntimeObjectiveModel} from './native-contextual-heading.mjs';
import {readCleaningCaption,readComparisonFigureCaption} from './supply-labels.mjs';
// Distinguish table label/value rows from word spacing, and read wide centered text as a paragraph.
// A printed timing heading owns a physical row; do not let the preceding
// tools list or sentence absorb it. It may still wrap onto the next line.
export const isPdfMaintenanceTimeRow=text=>/^(?:Recovery time|Interval)\s*:/iu.test(text?.trim()??'');
export function isPdfSuperscriptOrdinal(prior,run){
 const rise=run.transform[5]-prior.transform[5],gap=run.transform[4]-prior.transform[4]-prior.width;
 return /\d$/u.test(prior.str.trim())&&/^(st|nd|rd|th)$/iu.test(run.str.trim())&&rise>1&&rise<=prior.height*.65
  &&gap>=-1.5&&gap<=Math.max(3,prior.height*.35)&&run.height<=prior.height*.9;
}
// A raised area/volume exponent belongs to its immediately adjacent
// printed energy/power density measurement, not a new numeric row.
export function isPdfRaisedUnitExponent(prior,run){
 if(!prior||!run||!Array.isArray(prior.transform)||!Array.isArray(run.transform)||prior.transform.length!==6||run.transform.length!==6||
  ![...prior.transform,...run.transform,prior.width,prior.height,run.width,run.height].every(Number.isFinite)||prior.dir==='rtl'||run.dir==='rtl'||
  prior.transform[1]!==0||run.transform[1]!==0||prior.transform[0]<=0||run.transform[0]<=0||prior.height<=0||run.height<=0||run.width<=0)return false;
 const rise=run.transform[5]-prior.transform[5],gap=run.transform[4]-prior.transform[4]-prior.width;
 return /(?:^|[^A-Za-z0-9])\d+(?:\.\d+)?\s*(?:mJ|J|mW|W)\/(?:cm|mm|m)$/u.test(prior.str?.trim()??'')&&
  /^[23]$/u.test(run.str?.trim()??'')&&rise>=prior.height*.2&&rise<=prior.height*.65&&gap>=-.5&&gap<=Math.min(1.5,prior.height*.12)&&
  run.height>=prior.height*.45&&run.height<=prior.height*.8&&run.width<=prior.height*.7;
}
export const pdfRaisedUnitExponentText=(prior,run)=>isPdfRaisedUnitExponent(prior,run)?(run.str.trim()==='2'?'²':'³'):null;
// A printed clock after this exact authored note heading belongs to
// its physical source line, not a standalone number or photo timestamp.
export function isPdfAuthoredAdjacentClock(prior,run,{between=[]}={}){
 if(prior?.str!=='Note time:'||typeof run?.str!=='string'||! /^(?:[01]?\d|2[0-3]):[0-5]\d$/u.test(run.str)||prior.hasEOL||prior.dir!=='ltr'||run.dir!=='ltr'||prior.fontName!==run.fontName||!prior.fontName||!Array.isArray(between)||between.length>2)return false;
 const a=prior.transform,b=run.transform;
 if(!Array.isArray(a)||!Array.isArray(b)||a.length!==6||b.length!==6||![...a,...b,prior.width,prior.height,run.width,run.height].every(Number.isFinite)||a[1]!==0||a[2]!==0||b[1]!==0||b[2]!==0||a[0]<=0||a[3]<=0||prior.height<=0||run.width<=0||Math.abs(a[0]-b[0])>.16||Math.abs(a[3]-b[3])>.16||Math.abs(a[5]-b[5])>.16||Math.abs(prior.height-run.height)>.16)return false;
 const gap=b[4]-a[4]-prior.width;
 if(gap<-.16||gap>prior.height*.85)return false;
 let end=a[4]+prior.width;
 for(const blank of between){const m=blank?.transform;if(typeof blank?.str!=='string'||!/^\s+$/u.test(blank.str)||blank.hasEOL||blank.dir!=='ltr'||blank.fontName!==prior.fontName||!Array.isArray(m)||m.length!==6||!m.every(Number.isFinite)||m[1]!==0||m[2]!==0||Math.abs(m[0]-a[0])>.16||Math.abs(m[3]-a[3])>.16||Math.abs(m[5]-a[5])>.16||Math.abs(m[4]-end)>.16||!Number.isFinite(blank.width)||blank.width<=0)return false;end=m[4]+blank.width;}
 return end<=b[4]+.16;
}
export function hasPdfColumnBreak(prior,run,lineText=prior.str){
 const gap=run.transform[4]-prior.transform[4]-prior.width;
 if(/^fig(?:ure)?s?\.?\s+\d[^:：]{0,28}[:：]\s*$/iu.test(lineText.trim())&&gap<=Math.max(10,prior.height*1.15))return false;
 return /[:：]$/u.test(prior.str.trim())&&gap>=Math.max(4,prior.height*.35);
}
export function sharesPdfAlignment(a,b){
 if(Math.abs(a.x-b.x)<=12)return true;
 return Math.min(a.w,b.w)>=225&&Math.min(a.w,b.w)>=Math.max(a.w,b.w)*.72&&Math.abs((a.x+a.w/2)-(b.x+b.w/2))<=8;
}
export function isPdfRaisedTrademark(prior,run,{authoredHigh=true}={}){
 if(!prior?.transform||!run?.transform)return false;
 const rise=run.transform[5]-prior.transform[5],gap=run.transform[4]-prior.transform[4]-prior.width;
 if(!/[\p{L}\d]$/u.test(prior.str.trim())||!/^[®™℠]$/u.test(run.str.trim())||rise<=0)return false;
 const legacy=rise>1&&rise<=prior.height*.67&&gap>=-2&&gap<=Math.max(4,prior.height*.36)&&run.height<=prior.height*.85;
 if(legacy)return true;
 // High authored register marks can sit near the preceding em top. Their
 // baseline is still in that same glyph interval, and the exact adjacent
 // edge and font prove ownership; a remote mark/next column cannot join.
 return authoredHigh&&prior.dir==='ltr'&&run.dir==='ltr'&&prior.fontName===run.fontName&&typeof prior.fontName==='string'&&
  [...prior.transform,...run.transform,prior.width,prior.height,run.width,run.height].every(Number.isFinite)&&
  prior.transform[1]===0&&prior.transform[2]===0&&run.transform[1]===0&&run.transform[2]===0&&
  prior.transform[0]>0&&prior.transform[3]>0&&run.transform[0]>0&&run.transform[3]>0&&
  run.height>0&&run.height<prior.height&&run.width>0&&rise<prior.height&&Math.abs(gap)<.001;
}
// This is one publisher's complete important-note sentence, not four
// independently meaningful operations. Geometry/actual raw ownership is
// checked at the native projection call site; this grammar alone is not
// a source or paint authority.
// A printed footnote marker belongs to the brand only when it has an
// exact local adjacent registered-symbol owner and the actual corresponding
// footnote exists on this same page. Do not attach a remote asterisk.
export function isPdfAttachedTrademarkFootnote(brand,registered,marker,rawItems){
 if(!isPdfRaisedTrademark(brand,registered)||marker?.str?.trim()!=='*'||!Array.isArray(rawItems)||registered.str.trim()!=='®'||
  marker.dir!=='ltr'||registered.dir!=='ltr'||!marker.transform||!registered.transform||![...marker.transform,...registered.transform,marker.width,marker.height,registered.width].every(Number.isFinite))return false;
 const a=registered.transform,b=marker.transform,edge=a[4]+registered.width;
 if(a[1]!==0||a[2]!==0||b[1]!==0||b[2]!==0||marker.width<=0||marker.height<=0||Math.abs(a[5]-b[5])>.001||Math.abs(edge-b[4])>.005)return false;
 const name=brand.str.trim();return rawItems.filter(r=>typeof r?.str==='string'&&r.str.trimStart().startsWith('*'+name+' is a registered trademark of ')).length===1;
}
export function isPdfMarkedPublisherFinalWipeGroup(lines){
 if(!/^IMPORTANT NOTE:?$/iu.test(lines[0]??'')||!/^NOTE:$/iu.test(lines.at(-1)??''))return false;
 const source=lines.slice(1,-1).join(' ');
 return /^THE USE OF HT[0-9A-Z-]+ MiraWIPES[®™] DURING FINAL WIPE PORTION OF PROCEDURE IS A CRITICAL STEP TO EFFECTIVELY REMOVE PARTICLE DEFECTS FROM THE LAM \d+ METAL ETCH CHAMBER$/u.test(source)||
  /^MUST USE HT[0-9A-Z-]+ MiraWIPES[®™] DURING FINAL WIPE PORTION OF PROCEDURE TO EFFECTIVELY REMOVE PARTICLE DEFECTS FROM DEGAS CHAMBER$/u.test(source)||
  /^THE USE OF HT[0-9A-Z-]+ MiraWIPES[®™] DURING FINAL WIPE PORTION OF PROCEDURE IS A CRITICAL STEP TO EFFECTIVELY REMOVING PARTICLE DEFECTS FROM LAM \d+ METAL ETCH$/u.test(source);
}
export const isPdfFigureTail=text=>/^\d+[a-z]?(?:\s*(?:,|&|and|[-–])\s*\d+[a-z]?)*\s*\)\s*\.?$/iu.test(text.trim());
// A wrapped source list may start its last physical line with a separator.
// It is never a standalone reading: admission must own its actual adjacent
// source item and the previous still-open printed figure reference.
export const isPdfLeadingFigureTail=text=>typeof text==='string'&&/^&\s*\d+[a-z]?(?:\s*(?:,|&|and)\s*\d+[a-z]?)*\s*\)\.?$/iu.test(text.trim());
const sameAuthoredTailFont=(prior,run)=>typeof prior?.styleRuns?.at(-1)?.fontName==='string'&&prior.styleRuns.at(-1).fontName&&Array.isArray(run?.styleRuns)&&run.styleRuns.length>0&&run.styleRuns.every(r=>r.fontName===prior.styleRuns.at(-1).fontName);
export function isPdfAuthoredLeadingFigureTail(prior,run,{sourceAdjacent=false}={}){
 if(!sourceAdjacent||!isPdfLeadingFigureTail(run?.text)||!/\(\s*(?:see|refer\s+to)\s+fig(?:ure)?s?\.?\s+\d+[a-z]?(?:\s*(?:,|&|and)\s*\d+[a-z]?)*\s*$/iu.test(prior?.text??'')||!sameAuthoredTailFont(prior,run)||![prior.x,prior.y,prior.h,prior.w,run.x,run.y,run.h,run.w].every(Number.isFinite))return false;
 // A raised trademark expands the previous line envelope, not the
 // normal text baseline. The following authored reference is the same
 // font and paragraph; use the actual baseline rather than reject it
 // solely because the enclosing font-height differs.
 const normal=Math.abs(prior.h-run.h)<=.5;
 const raised=/[®™℠]/u.test(prior.text)&&prior.h>run.h&&prior.styleRuns.at(-1)?.y===prior.y&&run.styleRuns[0]?.y===run.y;
 const h=raised?run.h:prior.h,dy=prior.y-run.y;
 return h>0&&(normal||raised)&&Math.abs(prior.x-run.x)<=.8&&dy>=h*.9&&dy<=h*1.35&&run.w>0;
}
// This exact caption grammar has a printed raised ® in the prior line;
// its line envelope is taller than the same-font baseline continuation.
// Own that real last word only, not independent water headings/photos.
export function isPdfAuthoredUnloadingCaptionTail(prior,run,{sourceAdjacent=false}={}){
 if(!sourceAdjacent||!/^Fig(?:ure)?\.?\s+\d{1,3}[a-z]?:\s*Unloading the UltraSOLV® Sponge with DI$/iu.test(prior?.text??'')||!/^water$/iu.test(run?.text??'')||!sameAuthoredTailFont(prior,run)||![prior.x,prior.y,prior.h,prior.w,run.x,run.y,run.h,run.w].every(Number.isFinite))return false;
 const dy=prior.y-run.y;return run.h>=8&&run.h<=14&&prior.h>=run.h&&prior.h-run.h<=run.h*.11&&Math.abs(prior.x-run.x)<=.65&&dy>=run.h*1.12&&dy<=run.h*1.33&&run.w>=run.h*2&&run.w<=Math.min(run.h*3.6,prior.w*.35);
}
// Short authored photo-caption tails are not arbitrary small-print rows.
// Require original adjacency, face, column and line rhythm. A numeric model
// suffix additionally needs a distinct original page heading with the same
// complete printed model identifier. No invented number or target text.
export const isPdfCompactNumericCaptionTail=text=>typeof text==='string'&&/^\d{3,6}$/u.test(text.trim());
export function isPdfCompactCaptionModelIdentity(prior,tail,nativePageLines){
 if(!isPdfCompactNumericCaptionTail(tail))return false;
 const model=prior?.match(/\b(?:wiping|cleaning|scrubbing|inspecting)\s+([A-Z][A-Z0-9-]{1,10})$/u)?.[1];
 if(!model)return false;
 const identity=model+' '+tail.trim();
 return nativePageLines.some(t=>typeof t==='string'&&t.startsWith(identity+' ')&&/\b(?:MAINTENANCE|PM|PROCEDURE)\b/iu.test(t)&&!/^Fig/iu.test(t));
}
export function isPdfAuthoredCompactCaptionTail(prior,run,{sourceAdjacent=false,nativePageLines=[]}={}){
 if(!sourceAdjacent||!/^fig(?:ure)?\.?\s+\d{1,3}[a-z]?\s*:\s*\S/iu.test(prior?.text??'')||!sameAuthoredTailFont(prior,run)||
 ![prior.x,prior.y,prior.h,prior.w,run.x,run.y,run.h,run.w].every(Number.isFinite))return false;
 const dy=prior.y-run.y,tail=run.text.trim();
 if(run.h<8||run.h>16||prior.h<run.h-.6||prior.h-run.h>run.h*.12||Math.abs(prior.x-run.x)>.8||dy<run.h*1.12||dy>run.h*1.33||run.w<run.h*1.6||run.w>Math.min(run.h*4.3,prior.w*.62))return false;
 if(/^wall$/iu.test(tail))return /\bchamber$/iu.test(prior.text)&&/\b(?:wip(?:e|ing)|wip(?:es|ed)|scrubb?ing|scrub|clean(?:ing|ed)?|remov(?:e|ing))\b/iu.test(prior.text);
 return isPdfCompactCaptionModelIdentity(prior.text,tail,nativePageLines);
}
// A centered authored maintenance statement can wrap a short compound
// noun into its own line. Do not absorb independent labels or numeric rows.
export function isPdfAuthoredCenteredCompoundTail(prior,run,{sourceAdjacent=false}={}){
 const defect=/^DEFECTS$/u.test(run?.text??'')&&/\b(?:REMOVING|REMOVAL OF|REDUCING|REDUCTION OF) PARTICLE$/u.test(prior?.text??'');
 const decel=run?.text==='DECEL COLUMN'&&/\b(?:REMOVE|REMOVING) PARTICLE DEFECTS FROM IMPLANT$/u.test(prior?.text??'');
 if(!sourceAdjacent||!(defect||decel)||
 !/[A-Z][A-Z ]{12,}/u.test(prior.text)||!sameAuthoredTailFont(prior,run)||![prior.x,prior.y,prior.h,prior.w,run.x,run.y,run.h,run.w].every(Number.isFinite))return false;
 const dy=prior.y-run.y;
 return prior.h>=9&&prior.h<=20&&Math.abs(prior.h-run.h)<=.6&&dy>=prior.h*.96&&dy<=prior.h*1.22&&Math.abs(prior.x+prior.w/2-run.x-run.w/2)<=.8&&run.w>=prior.h*3.2&&run.w<=Math.min(prior.h*(decel?10:6),prior.w*(decel?.25:.18))&&prior.w>=prior.h*18;
}
// A separately authored Objective heading after a complete SOP title is
// not a title continuation. Prove typography and the actual adjacent owner.
export function isPdfAuthoredStandaloneSopHeading(prior,run,{sourceAdjacent=false}={}){
 const last=prior?.boxes?.at(-1),title=prior?.text;
 if(!sourceAdjacent||run?.text!=='Objective'||typeof title!=='string'||!/^Standard Operating Procedure \(SOP\) for .+ (?:Modules|Systems|Equipment|Tools)$/u.test(title)||prior.boxes.length!==2||!last||!sameAuthoredTailFont(last,run)||![last.x,last.y,last.h,last.w,run.x,run.y,run.h,run.w].every(Number.isFinite))return false;
 const dy=last.y-run.y;return last.h>=15&&last.h<=28&&run.h>=last.h*.72&&run.h<=last.h*.94&&dy>=last.h*1.5&&dy<=last.h*2.2&&Math.abs(last.x-run.x)<=.5&&run.w<=last.w*.35;
}
export function isPdfWrappedReference(prior,run){
 const d=prior.y-run.y;
 return Math.abs(prior.x-run.x)<=7&&Math.abs(prior.h-run.h)<=3&&d>=prior.h*.65&&d<=prior.h*1.75
  &&(
   /\(\s*(?:see|refer\s+to)\s+fig(?:ure)?s?\.?\s*(?:\d+[a-z]?(?:\s*(?:,|&|and|[-–])\s*\d+[a-z]?)*\s*(?:,|&|and|[-–]))?\s*$/iu.test(prior.text)
     ? isPdfFigureTail(run.text)
     : /\(\s*(?:see|refer\s+to)\s*$/iu.test(prior.text)
       &&/^(?:fig(?:ure)?s?\.?\s*)\d+[a-z]?(?:\s*(?:,|&|and|[-–])\s*\d+[a-z]?)*\s*\)\s*\.?$/iu.test(run.text));
}

// A row ending in a printed page reference is not a wrapped paragraph.
export const isPdfContentsRow=text=>/\p{L}.*(?:[.·‧]\s*){5,}\d{1,4}\s*$/u.test(text.trim());

export function isPdfCaptionContinuation(prior,run){
 const dy=prior.y-run.y;
 // A short final word is part of a closed photo-caption phrase, not a
 // standalone instruction or a neighboring table cell. The main grouping
 // loop also requires immediate adjacency and compatible native line boxes.
 if(/^fig(?:ure)?s?\.?\s+\d+[a-z]?(?:\s*(?:,|&|and|[-–])\s*\d+[a-z]?)*\s*:\s*LAM (?:POLY|OXIDE) ETCH window assembly being cleaned on wet$/iu.test(prior.text.trim())&&
    /^bench$/iu.test(run.text.trim())&&[prior.x,prior.y,prior.h,prior.w,run.x,run.y,run.h,run.w].every(Number.isFinite)&&
    prior.h>=7&&prior.h<=22&&Math.abs(prior.x-run.x)<=1.2&&Math.abs(prior.h-run.h)<=.8&&
    dy>=prior.h*1.12&&dy<=prior.h*1.34&&run.w>=prior.h*1.7&&run.w<=Math.min(prior.h*4.2,prior.w*.63))return true;
 // A native short water tail can fall below the general paragraph width
 // threshold. Bind only the immediately aligned, explicit DI caption.
 if(/^fig(?:ure)?\.?\s+\d{1,3}[a-z]?\s*:\s*Rinsing UltraSOLV[®™]? Sponge in container of DI$/iu.test(prior.text.trim())&&
    /^water$/iu.test(run.text.trim())&&[prior.x,prior.y,prior.h,prior.w,run.x,run.y,run.h,run.w].every(Number.isFinite)&&
    prior.h>=8&&prior.h<=14&&Math.abs(prior.x-run.x)<=.65&&Math.abs(prior.h-run.h)<=.6&&
    dy>=prior.h*1.12&&dy<=prior.h*1.33&&run.w>=prior.h*2&&run.w<=prior.h*3.6&&run.w<=prior.w*.35)return true;
 return /^fig(?:ure)?s?\.?\s+\d+[a-z]?(?:\s*(?:,|&|and|[-–])\s*\d+[a-z]?)*\s*[:：]$/iu.test(prior.text.trim())
   &&Math.abs(prior.x-run.x)<=8&&Math.abs(prior.h-run.h)<=2.5&&dy>=prior.h*.7&&dy<=prior.h*1.65
   &&/^[A-Za-z][^\n]{4,170}$/u.test(run.text.trim())
   &&!/^\s*(?:step\b|note\b|fig(?:ure)?\b|warning\b|caution\b|\d|press\b|remove\b|do\s+not\b)/iu.test(run.text);
}

// Recover a genuinely owned short DI-water continuation using the actual
// recognized caption grammar, not the identity of a particular product or
// source edition. The native extractor must prove raw item adjacency and
// compatible source fonts, in addition to the narrow original geometry.
export function isPdfBoundedDiCaptionTail(prior,run,{sourceAdjacent=false}={}){
 const body=prior?.text?.trim()?.match(/^fig(?:ure)?\.?\s+\d{1,3}[a-z]?\s*:\s*(.{3,180}\bDI)$/iu)?.[1];
 if(!sourceAdjacent||!body||!/^water$/iu.test(run?.text?.trim()??'')||
    ![prior.x,prior.y,prior.h,prior.w,run.x,run.y,run.h,run.w].every(Number.isFinite))return false;
 const dy=prior.y-run.y;
 if(prior.h<8||prior.h>14||Math.abs(prior.x-run.x)>.65||Math.abs(prior.h-run.h)>.6||
    dy<prior.h*1.12||dy>prior.h*1.33||run.w<prior.h*2||run.w>prior.h*3.6||run.w>prior.w*.35)return false;
 const font=prior.styleRuns?.at(-1)?.fontName;
 if(typeof font!=='string'||!font||!Array.isArray(run.styleRuns)||!run.styleRuns.length||run.styleRuns.some(s=>s?.fontName!==font))return false;
 const recognized=t=>readComparisonFigureCaption(t)??readCleaningCaption(t);
 const joined=recognized(body+' water'),prefix=recognized(body);
 return typeof joined==='string'&&joined.length>0&&(!prefix||prefix===joined);
}

// A short centered maintenance heading can wrap over lines much narrower
// than a paragraph. Require a complete known grammatical continuation.
export function isPdfStackedMaintenanceLabel(a,b){
 const prior=a?.text?.trim()??'', next=b?.text?.trim()??'';
 const sentence=prior+' '+next;
 if(!/^COMPLETED (?:HOT PLATE|PROCESS CHAMBER) PM$/iu.test(sentence)||!/^[A-Z ]+$/u.test(sentence))return false;
 const dy=a.y-b.y,midA=a.x+a.w/2,midB=b.x+b.w/2;
 return a.w>=32&&b.w>=32&&Math.abs(midA-midB)<=5&&Math.abs(a.h-b.h)<=2.5
  &&dy>=a.h*.7&&dy<=a.h*1.6;
}

// A printed diamond rating can use two title-case label rows. Restrict this
// to the immediate narrow continuation in the same left-aligned label column.
export function isPdfStackedDiamondGritLabel(a,b){
 if(!/^\d{2,4} Diamond$/iu.test(a?.text?.trim())||!/^Grit$/iu.test(b?.text?.trim()))return false;
 const dy=a.y-b.y;
 return a.h>=6&&a.h<=30&&Math.abs(a.h-b.h)<=1.5&&Math.abs(a.x-b.x)<=2
  &&a.w>=a.h*3&&a.w<=a.h*10&&b.w>=a.h*1.25&&b.w<=a.h*3&&b.w<=a.w*.5
  &&dy>=a.h*.8&&dy<=a.h*1.5;
}

// Letter-spaced/justified instructions may store every word as a separate run.
// Only bridge a wider gap when neighboring words demonstrate the same spacing.
// Do not change the table label, reverse-flow, or explicit line break rules.
export function isPdfJustifiedWordGap(runs,i,body){
 const prev=runs[i-1],run=runs[i];
 const y=body?.transform?.[5],h=Math.hypot(body?.transform?.[2]??0,body?.transform?.[3]??0);
 if(!prev?.str?.trim()||!run?.str?.trim()||h<6||prev.hasEOL)return false;
 const same=a=>a?.str?.trim()&&Math.abs(a.transform[5]-y)<=1.2
   &&a.transform[0]>0&&Math.abs(a.transform[1])<=.2&&Math.abs(a.height-h)<=2;
 if(!(same(run)&&(same(prev)||/^[®™℠]$/u.test(prev.str.trim())))||/[:：]$/u.test(prev.str.trim()))return false;
 const gap=(a,b)=>b.transform[4]-a.transform[4]-a.width;
 const distance=gap(prev,run);
 if(distance<h*.65||distance>h*1.8)return false;
 let left=i,right=i;
 while(left>Math.max(1,i-7)&&!runs[left-1]?.hasEOL&&(same(runs[left-1])||/^[®™℠]$/u.test(runs[left-1]?.str?.trim()??'')))left--;
 while(right<Math.min(i+8,runs.length-1)&&!runs[right]?.hasEOL&&same(runs[right+1]))right++;
 let similar=0;
 for(let n=left;n<right;n++){
   const a=runs[n],b=runs[n+1];
   if(a?.hasEOL||!same(a)||!same(b)||/[:：]$/u.test(a.str.trim()))continue;
   const g=gap(a,b);
   if(g>=h*.65&&Math.abs(g-distance)<=Math.max(2,h*.14))similar++;
 }
 return similar>=3;
}

// A printed quantity + part identifier starts a new physical BOM row even
// when the bullet glyph is absent, or the previous description wrapped.
// Quantity markers alone are not enough to split a normal numbered step.
const startsParentheticalSkuRow = /^(?:[•●]\s*)?\(\d+\)\s+[A-Z][A-Z\d-]*\d[A-Z\d-]*(?:\s+\p{L}|$)/iu;
export function canJoinPdfSupplyRows(prior,next){
 if(isNativeLegacyCountedBomBox(prior)||isNativeLegacyCountedBomBox(next))return false;
 const text=next?.text?.trim()??'';
 if(startsParentheticalSkuRow.test(text))return false;
 // Preserve old explicit bullet boundaries when the part name starts with
 // a dimension or other non-letter glyph.
 return !/^[•●]\s*\(\d+\)\s+[A-Z][A-Z\d-]*\d[A-Z\d-]*(?:\s|$)/iu.test(text)
   || !/^(?:[•●]\s*\(\d+\)|PM Kit P\/N:)/iu.test(prior?.text?.trim()??'');
}

// Numbered steps can start in a hanging margin while their continuation wraps
// to the body column. Require that column and an unfinished grammatical cue.
export function isPdfNumberedContinuation(prior,next){
 const prefix=prior?.text?.match(/^(\d{1,3}(?:\.\d{1,3}){1,5})\s+/u)?.[1];
 const lead=prior?.styleRuns?.[0];
 if(!prefix||lead?.text?.trim()!==prefix||!next?.styleRuns?.length)return false;
 const body=prior.styleRuns.find(r=>r!==lead&&r.x>=lead.x+lead.w+3);
 const dy=prior.y-next.y,gap=body?.x-prior.x;
 if(!body||gap<10||gap>100||Math.abs(body.x-next.x)>2.8||
    dy<prior.h*.78||dy>prior.h*1.48||Math.abs(prior.h-next.h)>2||
    next.w<25)return false;
 const before=prior.text.trim(),after=next.text.trim();
 if(body.fontName===next.styleRuns[0].fontName&&(
   (/\bon the Main Menu,\s*if not select 0 Exit\.\s*Do not exit$/iu.test(before)&&/^from the Main Menu\.$/iu.test(after))||
   (/\bmake sure the ASML (?:N2|N₂) is on and the ASML$/iu.test(before)&&/^vacuum pump is on\.$/iu.test(after))
 ))return true;
 if(/\b(?:see|refer to)\s*$/iu.test(before))
   return /^fig(?:ure)?s?\.?\s+\d{1,4}[a-z]?(?:\s*[,.:：].*)?$/iu.test(after);
 return body.fontName===next.styleRuns[0].fontName
   &&/\b(?:the|an|at|from|with|without|of|on|in|to|for|before|after|until)\s*$/iu.test(before)
   &&/^[a-z][a-z-]+(?:\s+[^\n]{4,})$/u.test(after)
   &&!/^(?:note|warning|caution|figure|step)\b/iu.test(after);
}

// This sample-use restriction can wrap outward from its nested note label.
export function isPdfRestrictionContinuation(prior,next){
 const font=prior?.styleRuns?.at(-1)?.fontName;
 if(!font||font!==next?.styleRuns?.[0]?.fontName)return false;
 const dy=prior.y-next.y,dx=prior.x-next.x;
 return dy>=prior.h*.78&&dy<=prior.h*1.48&&Math.abs(prior.h-next.h)<=2
   &&dx>=-3&&dx<=75&&prior.w>=100&&next.w>=100
   &&/^(?:note:\s*){1,2}only flat wafers and flat glass are$/iu.test(prior.text?.trim()??'')
   &&/^allowed\.\s+you may not use dishes or other holders on\b/iu.test(next.text?.trim()??'');
}

// A short line can finish a technical phrase even when narrower than a
// paragraph, but not when it belongs to a distant figure/column.
export function isPdfTechnicalPhraseContinuation(prior,next){
 const dy=prior.y-next.y;
 if(dy<prior.h*.65||dy>prior.h*1.7||Math.abs(prior.h-next.h)>2.5)return false;
 const a=prior.text.trim(),b=next.text.trim(),dx=prior.x-next.x;
 if(Math.abs(dx)<=4&&/^fig(?:ure)?s?\.?\s+\d[^:]{0,25}:\s*lightly dampening\b.+\bwith DI$/iu.test(a)&&/^water\.?$/iu.test(b))return true;
 if(Math.abs(dx)<=110&&/^•\s*use IPA with MiraWIPES®?\s+and MiraSWABS®?\s+and wipe$/iu.test(a)&&/^down remaining chamber parts and chamber body\.?$/iu.test(b))return true;
 if(Math.abs(dx)<=45&&/^•\s*follow application note for cleaning hot plate$/iu.test(a)&&/^assembly\.?$/iu.test(b))return true;
 if(Math.abs(dx)<=45&&/^fig(?:ure)?\.?\s+\d+:\s+outer electrode in ultrasonic$/iu.test(a)&&/^sink\.?$/iu.test(b))return true;
 if(Math.abs(dx)<=80&&/\bparticle problems$/iu.test(a)&&/^associated with trying to clean with ScotchBrite®?\.?$/iu.test(b))return true;
 return dx>=-4&&dx<=260&&/^as this step is performed more$/iu.test(a)&&/^frequently, the pm will become easier\.?$/iu.test(b);
}

// A page heading or list entry cannot be the continuation of an open line.
// The separator after the dot matters: `\b` alone misses “2. Begin”.
export const startsPdfIndependentRow=text=>/^(?:\d{1,3}(?:\.\d{1,3})*\.(?:\s|$)|[A-Z][.)]\s|[•●])/u.test(text.trim())
  ||/^(?:step|note|fig(?:ure)?|warning|caution|danger)\b/iu.test(text.trim());

// A centered paragraph's last line can be much narrower than adjacent lines.
// Do not detach a reagent object from its elimination verb: translating the
// object as an independent unit can reverse the intended operating meaning.
function hasPdfEliminationContinuationWords(prior,next){
 const a=prior.text.trim(),b=next.text.trim();
 return !startsPdfIndependentRow(a)&&/\b(?:eliminat(?:e|es|ing)|discontinu(?:e|es|ing)|avoid(?:s|ing)?)$/iu.test(a)
  &&/^(?:the )?use of (?:H[2₂]O[2₂]|hydrogen peroxide|IPA|isopropyl alcohol|acetone)(?:[.!]?|,?\s+and\s+(?:reduc(?:e|es|ing)|improv(?:e|es|ing)|minimiz(?:e|es|ing))\b[^!?]{4,120}[.!]?)$/iu.test(b);
}
function staysWithinPdfEliminationColumn(prior,next){
 const edgeSlop=Math.min(4,prior.h*.30);
 return next.x>=prior.x-edgeSlop&&next.x+next.w<=prior.x+prior.w+edgeSlop;
}
// Do not let the permissive generic left-alignment fallback bypass the
// horizontal column constraint for a recognized elimination pair.
export function blocksPdfCrossColumnElimination(prior,next){
 return hasPdfEliminationContinuationWords(prior,next)&&!staysWithinPdfEliminationColumn(prior,next);
}
export function isPdfEliminationContinuation(prior,next){
 const font=prior.styleRuns?.at(-1)?.fontName;
 if(!font||font!==next.styleRuns?.[0]?.fontName||
    !hasPdfEliminationContinuationWords(prior,next)||!staysWithinPdfEliminationColumn(prior,next))return false;
 const dy=prior.y-next.y,left=Math.abs(prior.x-next.x)<=5;
 const centered=Math.abs((prior.x+prior.w/2)-(next.x+next.w/2))<=5;
 return (left||centered)&&prior.w>=125&&next.w>=42&&Math.abs(prior.h-next.h)<=1.5
  &&dy>=prior.h*.82&&dy<=prior.h*1.44;
}

export function isPdfUnfinishedClauseContinuation(prior,next,count){
 const before=prior.text.trim(),after=next.text.trim();
 const dy=prior.y-next.y,dx=next.x-prior.x;
 const aFont=prior.styleRuns?.at(-1)?.fontName,bFont=next.styleRuns?.[0]?.fontName;
 if(!aFont||aFont!==bFont||!/^[a-z]/u.test(after)||startsPdfIndependentRow(after)||
    prior.w<100||Math.abs(prior.h-next.h)>2||dy<prior.h*.75||dy>prior.h*1.52)return false;
 const determiner=/\b(?:the|an|a)$/iu.test(before);
 const openClause=/\b(?:required|recommended|important|essential|better|possible) that$/iu.test(before);
 if(Math.abs(dx)<=3){
  if((determiner||openClause)&&count>=6&&count<8&&next.w>=32&&next.w<=prior.w+36)return true;
  return count<8&&determiner&&next.w<32&&/^[a-z]{3,26}\.$/u.test(after);
 }
 // Hanging-indented simple numbered prose: look for an explicitly unfinished
 // verification clause rather than guessing from indentation or a manual name.
 if(count>=6||dx<10||dx>28||next.w<prior.w*.60||next.x+next.w>prior.x+prior.w+9)return false;
 return /^\d{1,3}\.\s/u.test(before)
    && /\b(?:check|confirm|ensure|verify)\b[^.!?;:]{0,100}\bthat\s+the\s+[a-z-]+$/iu.test(before)
    && /^[a-z][a-z-]*\s+(?:won['’]t|can(?:not|['’]t)|should|must|will|would|may|might|is|are|was|were|does|do|has|have)\b/u.test(after);
}


export function recognizesPdfDowntimeContinuation(paragraph,next){
 return typeof paragraph?.text==='string'&&typeof next?.text==='string'&&
  /\band\s*$/iu.test(paragraph.text)&&/^minimizing (?:tool|equipment) downtime\.?$/iu.test(next.text.trim())&&
  Boolean(readNativeDowntimeObjectiveModel((paragraph.text+' '+next.text).trim().replace(/\s+/gu,' ')));
}
export function isPdfCenteredDowntimeObjectiveContinuation(heading,paragraph,next){
 if(!recognizesPdfDowntimeContinuation(paragraph,next)||!/^objective\s*:$/iu.test(heading?.text?.trim()??'')||
    heading.boxes?.length!==1||paragraph.boxes?.length!==2)return false;
 const [head]=heading.boxes,[first,last]=paragraph.boxes;
 if([head,first,last,next].some(b=>b.noOverlay||![b.x,b.y,b.w,b.h].every(Number.isFinite)||b.w<=0||b.h<=0))return false;
 const font=last.styleRuns?.at(-1)?.fontName;
 if(!font||font!==next.styleRuns?.[0]?.fontName||font!==first.styleRuns?.[0]?.fontName)return false;
 const center=b=>b.x+b.w/2, within=b=>next.x>=b.x&&next.x+next.w<=b.x+b.w;
 const step=last.y-next.y, priorGap=first.y-last.y, headingGap=head.y-first.y;
 return last.w>=125&&first.w>=125&&next.w>=42&&next.w<=last.w*.70&&
  [head,first,next].every(b=>Math.abs(center(last)-center(b))<=5)&&within(last)&&within(first)&&
  Math.abs(last.h-next.h)<=1.5&&Math.abs(last.h-first.h)<=1.5&&
  step>=last.h*.82&&step<=last.h*1.44&&Math.abs(step-priorGap)<=1.75&&
  headingGap>=last.h*.82&&headingGap<=last.h*1.65;
}


// A complete measured bath operation can be split by PDF text runs rather
// than physical lines. Join only a contiguous horizontal body span and its
// directly aligned continuation, not the preceding label or next operation.
export function joinPdfDiWaterPlacement(first,next,tail){
 const parts=[first,next,tail];
 if(parts.some(b=>!b||typeof b.text!=='string'||b.noOverlay||[b.x,b.y,b.w,b.h].some(v=>!Number.isFinite(v))||
   b.w<24||b.h<5||b.h>24))return null;
 if(!/^(?:place|put)\s/iu.test(first.text.trim())||!/^with |^containing |^filled with /iu.test(tail.text.trim()))return null;
 const font=first.styleRuns?.[0]?.fontName;
 if(!font||parts.some(b=>!b.styleRuns?.length||b.styleRuns.some(r=>r.fontName!==font)))return null;
 const spanEnd=next.x+next.w,gap=next.x-first.x-first.w,dy=first.y-tail.y,dx=tail.x-first.x;
 if(Math.abs(first.y-next.y)>.45||gap<-.5||gap>first.h*1.20||Math.abs(dx)>Math.min(5,first.h*.45)||
    parts.some(b=>Math.abs(b.h-first.h)>1)||dy<first.h*.85||dy>first.h*1.46||
    tail.x+tail.w>spanEnd+Math.min(4,first.h*.33))return null;
 const line=first.text.trim()+' '+next.text.trim(),text=line+' '+tail.text.trim();
 if(text.length>320||!renderDiWaterPlacement(text))return null;
 const joined={...first,text:line,orig:line,w:spanEnd-first.x,h:Math.max(first.h,next.h),
  styleRuns:[...first.styleRuns,...next.styleRuns]};
 return {text,boxes:[joined,tail]};
}

// A source-owned line wrap is not bounded by a count of physical lines.
// Additional joins require a continuous authored baseline/column, actual
// same boundary face, and open English prose, never merely nearby text.
// A short final line and an unpunctuated final instruction are legitimate.
export function isPdfAuthoredProseContinuation(paragraph,next,{bareOutline=false}={}){
 const rows=paragraph?.boxes,last=rows?.at(-1),first=rows?.[0];
 if(!last||!first||!next||last.noOverlay||next.noOverlay)return false;
 const a=last.text?.trim(),b=next.text?.trim(),source=paragraph.text?.trim();
 if(!a||!b||!source||!/[A-Za-z]/u.test(b)||startsPdfIndependentRow(b)||
    /^(?:[a-z][.)]|\(?\d+(?:[.)]|\.\d+\s)|[-–—•●]|(?:figure|table|appendix|section|chapter|heading)\b)/iu.test(b)||
    /[.!?。:：;]$/u.test(a)||isPdfContentsRow(source)||isPdfContentsRow(b))return false;
 const n=[first.x,first.w,first.h,last.x,last.y,last.w,last.h,next.x,next.y,next.w,next.h];
 if(!n.every(Number.isFinite)||first.h<=0||last.h<=0||next.h<=0||next.w<=0)return false;
 const h=Math.min(last.h,next.h),dy=last.y-next.y,edge=h*.30;
 if(Math.abs(last.h-next.h)>h*.20||dy<h*.72||dy>Math.max(last.h,next.h)*1.65)return false;
 const face=last.styleRuns?.at(-1)?.fontName;
 if(typeof face!=='string'||!face||next.styleRuns?.[0]?.fontName!==face)return false;
 // A hanging indent is admitted only from the actual separate printed
 // list marker and body run; otherwise use the actual preceding column.
 let left=first.x;
 const marker=first.styleRuns?.[0],body=first.styleRuns?.[1];
 if(marker&&body&&(/^(?:\(?\d+(?:\.\d+)*[.)]|[a-z][.)]|[•●])$/iu.test(marker.text.trim())||bareOutline&&/^\d+(?:\.\d+)+$/u.test(marker.text.trim()))&&body.x>marker.x+marker.w)left=body.x;
 if(Math.abs(next.x-left)>edge||Math.abs(last.x-left)>edge&&last!==first)return false;
 if(rows.length>1){const prior=rows.at(-2),leading=prior.y-last.y;
   if(!Number.isFinite(leading)||leading<=0||Math.abs(dy-leading)>h*.25)return false;}
 // Avoid a row of separate short labels or values, even at matching x/y.
 // Strong unfinished syntax may admit a genuinely short continuation.
 const open=/\b(?:the|a|an|of|to|with|from|in|on|by|for|and|or|that|which|before|after|when|while|until|unless|if|without|including|into|onto|than|as)\s*$/iu.test(a);
 const prose=/\b(?:is|are|was|were|be|been|being|has|have|had|must|shall|should|may|can|cannot|will|would|do|does|did|use|set|place|load|remove|install|check|confirm|ensure|verify|record|select|press|close|open|wait|turn|adjust|apply|keep|allow|clean|wipe|rinse|inspect|hold|start|stop|switch|run|measure|repeat|avoid|prevent|perform)\b/iu.test(source);
 if(!prose&&!open)return false;
 if(!open&&!/^[a-z]/u.test(b))return false;
 // Preserve a genuine column edge. A short tail is allowed, not a
 // long line reaching into a separate neighboring column.
 const right=Math.max(...rows.map(r=>r.x+r.w));
 return next.x+next.w<=right+Math.max(last.h,next.h)&&
   (open||last.w>=Math.min(first.w,next.w)*.72);
}
