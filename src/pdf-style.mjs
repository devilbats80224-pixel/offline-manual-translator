import {readApprovedDomainRelation} from './approved-domain-relations.mjs';
import {nativeItemOwnershipForDocument,nativeSingleLineRawSourceMatches} from './native-item-ownership.mjs';
import {sourceInkFont} from './native-artwork-source.mjs';
import {nativeLineMatrix} from './rotated-native-frame.mjs';
import {renderUnitRevision} from './render-unit-revision.mjs';
import {contextualEmphasisMapper,pairedReservationPreconditionEmphasis} from './pdf-contextual-emphasis.mjs';
import {boundedSourceSHA256} from './bounded-source-sha.mjs';
import {readLegacyCountedBomRow} from './pdf-legacy-counted-bom.mjs';
import {nativeMiraWipeBom,readComparisonFigureCaption,renderCleaningGrammar} from './supply-labels.mjs';
// Derive the foreground from pixels actually erased by suppressing glyph
// painting, not from a white-background assumption. Vector highlights,
// rules, fills and images remain in the text-free render.
// Fixed, diagnostic-only cases; these identities never grant ink or paint.
const yaleInkDiagnosticRows=new Map([
 ['3:30',['017adcb58439cd600c0feefa22d331b0ddaab24b25d2f2c38dd7453349e9acd4','e0fd5e3d33b0766dc5a3249613fc8f4c3e9ae5f79c3a8e78c3e175b3992d064f']],
 ['4:21',['5ef2df64d54f2e9e464061cb82ae3e7b1d82df713c0eeac5bdc82e310361a8c9','1ba84a3ffdf7e7bd6f8a53e184d81c2917cb9560bf1631d20b870ec7eda0ba1e']],
 ['7:25',['05dbebd874df092d6bca462943641c94d14ebfaf8d5effb1502a3ae1f788a3cc','de3729de43508e0a8ff207b670ce565b1944aa9dd973462d1eb5c19c993fc076']],
]);
export function yaleInkDiagnosticScope(edition,page,ordinal,source,target){
 if(edition!=='74d40a3588a7d5680a89357920155c187bb904dede174113593b8ba2abbe0a7c')return false;
 const row=yaleInkDiagnosticRows.get(page+':'+ordinal);
 return !!row&&boundedSourceSHA256(source)===row[0]&&boundedSourceSHA256(target)===row[1];
}
export function pdfInk(normal,textFree,report){
 const emit=(reason,changed=0,leaders=[])=>{if(typeof report==='function')try{report({reason,changed,leaders});}catch{}};
 if(normal.length!==textFree.length){emit('length-mismatch');return null;}
 const palette=new Map();let changed=0;
 for(let i=0;i<normal.length;i+=4){
   const rgb=[normal[i],normal[i+1],normal[i+2]];
   const delta=Math.max(...rgb.map((x,j)=>Math.abs(x-textFree[i+j])));
   if(delta<44)continue;
   changed++;
   const key=rgb.map(x=>Math.round(x/13)).join(',');
   const e=palette.get(key)??{count:0,rgb,energy:delta};
   e.count++;
   if(delta>e.energy){e.rgb=rgb;e.energy=delta;}
   palette.set(key,e);
 }
 const ranked=[...palette.values()].sort((a,b)=>b.count-a.count||b.energy-a.energy);
 const leader=ranked[0];
 const hue=([r,g,b])=>{const max=Math.max(r,g,b),min=Math.min(r,g,b);if(max-min<42)return 'neutral';return max===b?'blue':max===r?'red':'green';};
 const conflicting=leader&&ranked.find((x,i)=>i>0&&x.count>=Math.max(2,leader.count*.44)&&x.energy>=leader.energy*.65&&hue(x.rgb)!==hue(leader.rgb));
 // Only the highest-frequency candidate and actual veto candidate (or runner-up);
 // no raw color values, coordinates, pixel arrays, or source text.
 const leaders=()=>[leader,conflicting??ranked[1]].filter(Boolean).map(x=>({hue:hue(x.rgb),count:x.count,energy:x.energy}));
 if(!leader||leader.count<2){if(report)emit('insufficient-ink',changed,leaders());return null;}
 if(conflicting){if(report)emit('mixed-hue',changed,leaders());return null;}
 if(report)emit('confirmed',changed,leaders());
 return 'rgb('+leader.rgb.join(', ')+')';
}
export function pdfFontTraits(font){
 const name=font?.name??'';
 return {bold:!!font?.bold||font?.black||/(?:bold|semibold|demi|heavy|black)/iu.test(name),italic:!!font?.italic||/(?:italic|oblique)/iu.test(name)};
}

// Mixed typography may be carried only when each emphasized source phrase
// has an unambiguous counterpart. Unrecognized styling remains untouched.
const emphasisPhrases=new Map([
 ['safety guidelines',['安全規範']],
 ['safety',['安全']],
 ['dry',['乾燥']],
 ['safety precautions',['安全注意事項','安全防護措施']],
 ['recovery time',['機台恢復時間','機台恢復需','復機時間：','復機時間','恢復時間']],
 ['improved recovery time',['有助縮短復機時間']],
 ['with particle reduction',['微粒減少']],
 ['using diamond scrubpads & di water',['用鑽石研磨墊和去離子水清潔']],
 ['interval',['保養週期','除氣腔室每','週期']],
 ['pm kit p/n',['料號']],
 ['lightly dampen',['稍微沾濕']],
 ['upper region',['內壁上方','上半部','上部區域']],
 ['inspection',['檢查']],
 ['missed',['漏掉','遺漏']],
 ['critical step',['重要的步驟','關鍵步驟','關鍵的步驟','關鍵的一步']],
 ['final wipe procedure',['最後一道擦拭']],
 ['before & after',['前後對照','前後']],
 ['before and after',['前後對照','前後']],

]);
// Both ends of an in-place tab translation must identify the same single
// quoted UI label. Only this special form requires segmented ink verification.
export function pdfTabInkPair(runs,translation,source){
 if(!runs.length||runs.some(r=>!r||typeof r.text!=='string'))return null;
 const input=(source??runs.map(r=>r.text).join(' ')).replace(/\s+/gu,' ').trim();
 const command=input.match(/^(?:(\d{1,3}[.)])\s+)?(?:click(?: on)?|select) (?:the )?[“"]\s*([A-Za-z][A-Za-z0-9 /&-]{1,53}?)\s*[”"]\s*tab[.]?$/iu);
 const output=translation.match(/^(?:(\d{1,3}[.)])\s+)?點選「([\p{Script=Han}][\p{Script=Han}0-9 ／/、-]{0,27}（([A-Za-z0-9 /&-]{2,54})）)」頁籤。$/u);
 return command&&output&&command[1]===output[1]&&command[2]===output[3]?{name:command[2],target:output[2]}:null;
}
// Painting evidence only; authorization/meaning is checked before layout.
export function pdfFeedControlInkPair(source,translation){
 const command=source?.trim().match(/^the (STOP|FEED HOLD) command only prevents?\b/iu);
 if(!command)return null;
 const label=command[1].toUpperCase();
 return translation.startsWith(label+' 指令只會阻止')&&translation.split(label).length===2?label:null;
}
// Exact edition, physical row, source/target and live native run identity.
// The six independently reviewed mappings are text-emphasis only. This
// does not grant paint/fit/geometry permission; ordinary style and output
// guards still run. Source font IDs are request-order dependent.
const klaUtahEdition='f534328bd2d1f3bbb1f85bcb0f025110e3f38e5dc238742ef100488ecfe1a793';
const klaUtahBoldRows=[
 [1,5,"fa8aefc6ca7804b748d3589aa1c7d903b94eb471698ba4896d52707e13948f67","c2bfe1213138134f96d13ee892057522a1388c35f68971afa5b1bcd0d59deef9","192ff409bcf650e67b85ace7f5edbf26eb94ec882498318697404bce160362dc",3,7,"3b9bd90c9d1788a3364a45d968d5b25a13f73d9d13c90425414688656bb56823","4908001d33f380363211cce3b73f5f74198546c0103e24719015eef3eceb48e5"],
 [1,7,"740be661231e1fdf3f8f0656ec0ecfd75a9c2910d232a3a4d39a9def8016715a","ba8178a5e743034c2b06ea2367d275e0f650f143fb93592035249f88a2542ac3","62bf72f14756f0a84b1db9714b4d41425bb635d3719514eee1c59405c5235fe0",3,5,"4c9dda33d3e13f31629a9c9f61d62dc84fe8158a5dcc84b56c5c83da00fef678","6bc82ed66cd86770c89172045a8a8970d7d335a29a243e58920996a854f9def1"],
 [2,19,"49d0b042903299ac27949412ab24172dae83ce513f5f35790e2b0901fc92df45","7356184205e402c71b04ecfa29ecb48a3e1f92d2140329aaeee191afef0db9c6","be5aa8d79380a4f2af67719d35b226a7b2f8b934aed9c862cad4600909132735",3,7,"0e1fcee54f8bee51a50aef2998e8461e541505bc5fa14bfe74c09cd8f8d33124","c51d03514d7772958dc1daaee808d36d245a46ffb504d34ae0303d45ad226e1f"],
 [2,24,"607b00ec180e4d57cb240a6354fc76dcebfcce346443c7cfde3af00c2a0fbc06","4f07dfe42488ca36413c374d392e98e3df4dec1e1ff82feaee45c315cf9fd19d","4b265f1c49db6ac1bef4f72f0f4928431df90552051653ca777bd7f36deb69dc",3,10,"397670b328317607a9d6344eb1c9ed27137e47f98197f782558b9dd904f27da5","fb3e9f2705b130d1d10574d48eabebf7d508b9cda4e02f7094dfd8bc5ab70ed2"],
 [2,28,"66b329cdbaa28dca57ac2ad21df68d81c14d962ce3ed9d7be4d67deb463fd172","18e600a8abdb2bd92ff973b2725a6ad64f1a97da0a5b7abcf9fa4df69a1ee1a4","a5d8d4eb4dc311645dd9ed4435feb96e6ba4cb2742e2ae79e2373c4effbe2d77",3,7,"9c4790a785e646252d51bf9e668ea3bfca3bb8f024d71845cd2843af44803445","12873ba4828a1fac351895d120fdd83de1a633e802e9fdf34a630aff36fa4b4e"],
 [4,4,"b90bcb040e5d1a353bcee45a6427a1c8c3d5afc00b1bb092dd665c64f1531a0c","5f0579286560c6a0cec00fc284d01a27d65123ddd60d887d2dc9778e819658f6","bd947dd9c818e22d6fa183079f8fee18ec6c951d8ed4fdd62a2b621b9d26b435",3,12,"8053410498c3169fdf669adc041ebae4ede7bb0ef363b23cbf2eb018b37909cc","13d2b8384afb0c4afa2cc708f332b1bfc5683cfc74ad5a08e990c74bbcc42c35"],
];
// Bind the live row before async review/fallback. A revision counter from
// the existing unit.put route also catches edit-then-restore of equal text.
export function bindReviewedKlaBoldRow({edition,sections,section,unit,ordinal,revision,current}={}){
 if(edition!==klaUtahEdition||typeof current!=='function'||typeof revision!=='function'||
    !section||!unit||!Number.isSafeInteger(ordinal))return null;
 const page=section.p,row=klaUtahBoldRows.find(r=>r[0]===page&&r[1]===ordinal);
 if(!row||boundedSourceSHA256(unit.orig)!==row[2]||boundedSourceSHA256(unit.tr)!==row[3])return null;
 const list=section.units,boxes=unit.boxes,view=section.view,viewBox=view?.viewBox;
 if(!Array.isArray(sections)||sections[page-1]!==section||!Array.isArray(list)||list[ordinal-1]!==unit||
    !Array.isArray(boxes)||boxes.length!==1||view?.rotation!==0||!Array.isArray(viewBox)||viewBox.length!==4||
    !viewBox.every(Number.isFinite))return null;
 const box=boxes[0],runs=box?.styleRuns;
 if(!box||box.noOverlay||![box.x,box.y,box.w,box.h].every(Number.isFinite)||!Array.isArray(runs)||runs.length<2||runs.length>3)return null;
 if(boundedSourceSHA256(JSON.stringify([box.x,box.y,box.w,box.h,...viewBox].map(v=>Math.round(v*1000))))!==row[8])return null;
 const refs=runs.slice(),readRun=r=>[r.text,r.fontName,r.x,r.y,r.w];
 if(refs.some(r=>!r||typeof r.text!=='string'||typeof r.fontName!=='string'||![r.x,r.y,r.w].every(Number.isFinite)))return null;
 const sourceRunIdentity=refs.map((r,i)=>[boundedSourceSHA256(r.text),...([r.x,r.y,r.w].map(v=>Math.round(v*1000))),i>0,false]);
 if(boundedSourceSHA256(JSON.stringify(sourceRunIdentity))!==row[4])return null;
 const values=refs.map(readRun),boxFields=[box.x,box.y,box.w,box.h,box.noOverlay,box.orig,box.text];
 const source=unit.orig,target=unit.tr,viewValues=viewBox.slice(),initialRevision=revision();
 if(!Number.isSafeInteger(initialRevision)||initialRevision<0)return null;
 const equal=(a,b)=>a.length===b.length&&a.every((v,i)=>v===b[i]);
 let valid=true;
 const stillCurrent=()=>{
   if(!valid)return false;
   try{valid=Boolean(current()&&revision()===initialRevision&&sections[page-1]===section&&section.p===page&&
     section.view===view&&view.rotation===0&&view.viewBox===viewBox&&equal(viewBox,viewValues)&&
     section.units===list&&list[ordinal-1]===unit&&unit.orig===source&&unit.tr===target&&unit.boxes===boxes&&
     boxes.length===1&&boxes[0]===box&&equal([box.x,box.y,box.w,box.h,box.noOverlay,box.orig,box.text],boxFields)&&
     box.styleRuns===runs&&runs.length===refs.length&&refs.every((r,i)=>runs[i]===r&&equal(readRun(r),values[i])));}
   catch{valid=false;}
   return valid;
 };
 return stillCurrent()?Object.freeze({section,unit,source,target,current:stillCurrent}):null;
}

