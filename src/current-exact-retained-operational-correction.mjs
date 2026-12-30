// Current exact-source ordinary reading corrections. The previous captured
// target remains immutable evidence. No generalized translation, lookup,
// private model admission, paint, semantic approval or native Save authority.
import {printedNumericInvariant} from './printed-literal-policy.mjs';
import {translationIssues} from './translation-quality.mjs';
import {admitsDomainSentence} from './domain-candidate-admission.mjs';
import {conditionScreen,exactBrandOrder} from './whole-source-operational-screen.mjs';
import {approvedEtchEquipmentTerm} from './etch-equipment-terms.mjs';
const recovery=/^Never clean before Tool Recovery:$/u;
const repeatedChamber=/^With DI water saturated MiraWIPE® proceed to wipe down the entire ([A-Z][A-Z0-9-]{1,20}[®™]) Chamber, that includes all areas throughout the chamber walls and all areas outside of the \1 Chamber, including top and bottom of \1 Chamber \(See Fig (\d+) & (\d+)\)$/u;
const repeatedBelt=/^WHEN USING THE ([A-Z][A-Z0-9-]+), ENSURE TO ROTATE THE (ScrubBELT[®™]) AROUND THE PEN AS NECESSARY TO KEEP A FRESH PORTION OF THE \2 AVAILABLE AT THE TIP OF THE FTPEN\. THIS IS THE AREA YOU ARE USING WHEN GENTLY SCRUBBING ANY DETAILED AREAS$/u;
const etchSource=/\b(?:remove\b[^.;!?]{1,160}\bChamber\s+from|placing\s+back\s+into\b[^.;!?]{1,160})\s+ETCH tool\b/iu;
// Four exact wrong readings identified in previously retained actual before/after
// pages. The fragmented emphasis rows stay exact and preserve their joint meaning;
// the step/caption use the same unambiguous retract, not extend/retract.
const exactRetrospective=new Map([
 ['are the KEY STEPS for DEFECT REDUCTION and',['是減少性向和化度的最大步法','是關鍵步驟，可減少缺陷並',/\b(?:defect reduction|key steps?)\b/iu]],
 ['IMPROVED TOOL RECOVERY',['改善機台恢復','改善機台復機。',/\b(?:tool recovery|recovery)\b/iu]],
 ['Actuate pendulum valve stepper motor to retract guide pins (See Fig 27)',['啟動鐘擺閥步進馬達以伸縮導引針（見圖 27）。','啟動擺動式閥門步進馬達，將導引銷縮回（見圖 27）。',/\b(?:pendulum valve|stepper motor|retract|guide pins?)\b/iu]],
 ['Fig 27: Pendulum valve guide pins retracted',['圖 27：鐘擺閥導引針已伸縮','圖 27：擺動式閥門導引銷已縮回。',/\b(?:pendulum valve|retract(?:ed)?|guide pins?)\b/iu]]
]);
export function currentExactRetainedOperationalSource(source){return typeof source==='string'&&(recovery.test(source)||repeatedChamber.test(source)||repeatedBelt.test(source)||etchSource.test(source)||exactRetrospective.has(source));}
function custom(terms,re){return terms?.userKeys instanceof Set&&[...terms.userKeys].some(k=>typeof k==='string'&&re.test(k));}
export function projectCurrentExactRetainedOperationalCorrection(source,target,terms=null){
 if(typeof source!=='string'||typeof target!=='string')return target;
 let next=target;const chamber=source.match(repeatedChamber),belt=source.match(repeatedBelt),retrospective=exactRetrospective.get(source);
 // Safety-critical closed negative temporal heading, not a recollection of
 // whether cleaning happened. Only replace the exact erroneous old reading.
 if(retrospective&&target===retrospective[0]&&!custom(terms,retrospective[2]))next=retrospective[1];
 else if(recovery.test(source)&&target==='過去未曾清潔。機台復機：'&&!custom(terms,/\b(?:clean|recovery|tool recovery)\b/iu))next='機台復機前切勿清潔：';
 else if(chamber&&!custom(terms,/\b(?:chamber|DPS|MiraWIPE)\b/iu)){
  const [_,model,a,b]=chamber,old='包含其頂部與底部（見圖 '+a+'、'+b+'）。';
  if(target.endsWith(old)&&target.split(model).length===3&&target.includes(model+' 腔室'))next=target.slice(0,-old.length)+'包含 '+model+' 腔室頂部與底部（見圖 '+a+'、'+b+'）。';
 }else if(belt&&!custom(terms,/\b(?:ScrubBELT|FTPEN)\b/iu)){
  const [_,sku,brand]=belt,old='未使用的研磨帶部位。';
  if(target.includes(sku)&&target.split(brand).length===2&&target.split(old).length===2)next=target.replace(old,'未使用的 '+brand+' 研磨帶部位。');
 }else if(etchSource.test(source)&&!/\bChamber\b/iu.test(target)&&!custom(terms,/\betch(?:ing)?\s+(?:tool|equipment|machine)s?\b/iu)&&[...source.matchAll(/\bETCH tool\b/giu)].length===1&&target.split('蝕刻機台').length===2&&approvedEtchEquipmentTerm('ETCH tool')==='蝕刻設備')next=target.replace('蝕刻機台','蝕刻設備');
 if(next===target)return target;
 const oldIssues=new Set(translationIssues(source,target,true));
 if(!printedNumericInvariant(source,next).exact||!admitsDomainSentence(source,next)||!exactBrandOrder(source,next)||!conditionScreen(source,next)||translationIssues(source,next,true).some(i=>!oldIssues.has(i)))return target;
 return next;
}
