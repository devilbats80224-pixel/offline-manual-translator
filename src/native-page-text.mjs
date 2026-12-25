import {recordNativeRaisedDegreeGroups} from './native-raised-degree-groups.mjs';
import {mayHaveNativeInterleavedBomRows,nativeRepeatedBomGlyphs,recoverNativeInterleavedBomRows} from './pdf-interleaved-bom.mjs';
import {mayHaveInterleavedSupplyReads,recoverInterleavedSupplyReads} from './pdf-interleaved-supply-rows.mjs';
import {isPdfSuperscriptOrdinal,isPdfRaisedTrademark,isPdfRaisedUnitExponent,pdfRaisedUnitExponentText,isPdfWrappedReference,isPdfFigureTail,isPdfCaptionContinuation,isPdfStackedMaintenanceLabel,isPdfStackedDiamondGritLabel,isPdfMaintenanceTimeRow,isPdfContentsRow,hasPdfColumnBreak,sharesPdfAlignment,isPdfJustifiedWordGap,canJoinPdfSupplyRows,joinPdfDiWaterPlacement,isPdfNumberedContinuation,isPdfRestrictionContinuation,isPdfTechnicalPhraseContinuation,isPdfEliminationContinuation,blocksPdfCrossColumnElimination,isPdfUnfinishedClauseContinuation,recognizesPdfDowntimeContinuation,isPdfCenteredDowntimeObjectiveContinuation,startsPdfIndependentRow} from './pdf-grouping.mjs';
const latin=t=>/[A-Za-z]/u.test(t);
export async function extractNativePdfPageText({pg,raw,view,p,OPS}={}){
 if(!pg||!raw?.items||!view||!Number.isSafeInteger(p))return null;
 const rotatedPage=(pg.rotate??0)!==0;
 const unsupportedRun=k=>rotatedPage||Math.abs(k.transform[1])>0.2||k.transform[0]<0;
      const units=[];
      let line=[];
      function flush(){
        if(!line.length)return;
        const start=line[0], end=line.at(-1);
        let str=start.str;
        for(let i=1;i<line.length;i++){
          const a=line[i];
          const prev=line[i-1];
          // Adjacent PDF runs can split a word into a large initial and small caps.
          const gap=a.transform[4]-prev.transform[4]-prev.width;
          const exponent=pdfRaisedUnitExponentText(prev,a);
          if(exponent){str+=exponent;continue;}
          if(str&&!/^[®™℠]/u.test(a.str.trim())&&!/\s$/u.test(str)&&!/^\s/u.test(a.str)&&gap>Math.min(.72,Math.max(.20,prev.height*.075)))str+=' ';
          str+=a.str;
        }
        const t=str.trim(), h=Math.max(...line.map(k=>Math.hypot(k.transform[2],k.transform[3])+Math.max(0,k.transform[5]-start.transform[5])),1);
        if((latin(t)||isPdfFigureTail(t))&&t.length&&start.dir!=='rtl') {
          const noOverlay=line.some(unsupportedRun);
          const endpos=Math.max(...line.map(k=>k.transform[4]+k.width));
          const firstpos=Math.min(...line.map(k=>k.transform[4]));
          units.push({text:t,orig:t,x:firstpos,y:start.transform[5],w:Math.max(endpos-firstpos,1),h,noOverlay,styleRuns:line.filter(k=>/[\p{L}\d]/u.test(k.str)).map(k=>({text:k.str,fontName:k.fontName,x:k.transform[4],y:k.transform[5],w:k.width})),tr:null,put(s){this.tr=s;}});
        }
        line=[];
      }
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
      const provedStarts=new Map(provedRows.map(r=>[r.indices[0],r]));
      const provedIndices=new Set(provedRows.flatMap(r=>r.indices));
      const runs=raw.items.flatMap((k,i)=>{
        const proved=provedStarts.get(i);
        if(proved)return [{proved}];
        return !provedIndices.has(i)&&typeof k.str==='string'&&(k.str.trim()||k.hasEOL)?[k]:[];
      });
      for(const [runIndex,k] of runs.entries()){
        if(k.proved){
          flush();
          const r=k.proved, sourceRuns=r.indices.map(i=>raw.items[i]);
          const right=Math.max(...sourceRuns.map(a=>a.transform[4]+a.width));
          const height=Math.max(...sourceRuns.map(a=>a.height+Math.max(0,a.transform[5]-r.y)));
          // Proven source text is safe for reading. Original paint remains
          // untouched until each overlap and its nearby graphics can be
          // independently cleared at the actual output coordinates.
          units.push({text:r.text,orig:r.text,x:r.x,y:r.y,w:right-r.x,h:height,
           noOverlay:true,...(r.kind==='source-only-supply'?{recoveredSupply:true}:{recoveredBom:true}),proof:{sourceItemIndices:r.indices,duplicateOperators:r.duplicates.map(x=>x.operatorIndices),duplicateGlyphs:r.duplicates.map(({char,x,y,width})=>({char,x,y,width}))},styleRuns:[],tr:null,put(s){this.tr=s;}});
          continue;
        }
        if(typeof k.str!=='string')continue;
        if(!k.str.trim()){if(k.hasEOL)flush();continue;}
        const prior=line.at(-1);
        const lastBody=line[0];
        const superscript=prior&&(isPdfSuperscriptOrdinal(prior,k)||isPdfRaisedTrademark(prior,k)||isPdfRaisedUnitExponent(prior,k));
        if(prior&&!superscript&&(unsupportedRun(prior)!==unsupportedRun(k)||Math.abs(lastBody.transform[5]-k.transform[5])>2 || k.transform[4]<prior.transform[4]-2 || (k.transform[4]>prior.transform[4]+prior.width+Math.max(11,prior.height*1.5)&&!isPdfJustifiedWordGap(runs,runIndex,lastBody))||hasPdfColumnBreak(prior,k,line.map(x=>x.str).join(' '))))flush();
        if(k.str.trim())line.push(k);
        if(k.hasEOL)flush();
      }
      flush();
      const paragraph=[];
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
        const can=old&&!last.exactBathPlacement&&!isPdfMaintenanceTimeRow(line.text)&&!/^PM Kit P\/N:/iu.test(line.text)&&canJoinPdfSupplyRows(old,line)&&!blocksPdfCrossColumnElimination(old,line)&&!old.noOverlay&&!line.noOverlay&&!isPdfContentsRow(last.text)&&!isPdfContentsRow(line.text)&&(downtimeTail?isPdfCenteredDowntimeObjectiveContinuation(paragraph.at(-2),last,line):isPdfUnfinishedClauseContinuation(old,line,last.boxes.length)||last.boxes.length<6&&(isPdfEliminationContinuation(old,line)||isPdfNumberedContinuation(old,line)||isPdfRestrictionContinuation(old,line)||isPdfWrappedReference({...old,text:last.text},line)||isPdfCaptionContinuation({...old,text:last.text},line)||isPdfTechnicalPhraseContinuation({...old,text:last.text},line)||isPdfStackedMaintenanceLabel({...old,text:last.text},line)||(last.boxes.length===1&&isPdfStackedDiamondGritLabel(old,line))||!isPdfFigureTail(line.text)&&sharesPdfAlignment(old,line)&&dy>=Math.min(old.h,line.h)*.68&&dy<=Math.max(old.h,line.h)*1.8
          &&Math.abs(old.h-line.h)<3&&old.w>=48&&line.w>=32&&!/[.!?。:：]$/u.test(last.text.trim())&&!/\b(?:technique|procedure|instructions)$/iu.test(last.text.trim())&&!startsPdfIndependentRow(line.text)));
        if(can){last.boxes.push(line);last.text+=' '+line.text;last.orig=last.text;}
        else if(latin(line.text))paragraph.push({text:line.text,orig:line.text,boxes:[line],tr:null,put(v){this.tr=v;}});
      }
      const section={label:'PDF 第 '+p+' 頁',p,view,units:paragraph};
      recordNativeRaisedDegreeGroups(raw,section);
      return {section,operatorList};
}
