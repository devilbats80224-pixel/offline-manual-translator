import {mayHaveFo10TiledCover,projectFo10TiledCover,verifyFo10TiledCover} from './fo10-tiled-cover-source.mjs';
import {mayHaveAuthoredLayoutMarkers,projectAuthoredLayoutMarkers,verifyAuthoredLayoutMarkerProjection} from './native-authored-layout-marker.mjs';
import {nativeAuthoredOutlinePrefixes,isNativeOutlineMeasuredContinuation} from './native-outline-prefix.mjs';
import {nativeLineSourceProjection,recordNativeItemOwnership,nativeItemOwnershipForPage,nativeOwnedLineIndicesForPage,readNativeOwnedLineMembershipBatch,captureNativeRawGraphLease} from './native-item-ownership.mjs';
import {nativeTemperatureRangeSource} from './native-temperature-range-source.mjs';
import {recordNativeRaisedDegreeGroups} from './native-raised-degree-groups.mjs';
import {recoverNativeRunInCelsiusSourceRows,recordNativeRunInCelsiusSourceGroups,nativeRunInCelsiusSourceGroups} from './native-run-in-celsius-source.mjs';
import {mayHaveNativeInterleavedBomRows,nativeRepeatedBomGlyphs,recoverNativeInterleavedBomRows} from './pdf-interleaved-bom.mjs';
import {mayHaveInterleavedSupplyReads,recoverInterleavedSupplyReads} from './pdf-interleaved-supply-rows.mjs';
import {isPdfSuperscriptOrdinal,isPdfRaisedTrademark,isPdfMarkedPublisherFinalWipeGroup,isPdfAttachedTrademarkFootnote,isPdfRaisedUnitExponent,pdfRaisedUnitExponentText,isPdfWrappedReference,isPdfFigureTail,isPdfLeadingFigureTail,isPdfAuthoredLeadingFigureTail,isPdfAuthoredUnloadingCaptionTail,isPdfAuthoredCompactCaptionTail,isPdfAuthoredCenteredCompoundTail,isPdfAuthoredStandaloneSopHeading,isPdfCompactNumericCaptionTail,isPdfCompactCaptionModelIdentity,isPdfCaptionContinuation,isPdfBoundedDiCaptionTail,isPdfStackedMaintenanceLabel,isPdfStackedDiamondGritLabel,isPdfMaintenanceTimeRow,isPdfContentsRow,isPdfAuthoredAdjacentClock,hasPdfColumnBreak,sharesPdfAlignment,isPdfJustifiedWordGap,canJoinPdfSupplyRows,joinPdfDiWaterPlacement,isPdfNumberedContinuation,isPdfRestrictionContinuation,isPdfTechnicalPhraseContinuation,isPdfEliminationContinuation,blocksPdfCrossColumnElimination,isPdfUnfinishedClauseContinuation,recognizesPdfDowntimeContinuation,isPdfCenteredDowntimeObjectiveContinuation,startsPdfIndependentRow,isPdfAuthoredProseContinuation} from './pdf-grouping.mjs';
const legacyProjection=new WeakMap(),sopHeadingPreviousProjection=new WeakMap(),clockPreviousProjection=new WeakMap(),outlinePreviousProjection=new WeakMap(),authoredProseOwners=new WeakMap();
const latin=t=>/[A-Za-z]/u.test(t);
export async function extractNativePdfPageText({pg,raw,view,p,OPS}={}){
 if(!pg||!raw?.items||!view||!Number.isSafeInteger(p))return null;
 const rotatedPage=(pg.rotate??0)!==0;
 const unsupportedRun=k=>rotatedPage||Math.abs(k.transform[1])>0.2||k.transform[0]<0;
      let operatorList;
      let provedRows=[];
      if(!rotatedPage&&(mayHaveNativeInterleavedBomRows(raw.items)||mayHaveInterleavedSupplyReads(raw.items))){
        try{
          operatorList=await pg.getOperatorList();
          const witnesses=nativeRepeatedBomGlyphs(operatorList,OPS,{allowHyphen:true});
          const graded=recoverNativeInterleavedBomRows(raw.items,witnesses.filter(w=>w.char!=='-'));
          provedRows=graded;
          const occupied=new Set(graded.flatMap(r=>r.indices));
          const supplies=recoverInterleavedSupplyReads(raw.items,witnesses).filter(r=>r.indices.every(i=>!occupied.has(i)));
          provedRows=[...graded,...supplies];
        }catch{/* Original native stream remains the fallback when operator proof cannot be read. */}
      }
      if(!operatorList&&(mayHaveAuthoredLayoutMarkers(raw,p)||mayHaveFo10TiledCover(raw,p)))try{operatorList=await pg.getOperatorList();}catch{}
      const runInRows=recoverNativeRunInCelsiusSourceRows(raw.items,{rotation:pg.rotate??0});
      const admittedRunIn=runInRows.length&&!runInRows.some(r=>provedRows.some(old=>old.indices.some(i=>r.indices.includes(i))))?runInRows:[];
      const legacyRows=provedRows;
      if(admittedRunIn.length)provedRows=[...provedRows,...admittedRunIn];
      // A second logical projection is lazy and private: only a caller
      // verifying a prior exact native catalogue can request it. Both
      // projections use the same initially read PDF.js raw items/operators.
      const outlinePrefixes=rotatedPage?new Map():nativeAuthoredOutlinePrefixes(raw.items);
      let authoredExpanded=false,sopHeadingSplit=false,clockExpanded=false,outlineExpanded=false,markerProjected=false,tiledCoverProjected=false;
      function project(selectedRows,selectedRunIn,authored=true,splitSopHeading=true,includeClock=true,includeOutline=true){
      const units=[],lineBindings=new Map(),rangeLines=new Set(),clockLines=new Set(),outlineLines=new Set(),highMarkHeights=new Map();
      const rawIndices=new Map();
      for(const [i,item] of raw.items.entries())rawIndices.set(item,rawIndices.has(item)?null:i);
      let line=[],clockInLine=false,outlineInLine=false,highMarkInLine=false;
      function flush(){
        if(!line.length)return;
        const physical=nativeLineSourceProjection(line),t=physical.text,start=line[0];
        if((latin(t)||isPdfFigureTail(t)||isPdfLeadingFigureTail(t)||authored&&isPdfCompactNumericCaptionTail(t)&&isPdfCompactCaptionModelIdentity(units.at(-1)?.text,t,units.map(x=>x.text)))&&t.length&&start.dir!=='rtl') {
          const noOverlay=line.some(unsupportedRun);
          const unit={...physical,noOverlay,styleRuns:line.filter(k=>/[\p{L}\d]/u.test(k.str)).map(k=>({text:k.str,fontName:k.fontName,x:k.transform[4],y:k.transform[5],w:k.width})),tr:null,put(s){this.tr=s;}};
          units.push(unit);lineBindings.set(unit,line.map(k=>rawIndices.get(k)));if(highMarkInLine)highMarkHeights.set(unit,start.height);if(clockInLine)clockLines.add(unit);if(outlineInLine)outlineLines.add(unit);
        }
        line=[];clockInLine=false;outlineInLine=false;highMarkInLine=false;
      }
      const provedStarts=new Map(selectedRows.map(r=>[r.indices[0],r]));
      const provedIndices=new Set(selectedRows.flatMap(r=>r.indices));
      const runs=raw.items.flatMap((k,i)=>{
        const proved=provedStarts.get(i);
        if(proved)return [{proved}];
        return !provedIndices.has(i)&&typeof k.str==='string'&&(k.str.trim()||k.hasEOL)?[k]:[];
      });
      for(let runIndex=0;runIndex<runs.length;runIndex++){
        const k=runs[runIndex],candidate=runs.slice(runIndex,runIndex+5),indices=candidate.map(x=>rawIndices.get(x));
        const range=authored&&!rotatedPage&&indices.length===5&&indices.every((n,i)=>Number.isSafeInteger(n)&&(!i||n===indices[i-1]+1))&&nativeTemperatureRangeSource(candidate);
        if(range){flush();line=runs.slice(runIndex,runIndex+5);flush();if(units.at(-1)?.text===range.source){rangeLines.add(units.at(-1));authoredExpanded=true;}runIndex+=4;continue;}
        if(k.proved){
          flush();
          const r=k.proved, sourceRuns=r.indices.map(i=>raw.items[i]);
          const right=Math.max(...sourceRuns.map(a=>a.transform[4]+a.width));
          const height=Math.max(...sourceRuns.map(a=>a.height+Math.max(0,a.transform[5]-r.y)));
          // Proven source text is safe for reading. Original paint remains
          // untouched until each overlap and its nearby graphics can be
          // independently cleared at the actual output coordinates.
          units.push({text:r.text,orig:r.text,x:r.x,y:r.y,w:right-r.x,h:height,
           noOverlay:true,...(r.kind==='source-only-native-run-in-celsius'?{recoveredRunInCelsiusSource:true}:r.kind==='source-only-supply'?{recoveredSupply:true}:{recoveredBom:true}),proof:{sourceItemIndices:r.indices,duplicateOperators:r.duplicates.map(x=>x.operatorIndices),duplicateGlyphs:r.duplicates.map(({char,x,y,width})=>({char,x,y,width}))},styleRuns:[],tr:null,put(s){this.tr=s;}});
          continue;
        }
        if(typeof k.str!=='string')continue;
        if(!k.str.trim()){if(k.hasEOL)flush();continue;}
        const prior=line.at(-1);
        const lastBody=line[0];
        const a=rawIndices.get(prior),b=rawIndices.get(k),clock=authored&&includeClock&&!rotatedPage&&Number.isSafeInteger(a)&&Number.isSafeInteger(b)&&b>a&&isPdfAuthoredAdjacentClock(prior,k,{between:raw.items.slice(a+1,b)});
        if(clock){clockInLine=true;clockExpanded=true;authoredExpanded=true;}
        const outline=authored&&includeOutline&&line.length===1&&outlinePrefixes.get(b)===a;
        if(outline){outlineExpanded=true;authoredExpanded=true;outlineInLine=true;}
        const attachedFootnote=authored&&prior&&line.length>=2&&isPdfAttachedTrademarkFootnote(line.at(-2),prior,k,raw.items);
        if(attachedFootnote){authoredExpanded=true;}
        const highMark=prior&&authored&&isPdfRaisedTrademark(prior,k)&&!isPdfRaisedTrademark(prior,k,{authoredHigh:false});
        if(highMark){authoredExpanded=true;highMarkInLine=true;}
        const superscript=attachedFootnote||prior&&(isPdfSuperscriptOrdinal(prior,k)||isPdfRaisedTrademark(prior,k,{authoredHigh:authored})||isPdfRaisedUnitExponent(prior,k));
        if(prior&&!clock&&!outline&&!superscript&&(unsupportedRun(prior)!==unsupportedRun(k)||Math.abs(lastBody.transform[5]-k.transform[5])>2 || k.transform[4]<prior.transform[4]-2 || (k.transform[4]>prior.transform[4]+prior.width+Math.max(11,prior.height*1.5)&&!isPdfJustifiedWordGap(runs,runIndex,lastBody))||hasPdfColumnBreak(prior,k,line.map(x=>x.str).join(' '))))flush();
        if(k.str.trim())line.push(k);
        const after=runs[runIndex+1],continuesHighMark=highMark&&after?.str?.trim()&&after.fontName===lastBody.fontName&&after.transform[5]===lastBody.transform[5]&&after.transform[4]>=k.transform[4]+k.width&&after.transform[4]-(k.transform[4]+k.width)<=after.height;
        if(k.hasEOL&&!continuesHighMark)flush();
      }
      flush();
      const paragraph=[],expandedOwners=new Set(),nativePageLines=units.map(x=>x.text);
      for(let i=0;i<units.length;i++){
        const line=units[i],placement=joinPdfDiWaterPlacement(line,units[i+1],units[i+2]);
        if(placement){
          const {text,boxes}=placement;
          paragraph.push({text,orig:text,boxes,exactBathPlacement:true,tr:null,put(v){this.tr=v;}});
          i+=2;continue;
        }
        const last=paragraph.at(-1), old=last?.boxes.at(-1);
        const dy=old?old.y-line.y:0;
        const downtimeTail=recognizesPdfDowntimeContinuation(last,line);
        const exactAdjacent=()=>{const a=lineBindings.get(old),b=lineBindings.get(line);
          return a?.every(Number.isSafeInteger)&&b?.every(Number.isSafeInteger)&&a.length>0&&b.length>0&&a.at(-1)<b[0]&&
            raw.items.slice(a.at(-1)+1,b[0]).every(r=>typeof r.str!=='string'||!r.str.trim());};
        const standalone=authored&&splitSopHeading&&isPdfAuthoredStandaloneSopHeading(last,line,{sourceAdjacent:!!exactAdjacent()});
        if(standalone){authoredExpanded=true;sopHeadingSplit=true;}
        const eligible=old&&!clockLines.has(old)&&!standalone&&!rangeLines.has(old)&&!rangeLines.has(line)&&!last.exactBathPlacement&&!isPdfMaintenanceTimeRow(line.text)&&!/^PM Kit P\/N:/iu.test(line.text)&&canJoinPdfSupplyRows(old,line)&&!blocksPdfCrossColumnElimination(old,line)&&!old.noOverlay&&!line.noOverlay&&!isPdfContentsRow(last.text)&&!isPdfContentsRow(line.text);
        const numericCaption=isPdfCompactNumericCaptionTail(line.text);
        const highBody=highMarkHeights.get(old),highContinuation=highBody&&exactAdjacent()&&isPdfAuthoredProseContinuation({...last,boxes:last.boxes.map(b=>b===old?{...b,h:highBody}:b)},line);
        const priorCan=eligible&&!numericCaption&&(highContinuation||(downtimeTail?isPdfCenteredDowntimeObjectiveContinuation(paragraph.at(-2),last,line):isPdfUnfinishedClauseContinuation(old,line,last.boxes.length)||last.boxes.length<6&&(isPdfEliminationContinuation(old,line)||isPdfNumberedContinuation(old,line)||isPdfRestrictionContinuation(old,line)||isPdfWrappedReference({...old,text:last.text},line)||isPdfCaptionContinuation({...old,text:last.text},line)||isPdfTechnicalPhraseContinuation({...old,text:last.text},line)||isPdfStackedMaintenanceLabel({...old,text:last.text},line)||(last.boxes.length===1&&isPdfStackedDiamondGritLabel(old,line))||!isPdfFigureTail(line.text)&&sharesPdfAlignment(old,line)&&dy>=Math.min(old.h,line.h)*.68&&dy<=Math.max(old.h,line.h)*1.8
          &&Math.abs(old.h-line.h)<3&&old.w>=48&&line.w>=32&&!/[.!?。:：]$/u.test(last.text.trim())&&!/\b(?:technique|procedure|instructions)$/iu.test(last.text.trim())&&!startsPdfIndependentRow(line.text))));
        const expanded=authored&&eligible&&!priorCan&&exactAdjacent()&&(outlineLines.has(last?.boxes?.[0])&&isNativeOutlineMeasuredContinuation(last,line)||(!numericCaption&&isPdfAuthoredProseContinuation(last,line,{bareOutline: outlineLines.has(last?.boxes?.[0])}))||last.boxes.length<6&&(isPdfAuthoredCompactCaptionTail({...old,text:last.text},line,{sourceAdjacent:true,nativePageLines})||isPdfAuthoredCenteredCompoundTail({...old,text:last.text},line,{sourceAdjacent:true})||isPdfBoundedDiCaptionTail({...old,text:last.text},line,{sourceAdjacent:true})||isPdfAuthoredLeadingFigureTail({...old,text:last.text},line,{sourceAdjacent:true})||isPdfAuthoredUnloadingCaptionTail({...old,text:last.text},line,{sourceAdjacent:true})));
        if(expanded||clockLines.has(line)&&priorCan){authoredExpanded=true;expandedOwners.add(last);}
        if(priorCan||expanded){last.boxes.push(line);last.text+=' '+line.text;last.orig=last.text;}
        else if(latin(line.text)){const unit={text:line.text,orig:line.text,boxes:[line],tr:null,put(v){this.tr=v;}};paragraph.push(unit);if(rangeLines.has(line)||clockLines.has(line)||outlineLines.has(line))expandedOwners.add(unit);}
      }
      // The native PDF may mark a high registered sign as a line break,
      // then place the remainder beside it. Both are members of one
      // authored note; preserve all four actual original boxes to let the
      // current compositor reflow the whole target in the note's real area.
      if(authored&&!rotatedPage)for(let i=1;i+2<paragraph.length;i++){
       const count=[2,3].find(n=>i+n<paragraph.length&&isPdfMarkedPublisherFinalWipeGroup(paragraph.slice(i-1,i+n+1).map(u=>u.orig)));
       if(!count)continue;
       const cohort=paragraph.slice(i,i+count),lines=cohort.flatMap(u=>u.boxes);
       if(lines.some(b=>b.noOverlay))continue;
       const indices=lines.map(line=>lineBindings.get(line));
       if(indices.some(row=>!row?.length||!row.every(Number.isSafeInteger)))continue;
       const flat=indices.flat(),runs=flat.map(n=>raw.items[n]);
       if(flat.some((n,j)=>j&&(n<=flat[j-1]||raw.items.slice(flat[j-1]+1,n).some(r=>r.str?.trim()))))continue;
       const first=indices[0].map(n=>raw.items[n]);
       if(!first.some((r,j)=>j>0&&isPdfRaisedTrademark(first[j-1],r))||runs.some(r=>r.dir!=='ltr'||r.fontName!==first[0].fontName))continue;
       const center=q=>q.x+q.w/2;
       if(lines.some((q,j)=>j&&(!(q.y<lines[j-1].y)||Math.abs(center(q)-center(lines[0]))>1)))continue;
       const text=cohort.map(u=>u.orig).join(' '),joined={text,orig:text,boxes:lines,tr:null,put(v){this.tr=v;}};
       paragraph.splice(i,count,joined);expandedOwners.add(joined);authoredExpanded=true;
      }
      const section={label:'PDF 第 '+p+' 頁',p,view,units:paragraph};
      recordNativeRaisedDegreeGroups(raw,section);
      if(selectedRunIn.length)recordNativeRunInCelsiusSourceGroups(raw,section,selectedRunIn);
      if(authored&&operatorList){
        // The exact operator-backed authored projection changes the current
        // source graph, just like a recovered paragraph. Preserve the lazy
        // parser-authenticated historical graph for old source catalogue
        // verification; it never grants current paint or target authority.
        markerProjected=projectAuthoredLayoutMarkers(raw,section,operatorList,OPS);
        tiledCoverProjected=projectFo10TiledCover(raw,section,operatorList,OPS);
        if(markerProjected||tiledCoverProjected)authoredExpanded=true;
      }
      recordNativeItemOwnership(raw,section,lineBindings);
      if(authored&&expandedOwners.size){
        const owners=new Map();
        for(const unit of expandedOwners){const ordinal=paragraph.indexOf(unit),lines=nativeOwnedLineIndicesForPage(section,ordinal,raw);
          if(lines?.length===unit.boxes.length)owners.set(unit,{ordinal,source:unit.text,lines:JSON.stringify(lines),valid:true});
        }
        if(owners.size)authoredProseOwners.set(section,{raw,owners});
      }
      return section;
      }
      const section=project(provedRows,admittedRunIn);
      const recovery=nativeRunInCelsiusSourceGroups(section);
      if(outlineExpanded)outlinePreviousProjection.set(section,{raw,section,recovery,authored:true,build:()=>project(provedRows,admittedRunIn,true,true,true,false),legacy:null,seedRawCurrent:captureNativeRawGraphLease(raw)});
      if(clockExpanded)clockPreviousProjection.set(section,{raw,section,recovery,authored:true,build:()=>project(provedRows,admittedRunIn,true,true,false),legacy:null,seedRawCurrent:captureNativeRawGraphLease(raw)});
      if(sopHeadingSplit)sopHeadingPreviousProjection.set(section,{raw,section,recovery,authored:true,build:()=>project(provedRows,admittedRunIn,true,false),legacy:null,seedRawCurrent:captureNativeRawGraphLease(raw)});
      if(authoredExpanded||admittedRunIn.length&&recovery.length){
        const rawCurrent=captureNativeRawGraphLease(raw);
        const seedRawCurrent=()=>rawCurrent()&&(!markerProjected||verifyAuthoredLayoutMarkerProjection(raw,section))&&(!tiledCoverProjected||verifyFo10TiledCover(raw,section));
        legacyProjection.set(section,{raw,section,recovery,authored:authoredExpanded,build:()=>project(legacyRows,[],false),legacy:null,seedRawCurrent,seedMap:undefined});
      }
      return {section,operatorList};
}