export function reviewedKlaBoldPlan(runs,translation,{singleLine,source,edition,page,ordinal}={}){
 if(!singleLine||edition!==klaUtahEdition||!Array.isArray(runs)||runs.length<2||runs.length>3||
    typeof source!=='string'||typeof translation!=='string')return null;
 const row=klaUtahBoldRows.find(r=>r[0]===page&&r[1]===ordinal);
 if(!row||boundedSourceSHA256(source)!==row[2]||boundedSourceSHA256(translation)!==row[3])return null;
 if(runs.some(r=>!r||typeof r.text!=='string'||![r.x,r.y,r.w].every(Number.isFinite)||r.w<=0||
     typeof r.bold!=='boolean'||typeof r.italic!=='boolean'||r.italic)||
     runs[0].bold||runs.slice(1).some(r=>!r.bold)||
     runs.some(r=>r.ink!==runs[0].ink))return null;
 const identity=runs.map(r=>[boundedSourceSHA256(r.text),...([r.x,r.y,r.w].map(v=>Math.round(v*1000))),r.bold,r.italic]);
 if(boundedSourceSHA256(JSON.stringify(identity))!==row[4])return null;
 const target=translation.slice(row[5],row[6]);
 if(!target||boundedSourceSHA256(target)!==row[7]||translation.split(target).length!==2)return null;
 const ink=runs[0].ink?{ink:runs[0].ink}:{};
 return {base:{bold:false,italic:false,...ink},spans:[{target,bold:true,italic:false,...ink}]};
}
export function pdfEmphasisPlan(runs,translation,{singleLine=false,source,edition,page,ordinal,nativePageLines,nativeAdjacentPageLines}={}){
 if(!runs.length||runs.some(x=>!x||typeof x.text!=='string'))return null;
 const scopedBold=reviewedKlaBoldPlan(runs,translation,{singleLine,source,edition,page,ordinal});
 if(scopedBold)return scopedBold;
 // Existing physically reviewed rows must not fall through to a weaker new
 // contextual alignment when the exact edition, source, target or geometry
 // binding is missing or altered. The same reviewed catalog identifies them.
 const reservedScopedBold=klaUtahBoldRows.some(r=>(edition===klaUtahEdition&&r[0]===page&&r[1]===ordinal)||
  (typeof source==='string'&&boundedSourceSHA256(source)===r[2])||
  (typeof translation==='string'&&boundedSourceSHA256(translation)===r[3]));
 const clean=runs.filter(x=>/[\p{L}\d]/u.test(x.text));
 if(!clean.length)return null;
 const style=x=>({bold:Boolean(x.bold),italic:Boolean(x.italic),...(x.ink?{ink:x.ink}:{})});
 const same=(a,b)=>a.bold===b.bold&&a.italic===b.italic&&a.ink===b.ink;
 const tab=singleLine?pdfTabInkPair(runs,translation,source):null;
 const feedControl=pdfFeedControlInkPair(source,translation);
 if(tab){
   const exact=clean.filter(r=>r.text.trim()===tab.name);
   const neighbors=clean.filter(r=>r.text.trim()!==tab.name);
   if(exact.length===1&&neighbors.length>=2&&neighbors.every(r=>same(style(r),style(neighbors[0])))
      &&!same(style(exact[0]),style(neighbors[0]))){
    return {base:style(neighbors[0]),spans:[{target:tab.target,...style(exact[0])}]};
   }
 }
 const weight=new Map();
 for(const part of clean){
   const x=style(part),key=String(+x.bold)+String(+x.italic)+(x.ink??'');
   const v=weight.get(key)??{weight:0,style:x};
   v.weight+=(part.text.match(/[\p{L}\d]/gu)??[]).length;weight.set(key,v);
 }
 const choices=[...weight.values()].sort((a,b)=>b.weight-a.weight).map(x=>x.style);
 const sourceRuns=clean.map(r=>r.text.trim()).join(' ');

 const maker=singleLine?sourceRuns.match(/^Follow (?:proper|appropriate) tool recovery guidelines as (?:outlined|specified) by (LAM Research Corporation)\.?$/iu)?.[1]:null;
 const exactRecovery=Boolean(maker&&translation==='請依照 '+maker+' 所列的正確設備復機指引操作。');
 const supplyFinal=source?.trim().match(/^fig(?:ure)?\.?\s+(\d{1,3}[a-z]?):\s+(HT\d{4,8}[A-Z]{0,3}(?:-\d+)? MiraWIPE[®™]? performing final wipe on all chamber parts)$/iu);
 const verifiedSupplyTotal=supplyFinal&&translation==='圖 '+supplyFinal[1]+'：'+readComparisonFigureCaption(supplyFinal[2]);
 const timedBath=source?.trim().match(/^fig(?:ure)?\.?\s+(\d{1,3}[a-z]?):\s+([1-9]\d{1,3} Grit Diamond ScrubPAD[®™]?,.+ DI water Note Time:)$/iu);
 const verifiedBathTime=timedBath&&translation==='圖 '+timedBath[1]+'：'+readComparisonFigureCaption(timedBath[2]);
 const verifiedSafetyReturn=/^ensure to use additional MiraWIPES?[®™]? with IPA and wipe down all parts being placed back into LAM (?:POLY|OXIDE) ETCH Chamber\. using LAM[’']s safety guidelines and procedures /iu.test(source??'')&&
   translation===renderCleaningGrammar(source);
 // Only the two fully known DI rinse sentences can carry the native
 // RINSE-OUT style here; verify the complete rendition and figure address.
 const rinseSource=source?.trim();
 const rinseParts=clean.some(r=>r.text.trim()==='RINSE-OUT')?rinseSource?.match(/^(.*?)(?:\s+\(\s*(?:see|refer to)\s+fig(?:ure)?s?\.?\s+(\d+[a-z]?(?:\s*(?:&|and|,|[-–])\s*\d+[a-z]?)*)\s*\)[.!]?)?$/iu):null;
 const rinseBody=rinseParts?.[1];
 const rinseStart=rinseBody?.match(/^(unload UltraSOLV[®™]? as much as possible by placing it in container of DI water and RINSE-OUT thoroughly|when placing UltraSOLV[®™]? Sponge in DI water, ensure to RINSE-OUT as much deposition as possible from sponge)[.]?$/iu);
 const rinseWording=rinseStart&&renderCleaningGrammar(rinseBody);
 const rinseFigures=rinseParts?.[2]?.replace(/\s*(?:&|and|,)\s*/giu,'、').replace(/\s*[-–]\s*/gu,'～');
 const exactRinse=rinseWording&&translation===(rinseFigures?rinseWording.replace(/。$/u,'')+'（見圖 '+rinseFigures+'）。':rinseWording)
   &&clean.filter(r=>r.text.trim()==='RINSE-OUT').length===1;
 // Only the exact paired slot photograph may transfer a standalone bold
 // NOT into its unique verified Chinese negation. Do not reuse on other
 // uses of the word or when grade, polarity, or figure changed.
 const slot=source?.trim().match(/^fig(?:ure)?\.?\s+(\d{1,3}[a-z]?)\s*:\s*(slot NOT cleaned with [1-9]\d{1,3} Grit ScrubPAD[®™]?)$/iu);
 const exactSlotNegation=slot&&clean.filter(r=>r.text.trim()==='NOT').length===1&&
   translation==='圖 '+slot[1]+'：'+readComparisonFigureCaption(slot[2]);
 function options(text){
   // A printed UI control is retained verbatim for the person operating
   // the actual interface. Transfer only that literal's source emphasis,
   // not a guessed translated phrase or the entire surrounding row.
   const control=typeof source==='string'&&source.match(/^(?:[0-9]+(?:\.[0-9]+)*\.?\s+)?(?:Select|Click|Press|Choose)\s+([A-Za-z][A-Za-z0-9 -]{2,80})(?=\.|[;:]|$)/u);
   if(control&&control[1]===text&&source.split(text).length===2&&translation.split(text).length===2&&
      (translation.includes('（'+text+'）')||translation.includes('('+text+')'))&&/選[取擇]|點擊|按下|按選/u.test(translation))return [text];
   // Preserve an independently retained, literal keyboard control only
   // when the exact bracketed command occurs uniquely in both readings.
   // Neither this style map nor the source token approves the translation.
   if(/^(?:Enter|Return|Escape|Esc|Tab)$/u.test(text)){
     const exact='<'+text+'>';
     return typeof source==='string'&&source.split(exact).length===2&&translation.split(exact).length===2?[text]:[];
   }
   // This exact complete matching obligation has one explicit source
   // obligation and one current Chinese matching obligation. Do not move
   // emphasis to a different must, polarity, object, or inferred synonym.
   if(text==='must'&&typeof source==='string'&&source.split('must match the reticle to be used.').length===2&&source.match(/\bmust\b/gu)?.length===1&&translation.split('必須與要使用的光罩相符。').length===2&&translation.split('必須').length===2)return ['必須'];
   if(exactSlotNegation&&text==='NOT')return ['未'];
   if(exactRinse&&text==='RINSE-OUT')return [/^unload/iu.test(rinseBody)?'沖洗':'沖掉'];
   if(verifiedBathTime&&/^Note Time:$/iu.test(text))return ['記下時間：'];
   if(verifiedSafetyReturn&&/^wipe down all parts$/iu.test(text))return ['全部擦拭一遍'];
   // Keep split adjacent safety/guidelines runs as one emphasized term.
   if(verifiedSafetyReturn&&/^safety$/iu.test(text))return [];
   if(verifiedSupplyTotal&&/^all$/iu.test(text))return ['所有'];
   // Only a single known source phrase inside the exact OEM reference may
   // carry its original emphasis. The painter still independently checks ink,
   // backdrop, fill/fit and source geometry.
   if(exactRecovery&&/^tool recovery$/iu.test(text))return ['設備復機'];
   if(feedControl&&text===feedControl)return [feedControl];
   const limit=text.match(/^do not use more than\s+([1-9]\d{0,2})\s+UltraSOLV®?\s+Foam Wipers?$/iu);
   const keptLimit=translation.match(/^(無塵泡棉擦拭片（UltraSOLV®?\s+Foam Wipers?）不得超過\s+(\d{1,3})\s+片)(?=（見圖|\s*。?$)/iu);
   if(limit)return keptLimit&&keptLimit[2]===limit[1]?[keptLimit[1]]:[];
   const under=text.match(/^<\s*(\d{1,3})\s+minutes$/iu);
   if(under){const kept=translation.match(/耗時少於\s+(\d{1,3})\s+分鐘/u);return kept&&kept[1]===under[1]?[kept[0]]:[];}

   const figure=text.match(/^fig(?:ure)?s?\.?\s+(\d+[a-z]?(?:\s*(?:&|and|,|[-–—])\s*\d+[a-z]?)*)(?:\s*[:：.])?$/iu);
   if(figure){
     const label='圖 '+figure[1].replace(/\s*[-–—]\s*/gu,'～').split(/\s*(?:&|and|,)\s*/giu).join('、');
     return [label+'：',label];
   }
   const part=/^[A-Z]{2,8}[-_]?\d[A-Z0-9-]{0,20}$/u.test(text)?text:null;
   return part?[part]:emphasisPhrases.get(text.toLowerCase().replace(/[:：]$/u,''))??[];
 }

 // Repeated literal IDs may share one translated ink span only if every
 // source occurrence is an isolated run with identical styling. A mixed
 // occurrence, extra suffix or count mismatch must not inherit a color.
 const repeatedIds=new Map();
 for(const r of clean){
   const code=r.text.trim();
   if(!/^[A-Z]{2,8}[-_]?\d[A-Z0-9-]{0,20}$/u.test(code))continue;
   const group=repeatedIds.get(code)??[];
   group.push(r);repeatedIds.set(code,group);
 }
 const idCount=(text,code)=>[...text.matchAll(new RegExp('(?<![A-Za-z0-9_-])'+code+'(?![A-Za-z0-9_-])','gu'))].length;

 // Keep every previously successful exact plan unchanged. Only after all
 // legacy options hold do we attempt the new verified contextual role map.
 for(const allowContextual of [false,true]){
 if(allowContextual&&(reservedScopedBold||new Set(clean.map(r=>String(+Boolean(r.bold))+String(+Boolean(r.italic)))).size<2))break;
 const contextual=allowContextual?contextualEmphasisMapper(source,translation,{nativePageLines,edition,page,nativeAdjacentPageLines}):null;
 for(const base of choices){
   const spans=[];
   let known=true,contextualUsed=false;
   for(let i=0;i<clean.length;i++){
     const run=clean[i],traits=style(run);
     if(same(traits,base))continue;
     const a=run.text.trim(), b=clean[i+1]?.text.trim();
     // Extend an exact reviewed role across adjacent equally styled native
     // runs, not independently guessed words or a skipped styled glyph.
     let contextualTarget=null,contextualEnd=i;
     if(contextual)for(let j=Math.min(i+7,clean.length-1);j>=i;j--){
       const group=clean.slice(i,j+1);
       if(group.some(r=>!same(style(r),traits)))continue;
       const first=runs.indexOf(group[0]),last=runs.indexOf(group.at(-1));
       if(first<0||last<first||runs.slice(first,last+1).some(r=>r.text.trim()&&!same(style(r),traits)))continue;
       const candidate=contextual(group.map(r=>r.text.trim()).join(' '));
       if(candidate){contextualTarget=candidate;contextualEnd=j;break;}
     }
     if(contextualTarget){
       if(spans.some(s=>s.target===contextualTarget)){known=false;break;}
       spans.push({target:contextualTarget,...traits});contextualUsed=true;i=contextualEnd;continue;
     }


     const repeated=repeatedIds.get(a);
     if(repeated?.length>1){
       if(!repeated.every(r=>same(style(r),traits))||idCount(sourceRuns,a)!==repeated.length||
          idCount(translation,a)!==repeated.length||translation.split(a).length!==repeated.length+1){
         known=false;break;
       }
       if(!spans.some(s=>s.target===a))spans.push({target:a,...traits});
       continue;
     }
     const splitSuffix=b?.match(/^(-[A-Z0-9-]+)(?:\s|$)/u)?.[1];
     const shared=clean[i+1]&&same(style(clean[i+1]),traits);
     const exact=(t)=>{
       if(!/^[A-Z]{2,8}[-_]?\d[A-Z0-9-]{0,20}$/u.test(t))return translation.split(t).length===2;
       return idCount(translation,t)===1&&translation.split(t).length===2&&idCount(sourceRuns,t)<=1;
     };
     const splitId=/^[A-Z]{2,8}(?:[-_]?\d[A-Z0-9]*)?$/u.test(a)&&splitSuffix&&options(a+splitSuffix)[0]===a+splitSuffix;
     const full=a+splitSuffix;
     let target=splitId&&exact(full)?(shared&&splitSuffix===b?full:!shared&&translation.split(a).length===2&&same(style(clean[i+1]),base)?a:null):splitId?null:options(a).find(exact);
     if(splitId&&target&&splitSuffix===b)i++;
     else if(!splitId&&!target&&shared){
       target=options((a+' '+b).replace(/\s+/gu,' ')).find(exact);
       if(target)i++;
     }
     if(!target||spans.some(s=>s.target===target)){known=false;break;}
     spans.push({target,...traits});
   }
   if(known&&contextualUsed){
     const ranges=spans.map(s=>[translation.indexOf(s.target),translation.lastIndexOf(s.target),s.target.length]);
     if(ranges.some(([a,b])=>a<0||a!==b)||ranges.some(([a,,n],i)=>ranges.some(([b,,m],j)=>i!==j&&Math.min(a+n,b+m)>Math.max(a,b))))known=false;
   }
   if(known)return {base,spans,...(contextualUsed?{contextual:true}:{})};
 }
 }
 return reservedScopedBold?null:pairedReservationPreconditionEmphasis(runs,source,translation,{nativePageLines,edition,page,nativeAdjacentPageLines});
}

// Keep a link and any PDF annotation on its original coordinates. Only the
// translated prefix is eligible to be painted, never the URL glyphs.
export function pdfTrailingLinkPlan(runs,translation){
 if(runs.length!==2||runs.some(x=>!x))return null;
 const [lead,link]=runs,url=link.text.trim();
 if(!/^https?:\/\/[a-z0-9.-]+(?:[:/?#][^\s<>"'，。：；!?]*)?$/iu.test(url)||
    /https?:\/\//iu.test(lead.text)||translation.split(url).length!==2||!translation.endsWith(url))return null;
 const prefix=translation.slice(0,-url.length).trimEnd();
 if(!/[\p{Script=Han}]/u.test(prefix)||/https?:\/\//iu.test(prefix)||
    ![lead.x,lead.w,link.x].every(Number.isFinite)||lead.w<20||link.x-lead.x-lead.w<1.1)return null;
 return {prefix,x:lead.x,w:lead.w};
}

// Draft search custody for an already painted prefix and an exact literal
// original URL. No new paint authority. Both disjoint actual regions must
// be present, and the original URL pixels must be completely unchanged.
export function pdfCurrentTrailingLinkDraftPlacement({runs,source,target,prefixBox,urlBox,beforePrefix,afterPrefix,beforeUrl,afterUrl}={}){
 const plan=Array.isArray(runs)&&typeof source==='string'&&typeof target==='string'&&pdfTrailingLinkPlan(runs,target),norm=x=>x.normalize('NFC').replace(/\s+/gu,'');
 if(!plan||norm(source)!==norm(runs.map(r=>r.text).join(' ')))return null;
 const valid=b=>Array.isArray(b)&&b.length===4&&b.every(Number.isSafeInteger)&&b[2]>b[0]&&b[3]>b[1]&&b[0]>=0&&b[1]>=0;
 if(!valid(prefixBox)||!valid(urlBox)||prefixBox[2]>urlBox[0])return null;
 const pixels=(a,b,q)=>a instanceof Uint8ClampedArray&&b instanceof Uint8ClampedArray&&a.length===b.length&&a.length===(q[2]-q[0])*(q[3]-q[1])*4&&a.length<=262144;
 if(!pixels(beforePrefix,afterPrefix,prefixBox)||!pixels(beforeUrl,afterUrl,urlBox)||!beforePrefix.some((v,i)=>v!==afterPrefix[i])||beforeUrl.some((v,i)=>v!==afterUrl[i]))return null;
 return [prefixBox.slice(),urlBox.slice()];
}

// Keep a narrow allowance around the translated glyphs and a nearby
// confirmed graphic. Only a separately proved suffix of the old mark may
// be cleared; do not re-create or flatten the surrounding graphic.
export function pdfClearHighlightTail(mark,newEnd,prove){
 const [left,bottom,right,top]=mark.box;
 if(!Number.isFinite(newEnd)||newEnd<=left||right-newEnd<8)return null;
 for(const gap of [.7,1.7,2.7,4.7,6.7]){
   const start=newEnd+gap;
   if(right-start<8)break;
   const tail={...mark,box:[start,bottom,right,top]};
   if(prove(tail))return tail;
 }
 return null;
}

export function attachedVectorMarks(marks,{x,y,w,h},allowHighlight){
 const underlines=[],highlights=[],blackUnderlines=[];
 for(const mark of marks){
  const [l,b,r,t]=mark.box, height=t-b, top=y+h*.97, bottom=y-h*.31;
  const m=mark.ink?.match(/^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/iu);
  if(!m)continue;
  const [red,green,blue]=m.slice(1).map(v=>parseInt(v,16));
  const blueInk=blue>red+48&&blue>green+20;
  if(blueInk&&height<=h*.22&&b>=bottom-.20&&t<=y-.22&&
     (Math.abs(l-x)<=4&&Math.abs(r-x-w)<=4 ||
      Math.abs((l+r)/2-x-w/2)<4&&Math.abs(r-l-w)<=Math.min(85,w*.39)))underlines.push(mark);
  // Black rules are common. Require a single narrow, baseline-aligned
  // path whose endpoints match the text (allowing for final punctuation).
  if(red===green&&green===blue&&red<30&&height<=h*.14&&
     Math.abs(l-x)<1&&r-x>=8&&r<=x+w+1&&x+w-r<=h*.46&&
     b>=y-h*.31&&t<=y-h*.06)blackUnderlines.push(mark);
  if(allowHighlight&&red>222&&green>222&&blue<100&&height>=h*.61&&height<=h*1.35&&
     b>=bottom-.65&&t<=top+.65&&b<y&&t>y+h*.59&&
     l>=x-1&&l<x+w*.63&&Math.abs(r-x-w)<=3)highlights.push(mark);
 }
 return {underlines:underlines.length===0&&blackUnderlines.length===1?blackUnderlines:underlines,highlights};
}

export function pdfVectorMarks({fnArray,argsArray},ops){
 const identity=[1,0,0,1,0,0],stack=[],marks=[];
 let m=identity,fill='',stroke='',width=1;
 for(let i=0;i<fnArray.length;i++){
  const k=fnArray[i],a=argsArray[i];
  if(k===ops.save){stack.push({m,fill,stroke,width});continue;}
  if(k===ops.restore){({m,fill,stroke,width}=stack.pop()??{m:identity,fill:'',stroke:'',width:1});continue;}
  if(k===ops.transform){
    const [s,b,c,d,e,f]=m,[g,h,j,l,x,y]=a;
    m=[s*g+c*h,b*g+d*h,s*j+c*l,b*j+d*l,s*x+c*y+e,b*x+d*y+f];continue;
  }
  if(k===ops.setFillRGBColor||k===ops.setFillGray){fill=a?.[0];continue;}
  if(k===ops.setStrokeRGBColor||k===ops.setStrokeGray){stroke=a?.[0];continue;}
  if(k===ops.setLineWidth){width=a?.[0];continue;}
  if(k!==ops.constructPath||m[1]!==0||m[2]!==0||m[0]<=0||m[3]<=0)continue;
  const [draw,paths,raw]=a,path=paths?.[0];
  if(!path||!raw||paths.length!==1)continue;
  let [l,b,r,t]=raw,ink;
  if((draw===ops.fill||draw===ops.eoFill)&&path.length===13&&path[0]===0&&path[3]===1&&path[6]===1&&path[9]===1&&path[12]===4&&
     ((path[2]===path[5]&&path[4]===path[7]&&path[8]===path[11]&&path[1]===path[10])||
      (path[1]===path[4]&&path[5]===path[8]&&path[7]===path[10]&&path[11]===path[2])))ink=fill;
  else if(draw===ops.stroke&&path[0]===0&&((path.length===6&&path[3]===1)||(path.length===9&&path[3]===0&&path[6]===1&&path[1]===path[4]&&path[2]===path[5]))&&b===t&&width>0&&width<3){
     ink=stroke;b-=width/2;t+=width/2;
  }else continue;
  if(!/^#[\da-f]{6}$/iu.test(ink??'')||r-l<8||t-b<=0)continue;
  const mark={box:[l*m[0]+m[4],b*m[3]+m[5],r*m[0]+m[4],t*m[3]+m[5]],ink};
  Object.defineProperty(mark,'pathIndex',{value:i});
  // PDF.js may coalesce differently colored glyphs in getTextContent. A
  // separate exact SKU showText immediately followed by its same-color thin
  // rule and a restart at the rule's right edge supplies a geometric anchor.
  // A producer can explicitly restore black and zero character spacing
  // before moving to the next text run. Neither op paints or moves pixels.
  const neutralRestart=fnArray[i+2]===ops.setFillRGBColor&&argsArray[i+2]?.[0]==='#000000'
    &&fnArray[i+3]===ops.setCharSpacing&&argsArray[i+3]?.[0]===0;
  const restart=i+(neutralRestart?4:2);
  const matrix=argsArray[restart]?.[0],glyphs=argsArray[i-2]?.[0];
  const [red,green,blue]=ink.match(/[a-f0-9]{2}/giu).map(x=>parseInt(x,16));
  if(draw===ops.fill&&blue>red+48&&blue>green+20&&t-b<=2
     &&fnArray[i-2]===ops.showText&&fnArray[i-1]===ops.endText
     &&fnArray[i+1]===ops.beginText&&fnArray[restart]===ops.setTextMatrix
     &&matrix?.length===6&&matrix[1]===0&&matrix[2]===0&&matrix[3]>0
     &&Math.abs(matrix[4]-r)<=.6&&matrix[5]-t>=.15&&matrix[5]-b<=matrix[3]*.32
     &&Array.isArray(glyphs)&&glyphs.every(g=>typeof g==='number'||/^[A-Z0-9-]$/u.test(g?.unicode??''))){
    const code=glyphs.map(g=>g?.unicode??'').join('');
    if(/^[A-Z]{2,8}[-_]?\d[A-Z0-9-]{0,20}$/u.test(code))
      mark.boundSku={code,...(neutralRestart?{pathIndex:i}:{}),baseY:matrix[5]*m[3]+m[5]};
  }
  // A Word-generated ordinary source may reset nonpainting font/spacing/
  // color state between BT and its first following Tm. That does not sever
  // the immediately preceding selected SKU's authored rectangle. This is
  // only an ordinary candidate: exact live SHOW geometry, authored color,
  // source/target identity, annotation exclusion and source/clean/host
  // pixel proof must still bind it before any removal or target paint.
  // The following baseline may encode the same authored endpoint through
  // independent floating text/path transforms. Use the actual mark's own
  // thickness as its geometric contact, never an arbitrary pixel epsilon;
  // exact selected SHOW bounds still authenticate the real attachment.
  const taggedSkuShow=fnArray[i-3]===ops.showText&&fnArray[i-2]===ops.endMarkedContent&&fnArray[i+2]===ops.beginMarkedContentProps,
    ordinaryShow=taggedSkuShow?i-3:i-2;
  if(draw===ops.fill&&blue>red&&blue>green&&fnArray[ordinaryShow]===ops.showText&&fnArray[i-1]===ops.endText&&fnArray[i+1]===ops.beginText){
    // A tagged Word/PDF source closes its selected Span before ET and
    // opens the next Span after BT. Those exact nonpainting delimiters
    // preserve the independently authored SKU/rectangle relationship.
    let j=i+(taggedSkuShow?3:2);
    const resetOps=new Set([ops.setFillRGBColor,ops.setFillGray,ops.setFont,ops.setCharSpacing,ops.setWordSpacing].filter(Number.isSafeInteger));
    while(j<fnArray.length&&resetOps.has(fnArray[j]))j++;
    const following=argsArray[j]?.[0],showText=argsArray[ordinaryShow]?.[0]?.map?.(g=>g?.unicode??'').join('');
    const literal=showText?.match(/(?<![A-Za-z0-9_-])[A-Z]{2,8}[-_]?\d[A-Z0-9-]{0,20}$/u);
    const suffix=!!literal&&literal.index>0;
    // An alphabetic source SHOW can be the independently authored prefix
    // of a printed SKU, with its unchanged numeric tail in the immediately
    // following native SHOW (e.g. FTPEN, followed by -1 and descriptor).
    // A plain heading/word never becomes a SKU without that exact tail.
    let tailShow=j+1;while(tailShow<fnArray.length&&resetOps.has(fnArray[tailShow]))tailShow++;
    const nextText=fnArray[tailShow]===ops.showText?argsArray[tailShow]?.[0]?.map?.(g=>g?.unicode??'').join(''):null;
    const printedTail=!literal&&/^[A-Z]{2,8}$/u.test(showText??'')?nextText?.match(/^-[0-9][A-Z0-9-]*(?![A-Za-z0-9-])/u)?.[0]:null;
    const code=literal?.[0]??(printedTail?showText:null);
    if(fnArray[j]===ops.setTextMatrix&&following?.length===6&&following[1]===0&&following[2]===0&&following[3]>0&&Math.abs(following[4]-r)<=t-b&&following[5]>t&&
       (printedTail||/^[A-Z]{2,8}[-_]?\d[A-Z0-9-]{0,20}$/u.test(code??''))&&m.every((v,k)=>v===identity[k])){
      Object.defineProperty(mark,'ordinarySkuShow',{value:Object.freeze({code,show:ordinaryShow,restart:j,...(suffix?{suffix:true}:{}),...(printedTail?{printedTail,tailShow}:{})})});
    }
  }
  // Some producers isolate the colored prefix and its even-odd fill
  // within marked-content spans. Only recognize the exact native binding:
  // no paths, transform, or unrelated paint between the paired glyphs.
  if(draw===ops.eoFill){
    const prev=fnArray.slice(i-10,i),next=fnArray.slice(i+1,i+11);
    const order=(actual,names)=>actual.length===names.length&&names.every((name,j)=>actual[j]===ops[name]);
    const owned=fnArray[i-12]===ops.save&&fnArray[i-11]===ops.clip&&order(prev,['constructPath','beginText','setFillRGBColor','setFont','setCharSpacing','setTextMatrix','showText','endText','restore','setFillRGBColor'])
      &&order(next,['endMarkedContent','beginMarkedContentProps','save','clip','constructPath','beginText','setFillRGBColor','setFont','setTextMatrix','showText'])
      &&argsArray[i-8]?.[0]===ink&&argsArray[i+7]?.[0]==='#000000';
    const start=argsArray[i-5]?.[0],end=argsArray[i+9]?.[0],text=argsArray[i-4]?.[0];
    const prefix=text?.map?.(g=>g?.unicode??'').join('');
    const suffix=argsArray[i+10]?.[0]?.map?.(g=>g?.unicode??'').join('');
    if(!owned||m.some((v,j)=>v!==identity[j])||blue<=red+48||blue<=green+20||t-b>2||
       !/^[A-Z]{2,8}\d[A-Z0-9]{0,15}$/u.test(prefix??'')||!/^-/u.test(suffix??'')||
       start?.length!==6||end?.length!==6||start[0]!==end[0]||start[3]!==end[3]||
       start[1]!==0||start[2]!==0||end[1]!==0||end[2]!==0||start[3]<=0||
       Math.abs(start[4]-l)>.25||Math.abs(end[4]-r)>.25||Math.abs(end[5]-start[5])>.1||
       start[5]-t<.15||start[5]-b>start[3]*.29)continue;
    mark.partialSku={prefix,baseY:start[5]};
  }
  marks.push(mark);
 }
 return marks;
}

// Exact kit IDs do not need typesetting. When the last token already has
// its own verified rule, repaint only the separate label at its source row.
export function pdfKitSkuPlan(marks,box,source,translation){
 const match=source.match(/^PM Kit P\/N:\s+((?:[A-Z]{2,8})\d[A-Z0-9-]{2,22}(?:\s+[–-]\s+[A-Z][A-Z0-9-]{2,18})?)$/iu);
 if(!match||translation!=='料號：'+match[1])return null;
 const {x,y,w,h}=box;
 const candidates=marks.filter(({box:[l,b,r,t],ink})=>{
  if(!/^#[0-9a-f]{6}$/iu.test(ink??''))return false;
  const [red,green,blue]=ink.slice(1).match(/../gu).map(v=>parseInt(v,16));
  return blue>red+48&&blue>green+20&&t-b<=h*.22&&b>=y-h*.31&&t<=y-h*.06&&
   l>x+h*1.9&&Math.abs(r-x-w)<2&&r-l>match[1].length*h*.3&&r-l<match[1].length*h*.86;
 });
 if(candidates.length!==1)return null;
 return {prefix:'料號：',x,w:candidates[0].box[0]-x-.75,code:match[1]};
}
export function pdfSupplyAnchor(runs,source,translation){
 const line=t=>t.match(/^([•●]\s*\(\d+(?:-\d+)?\)\s+)([A-Z][A-Z0-9-]*\d[A-Z0-9-]*)\s+(.+)$/u);
 const s=line(source),v=line(translation);
 if(!s||!v||s[1]!==v[1]||s[2]!==v[2]||!/\p{Script=Han}/u.test(v[3]))return null;
 const range=s[1].match(/\((\d+)-(\d+)\)/u);if(range&&BigInt(range[1])>BigInt(range[2]))return null;
 const code=s[2],prefix=s[1]+code;
 const combined=runs.findIndex(r=>r?.text.trim().startsWith(code+' '));
 if(combined>=0)return {code,prefix,description:v[3],wholeRun:false,run:combined,suffix:code};
 const at=runs.findIndex(r=>r?.text.trim()===code);
 if(at>=0&&runs[at+1]?.x>runs[at].x+runs[at].w+.3)
   return {code,prefix,description:v[3],wholeRun:true,run:at+1};
 for(const [i,r] of runs.entries()){
  const p=r?.text.trim(),tail=runs[i+1],suffix=p&&code.startsWith(p)?code.slice(p.length):'';
  if(/^-[A-Z0-9-]+$/u.test(suffix)&&tail?.text.trim().startsWith(suffix+' '))
   return {code,prefix,description:v[3],wholeRun:false,run:i+1,suffix};
 }
 return null;
}

// PDF.js can combine an exact native underlined identifier and its black
// description into one item. Only a proven, unlinked and cleared native path
// may own the leading ink strip; proportional text/width guesses are unsafe.
export function pdfNativeBoundSkuInkSplit(run,baseline,marks){
 const parts=run?.text?.trim()?.match(/^([A-Z]{2,8}[-_]?\d[A-Z0-9-]{0,20})\s+([Ss]ponge)$/u);
 if(!parts||!Number.isFinite(run.x)||!Number.isFinite(run.w)||run.w<=0||!Number.isFinite(baseline))return null;
 const [,code,tail]=parts;
 const exact=marks.filter(m=>m.provenCombined&&m.knockoutPad&&m.code===code&&m.mark?.boundSku?.code===code&&
  Number.isInteger(m.mark.pathIndex)&&Math.abs(m.baseY-baseline)<=.16&&Math.abs(m.mark.boundSku.baseY-baseline)<=.16);
 if(exact.length!==1||!/^#[a-f0-9]{6}$/iu.test(exact[0].mark.ink??''))return null;
 const [left,,split]=exact[0].mark.box??[];
 if(!Number.isFinite(left)||!Number.isFinite(split)||Math.abs(left-run.x)>.65||split-run.x<4||run.x+run.w-split<5)return null;
 return {code,tail,split,ink:exact[0].mark.ink};
}

// Closed caption producer dialect: black colon, blue exact SKU/rule,
// then an explicitly black same-baseline vendor restart. This attests geometry
// only; a separate full-page path knockout, link and three-ink proof are required.
export function pdfCaptionSkuDialect({fnArray,argsArray},ops,run,candidate,source,translation,previous){
 const label=source?.trim().match(/^fig(?:ure)?\.?\s+(\d{1,3}[a-z]?):\s+(.+)$/iu);
 if(!label)return null;
 const ipa=label[2].match(/^(HT\d{4,8}[A-Z]{0,3}(?:-\d+)?) (Foamtec) International MiraWIPE[®™]? with IPA$/iu);
 const heater=label[2].match(/^wiping heater plate with (HT\d{4,8}[A-Z]{0,3}(?:-\d+)?) (MiraWIPE)[®™]? and alcohol$/iu);
 const alcohol=label[2].match(/^applying alcohol to (HT\d{4,8}[A-Z]{0,3}(?:-\d+)?) (MiraWIPE)[®™]?$/iu);
 const match=ipa??heater??alcohol;
 if(!match||translation!=='圖 '+label[1]+'：'+readComparisonFigureCaption(label[2]))return null;
 const [,code,tail]=match,prefix=ipa?':':heater?'with':'Applying alcohol to',mark=candidate?.mark,index=mark?.pathIndex;
 const text=alcohol?code+' '+tail:prefix+' '+code+' '+tail;
 if(!Number.isInteger(index)||!candidate.provenCombined||candidate.code!==code||mark.boundSku?.code!==code||
    run?.text?.trim()!==text||!Number.isFinite(run.x)||!Number.isFinite(run.w))return null;
 if(alcohol){
  const seq=['showText','setFillRGBColor','setLeadingMoveText','setCharSpacing','setWordSpacing','showText','endText','constructPath','beginText','setTextMatrix','setFillRGBColor','setCharSpacing','setWordSpacing','showText'];
  const at=k=>index-7+k, args=k=>argsArray[at(k)], one=k=>args(k)?.[0],
   glyph=k=>one(k)?.map?.(g=>g?.unicode??'').join('');
  const near=(x,y,delta=.16)=>Number.isFinite(x)&&Number.isFinite(y)&&Math.abs(x-y)<=delta;
  if(previous?.text?.trim()!==prefix||!seq.every((op,k)=>fnArray[at(k)]===ops[op]))return null;
  const last=one(9),move=args(2),[l,b,r,t]=mark.box??[];
  if(last?.length!==6||!Array.from(last).every(Number.isFinite)||last[0]!==last[3]||last[1]!==0||last[2]!==0||last[3]<7||last[3]>22||
     move?.length!==2||!move.every(Number.isFinite)||move[0]>=0||move[1]<-1.38||move[1]>-1.05||
     ![previous.x,previous.y,previous.w,previous.h].every(Number.isFinite)||!near(previous.h,last[3],.8)||previous.w<18||
     !near(previous.x+last[0]*move[0],l)||!near(previous.y+last[3]*move[1],candidate.baseY)||
     !near(run.x,l)||!near(last[4],r)||!near(last[5],candidate.baseY)||!near(mark.boundSku.baseY,candidate.baseY)||
     !(t-b>0&&t-b<1.5&&last[5]-t>.15&&last[5]-b<=last[3]*.28&&r-l>4&&run.x+run.w-r>5)||
     ![3,4,11,12].every(k=>Number.isFinite(one(k))&&Math.abs(one(k))<=.02)||
     glyph(0)!==prefix+' '||glyph(5)!==code||glyph(13)?.trim()!==tail||one(1)!==mark.ink||one(10)!=='#000000')return null;
  return {start:l,end:r,code,tail,leading:true};
 }
 const suffix=['setFillRGBColor','setLeadingMoveText','setCharSpacing','showText','endText','constructPath','beginText','setTextMatrix','setFillRGBColor','setCharSpacing','setWordSpacing','showText'];
 const front=ipa?['beginText','setFont','setTextMatrix','setCharSpacing','setWordSpacing','showText']:
   ['setLeadingMoveText','setCharSpacing','setWordSpacing','showText'];
 const shape=front.concat(suffix),color=front.length,at=j=>index-color-5+j;
 if(!shape.every((name,j)=>fnArray[at(j)]===ops[name]))return null;
 const arg=j=>argsArray[at(j)]?.[0],argPair=j=>argsArray[at(j)];
 const glyphs=j=>arg(j)?.map?.(g=>g?.unicode??'').join('');
 const matrix=x=>x?.length===6&&Array.from(x).every(Number.isFinite)&&x[0]===x[3]&&x[0]>0&&x[1]===0&&x[2]===0;
 const near=(a,b)=>Number.isFinite(a)&&Number.isFinite(b)&&Math.abs(a-b)<=.16;
 const last=arg(color+7),move=argPair(color+1),[l,b,r,t]=mark.box??[],height=last?.[3];
 if(!matrix(last)||!move||move.length!==2||move[1]!==0||!(move[0]>0)||
    !near(last[5],candidate.baseY)||!near(last[5],mark.boundSku.baseY)||!near(run.x+height*move[0],l)||!near(last[4],r)||
    !(t-b>0&&t-b<1.5&&last[5]-t>.15&&last[5]-b<=height*.28&&l-run.x>=3&&r-l>4&&run.x+run.w-r>5))return null;
 if(ipa){
  const first=arg(2);
  if(!matrix(first)||!near(first[0],height)||!near(first[4],run.x)||!near(first[5],last[5]))return null;
 }else{
  const prev=argPair(0);
  if(prev?.length!==2||!Number.isFinite(prev[0])||!Number.isFinite(prev[1])||prev[1]>-1.05||prev[1]<-1.38)return null;
 }
 if(![color-3,color-2,color+2,color+9,color+10].every(j=>Number.isFinite(arg(j))&&Math.abs(arg(j))<=.02)||
    glyphs(color-1)!==prefix+' '||glyphs(color+3)!==code||glyphs(color+11)?.trim()!==tail||
    arg(color)!==mark.ink||arg(color+8)!=='#000000')return null;
 return {start:l,end:r,code,tail,...(heater?{prefix}:{})};
}

export function pdfInlineSkuMarks(marks,runs,line,translation){
 const found=[];
 for(const r of runs){
  const code=r?.text?.trim();
  if(!/^[A-Z]{2,8}[-_]?\d[A-Z0-9-]{0,20}$/u.test(code??'')||
     translation.split(code).length!==2||
     !new RegExp('(?<![A-Za-z0-9_-])'+code+'(?![A-Za-z0-9_-])','u').test(translation))continue;
  const matches=attachedVectorMarks(marks,{x:r.x,w:r.w,h:line.h,y:line.y},false).underlines.filter(m=>
    Math.abs(m.box[0]-r.x)<1.2&&Math.abs(m.box[2]-(r.x+r.w))<1.2);
  if(matches.length===1)found.push({code,mark:matches[0],baseY:line.y});
 }
 for(const mark of marks){
  const bound=mark.boundSku;
  if(!bound||Math.abs(bound.baseY-line.y)>.65||found.some(f=>f.code===bound.code))continue;
  const code=bound.code, token=()=>new RegExp('(?<![A-Za-z0-9_-])'+code+'(?![A-Za-z0-9_-])','gu');
  if([...translation.matchAll(token())].length!==1||translation.split(code).length!==2)continue;
  const pieces=runs.flatMap(run=>[...(run?.text??'').matchAll(token())].map(()=>run));
  if(pieces.length!==1)continue;
  const combined=pieces[0],w=combined.w;
  if(!Number.isFinite(combined.x)||!Number.isFinite(w)||combined.text.trim()===code||
     mark.box[0]<combined.x-.65||mark.box[2]>combined.x+w+.65||
     marks.filter(m=>m.boundSku?.code===code&&Math.abs(m.boundSku.baseY-line.y)<=.65).length!==1)continue;
  found.push({code,mark,baseY:line.y,provenCombined:true});
 }
 return found;
}

// Same native row with an adjacent black numeric suffix; preserve both
// parts, but only the previously colored prefix owns the rectangle.
export function pdfPartialSkuDecoration(marks,runs,translation){
 const results=[];
 for(const mark of marks){
  if(!mark.partialSku)continue;
  const {prefix,baseY}=mark.partialSku;
  const [l,,r]=mark.box;
  const matching=runs.flatMap((run,i)=>run?.text===prefix&&Math.abs(run.x-l)<.3&&
   Math.abs(run.x+run.w-r)<.3&&Math.abs(run.y-baseY)<.1?[i]:[]);
  if(!matching.length)continue;
  if(matching.length!==1||results.some(x=>x.code===prefix))return null;
  const tail=runs[matching[0]+1],suffix=tail?.text?.match(/^(-\d+(?:-\d+)*)(?=\s|$)/u)?.[1];
  if(!suffix||Math.abs(tail.x-r)>.3||Math.abs(tail.y-baseY)>.1)return null;
  const fullCode=prefix+suffix;
  const token=new RegExp('(?<![A-Za-z0-9_-])'+fullCode+'(?![A-Za-z0-9_-])','gu');
  if([...translation.matchAll(token)].length!==1||translation.split(prefix).length!==2)return null;
  results.push({code:prefix,fullCode,mark,baseY,provenCombined:true});
 }
 return results;
}

// A repeated verified ink span has one color but may have several vector
// underlines. Each mark must bind one-to-one to its original glyph run.
export function pdfRepeatedSkuDecoration(marks,runs,translation,spans){
 if(!spans?.some(s=>/^[A-Z]{2,8}[-_]?\d[A-Z0-9-]{0,20}$/u.test(s.target)&&translation.split(s.target).length>2))return [];
 const targets=spans.filter(s=>s.ink&&/^[A-Z]{2,8}[-_]?\d[A-Z0-9-]{0,20}$/u.test(s.target));
 const found=[];
 for(const {target:code,ink} of targets){
  const group=runs.filter(r=>r?.text?.trim()===code);
  const recolor=ink.match(/\d+/gu)?.map(Number);
  if(!recolor||group.length!==translation.split(code).length-1)return null;
  const rows=group.map(r=>({r,possible:marks.filter(m=>{
   const [l,b,z,t]=m.box;
   return t-b>0&&t-b<=r.h*.22&&b>=r.y-r.h*.29&&t<=r.y-.22&&Math.min(z,r.x+r.w)>Math.max(l,r.x);
  })}));
  if(rows.every(x=>!x.possible.length))continue;
  if(rows.some(({possible})=>possible.length!==1))return null;
  const first=rows[0], exemplar=first.possible[0];
  for(const {r,possible:[mark]} of rows){
   const [l,b,z,t]=mark.box,baseY=r.y;
   const colors=mark.ink?.slice(1).match(/../gu)?.map(v=>parseInt(v,16));
   if(!colors||!colors.every((v,k)=>Math.abs(v-recolor[k])<=28)||mark.ink!==exemplar.ink||
      Math.abs(l-r.x)>.5||Math.abs(z-r.x-r.w)>.5||found.some(x=>x.mark===mark)||
      Math.abs((t-b)-(exemplar.box[3]-exemplar.box[1]))>.2||
      Math.abs((baseY-t)-(first.r.y-exemplar.box[3]))>.2)return null;
   found.push({code,mark,baseY,provenCombined:true});
  }
 }
 return found;
}

// A clickable annotation can sit above the underline, covering only glyphs.
// Never detach that underline from the original link rectangle.
export function pdfSkuMarkOverlapsAnnotation({mark,provenCombined,baseY},rect,height){
 return Math.min(rect[2],mark.box[2])>Math.max(rect[0],mark.box[0])&&
   Math.min(rect[3],provenCombined?baseY+height:mark.box[3])>Math.max(rect[1],mark.box[1]);
}

// Only use a larger knockout on unambiguously opaque paper.
export function isOpaqueWhiteMarkKnockout(painted,clean){
 if(!painted?.length||painted.length!==clean?.length||painted.length%4!==0)return false;
 let changed=false;
 for(let i=0;i<clean.length;i++){
  if(clean[i]!==255||i%4===3&&painted[i]!==255)return false;
  changed ||= painted[i]!==clean[i];
 }
 return changed;
}


// PDF.js can keep different operator indexes for getOperatorList versus
// its active render list. Full constructPath arguments bind by shape, not
// color or an index; duplicate geometry is ambiguous even if the ink is equal.
export function pdfNativePathKnockoutFilter(operators,index,constructPath){
 if(!Number.isInteger(index)||operators?.fnArray?.[index]!==constructPath)return null;
 const signature=JSON.stringify(operators.argsArray[index]);
 if(!signature||signature.length>1000)return null;
 const matches=new Set();
 return {filter(i,active){
  if(active.fnArray[i]!==constructPath||JSON.stringify(active.argsArray[i])!==signature)return true;
  matches.add(i);return false;
 },unique:()=>matches.size===1};
}
export function pdfNativePathKnockoutProof(readBefore,readAfter,width,height,x,y,w,h){
 if(![width,height,x,y,w,h].every(Number.isSafeInteger)||width<1||height<1||x<0||y<0||w<1||h<1||x+w>width||y+h>height)return false;
 if(!isOpaqueWhiteMarkKnockout(readBefore(x,y,w,h),readAfter(x,y,w,h)))return false;
 // Every non-target pixel is exactly the original, not just a color class.
 // Check bounded strips to avoid holding two full-page RGBA copies.
 const same=(x,y,w,h)=>{
  const before=readBefore(x,y,w,h),after=readAfter(x,y,w,h);
  return before.length===after.length&&before.every((v,i)=>v===after[i]);
 };
 for(const [X,Y,W,H] of [[0,0,width,y],[0,y,x,h],[x+w,y,width-x-w,h],[0,y+h,width,height-y-h]]){
  if(!W)continue;
  for(let row=0;row<H;row+=64)if(!same(X,Y+row,W,Math.min(64,H-row)))return false;
 }
 return true;
}


// Image tiles can overlap in the PDF while still representing different rows.
// Keep verification and the tile projection in the same native page space.
export function pdfProvedNativeMarkInTile(rect,left,bottom,scale,pixelHeight){
 return [(rect.x-left)*scale,pixelHeight-(rect.y+rect.height-bottom)*scale,rect.width*scale,rect.height*scale];
}

// A producer may merge the mixed-color quantity/identifier into the same
// PDF.js text item as a black product name. A thin prefix underline and its
// exact native following glyph sequence give the description's real gutter.
// This plan never moves either SKU fragment, its decoration or the raised mark.
// Source spelling/geometry alone selects whether the existing special tail
// painter is applicable. Every eligible candidate still needs its unchanged
// raw glyph, source/target, protected-pixel and rollback proofs.
export function nativeNamedSupplyTailAttemptKind(unit,rotation){
 if(unit.boxes.length!==1||rotation)return null;
 if(/^\u0083.* ScrubTIP®$/u.test(unit.orig))return 'tip';
 if(/^\u0083.* or .* ScrubPAD$/u.test(unit.orig))return 'alternate';
 if(/^\u0083.* UltraSOLV® (?:ScrubPAD|Sponge|Wipers)(?: \(\d+ Wipers\))?$/u.test(unit.orig))return 'descriptive';
 return / MiraWIPE[®™]$/u.test(unit.orig)?'named':null;
}

export function pdfNativeNamedSupplyTail(operators,ops,marks,items,box,source,translation,font){
 const row=source.match(/^([•●]\s*\(\d{1,4}\)\s+)([A-Z]{2,8}\d[A-Z0-9]*(-[A-Z0-9]+))\s+(MiraWIPE)(®)$/u);
 if(!row||translation!==nativeMiraWipeBom(source)||
    font?.vertical!==false||font?.isType3Font!==false||
    ![.001,0,0,.001,0,0].every((x,i)=>font?.fontMatrix?.[i]===x))return null;
 const [,lead,code,suffix,brand,raised]=row;
 const core=lead.replace(/^[•●]\s*/u,'')+code+' '+brand;
 const [baseline,match]=[box.y,items.filter(v=>v.str===core&&Math.abs((v.transform?.[5]??-1000)-box.y)<.15)];
 if(match.length!==1)return null;
 const main=match[0],near=(a,b,d=.15)=>Math.abs(a-b)<=d;
 const candidates=marks.filter(m=>m.boundSku?.code===code.slice(0,-suffix.length)&&near(m.boundSku.baseY,baseline)&&Number.isInteger(m.pathIndex));
 if(candidates.length!==1)return null;
 const mark=candidates[0],i=mark.pathIndex,{fnArray,argsArray}=operators;
 const sequence=['constructPath','beginText','setTextMatrix','setFillRGBColor','setCharSpacing','setWordSpacing','showText',
  'setTextMatrix','setCharSpacing','setWordSpacing','showText'];
 if(!sequence.every((op,j)=>fnArray[i+j]===ops[op])||argsArray[i+3]?.[0]!=='#000000'||
    argsArray[i+8]?.[0]!==0||argsArray[i+9]?.[0]!==0)return null;
 const tail=argsArray[i+2]?.[0],sup=argsArray[i+7]?.[0],glyphs=argsArray[i+6]?.[0],brandMark=argsArray[i+10]?.[0];
 const charGap=argsArray[i+4]?.[0],wordGap=argsArray[i+5]?.[0];
 const flat=m=>m?.length===6&&m[0]===m[3]&&m[0]>0&&m[1]===0&&m[2]===0&&[...m].every(Number.isFinite);
 const chars=g=>g?.map?.(x=>typeof x==='number'?'':x.unicode).join('');
 if(!flat(tail)||!flat(sup)||!near(tail[0],main.transform[0],.02)||!near(tail[5],baseline)||
    !near(tail[4],mark.box[2],.25)||sup[0]>=tail[0]*.85||
    !(sup[5]-tail[5]>2&&sup[5]-tail[5]<tail[0]*.7)||
    !Number.isFinite(charGap)||!Number.isFinite(wordGap)||Math.abs(charGap)>.002||Math.abs(wordGap)>.004||
    chars(glyphs)!==suffix+' '+brand||chars(brandMark)!==raised||brandMark.length!==1||
    glyphs.some(g=>typeof g==='number'?!Number.isFinite(g)||Math.abs(g)>45:!Number.isFinite(g.width)||g.width<=0))return null;
 const raisedItems=items.filter(v=>v.str===raised&&v.fontName===main.fontName&&near(v.transform?.[4],sup[4])&&near(v.transform?.[5],sup[5]));
 if(raisedItems.length!==1||!near(raisedItems[0].transform[0],sup[0],.02))return null;
 const advance=chunk=>chunk.reduce((n,g)=>n+(typeof g==='number'?-g/1000:g.width/1000+charGap+(g.isSpace?wordGap:0)),0)*tail[0];
 const count=suffix.length;
 if(glyphs.slice(0,count+1).some(g=>typeof g==='number')||!glyphs[count].isSpace)return null;
 const left=tail[4]+advance(glyphs.slice(0,count))+advance([glyphs[count]])*.5;
 const markRun=raisedItems[0],edge=markRun.transform[4]+markRun.width;
 const right=edge+.55;
 if(!near(tail[4]+advance(glyphs),sup[4],.6)||!near(main.transform[4]+main.width,sup[4],.4)||
    right-left<35||right-left>85||right>box.x+box.w+.7||left<mark.box[2]+2)return null;
 const bodyTop=baseline+tail[0]*.91;
 const rect=[left,baseline-tail[0]*.21,right,Math.max(bodyTop,sup[5]+sup[0]*1.03+.25)];
 if(items.some(r=>{
   if(r===main||r===raisedItems[0]||!r.str?.trim())return false;
   const [x,y]=r.transform.slice(4),h=r.height;
   return Math.min(rect[2],x+r.width+.15)>Math.max(rect[0],x-.15)&&
     Math.min(bodyTop,y+h)>Math.max(rect[1],y-h*.22);
 }))return null;
 return {rect,bodyRight:sup[4]-.45,paint:'高纖無塵布',code,baseline,operators:[i+6,i+10]};
}

// Both identified brand operators must leave exact blank paper in the crop.
// No surrounding/native glyph, colored object or clipped stroke can be erased.
export function pdfNativeSupplyPaperProof(normal,paper,knockout,w,h){
 if(!Number.isSafeInteger(w)||!Number.isSafeInteger(h)||w<2||h<2||!Number.isSafeInteger(w*h*4)||
    normal?.length!==w*h*4||paper?.length!==normal.length||knockout?.length!==normal.length)return false;
 let replaced=0;
 for(let i=0;i<normal.length;i+=4){
  if(normal[i+3]!==255||![0,1,2,3].every(j=>paper[i+j]===255&&knockout[i+j]===255))return false;
  const [r,g,b]=normal.subarray(i,i+3);
  if(r===255&&g===255&&b===255)continue;
  const x=i/4%w,y=Math.floor(i/4/w);
  if(!x||x===w-1||!y||y===h-1||Math.max(r,g,b)-Math.min(r,g,b)>26)return false;
  replaced++;
 }
 return replaced>=12&&replaced<w*h*.55;
}

// Older native supply tables can combine a blue underlined ID and a black
// name in one PDF.js run. Here the original ID, count and rule stay native;
// only the independently identified black tip name and raised mark may move.
export function pdfNativeLegacyTipTail(operators,ops,marks,items,box,source,translation,font){
 const row=source.match(/^\u0083\s*(\([1-9]\d{0,3}\)) ([A-Z]{1,8}\d[A-Z\d]{0,15}) (ScrubTIP)(®)$/u);
 if(!row||translation!==readLegacyCountedBomRow(source)||font?.vertical!==false||font?.isType3Font!==false||
    ![.001,0,0,.001,0,0].every((v,i)=>font?.fontMatrix?.[i]===v))return null;
 const [,count,code,name,raised]=row;
 const near=(a,b,t=.15)=>Math.abs(a-b)<=t;
 const baseline=box.y;
 const mainItems=items.filter(m=>m.str?.trim()===count+' '+code+' '+name&&near(m.transform?.[5],baseline));
 const candidates=marks.filter(m=>m.boundSku?.code===code&&near(m.boundSku.baseY,baseline)&&Number.isInteger(m.pathIndex));
 if(mainItems.length!==1||candidates.length!==1)return null;
 const main=mainItems[0],mark=candidates[0],i=mark.pathIndex,{fnArray,argsArray}=operators;
 const order=['showText','endText','constructPath','beginText','setTextMatrix','setFillRGBColor','setCharSpacing','setWordSpacing','showText','setTextMatrix','setCharSpacing','setWordSpacing','showText'];
 if(!order.every((n,j)=>fnArray[i-2+j]===ops[n])||argsArray[i+3]?.[0]!=='#000000'||
    argsArray[i+8]?.[0]!==0||argsArray[i+9]?.[0]!==0)return null;
 const tail=argsArray[i+2]?.[0],sup=argsArray[i+7]?.[0],glyphs=argsArray[i+6]?.[0],sign=argsArray[i+10]?.[0];
 const chars=g=>g?.map?.(k=>typeof k==='number'?'':k.unicode).join('');
 const flat=m=>m?.length===6&&m[0]===m[3]&&m[0]>0&&m[1]===0&&m[2]===0&&[...m].every(Number.isFinite);
 const p=argsArray[i+4]?.[0],w=argsArray[i+5]?.[0];
 if(chars(argsArray[i-2]?.[0])!==code||chars(glyphs)!==' '+name||chars(sign)!==raised||sign.length!==1||!glyphs[0].isSpace||
    !flat(tail)||!flat(sup)||!near(tail[0],main.transform[0],.02)||!near(tail[4],mark.box[2],.25)||
    !near(tail[5],baseline)||sup[0]>=tail[0]*.85||!(sup[5]-baseline>2&&sup[5]-baseline<tail[0]*.7)||
    !Number.isFinite(p)||Math.abs(p)>.003||!Number.isFinite(w)||Math.abs(w)>.004||
    glyphs.some(g=>typeof g==='number'?!Number.isFinite(g)||Math.abs(g)>45:!Number.isFinite(g.width)||g.width<=0))return null;
 const signs=items.filter(k=>k.str?.trim()===raised&&k.fontName===main.fontName&&near(k.transform?.[4],sup[4])&&near(k.transform?.[5],sup[5])&&near(k.transform?.[0],sup[0],.02));
 if(signs.length!==1)return null;
 const advance=chunk=>chunk.reduce((n,g)=>n+(typeof g==='number'?-g/1000:g.width/1000+p+(g.isSpace?w:0)),0)*tail[0];
 const left=tail[4]+advance([glyphs[0]])*.56;
 const right=signs[0].transform[4]+signs[0].width+.55;
 if(!near(tail[4]+advance(glyphs),sup[4],.6)||!near(main.transform[4]+main.width,sup[4],.55)||
    left<mark.box[2]+1.1||right-left<34||right-left>80||right>box.x+box.w+.85)return null;
 const bodyTop=baseline+tail[0]*.91;
 const rect=[left,baseline-tail[0]*.21,right,Math.max(bodyTop,sup[5]+sup[0]*.91+.2)];
 if(items.some(r=>{
   if(r===main||r===signs[0]||!r.str?.trim())return false;
   const [x,y]=r.transform.slice(4),h=r.height;
   return Math.min(rect[2],x+r.width+.15)>Math.max(rect[0],x-.15)&&
    Math.min(rect[3],y+h)>Math.max(rect[1],y-h*.22);
 }))return null;
 return {rect,bodyRight:right-.65,paint:'研磨頭',code,baseline,operators:[i+6,i+10],legacyTip:true};
}

// The two blue prefix rules are independently owned. The black suffixes,
// count, grade and vendor stay native. Exactly two disjoint black text
// crops may be considered: the connective after the first suffix and the
// product name after the second suffix/grade/vendor. Whole-row recolor
// would change the original evidence, including the alternatives.
export function pdfNativeLegacyAlternatePad(operators,ops,marks,box,source,translation,font){
 const row=source.match(/^\u0083\s*(\([1-9]\d{0,3}\)) ([A-Z]{1,8}\d[A-Z\d]{0,15})(-\d{1,3}) or ([A-Z]{1,8}\d[A-Z\d]{0,15})(-\d{1,3}) (\d{2,4} Grit) (UltraSOLV)(®) (ScrubPAD)$/u);
 if(!row||translation!==readLegacyCountedBomRow(source)||font?.vertical!==false||font?.isType3Font!==false||
    ![.001,0,0,.001,0,0].every((v,i)=>font?.fontMatrix?.[i]===v)||row[2]===row[4])return null;
 const [,count,first,firstSuffix,second,secondSuffix,grit,brand,registered,role]=row;
 const near=(a,b,t=.15)=>Math.abs(a-b)<=t;
 const {fnArray,argsArray}=operators,base=box.y;
 function rowPrefix(code){
  const present=marks.filter(m=>m.boundSku?.code===code&&near(m.boundSku.baseY,base)&&Number.isInteger(m.pathIndex));
  if(present.length!==1)return null;
  const mark=present[0],i=mark.pathIndex;
  const run=['showText','endText','constructPath','beginText','setTextMatrix','setFillRGBColor','setCharSpacing','setWordSpacing','showText'];
  if(!run.every((v,k)=>fnArray[i-2+k]===ops[v])||argsArray[i+3]?.[0]!=='#000000'||chars(argsArray[i-2]?.[0])!==code)return null;
  const transform=argsArray[i+2]?.[0],seq=argsArray[i+6]?.[0],gaps=[argsArray[i+4]?.[0],argsArray[i+5]?.[0]];
  if(!flat(transform)||!near(transform[5],base)||!near(transform[4],mark.box[2],.25)||!valid(seq,gaps))return null;
  return {mark,i,transform,seq,gaps};
 }
 const chars=g=>g?.map?.(x=>typeof x==='number'?'':x.unicode).join('');
 const flat=m=>m?.length===6&&m[0]===m[3]&&m[0]>0&&m[1]===0&&m[2]===0&&[...m].every(Number.isFinite);
 const valid=(g,[c,w])=>Array.isArray(g)&&g.length>0&&g.length<90&&[c,w].every(x=>Number.isFinite(x)&&Math.abs(x)<.005)&&
   g.every(k=>typeof k==='number'?Number.isFinite(k)&&Math.abs(k)<=45:Number.isFinite(k.width)&&k.width>0);
 const advance=(a,m,[c,w])=>a.reduce((s,g)=>s+(typeof g==='number'?-g/1000:g.width/1000+c+(g.isSpace?w:0)),0)*m[0];
 const a=rowPrefix(first),b=rowPrefix(second);
 if(!a||!b||a.i>=b.i||a.mark.ink!==b.mark.ink||!near(a.transform[0],b.transform[0],.02)||
    chars(b.seq).replace(/\s+/gu,' ')!==secondSuffix+' '+grit+' '+brand)return null;
 const printA=chars(a.seq),space=printA.slice(firstSuffix.length).match(/^( {1,3})or( {1,3})$/u);
 if(!printA.startsWith(firstSuffix)||!space||a.seq.some(g=>typeof g==='number')||
    !near(a.transform[4]+advance(a.seq,a.transform,a.gaps),b.mark.box[0],.5))return null;
 const sep=firstSuffix.length+space[1].length,end=sep+2;
 const orStart=a.transform[4]+advance(a.seq.slice(0,sep),a.transform,a.gaps);
 const orEnd=a.transform[4]+advance(a.seq.slice(0,end),a.transform,a.gaps);
 const gapBefore=advance(a.seq.slice(sep-1,sep),a.transform,a.gaps);
 const gapAfter=advance(a.seq.slice(end,end+1),a.transform,a.gaps);
 const left=orStart-gapBefore*.55,right=orEnd+gapAfter*.6;
 if(left<=a.mark.box[2]+a.transform[0]*.95||right>b.mark.box[0]-.8||right-left<11||right-left>24)return null;
 const tailOrder=['setTextMatrix','setCharSpacing','setWordSpacing','showText','setTextMatrix','setCharSpacing','setWordSpacing','showText'];
 if(!tailOrder.every((v,k)=>fnArray[b.i+7+k]===ops[v]))return null;
 const sup=argsArray[b.i+7]?.[0],sign=argsArray[b.i+10]?.[0],text=argsArray[b.i+11]?.[0],body=argsArray[b.i+14]?.[0];
 const bodyGaps=[argsArray[b.i+12]?.[0],argsArray[b.i+13]?.[0]];
 if(!flat(sup)||!flat(text)||sup[0]>=text[0]*.85||!near(text[0],b.transform[0],.02)||!near(text[5],base)||
    chars(sign)?.trim()!==registered||chars(body)?.trim()!==role||!valid(body,bodyGaps)||
    !near(b.transform[4]+advance(b.seq,b.transform,b.gaps),sup[4],.6)||text[4]-sup[4]<7||text[4]-sup[4]>14)return null;
 const visibleBody=body.slice(0,role.length);
 if(chars(visibleBody)!==role||visibleBody.some(g=>typeof g==='number'))return null;
 const tailRight=text[4]+advance(visibleBody,text,bodyGaps)+.55;
 if(!near(tailRight,box.x+box.w,1.25)||text[4]<=b.mark.box[2]+90||tailRight-text[4]<38||tailRight-text[4]>75)return null;
 const low=base-text[0]*.22,high=base+text[0]*.92;
 return {code:first+firstSuffix+' 或 '+second+secondSuffix,baseline:base,tiles:[
  {rect:[left,low,right,high],bodyRight:right-.65,paint:'或',operators:[a.i+6]},
  {rect:[text[4]-.35,low,tailRight,high],bodyRight:tailRight-.65,paint:'研磨墊',operators:[b.i+14]},
 ],nativeAlternative:true};
}

function legacyInkMark(mark,box){
 const [l,b,r,t]=mark?.box??[];
 const ink=mark?.ink?.match(/^#([a-f0-9]{2})([a-f0-9]{2})([a-f0-9]{2})$/iu);
 const [red,green,blue]=ink?.slice(1).map(x=>parseInt(x,16))??[];
 return Number.isInteger(mark?.pathIndex)&&blue>red+48&&blue>green+20&&
   box.h>=9&&l>box.x+box.h&&r<box.x+box.w-6&&r-l>12&&t-b>0&&t-b<1.4&&
   b<=box.y-.7&&b>=box.y-box.h*.25&&t<box.y-.2;
}

export function hasNativeLegacySkuInk(marks,box,source){
 return !!readLegacyCountedBomRow(source)&&marks.some(m=>legacyInkMark(m,box));
}

// A complete old-font horizontal row has one measured blue print anchor,
// then black native SKU suffix/optional Grit/brand, then the product word.
// Leave the original count, SKU glyphs, underline, grade, brand and numeric
// package count in place; zero pixels in those bands may be recolored.
export function pdfNativeLegacyDescriptiveTail(operators,ops,marks,box,source,translation,font){
 const row=source.match(/^\u0083\s*(\([1-9]\d{0,3}\)) ([A-Z]{1,8}\d[A-Z\d]{0,15})(-\d{1,3})?(?: (\d{2,4} Grit))? (UltraSOLV)(®) (ScrubPAD|Sponge|Wipers)(?: \(([1-9]\d{0,3}) Wipers\))?$/u);
 if(!row||translation!==readLegacyCountedBomRow(source)||font?.vertical!==false||font?.isType3Font!==false||
    ![.001,0,0,.001,0,0].every((v,i)=>font?.fontMatrix?.[i]===v))return null;
 const [,,prefix,suffix='',grade='',brand,raised,label,count]=row;
 if((label==='ScrubPAD')!==Boolean(grade)||count&&label!=='Wipers')return null;
 const {fnArray,argsArray}=operators;
 const chars=g=>g?.map?.(x=>typeof x==='number'?'':x.unicode).join('');
 const flat=m=>m?.length===6&&m[0]===m[3]&&m[0]>0&&m[1]===0&&m[2]===0&&[...m].every(Number.isFinite);
 const near=(a,b,t=.15)=>Math.abs(a-b)<=t;
 const marksOnRow=marks.filter(m=>legacyInkMark(m,box));
 if(marksOnRow.length!==1)return null;
 const mark=marksOnRow[0],i=mark.pathIndex;
 if(chars(argsArray[i-2]?.[0])?.trim()!==prefix||fnArray[i-2]!==ops.showText||fnArray[i-1]!==ops.endText||fnArray[i+1]!==ops.beginText)return null;
 const short=['setFillRGBColor','setCharSpacing','setWordSpacing','setTextMatrix','showText',
   'setCharSpacing','setWordSpacing','setTextMatrix','showText','setCharSpacing','setWordSpacing','setTextMatrix','showText'];
 const newOrder=['setTextMatrix','setFillRGBColor','setCharSpacing','setWordSpacing','showText',
   'setTextMatrix','setCharSpacing','setWordSpacing','showText','setTextMatrix','setCharSpacing','setWordSpacing','showText'];
 const a=short.every((n,j)=>fnArray[i+2+j]===ops[n]),b=newOrder.every((n,j)=>fnArray[i+2+j]===ops[n]);
 if(a===b||argsArray[i+(a?2:3)]?.[0]!=='#000000')return null;
 const restart=argsArray[i+(a?5:2)]?.[0],sup=argsArray[i+(a?9:7)]?.[0],body=argsArray[i+(a?13:11)]?.[0];
 const before=argsArray[i+6]?.[0],reg=argsArray[i+10]?.[0],tail=argsArray[i+14]?.[0];
 const p=argsArray[i+(a?3:4)]?.[0],w=argsArray[i+(a?4:5)]?.[0],q=argsArray[i+(a?11:12)]?.[0],s=argsArray[i+(a?12:13)]?.[0];
 const valid=(g)=>Array.isArray(g)&&g.length>0&&g.length<80&&g.every(x=>typeof x==='number'?Number.isFinite(x)&&Math.abs(x)<45:Number.isFinite(x.width)&&x.width>0);
 const adv=(g,m,c,w)=>g.reduce((n,k)=>n+(typeof k==='number'?-k/1000:k.width/1000+c+(k.isSpace?w:0)),0)*m[0];
 if(!flat(restart)||!flat(sup)||!flat(body)||!near(restart[0],body[0],.02)||!near(restart[5],box.y)||!near(body[5],box.y)||
    !near(restart[4],mark.box[2],.25)||sup[0]>=body[0]*.85||sup[5]-body[5]<2||sup[5]-body[5]>body[0]*.7||
    ![p,w,q,s].every(k=>Number.isFinite(k)&&Math.abs(k)<.004)||!valid(before)||!valid(tail)||
    chars(before).trim().replace(/\s+/gu,' ')!==[suffix,grade,brand].filter(Boolean).join(' ')||
    chars(reg)?.trim()!==raised||!near(restart[4]+adv(before,restart,p,w),sup[4],.6)||body[4]-sup[4]<6.5||body[4]-sup[4]>12.5)return null;
 const expected=label+(count?' ('+count+' Wipers)':'');
 if(chars(tail).trim()!==expected||tail.some(k=>typeof k==='number'))return null;
 const tokens=tail.map(k=>k.unicode),lead=tokens.findIndex(t=>t!==' ');
 const wordEnd=lead+label.length;
 if(lead<0||tokens.slice(lead,wordEnd).join('')!==label)return null;
 const x=j=>body[4]+adv(tail.slice(0,j),body,q,s);
 const lo=box.y-body[0]*.22,hi=box.y+body[0]*.92;
 const start=x(lead)-(label==='Wipers' ? .92 : lead ? .50 : .40),stop=x(wordEnd)+(label==='Wipers' ? .80 : .55);
 if(start<sup[4]+5.5||stop-start<27||stop-start>58)return null;
 const tiles=[{rect:[start,lo,stop,hi],bodyRight:stop-.65,
   paint:label==='ScrubPAD'?'研磨墊':label==='Sponge'?'清潔海綿':'擦拭片',operators:[i+14]}];
 if(count){
  const last=tokens.join('').lastIndexOf(' Wipers)');
  if(last<wordEnd||tokens.slice(last+1,last+7).join('')!=='Wipers')return null;
  const from=x(last)+.75,end=x(last+7)+.38;
  if(from<=stop+12||end-from<26||end-from>45||x(last+8)>box.x+box.w+.75)return null;
  tiles.push({rect:[from,lo,end,hi],bodyRight:end-.65,paint:'片',operators:[i+14]});
 }else if(stop>box.x+box.w+.85)return null;
 return {tiles,code:prefix+suffix,baseline:box.y};
}

const nativeCountedSkuInkSources=new WeakSet();
// Exact counted BOM producer: one current native run contains a black count,
// a separately authored blue full SKU/underline, and a black brand restart.
// This is source/style attribution only, never source removal or paint.
export function prepareNativeCountedSkuInkSource({doc,section,unit,box,run,rawItems,list,ops,marks,edition,current=()=>false}={}){
 try{
  const page=section?.p,ordinal=section?.units?.indexOf(unit),source=unit?.orig,target=unit?.tr;
  if(typeof current!=='function'||current()!==true||doc?.fileDigest!==edition||doc.sections?.[page-1]!==section||!Number.isSafeInteger(ordinal)||ordinal<0||unit.text!==source||unit.boxes?.length!==1||unit.boxes[0]!==box||!Array.isArray(marks)||!Array.isArray(rawItems)||!list?.fnArray||list.fnArray.length>6000||!ops)return null;
  const m=source.match(/^([•●])\s*(\(\d{1,4}\))\s+([A-Z]{2,8}\d[A-Z0-9-]{0,20})\s+([A-Za-z][A-Za-z0-9-]{1,31})([®™])\s+[\p{L}][\p{L} -]{1,48}$/u);
  if(!m||typeof target!=='string')return null;
  const [,bullet,count,code,brand,mark]=m,normalize=x=>x.trim().replace(/\s+/gu,' '),runText=count+' '+code+' '+brand;
  const lines=section.units.map(u=>u.orig),linesSeal=JSON.stringify(lines);
  if(lines.filter(s=>normalize(s)===normalize(source)).length!==1||readApprovedDomainRelation(source,lines,{documentDigest:edition,sourcePage:page})!==target||!target.startsWith(bullet+' '+count+' '+code+' '+brand+mark+' ')||target.split(code).length!==2||source.split(code).length!==2||normalize(run.text)!==runText||run.bold!==false||run.italic!==false)return null;
  const owner=nativeItemOwnershipForDocument(doc,page)?.rows[ordinal];
  if(owner?.role!=='native-extraction-source-items-only'||!nativeSingleLineRawSourceMatches(doc,page,ordinal,rawItems))return null;
  const itemIndices=owner.indices.filter(i=>{const x=rawItems[i];return x?.str===run.text&&x.transform?.[4]===run.x&&x.transform?.[5]===run.y&&x.width===run.w;});
  if(itemIndices.length!==1)return null;
  const itemIndex=itemIndices[0],item=[rawItems[itemIndex]];
  const choices=marks.filter(z=>z.provenCombined===true&&z.code===code&&z.mark?.boundSku?.code===code&&Number.isSafeInteger(z.mark.pathIndex));
  if(choices.length!==1)return null;
  const candidate=choices[0],p=candidate.mark.pathIndex,actual=pdfVectorMarks(list,ops).filter(q=>q.pathIndex===p&&q.boundSku?.code===code);
  if(actual.length!==1||actual[0].ink!==candidate.mark.ink||JSON.stringify(actual[0].box)!==JSON.stringify(candidate.mark.box)||actual[0].boundSku.baseY!==candidate.mark.boundSku.baseY)return null;
  const [left,,right]=actual[0].box,near=(a,b,d=.16)=>Number.isFinite(a)&&Number.isFinite(b)&&Math.abs(a-b)<=d;
  if(!near(candidate.baseY,box.y)||!near(actual[0].boundSku.baseY,box.y)||left<run.x+3||right<=left+4||right>run.x+run.w-4)return null;
  const f=list.fnArray,a=list.argsArray,at=(i,k)=>f[i]===ops[k],exact=(start,seq)=>seq.every((k,j)=>at(start+j,k));
  if(!exact(p-6,['showText','setFillRGBColor','setLeadingMoveText','setCharSpacing','showText','endText','constructPath','beginText','setTextMatrix','setFillRGBColor','setCharSpacing']))return null;
  const tailOp=p+(at(p+5,'setWordSpacing')?6:5);
  const glyph=i=>{const g=a[i]?.[0];return at(i,'showText')&&Array.isArray(g)&&g.length>0&&g.length<=256&&g.every(x=>typeof x==='number'&&Number.isFinite(x)||x&&typeof x.unicode==='string')?g.map(x=>typeof x==='number'?'':x.unicode).join(''):null;};
  if(glyph(p-6)?.trim()!==count||glyph(p-2)!==code||glyph(tailOp)?.trim()!==brand||a[p-5]?.[0]!==actual[0].ink||a[p+3]?.[0]!=='#000000')return null;
  const ids=[p-6,p-2,tailOp],styles=ids.map(i=>sourceInkFont(list,[i],ops));
  if(styles.some(z=>!z||z.font!==item[0].fontName)||styles[0].ink!=='#000000'||styles[1].ink!==actual[0].ink||styles[2].ink!=='#000000')return null;
  const matrices=ids.map(i=>nativeLineMatrix(f,a,ops,i,true)?.matrix);
  if(matrices.some(q=>!q||q[1]!==0||q[2]!==0||!near(q[5],box.y)||q[0]<=0||q[3]<=0)||!near(matrices[0][4],run.x)||!near(matrices[1][4],left)||!near(matrices[2][4],right))return null;
  const revision=renderUnitRevision(unit),runSeal=JSON.stringify([run.text,run.x,run.y,run.w,run.bold,run.italic]),font=item[0].fontName,operatorSeal=()=>JSON.stringify([f.slice(p-6,tailOp+1),a.slice(p-6,tailOp+1)]),opSeal=operatorSeal(),seal=JSON.stringify([p,actual[0].box,actual[0].ink,actual[0].boundSku]),markSeal=JSON.stringify([candidate.code,candidate.baseY,candidate.provenCombined,candidate.mark.pathIndex,candidate.mark.box,candidate.mark.ink,candidate.mark.boundSku]);
  let live=true;const still=()=>{try{
   if(!live||current()!==true||doc.fileDigest!==edition||doc.sections[page-1]!==section||section.units[ordinal]!==unit||unit.orig!==source||unit.text!==source||unit.tr!==target||unit.boxes.length!==1||unit.boxes[0]!==box||renderUnitRevision(unit)!==revision||JSON.stringify(section.units.map(u=>u.orig))!==linesSeal||JSON.stringify([run.text,run.x,run.y,run.w,run.bold,run.italic])!==runSeal||rawItems[itemIndex]!==item[0]||item[0].fontName!==font||list.fnArray!==f||list.argsArray!==a||operatorSeal()!==opSeal||!nativeSingleLineRawSourceMatches(doc,page,ordinal,rawItems)||JSON.stringify([candidate.code,candidate.baseY,candidate.provenCombined,candidate.mark.pathIndex,candidate.mark.box,candidate.mark.ink,candidate.mark.boundSku])!==markSeal)return live=false;
   const nextMarks=pdfVectorMarks(list,ops).filter(q=>q.pathIndex===p&&q.boundSku?.code===code),q=nextMarks[0];
   return live=nextMarks.length===1&&JSON.stringify([p,q.box,q.ink,q.boundSku])===seal&&ids.every((i,k)=>{const z=sourceInkFont(list,[i],ops),mx=nativeLineMatrix(f,a,ops,i,true)?.matrix;return z?.font===styles[k].font&&z?.ink===styles[k].ink&&JSON.stringify(mx)===JSON.stringify(matrices[k]);});
  }catch{return live=false;}};
  if(!still())return null;
  const proof=Object.freeze({code,prefix:count,tail:brand,left,right,ink:actual[0].ink,runText:run.text,runX:run.x,runY:run.y,runW:run.w,sourceSHA:owner.sourceSHA,geometrySHA:owner.geometrySHA,sourceOnly:true,paintAuthority:false,current:still,matchesMark:m=>m===candidate&&still()});nativeCountedSkuInkSources.add(proof);return proof;
 }catch{return null;}
}

// Actual source crop samples are still mandatory. The exact authored color
// must also agree with the observed local foreground, not a dominant hue.
export function nativeCountedSkuInkRuns(proof,run,sampled){
 try{
  if(!nativeCountedSkuInkSources.has(proof)||!proof.current()||run.text!==proof.runText||run.x!==proof.runX||run.y!==proof.runY||run.w!==proof.runW||run.bold!==false||run.italic!==false||!Array.isArray(sampled)||sampled.length!==3)return null;
  const code=proof.ink.slice(1).match(/../gu).map(v=>parseInt(v,16)),expected=['rgb(0, 0, 0)','rgb('+code.join(', ')+')','rgb(0, 0, 0)'];
  if(sampled.some((s,i)=>s!==expected[i])||!proof.current())return null;
  return [proof.prefix,proof.code,proof.tail].map((text,i)=>({...run,text,ink:expected[i]}));
 }catch{return null;}
}