// Rebind only an unchanged native raw owner after an independently proved
// source recovery. Never use the former ordinal, source hash alone, or the
// changed recovered group's raw members to claim a current owner.
export function readNativeRecoveredLegacyOwnerMap(raw,section){return readNativePreviousOwnerMap(raw,section,legacyProjection);}
export function readNativePreSopHeadingOwnerMap(raw,section){return readNativePreviousOwnerMap(raw,section,sopHeadingPreviousProjection);}
export function readNativePreOutlineOwnerMap(raw,section){return readNativePreviousOwnerMap(raw,section,outlinePreviousProjection);}
// Only the actual parser-owned recovered outline section can recover its
// same raw graph lease. A current row clone or caller-supplied raw object
// cannot stand in for the original extraction.
export function readNativePreOutlineRawLease(section){
 const record=outlinePreviousProjection.get(section);
 if(record?.section!==section||!record.seedRawCurrent?.()||record.invalid)return null;
 const current=()=>outlinePreviousProjection.get(section)===record&&!record.invalid&&record.seedRawCurrent();
 return current()?Object.freeze({raw:record.raw,current,sourceOnly:true}):null;
}
export function readNativePreClockOwnerMap(raw,section){return readNativePreviousOwnerMap(raw,section,clockPreviousProjection);}
function readNativePreviousOwnerMap(raw,section,projection){
 try{
  const record=projection.get(section),recovery=nativeRunInCelsiusSourceGroups(section);
  if(!record||record.raw!==raw||record.section!==section||record.recovery.length&&record.recovery!==recovery||!recovery.length&&!record.authored||record.invalid)return null;
  const groupsCurrent=()=>!record.invalid&&record.section===section&&(record.recovery.length?nativeRunInCelsiusSourceGroups(section)===record.recovery:nativeRunInCelsiusSourceGroups(section).length===0);
  const legacy=record.legacy??=record.build();
  if(!groupsCurrent()||legacy===section||legacy.p!==section.p||legacy.view!==section.view){record.invalid=true;return null;}
  const prior=nativeItemOwnershipForPage(legacy),now=nativeItemOwnershipForPage(section);
  if(!prior||!now||prior.itemCount!==now.itemCount)return null;
  const excluded=new Set(recovery.flatMap(r=>r.rawOrdinals.flat()));
  const signature=row=>row?.role==='native-extraction-source-items-only'&&row.indices.length&&row.indices.every(n=>!excluded.has(n))?JSON.stringify([row.sourceSHA,row.geometrySHA,row.indices,row.lineItemSHAs]):null;
  const old=new Map(),fresh=new Map(),duplicate=new Set();
  const add=(map,stamp,i)=>{if(!stamp)return;if(map.has(stamp))duplicate.add(stamp);else map.set(stamp,i);};
  for(const [i,r] of prior.rows.entries())add(old,signature(r),i);
  for(const [i,r] of now.rows.entries())add(fresh,signature(r),i);
  const pairs=[...old].filter(([stamp])=>!duplicate.has(stamp)&&fresh.has(stamp)).map(([stamp,from])=>Object.freeze({from,to:fresh.get(stamp),stamp}));
  const byOld=new Map(pairs.map(p=>[p.from,p])),selectedPairs=new Map();
  let valid=true;
  const current=()=>{if(!valid||record.invalid)return false;try{
   if(!groupsCurrent())return valid=false;
   const pairs=[...selectedPairs],a=pairs.length?readNativeOwnedLineMembershipBatch(legacy,pairs.map(([p])=>p.from),raw):null,b=pairs.length?readNativeOwnedLineMembershipBatch(section,pairs.map(([p])=>p.to),raw):null;
   const ca=pairs.length?a?.census:nativeItemOwnershipForPage(legacy),cb=pairs.length?b?.census:nativeItemOwnershipForPage(section);
   if(!ca||!cb||ca.itemCount!==prior.itemCount||cb.itemCount!==now.itemCount)return valid=false;
   // Every selected row remains exact, but each of the two authenticated
   // source projections reads its whole owner census only once per check.
   return valid=pairs.every(([{from,to,stamp},lines])=>signature(ca.rows[from])===stamp&&signature(cb.rows[to])===stamp&&
     JSON.stringify(a.lines.get(from))===lines&&JSON.stringify(b.lines.get(to))===lines)&&groupsCurrent();
  }catch{return valid=false;}};
  const map=ordinals=>{
   if(!Array.isArray(ordinals)||!ordinals.length||ordinals.length>20||ordinals.some((n,k)=>!Number.isSafeInteger(n)||n<0||k&&n!==ordinals[k-1]+1)||!current())return null;
   const claims=ordinals.map(n=>byOld.get(n)),selected=claims.map(p=>p?.to);
   if(selected.some((n,i)=>!Number.isSafeInteger(n)||i&&n!==selected[i-1]+1))return null;
   const a=readNativeOwnedLineMembershipBatch(legacy,claims.map(p=>p.from),raw),b=readNativeOwnedLineMembershipBatch(section,claims.map(p=>p.to),raw);
   if(!a||!b)return null;
   const checked=new Map();
   for(const p of claims){
    const x=a.lines.get(p.from),y=b.lines.get(p.to),lines=JSON.stringify(x);
    if(!x||!y||lines!==JSON.stringify(y)||signature(a.census.rows[p.from])!==p.stamp||signature(b.census.rows[p.to])!==p.stamp)return null;
    checked.set(p,lines);
   }
   if(!groupsCurrent()||!current())return null;
   for(const [p,lines] of checked)if(!selectedPairs.has(p))selectedPairs.set(p,lines);
   return current()?Object.freeze(selected):null;
  };
  return current()?Object.freeze({legacy,map,current,sourceOnly:true,paintAuthority:false}):null;
 }catch{return null;}
}

// The prior seed verifier may recover the original grouping only through
// this parser-owned raw record. A caller cannot supply a historical section
// or invent the corresponding raw line identities.
export function readNativeSeedLegacyOwnerMap(section){
 const record=legacyProjection.get(section);
 if(record?.section!==section||!record.seedRawCurrent?.())return null;
 if(record.seedMap===undefined){
  const map=readNativeRecoveredLegacyOwnerMap(record.raw,section);
  if(!map)record.seedMap=null;
  else{
   const current=()=>record.seedRawCurrent()&&map.current()&&record.seedRawCurrent();
   record.seedMap=Object.freeze({legacy:map.legacy,current,map:ordinals=>{if(!current())return null;const mapped=map.map(ordinals);return mapped&&current()?mapped:null;},sourceOnly:true,paintAuthority:false});
  }
 }
 return record.seedMap?.current()?record.seedMap:null;
}

// Only a new contiguous owner constructed from actual native raw lines
// bypasses the generic character-based splitter. This is a private source
// planning receipt, never approval to paint or store a generated target.
export function readNativeAuthoredProseUnit(section,unit){
 const record=authoredProseOwners.get(section),owner=record?.owners.get(unit);
 if(!owner?.valid)return null;
 const current=()=>{if(!owner.valid)return false;try{return owner.valid=section.units[owner.ordinal]===unit&&unit.text===owner.source&&unit.orig===owner.source&&
   JSON.stringify(nativeOwnedLineIndicesForPage(section,owner.ordinal,record.raw))===owner.lines;}catch{return owner.valid=false;}};
 return current()?Object.freeze({source:owner.source,current}):null;
}

// An existing external page-current predicate may invoke callbacks; the
// exact original owner lease must independently survive both boundaries.
export function bindNativeAuthoredChunkCurrent(authored,current){
 if(!authored)return current;
 let valid=true;
 return ()=>{if(!valid)return false;try{return valid=authored.current()===true&&current()===true&&authored.current()===true;}catch{return valid=false;}};
}
