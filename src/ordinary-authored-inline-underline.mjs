import {boundedSourceSHA256 as sha} from './bounded-source-sha.mjs';
import {quantizedOrdinaryAuthoredInk} from './ordinary-selected-source-delta.mjs';
import {pdfVectorMarks} from './pdf-style.mjs';
import {readAcceptedPageAssociation} from './reviewed-accepted-page-associations.mjs';
import {bindOrdinaryPreviewDisplayShows,recoveredNativeDisplayCropTaskFinished,currentRecordedOrdinarySelectedShowRanges} from './native-recovered-display-binding.mjs';
import {bindAdaptiveRecoveredAlphaPaintFilter} from './pdf-native-display-replacement.mjs';
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b),rect=q=>Array.isArray(q)&&q.length===4&&q.every(Number.isFinite)&&q[0]<q[2]&&q[1]<q[3],overlap=(a,b)=>a[0]<b[2]&&b[0]<a[2]&&a[1]<b[3]&&b[1]<a[3];
const issuedOrdinaryUnderlineBindings=new WeakSet();
const warningEdition='59d42b5af1b75860e635233d988bef6182cba92b07302a07b9a68f3d7009244a';
const literalSpans=(s,code)=>{if(typeof s!=='string')return [];const hits=[...s.matchAll(/(?<![A-Za-z0-9-])[A-Z][A-Z0-9-]*\d[A-Z0-9-]*(?![A-Za-z0-9-])/gu)].filter(m=>m[0]===code||m[0].startsWith(code+'-'));return hits;};
// A repeated immutable identifier can own multiple independently proved
// source marks only when every occurrence exists unchanged in source/target.
function literalMarkOccurrences(source,target,marks){
 const byCode=new Map(),byMark=new Map();
 for(const m of marks){const code=sku(m)?.code;if(code){if(!byCode.has(code))byCode.set(code,[]);byCode.get(code).push(m);}}
 for(const [code,rows] of byCode){
  const from=literalSpans(source,code),to=literalSpans(target,code);
  if(!from.length||from.length!==to.length||rows.length!==from.length||from.some((q,i)=>q[0]!==to[i][0]))continue;
  if(rows.length>1){
   if(from.some(q=>q[0]!==from[0][0])||rows.some(m=>!Number.isSafeInteger(m.ordinarySkuShow?.show??m.pathIndex-2)))continue;
   rows.sort((a,b)=>(a.ordinarySkuShow?.show??a.pathIndex-2)-(b.ordinarySkuShow?.show??b.pathIndex-2));
   if(new Set(rows.map(m=>m.ordinarySkuShow?.show??m.pathIndex-2)).size!==rows.length)continue;
  }
  rows.forEach((m,i)=>byMark.set(m,{from:from[i],to:to[i]}));
 }
 return byMark;
}
const sku=m=>m.boundSku??m.ordinarySkuShow;
const warning=(edition,page,source,target)=>edition===warningEdition&&page===10&&source==='!!!! IMPORTANT !!!!'&&readAcceptedPageAssociation({edition,page,kind:'body',source})?.translation===target;
// Exact reviewed semantic source marks. Source/target hashes, selected
// real path/glyph identities and flat authored backing are source evidence
// only; the actual omission/host and natural target paint still prove ink.
const semanticAuthoredScopes=Object.freeze([{"id":"foamtec-17","edition":"da6e0490784f56777ec6ae6275dee72acaa074d0554eeaffaf82fa67a25bb680","page":4,"ordinal":21,"sourceSHA":"1ad56e4a7da4d4f9fd252afae5fe0f276c03289cba45b89993494244a38a855e","targetSHA":"71409f15a5ec423bdea06a4b1c1647f25ce3a279f3f2b21c4984837f9fec0513","marks":[{"index":790,"show":787,"showSHA":"484b6d989cea7812d2b756ec2fdd8dedc32b2a2e3c94800e713cce9c38262964","sourcePart":"HT4790","targetSpan":"HT4790","group":"790","box":[268.9800109863281,121.08000183105469,310.260009765625,121.86000061035156],"ink":"#0070c0"},{"index":807,"show":804,"showSHA":"a70508a1996686b50547e292142ec587d83b678897fe7291800c7cb0cb2a99c8","sourcePart":"HT4794 Wiper","targetSpan":"HT4794 \u64e6\u62ed\u7247","group":"807","box":[328.6199951171875,121.08000183105469,404.5199890136719,121.86000061035156],"ink":"#0070c0"}],"backdrop":"#ffffff","backgrounds":[]},{"id":"foamtec-03","edition":"7aa52f4996f7c78b6d61d3768cba3408fa5bb1f2b7af23d18c473ad967b6c451","page":8,"ordinal":4,"sourceSHA":"0e5d5b9b97e5310707a7a7208bb3cac5986d28657a1902fe7d780b7569e7b659","targetSHA":"82c26a8c8d1fa445c8f44bb4b97924de730fe992ba207d2c6ebf967697b90120","marks":[{"index":80,"show":77,"showSHA":"d7bdf2251ffd45813a715ccb7041eb588b9eda6b8ebd83cecdedaf1ac3f5745a","sourcePart":"IMPORTANT NOTE","targetSpan":"\u91cd\u8981\u63d0\u793a","group":"80","box":[238.55999755859375,632.4000244140625,368.2799987792969,633.780029296875],"ink":"#0070c0"}],"backdrop":"#ffffff","backgrounds":[]},{"id":"foamtec-03","edition":"7aa52f4996f7c78b6d61d3768cba3408fa5bb1f2b7af23d18c473ad967b6c451","page":8,"ordinal":6,"sourceSHA":"fccf1278cd1dd9d4caa11cb7666c6e420818c185d1dd66ba6fb1d4eb28dbb394","targetSHA":"17a32f80ff29ff528a5b30cc09960f368ebe8875ee0d7f5b6d3c2870f2858555","marks":[{"index":133,"show":130,"showSHA":"559e564939d122d77f8c57ea4169f95446e560d05c1039268bdf386556fe46fa","sourcePart":"PARTICLE DEFECTS","targetSpan":"\u7c92\u5b50\u7f3a\u9677","group":"133","box":[277.20001220703125,575.0399780273438,394.6199951171875,576.239990234375],"ink":"#0070c0"}],"backdrop":"#ffffff","backgrounds":[]},{"id":"foamtec-03","edition":"7aa52f4996f7c78b6d61d3768cba3408fa5bb1f2b7af23d18c473ad967b6c451","page":8,"ordinal":12,"sourceSHA":"9e6fb1e0590da6e6cf3782df5db34425867aa41c887e9a06ffa87ca779820ca4","targetSHA":"17d6e226db4c3614afe110ce4b762497201dc5f31330fa3ba0a75d4e7f339217","marks":[{"index":449,"show":446,"showSHA":"8ed7973d7a5b84109aec66357c6ab7b9ee1d6098a75d1644f1f9133150ce2ff3","sourcePart":"KEY STEP","targetSpan":"\u95dc\u9375\u6b65\u9a5f","group":"449","box":[299.3399963378906,252.24000549316406,365.4599914550781,253.5],"ink":"#000000"},{"index":464,"show":461,"showSHA":"0c8c7a669f3b316f9e4c4dbadac71171b886c009e1ebdee54cb85332aa407730","sourcePart":"DEFECT","targetSpan":"\u6e1b\u5c11\u7f3a\u9677","group":"defect","box":[387.8999938964844,252.24000549316406,437.94000244140625,253.5],"ink":"#0070c0"},{"index":475,"show":472,"showSHA":"827af25e3f1f39e940cdf9567d8a6fd9adf9b5d0bc3c18ca9e374a445e054411","sourcePart":"REDUCTION","targetSpan":"\u6e1b\u5c11\u7f3a\u9677","group":"defect","box":[152.94000244140625,236.52000427246094,232.8000030517578,237.77999877929688],"ink":"#0070c0"},{"index":494,"show":491,"showSHA":"2cbf254426791cf73671d89a7268e9a46e300e01ef5d9b27e8028ab91294104e","sourcePart":"IMPROVED TOOL RECOVERY","targetSpan":"\u6539\u5584\u5fa9\u6a5f","group":"494","box":[264.6600036621094,236.52000427246094,451.32000732421875,237.77999877929688],"ink":"#0070c0"}],"backdrop":"#ffff00","backgrounds":[{"index":419,"box":[126.66000366210938,229.8000030517578,477.6600036621094,271.67999267578125],"ink":"#ffff00"},{"index":422,"box":[133.0800018310547,251.63999938964844,471.17999267578125,267.3599853515625],"ink":"#ffff00"},{"index":466,"box":[133.0800018310547,234.17999267578125,471.17999267578125,251.63999938964844],"ink":"#ffff00"}]},{"id":"foamtec-29","edition":"91eb5db343ef5edb6a86c3f819850d2d954cc346af6355730a68e53f92c68cb4","page":6,"ordinal":13,"sourceSHA":"d7bdf2251ffd45813a715ccb7041eb588b9eda6b8ebd83cecdedaf1ac3f5745a","targetSHA":"09fe2c62fb9aecef131583c89797c0b5b37e0c790c71a94c9ae2a1ec43521407","marks":[{"index":262,"show":260,"showSHA":"d7bdf2251ffd45813a715ccb7041eb588b9eda6b8ebd83cecdedaf1ac3f5745a","sourcePart":"IMPORTANT NOTE","targetSpan":"\u91cd\u8981\u63d0\u793a","group":"262","box":[238.86000061035156,424.5,368.5799865722656,425.8800048828125],"ink":"#0070c0"}],"backdrop":"#ffffff","backgrounds":[]},{"id":"foamtec-29","edition":"91eb5db343ef5edb6a86c3f819850d2d954cc346af6355730a68e53f92c68cb4","page":6,"ordinal":15,"sourceSHA":"6e38a75479db58e2b208b245be3de80de44f6b745d8ea9332d942022145dfce7","targetSHA":"80d28474e5653c51a84d6239141d90b59c18737f24350f1a5a77e0e4518ed799","marks":[{"index":304,"show":302,"showSHA":"eb0677d6762d3cd42dab563f06eaed81adec28d339cb8ed737c7a3478443507d","sourcePart":"PARTICLE DEFECTS","targetSpan":"\u7c92\u5b50\u7f3a\u9677","group":"304","box":[397.3800048828125,383.1600036621094,514.8599853515625,384.3599853515625],"ink":"#0070c0"}],"backdrop":"#ffffff","backgrounds":[]},{"id":"foamtec-29","edition":"91eb5db343ef5edb6a86c3f819850d2d954cc346af6355730a68e53f92c68cb4","page":6,"ordinal":22,"sourceSHA":"9e6fb1e0590da6e6cf3782df5db34425867aa41c887e9a06ffa87ca779820ca4","targetSHA":"17d6e226db4c3614afe110ce4b762497201dc5f31330fa3ba0a75d4e7f339217","marks":[{"index":560,"show":558,"showSHA":"87a076dda9f59a91b79a8045c15d5523c58b007513f494f024b13d1870bb3e22","sourcePart":"KEY STEP","targetSpan":"\u95dc\u9375\u6b65\u9a5f","group":"560","box":[292.0199890136719,91.5,354.29998779296875,92.76000213623047],"ink":"#000000"},{"index":570,"show":568,"showSHA":"0c8c7a669f3b316f9e4c4dbadac71171b886c009e1ebdee54cb85332aa407730","sourcePart":"DEFECT","targetSpan":"\u6e1b\u5c11\u7f3a\u9677","group":"defect","box":[380.5799865722656,91.5,430.55999755859375,92.76000213623047],"ink":"#0070c0"},{"index":579,"show":577,"showSHA":"827af25e3f1f39e940cdf9567d8a6fd9adf9b5d0bc3c18ca9e374a445e054411","sourcePart":"REDUCTION","targetSpan":"\u6e1b\u5c11\u7f3a\u9677","group":"defect","box":[144.47999572753906,75.72000122070312,224.33999633789062,76.9800033569336],"ink":"#0070c0"},{"index":592,"show":590,"showSHA":"2cbf254426791cf73671d89a7268e9a46e300e01ef5d9b27e8028ab91294104e","sourcePart":"IMPROVED TOOL RECOVERY","targetSpan":"\u6539\u5584\u5fa9\u6a5f","group":"592","box":[256.260009765625,75.72000122070312,442.8599853515625,76.9800033569336],"ink":"#0070c0"}],"backdrop":"#ffff00","backgrounds":[{"index":541,"box":[131.63999938964844,66.36000061035156,455.6400146484375,111.36000061035156],"ink":"#ffff00"},{"index":545,"box":[156.72000122070312,90.9000015258789,380.5799865722656,106.62000274658203],"ink":"#ffff00"},{"index":572,"box":[224.33999633789062,75.18000030517578,256.260009765625,90.9000015258789],"ink":"#ffff00"}]},{"id":"tel-rie-pc","edition":"288d7fb5a12303647d36b8100f719010ce415eb258279bc975275d7723ef76b3","page":7,"ordinal":12,"sourceSHA":"9e6fb1e0590da6e6cf3782df5db34425867aa41c887e9a06ffa87ca779820ca4","targetSHA":"17d6e226db4c3614afe110ce4b762497201dc5f31330fa3ba0a75d4e7f339217","marks":[{"index":531,"show":529,"showSHA":"87a076dda9f59a91b79a8045c15d5523c58b007513f494f024b13d1870bb3e22","sourcePart":"KEY STEP","targetSpan":"\u95dc\u9375\u6b65\u9a5f","group":"531","box":[292.739990234375,399.6000061035156,355.0199890136719,400.8599853515625],"ink":"#000000"},{"index":541,"show":539,"showSHA":"0c8c7a669f3b316f9e4c4dbadac71171b886c009e1ebdee54cb85332aa407730","sourcePart":"DEFECT","targetSpan":"\u6e1b\u5c11\u7f3a\u9677","group":"defect","box":[381.29998779296875,399.6000061035156,431.2799987792969,400.8599853515625],"ink":"#0070c0"},{"index":550,"show":548,"showSHA":"827af25e3f1f39e940cdf9567d8a6fd9adf9b5d0bc3c18ca9e374a445e054411","sourcePart":"REDUCTION","targetSpan":"\u6e1b\u5c11\u7f3a\u9677","group":"defect","box":[145.1999969482422,383.82000732421875,225.05999755859375,385.0799865722656],"ink":"#0070c0"},{"index":563,"show":561,"showSHA":"2cbf254426791cf73671d89a7268e9a46e300e01ef5d9b27e8028ab91294104e","sourcePart":"IMPROVED TOOL RECOVERY","targetSpan":"\u6539\u5584\u5fa9\u6a5f","group":"563","box":[256.9800109863281,383.82000732421875,443.5799865722656,385.0799865722656],"ink":"#0070c0"}],"backdrop":"#ffff00","backgrounds":[{"index":513,"box":[132.36000061035156,374.4599914550781,456.3599853515625,419.4599914550781],"ink":"#ffff00"},{"index":516,"box":[157.44000244140625,399,381.29998779296875,414.7200012207031],"ink":"#ffff00"},{"index":543,"box":[225.05999755859375,383.2799987792969,256.9800109863281,399],"ink":"#ffff00"}]}].map(Object.freeze));
function currentSemanticAuthoredScope({edition,page,source,target,marks}){
 try{
  const q=semanticAuthoredScopes.find(v=>v.edition===edition&&v.page===page&&v.sourceSHA===sha(source)&&v.targetSHA===sha(target));if(!q||!Array.isArray(marks))return null;
  const exact=r=>marks.filter(m=>m.pathIndex===r.index&&m.ink===r.ink&&same(m.box,r.box)).length===1;
  return q.marks.every(exact)&&q.backgrounds.every(exact)?q:null;
 }catch{return null;}
}
// Routing only: a geometric candidate is never itself authority to erase.
export function ordinaryAuthoredUnderlineCandidate({edition,page,source,target,boxes,marks}={}){
 try{if(currentSemanticAuthoredScope({edition,page,source,target,marks}))return true;
 const scoped=marks.filter(m=>rect(m.box)&&boxes.some(b=>m.box[0]<b.x+b.w&&m.box[2]>b.x&&m.box[1]<b.y&&m.box[3]>b.y-b.h));
 return literalMarkOccurrences(source,target,scoped).size>0||scoped.some(m=>warning(edition,page,source,target)&&m.ink==='#000000');}
 catch{return false;}
}
// Reserve the exact current source/target owner's authored route before
// competing ordinary visual carriers. This is routing only: an independently
// verified source omission and actual target-mark placement are still
// required, and no stale/foreign caller may use it to authorize paint.
export function ordinaryAuthoredInlineRouteOwners({ordinary,edition,section,readings,marks,current}={}){
 try{
  const rows=new Map();
  if(ordinary!==true||current?.()!==true||!section?.units||!Array.isArray(readings)||!Array.isArray(marks))return Object.freeze({owns:()=>false,sourceOnly:true,paintAuthority:false});
  for(const r of readings){
   if(!Number.isSafeInteger(r.ordinal)||section.units[r.ordinal]!==r.unit||r.unit.orig!==r.source||r.unit.tr!==r.target||r.current?.()!==true||!ordinaryAuthoredUnderlineCandidate({edition,page:section.p,source:r.source,target:r.target,boxes:r.unit.boxes,marks}))continue;
   if(rows.has(r.ordinal))return Object.freeze({owns:()=>false,sourceOnly:true,paintAuthority:false});
   rows.set(r.ordinal,r);
  }
  return Object.freeze({owns:i=>{try{const r=rows.get(i);return !!r&&current()===true&&section.units[i]===r.unit&&r.unit.orig===r.source&&r.unit.tr===r.target&&r.current()===true;}catch{return false;}},sourceOnly:true,paintAuthority:false});
 }catch{return Object.freeze({owns:()=>false,sourceOnly:true,paintAuthority:false});}
}
// Exact filled rectangle immediately following selected authored SHOW, with
// an unchanged literal (including source-proven prefix), or an independently
// approved exact semantic warning span. Never claim a native link annotation.
export function bindOrdinaryAuthoredUnderline({edition,page,source,target,list,OPS,trace,selected,roles,annotations=[]}={}){
 try{
  const result=[],sourceMarks=pdfVectorMarks(list,OPS),semanticScope=currentSemanticAuthoredScope({edition,page,source,target,marks:sourceMarks}),literalOwners=literalMarkOccurrences(source,target,sourceMarks.filter(m=>selected.includes(m.ordinarySkuShow?.show??m.pathIndex-2)));
  for(const m of sourceMarks){
   const semantic=semanticScope?.marks.find(v=>v.index===m.pathIndex);
   const show=semantic?.show??m.ordinarySkuShow?.show??m.pathIndex-2,r=trace.find(x=>x.i===show),role=roles.find(x=>x.index===show),code=sku(m)?.code,{from,to}=literalOwners.get(m)??{};
   const isWarning=warning(edition,page,source,target)&&m.ink==='#000000'&&r?.text==='!!!! IMPORTANT'&&same(m.box,[260.2799987792969,424.79998779296875,347.2200012207031,426.17999267578125]);
   if(!selected.includes(show)||!(from&&to&&from[0]===to[0]||isWarning||semantic))continue;
   const a=list.argsArray[m.pathIndex],glyphs=list.argsArray[show]?.[0],path=a?.[1]?.[0],box=m.box;
   const printedTail=!semantic&&m.ordinarySkuShow?.printedTail;
   if(printedTail){
    const tailShow=m.ordinarySkuShow.tailShow,tail=trace.find(v=>v.i===tailShow),tailRaw=list.argsArray[tailShow]?.[0]?.filter(g=>typeof g!=='number').map(g=>g.unicode).join('');
    if(!selected.includes(tailShow)||list.fnArray[tailShow]!==OPS.showText||!tail?.eligible||tail.text!==tailRaw||!tail.text.startsWith(printedTail)||from?.[0]!==code+printedTail||to?.[0]!==code+printedTail)return null;
   }
   const suffix=!semantic&&m.ordinarySkuShow?.suffix===true;
   let selectedShowBox=r?.bounds;
   if(semantic){
    if(!r?.eligible||sha(r.text)!==semantic.showSHA||!r.text.includes(semantic.sourcePart)||!rect(r.bounds)||!r.text.trim()||box[0]>=r.bounds[2]||box[2]<=r.bounds[0])return null;
    selectedShowBox=[Math.max(box[0],r.bounds[0]),r.bounds[1],Math.min(box[2],r.bounds[2]),r.bounds[3]];
   }
   if(suffix){
    // Exact source glyph advances, not a substring guess or the full SHOW
    // rectangle: the actual trailing SKU must own both authored endpoints.
    const native=r?.glyphs,chosen=native?.slice(-code.length),prefix=native?.slice(0,-code.length);
    if(!Array.isArray(native)||!prefix?.length||native.map(g=>g.text).join('')!==r.text||chosen?.map(g=>g.text).join('')!==code||!r.text.endsWith(code)||!rect(r.bounds)||!chosen.every(g=>Number.isFinite(g.left)&&Number.isFinite(g.right)&&g.right>g.left)||!prefix.every(g=>Number.isFinite(g.left)&&Number.isFinite(g.right)&&g.right<=box[0]))return null;
    selectedShowBox=[chosen[0].left,r.bounds[1],chosen.at(-1).right,r.bounds[3]];
   }
   const gap=list.fnArray.slice(show+1,m.pathIndex),gapArgs=list.argsArray.slice(show+1,m.pathIndex);
   if(!same(gap,[OPS.endText])&&!same(gap,[OPS.endMarkedContent,OPS.endText]))return null;
   if(!r?.eligible||!role||role.ink!==m.ink||role.text!==r.text||role.italic||!rect(r.bounds)||list.fnArray[show]!==OPS.showText||list.fnArray[m.pathIndex]!==OPS.constructPath||a?.[0]!==OPS.fill||!same(Array.from(a[2]??[]),box)||!same(Array.from(path??[]),[0,box[0],box[1],1,box[2],box[1],1,box[2],box[3],1,box[0],box[3],4])||glyphs?.filter(g=>typeof g!=='number').map(g=>g.unicode).join('')!==r.text||!semantic&&!isWarning&&!suffix&&r.text!==code||annotations.some(v=>rect(v.rect)&&overlap(v.rect,box)))return null;
   const height=(r.bounds[3]-r.bounds[1])/1.1,baseline=r.bounds[1]+.22*height,offset=(baseline-box[3])/height,thickness=(box[3]-box[1])/height;
   if(!Number.isFinite(offset)||offset<=0||!Number.isFinite(thickness)||thickness<=0||!semantic&&!isWarning&&(m.boundSku?Math.abs(m.boundSku.baseY-baseline)>box[3]-box[1]:!m.ordinarySkuShow||m.ordinarySkuShow.show!==show||box[1]<r.bounds[1]||box[3]>=baseline||Math.abs(box[0]-selectedShowBox[0])>box[3]-box[1]||Math.abs(box[2]-selectedShowBox[2])>box[3]-box[1]))return null;
   const span=semantic?.targetSpan??(isWarning?'重要':code),start=semantic||isWarning?target.indexOf(span):to.index,end=start+span.length;
   if(start<0||semantic&&(target.lastIndexOf(span)!==start||box[1]<r.bounds[1]||box[3]>=baseline)||result.some(x=>x.style.start<end&&start<x.style.end&&!(semantic&&x.semanticGroup===semantic.group&&x.style.start===start&&x.style.end===end&&x.style.ink===role.ink)))return null;
   const binding=Object.freeze({show,index:m.pathIndex,sourceBox:Object.freeze(box.slice()),sourceShowBox:Object.freeze(selectedShowBox.slice()),sourceArgs:JSON.stringify(a),sourceGap:Object.freeze(gap.slice()),sourceGapArgs:JSON.stringify(gapArgs),...(semantic?{semanticGroup:semantic.group,backdrop:semanticScope.backdrop,backgroundIndices:Object.freeze(semanticScope.backgrounds.map(r=>r.index))}:{}),style:Object.freeze({start,end,bold:role.bold,italic:false,ink:role.ink,underlineOffset:offset,underlineThickness:thickness}),sourceOnly:true,paintAuthority:false,saveAuthority:false});issuedOrdinaryUnderlineBindings.add(binding);result.push(binding);
  }
  if(semanticScope&&result.filter(v=>v.semanticGroup!==undefined).length!==semanticScope.marks.length||[...literalOwners.keys()].some(m=>!result.some(v=>v.index===m.pathIndex)))return null;
  return Object.freeze(result);
 }catch{return null;}
}
// The same source mark owner must survive a complete multi-member reading.
// Reuse the source-bound SHOW/shape/role proof, not an old painted line.
// The exact approved member semantic span must map unambiguously into the
// independently current whole target; the target may naturally reflow.
export function bindOrdinaryWholeAuthoredUnderlines({edition,page,source,target,list,OPS,trace,selected,roles,annotations=[],members=[]}={}){
 try{
  if(!Array.isArray(members)||typeof target!=='string'||!Array.isArray(selected))return null;
  const marks=pdfVectorMarks(list,OPS),out=bindOrdinaryAuthoredUnderline({edition,page,source,target,list,OPS,trace,selected,roles,annotations});
  if(!out)return null;
  const result=out.slice();
  for(const m of members){
   const scope=currentSemanticAuthoredScope({edition,page,source:m.source,target:m.target,marks});
   if(!scope)continue;
   const ids=scope.marks.map(r=>r.show);
   if(ids.some(i=>!selected.includes(i)))return null;
   const bound=bindOrdinaryAuthoredUnderline({edition,page,source:m.source,target:m.target,list,OPS,trace,selected:ids,roles,annotations});
   if(!bound?.length)return null;
   for(const q of bound){
    const span=m.target.slice(q.style.start,q.style.end),start=target.indexOf(span),end=start+span.length;
    if(!span||start<0||target.lastIndexOf(span)!==start)return null;
    const old=result.find(x=>x.index===q.index);
    if(old){if(old.style.start!==start||old.style.end!==end||old.style.ink!==q.style.ink)return null;continue;}
    if(result.some(x=>x.style.start<end&&start<x.style.end&&!(x.semanticGroup===q.semanticGroup&&q.semanticGroup!==undefined&&x.style.start===start&&x.style.end===end&&x.style.ink===q.style.ink)))return null;
    const remapped=Object.freeze({...q,style:Object.freeze({...q.style,start,end})});issuedOrdinaryUnderlineBindings.add(remapped);result.push(remapped);
   }
  }
  return Object.freeze(result);
 }catch{return null;}
}
export function bindOrdinaryAuthoredUnderlineDisplay(marks,sourceGroups,displayBinding,actual,OPS){
 try{const mapped=new Map(sourceGroups.flatMap((g,n)=>g.map((i,j)=>[i,displayBinding.groups[n][j]]))),out=new Set();
 for(const m of marks){const show=mapped.get(m.show),i=show+1+m.sourceGap.length;if(!Number.isSafeInteger(i)||out.has(i)||!same(actual.fnArray.slice(show+1,i),m.sourceGap)||JSON.stringify(actual.argsArray.slice(show+1,i))!==m.sourceGapArgs||actual.fnArray[i]!==OPS.constructPath||JSON.stringify(actual.argsArray[i])!==m.sourceArgs)return null;out.add(i);}return out;
 }catch{return null;}
}
export function ordinaryUnderlineTargetStyles(baseStyle,styles,marks,target){
 const edges=[...new Set([0,target.length,...styles.flatMap(s=>[s.start,s.end]),...marks.flatMap(m=>[m.style.start,m.style.end])])].sort((a,b)=>a-b),out=[];
 for(let i=1;i<edges.length;i++){const start=edges[i-1],end=edges[i],s=styles.find(v=>v.start<=start&&v.end>=end),m=marks.find(v=>v.style.start<=start&&v.style.end>=end);if(!s&&!m)continue;out.push(Object.freeze({...baseStyle,...s,...m?.style,start,end}));}
 return Object.freeze(out);
}


// A narrow following line must not truncate the proved preceding authored
// underline at the shared baseline fence. Extend only actual independently
// omitted, source-owned mark pixels outside nominal line supports. Each run
// is disjoint from original text supports, other source marks and neighbors.
export function extendOrdinaryAuthoredUnderlineDeltaSupports({supports,marks,project,mounted,original,clean,host,width:w,height:h,blocked=()=>false,retainedVector=()=>false,current}={}){
 try{
  const valid=q=>rect(q)&&q.every(Number.isSafeInteger)&&q[0]>=0&&q[1]>=0&&q[2]<=w&&q[3]<=h,inside=(q,x,y)=>q[0]<=x&&x<q[2]&&q[1]<=y&&y<q[3],color=(p,k)=>p.subarray(k,k+4),white=[255,255,255,255],eq=(a,b)=>a.length===b.length&&a.every((v,i)=>v===b[i]);
  if(current?.()!==true||!Number.isSafeInteger(w)||!Number.isSafeInteger(h)||w<=0||h<=0||![mounted,original,clean,host].every(p=>p instanceof Uint8ClampedArray&&p.length===w*h*4)||!Array.isArray(supports)||!supports.length||supports.some(q=>!valid(q))||!Array.isArray(marks)||!marks.length||marks.some(m=>!issuedOrdinaryUnderlineBindings.has(m))||typeof project!=='function')return null;
  const extra=[],cache=new Map();
  for(const m of marks){
   const paper=m.backdrop==='#ffff00'?[255,255,0,255]:white;const q=project(m.sourceBox),show=project(m.sourceShowBox),ink=m.style.ink.match(/^#([a-f0-9]{2})([a-f0-9]{2})([a-f0-9]{2})$/u)?.slice(1).map(v=>parseInt(v,16));if(!valid(q)||!ink)return null;
   for(let y=q[1];y<q[3];y++){
    let run=null;
    for(let x=q[0];x<q[2];x++){
     const k=(y*w+x)*4,delta=!eq(color(original,k),color(clean,k)),outside=!supports.some(b=>inside(b,x,y));
     if(delta&&outside){
      if(blocked(x,y)||retainedVector(x,y)||extra.some(b=>inside(b,x,y))||!eq(color(mounted,k),color(original,k))||!eq(color(host,k),color(original,k))||!eq(color(clean,k),paper)||!(quantizedOrdinaryAuthoredInk(color(original,k),color(clean,k),ink)||valid(show)&&inside(show,x,y)&&exactSameAuthoredShowAndMarkColor(color(original,k),ink,cache,paper)))return null;
      if(run===null)run=x;
     }else if(run!==null){extra.push(Object.freeze([run,y,x,y+1]));run=null;}
    }
    if(run!==null)extra.push(Object.freeze([run,y,q[2],y+1]));
   }
  }
  return current()===true?Object.freeze([...supports,...extra]):null;
 }catch{return null;}
}

// Render only the existing bounded no-text/source-mark planes with the
// same exact source owner and verified display binding. The private receipt
// is deliberately issued by this actual render path, not by a pixel caller.
const sharedAuthoredMarkPlanes=new WeakMap(),sharedAuthoredMarkVacancy=new WeakMap();
export function readOrdinarySharedAuthoredMarkVacancy(proof,{mounted,clean,host,width,height}={}){const p=sharedAuthoredMarkVacancy.get(proof);return p&&p.mounted===mounted&&p.clean===clean&&p.host===host&&p.width===width&&p.height===height&&p.current()?p.allows:null;}
export async function renderOrdinarySharedAuthoredMarkPlane({marks,page,list,OPS,groups,hashes,canvas,context:g,viewport,box,omitMark,preserveText=false,omitSelectedShows=false,current}={}){
 try{
  if(current?.()!==true||!Array.isArray(marks)||!marks.length||marks.some(m=>!issuedOrdinaryUnderlineBindings.has(m))||g?.canvas!==canvas||typeof omitMark!=='boolean'||typeof preserveText!=='boolean'||typeof omitSelectedShows!=='boolean'||omitSelectedShows&&(!omitMark||!preserveText))return null;
  const {L,T,R,B}=box;
  if(![L,T,R,B].every(Number.isSafeInteger)||canvas.width!==R-L||canvas.height!==B-T)return null;
  const markRefs=marks.slice(),groupStamp=JSON.stringify(groups),hashStamp=JSON.stringify(hashes),viewStamp=()=>JSON.stringify([viewport.width,viewport.height,viewport.scale,viewport.rotation,viewport.transform,viewport.viewBox]),view=viewStamp(),boxStamp=JSON.stringify(box);
  const exactRequest=()=>marks.length===markRefs.length&&markRefs.every((m,i)=>marks[i]===m)&&JSON.stringify(groups)===groupStamp&&JSON.stringify(hashes)===hashStamp&&viewStamp()===view&&JSON.stringify(box)===boxStamp;
  const textOps=new Set([OPS.showText,OPS.showSpacedText,OPS.nextLineShowText,OPS.nextLineSetSpacingShowText]);
  let binding=null,paths=null,alpha=null,valid=true,seen=new Set(),display=null;
  const filter=(i,actual)=>{
   display??=actual;
   if(!binding){binding=bindOrdinaryPreviewDisplayShows({sourceList:list,displayList:actual,ops:OPS,groups,hashes});paths=binding&&bindOrdinaryAuthoredUnderlineDisplay(marks,groups,binding,actual,OPS);alpha=omitSelectedShows&&binding?bindAdaptiveRecoveredAlphaPaintFilter(binding.groups.flat().sort((a,b)=>a-b),binding.count,OPS.showText,g):null;}
   if(!binding?.sameList(actual)||!paths||actual!==display||omitSelectedShows&&!alpha){valid=false;return false;}
   // Existing exact alpha filter preserves glyph advance/text state and
   // restores alpha before every following original operation. Never skip
   // selected SHOWs; that could shift otherwise retained foreign glyphs.
   if(omitSelectedShows&&!alpha.filter(i,actual)){valid=false;return false;}
   if(paths.has(i)){seen.add(i);return !omitMark;}
   return preserveText||!textOps.has(actual.fnArray[i]);
  };
  const task=page.render({canvas,viewport,transform:[1,0,0,1,-L,-T],background:'white',operationsFilter:filter});
  try{await task.promise;}finally{alpha?.restore();}
  const finished=()=>valid&&exactRequest()&&binding?.current()&&current()&&display&&seen.size===paths?.size&&paths.size===marks.length&&(!omitSelectedShows||alpha?.complete())&&recoveredNativeDisplayCropTaskFinished(task,page,canvas,viewport,filter,display,box);
  if(!finished())return null;
  const pixels=g.getImageData(0,0,canvas.width,canvas.height).data;
  if(!(pixels instanceof Uint8ClampedArray)||pixels.length!==canvas.width*canvas.height*4)return null;
  const sealed=pixels.slice(),live=()=>finished()&&sealed.every((v,i)=>v===pixels[i])&&g.getImageData(0,0,canvas.width,canvas.height).data.every((v,i)=>v===sealed[i]);
  sharedAuthoredMarkPlanes.set(pixels,{marks,page,list,OPS,groups,hashes,viewport,box:boxStamp,omitMark,preserveText,omitSelectedShows,current,live});
  return pixels;
 }catch{return null;}
}
function currentSharedAuthoredMarkPair(marks,noText,markFree,current){
 try{
  const a=sharedAuthoredMarkPlanes.get(noText),b=sharedAuthoredMarkPlanes.get(markFree);
  return !!a&&!!b&&a!==b&&a.omitMark===false&&b.omitMark===true&&!a.preserveText&&!b.preserveText&&!a.omitSelectedShows&&!b.omitSelectedShows&&a.marks===marks&&b.marks===marks&&a.current===current&&b.current===current&&['page','list','OPS','groups','hashes','viewport','box'].every(k=>a[k]===b[k])&&a.live()&&b.live()&&current()===true;
 }catch{return false;}
}

// Compare an independently rendered exact authored path omission retaining ALL
// text to its text-free counterpart. A nominal foreign text envelope may
// overlap the actual selected path, but no visible text may be removed there.
function currentSharedAuthoredMarkTextVacancy(marks,markFree,fullTextMarkFree,current){
 try{const a=sharedAuthoredMarkPlanes.get(markFree),b=sharedAuthoredMarkPlanes.get(fullTextMarkFree);return !!a&&!!b&&a!==b&&a.omitMark&&b.omitMark&&!a.preserveText&&b.preserveText&&!a.omitSelectedShows&&!b.omitSelectedShows&&a.marks===marks&&b.marks===marks&&a.current===current&&b.current===current&&['page','list','OPS','groups','hashes','viewport','box'].every(k=>a[k]===b[k])&&a.live()&&b.live()&&current()===true;}catch{return false;}
}
// All text is retained in one exact independently rendered mark-free
// crop. A second counterfactual omits every full selected SHOW, including
// shared foreign slices (never used as actual paint). Only unchanged
// visible cells in BOTH planes can belong to retained nonselected ink.
export function readOrdinarySharedRetainedText(proof,{mounted,clean,host,width:w,height:h,selectedFullShowOmitted}={}){
 try{
  const p=sharedAuthoredMarkVacancy.get(proof),a=p&&sharedAuthoredMarkPlanes.get(p.fullTextMarkFree),b=sharedAuthoredMarkPlanes.get(selectedFullShowOmitted);
  if(!p||p.mounted!==mounted||p.clean!==clean||p.host!==host||p.width!==w||p.height!==h||!a||!b||a===b||!a.omitMark||!b.omitMark||!a.preserveText||!b.preserveText||a.omitSelectedShows||!b.omitSelectedShows||!['marks','page','list','OPS','groups','hashes','viewport','box','current'].every(k=>a[k]===b[k]))return null;
  const current=()=>p.current()===true&&currentSharedAuthoredMarkTextVacancy(p.marks,clean,p.fullTextMarkFree,p.current)&&b.live();
  if(!current())return null;
  return Object.freeze({current,allows:(x,y)=>{const k=(y*w+x)*4,at=(r)=>r.subarray(k,k+4),m=at(mounted),eq=r=>m.every((v,i)=>v===r[i]);return m[3]===255&&!eq(at(clean))&&eq(at(host))&&eq(at(p.fullTextMarkFree))&&eq(at(selectedFullShowOmitted));}});
 }catch{return null;}
}
// Independent completed local no-text source crop with only its exact
// authored path omitted. Prove every actual source mark delta before
// using that plane for a partial shared SHOW. No foreign ink, unrelated
// backing change, arbitrary mark envelope, or guessed white restoration.
export function proveOrdinarySharedAuthoredMarkDelta({marks,project,mounted,host,noText,markFree,width:w,height:h,supports,blocked,retainedVector,foreignTextBlocked,fullTextMarkFree,hardBlocked,current,onRefusal}={}){
 const refuse=reason=>{try{onRefusal?.(reason);}catch{}return null;};
 try{
  const valid=q=>rect(q)&&q.every(Number.isSafeInteger)&&q[0]>=0&&q[1]>=0&&q[2]<=w&&q[3]<=h,inside=(q,x,y)=>q[0]<=x&&x<q[2]&&q[1]<=y&&y<q[3],eq=(a,b)=>a.length===b.length&&a.every((v,i)=>v===b[i]),paper=[255,255,255,255];
  if(current?.()!==true||!Number.isSafeInteger(w)||!Number.isSafeInteger(h)||w<=0||h<=0||![mounted,host,noText,markFree].every(p=>p instanceof Uint8ClampedArray&&p.length===w*h*4)||!Array.isArray(marks)||!marks.length||marks.some(m=>!issuedOrdinaryUnderlineBindings.has(m))||!Array.isArray(supports)||!supports.length||supports.some(q=>!valid(q))||typeof project!=='function'||![blocked,retainedVector,foreignTextBlocked].every(f=>typeof f==='function'))return refuse('input');
  const actual=marks.map(m=>({box:project(m.sourceBox),ink:inkRGB(m.style.ink)})),counts=actual.map(()=>0),runs=[],extra=[];
  let exactPairedPlane=null;const exactTextVacancy=typeof hardBlocked==='function'&&currentSharedAuthoredMarkTextVacancy(marks,markFree,fullTextMarkFree,current),clearCells=new Set();
  if(actual.some(m=>!valid(m.box)||!m.ink)||actual.some((m,i)=>actual.slice(i+1).some(n=>overlap(m.box,n.box))))return refuse('mark-geometry');
  for(let y=0;y<h;y++){
   let run=-1,out=-1;
   for(let x=0;x<=w;x++){
    const k=(y*w+x)*4,changed=x<w&&!eq(noText.subarray(k,k+4),markFree.subarray(k,k+4));
    if(changed){
     const own=actual.flatMap((m,i)=>inside(m.box,x,y)?[i]:[]),a=noText.subarray(k,k+4),b=markFree.subarray(k,k+4);
     if(own.length!==1)return refuse('mark-owner');
     const foreign=blocked(x,y)||foreignTextBlocked(x,y);
     if(retainedVector(x,y))return refuse('retained-vector');
     if(foreign){
      // The actual source path is uniquely bound; the full-text omission
      // must expose the same backing, otherwise a genuine visible foreign
      // glyph is here. Never use this for a raster/link/vector obstacle.
      if(!exactTextVacancy||hardBlocked(x,y)||!eq(b,fullTextMarkFree.subarray(k,k+4))||!eq(a,mounted.subarray(k,k+4))||!eq(a,host.subarray(k,k+4)))return refuse(blocked(x,y)?'blocked':'foreign-text');
      clearCells.add(y*w+x);
     }
     if(!eq(b,paper))return refuse('backing');
     if(!quantizedOrdinaryAuthoredInk(a,b,actual[own[0]].ink)){
      // Exact same-source omission is stronger than a mathematical one-alpha
      // model of renderer endpoint rounding. Only the complete paired task
      // witness and an unchanged mounted/host mark pixel may use this path.
      exactPairedPlane??=currentSharedAuthoredMarkPair(marks,noText,markFree,current);
      if(!(exactPairedPlane||exactTextVacancy&&eq(b,fullTextMarkFree.subarray(k,k+4)))||a[3]!==255||!eq(a,mounted.subarray(k,k+4))||!eq(a,host.subarray(k,k+4)))return refuse('ink');
     }
     if(!eq(mounted.subarray(k,k+4),host.subarray(k,k+4)))return refuse('host-current');
     counts[own[0]]++;if(run<0)run=x;
    }else if(run>=0){runs.push(Object.freeze([run,y,x,y+1]));run=-1;}
    const outside=changed&&!supports.some(q=>inside(q,x,y));
    if(outside&&out<0)out=x;else if(!outside&&out>=0){extra.push(Object.freeze([out,y,x,y+1]));out=-1;}
   }
  }
  if(!current())return refuse('current');if(!counts.every(n=>n>0))return refuse('mark-coverage');const proof=Object.freeze({runs:Object.freeze(runs),supports:Object.freeze([...supports,...extra]),counts:Object.freeze(counts),sourceOnly:true,paintAuthority:false,saveAuthority:false});sharedAuthoredMarkVacancy.set(proof,{mounted,clean:markFree,host,width:w,height:h,current,marks,fullTextMarkFree,allows:(x,y)=>{const k=(y*w+x)*4;return current()===true&&clearCells.has(y*w+x)&&eq(noText.subarray(k,k+4),mounted.subarray(k,k+4))&&eq(noText.subarray(k,k+4),host.subarray(k,k+4))&&eq(markFree.subarray(k,k+4),fullTextMarkFree.subarray(k,k+4));}});return proof;
 }catch{return refuse('exception');}
}
// The source text interval can be narrower than the independently selected
// native SHOW's actual antialias edge (not the authored underline itself).
// Accept only source-owned, opaque, independently omitted flat backing with
// exactly the current mounted/host pixel. No arbitrary pixel allowance or
// foreign/vector erasure; this does not authorize new target ink.
// Actual source-only selected omission with independently retained white
// vector backing. The conservative vector envelope is not foreign ink.
// This arithmetic alone grants no authority: the caller must bind it to
// the live operation record, exact source role and source/host crop.
export function ordinaryRecordedVectorFringePixel({original,mounted,host,clean,ink}={}){
 const eq=(a,b)=>a?.length===4&&b?.length===4&&Array.from(a).every((v,i)=>v===b[i]),paper=[255,255,255,255];
 return eq(clean,paper)&&!eq(original,clean)&&eq(mounted,host)&&quantizedOrdinaryAuthoredInk(original,clean,ink)&&(eq(mounted,clean)||quantizedOrdinaryAuthoredInk(mounted,clean,ink));
}
const authoredShowFringes=new WeakMap();
export function captureOrdinaryAuthoredShowFringe({marks,shows,mounted,original,clean,host,width:w,height:h,blocked,retainedVector,foreignTextBlocked,current,recordedSelection=null}={}){
 try{
  if(current?.()!==true||!Number.isSafeInteger(w)||!Number.isSafeInteger(h)||w<=0||h<=0||![mounted,original,clean,host].every(p=>p instanceof Uint8ClampedArray&&p.length===w*h*4)||!Array.isArray(marks)||!marks.length||marks.some(m=>!issuedOrdinaryUnderlineBindings.has(m))||!Array.isArray(shows)||!shows.length||![blocked,retainedVector,foreignTextBlocked].every(f=>typeof f==='function'))return null;
  const actual=shows.map(s=>({index:s.index,box:s.box,ink:s.ink?.match(/^#([a-f0-9]{2})([a-f0-9]{2})([a-f0-9]{2})$/u)?.slice(1).map(v=>parseInt(v,16))}));if(actual.some(s=>!rect(s.box)||!s.ink))return null;
  const proof=recordedSelection?.proof,origin=recordedSelection?.origin,measured=[];
  if(recordedSelection){
   if(!currentRecordedOrdinarySelectedShowRanges(proof)||!Array.isArray(origin)||origin.length!==2||!origin.every(Number.isSafeInteger)||!proof.verifyOriginal())return null;
   for(const r of proof.ranges){const s=actual.find(s=>s.index===r.show),q=r.box.map((v,i)=>v-origin[i%2]);if(!s||!rect(q)||q[0]>=s.box[2]||s.box[0]>=q[2]||q[1]>=s.box[3]||s.box[1]>=q[3])return null;measured.push({box:q,ink:s.ink});}
   if(measured.length!==actual.length||new Set(actual.map(s=>s.index)).size!==actual.length)return null;
  }
  const token=Object.freeze({sourceOnly:true,paintAuthority:false,saveAuthority:false});
  authoredShowFringes.set(token,{mounted,original,clean,host,w,h,current,allows:(x,y)=>{
   if(!current()||blocked(x,y)||foreignTextBlocked(x,y))return false;
   const k=(y*w+x)*4,a=original.subarray(k,k+4),c=clean.subarray(k,k+4),m=mounted.subarray(k,k+4),j=host.subarray(k,k+4),paper=[255,255,255,255];
   if(retainedVector(x,y))return !!proof&&currentRecordedOrdinarySelectedShowRanges(proof)&&measured.some(s=>s.box[0]<=x&&x<s.box[2]&&s.box[1]<=y&&y<s.box[3]&&ordinaryRecordedVectorFringePixel({original:a,mounted:m,clean:c,host:j,ink:s.ink}));
   const eq=(x,y)=>x.every((v,i)=>v===y[i]);
   if(!eq(c,paper)||eq(a,c)||!eq(m,j))return false;
   return [...actual,...(proof&&currentRecordedOrdinarySelectedShowRanges(proof)?measured:[])].some(s=>s.box[0]<=x&&x<s.box[2]&&s.box[1]<=y&&y<s.box[3]&&quantizedOrdinaryAuthoredInk(a,c,s.ink)&&(eq(m,c)||quantizedOrdinaryAuthoredInk(m,c,s.ink)));
  }});return token;
 }catch{return null;}
}
export function readOrdinaryAuthoredShowFringe(token,{mounted,original,clean,host,width,height}={}){
 try{const r=authoredShowFringes.get(token);return r&&r.current()&&r.mounted===mounted&&r.original===original&&r.clean===clean&&r.host===host&&r.w===width&&r.h===height?r.allows:null;}catch{return null;}
}

// A projected path rectangle includes fractional-edge paper. An overlapping
// foreign *envelope* may contain untouched paper; it is not permission to
// erase foreign ink. The protected cell must be exactly unchanged in all
// original/local/host/clean/merged planes.
// Enumerate exact integer RGB colors produced by one authored alpha
// layer. Midpoints of real quantization intervals are sufficient; no
// guessed color-distance tolerance or fixed antialias alpha steps.
const inkRGB=ink=>ink?.match(/^#([a-f0-9]{2})([a-f0-9]{2})([a-f0-9]{2})$/u)?.slice(1).map(v=>parseInt(v,16));
function sourceAlphaColors(ink,background){
 const edges=new Set([0,1]);for(let i=0;i<3;i++){const d=ink[i]-background[i];if(!d)continue;for(let v=Math.min(ink[i],background[i]);v<Math.max(ink[i],background[i]);v++){const a=(v+.5-background[i])/d;if(a>0&&a<1)edges.add(a);}}
 const ordered=[...edges].sort((a,b)=>a-b),colors=new Map();for(let i=0;i<ordered.length;i++)for(const a of i+1<ordered.length?[ordered[i],(ordered[i]+ordered[i+1])/2]:[ordered[i]]){const p=[...ink.map((v,j)=>Math.round(background[j]+a*(v-background[j]))),255];colors.set(p.join(','),p);}return [...colors.values()];
}
// The original selected SHOW and its immediately following independently
// bound path can overlap their fractional display envelopes. Canvas stores
// rounded channels between those two native paint operations, even when the
// ink is identical. Authenticate exactly two same-role quantized layers only
// inside their shared source projection; never widen to an arbitrary color.
function exactSameAuthoredShowAndMarkColor(pixel,ink,cache,paper=[255,255,255,255]){
 const key=ink.join(',')+'@'+paper.join(',');
 if(!cache.has(key))cache.set(key,sourceAlphaColors(ink,paper));
 return cache.get(key).some(back=>quantizedOrdinaryAuthoredInk(pixel,back,ink));
}
function exactAuthoredOrderedColor(pixel,mark,shows,x,y,cache,ownShow,paper=[255,255,255,255]){
 const ink=inkRGB(mark.style.ink);if(!ink)return false;
 if(quantizedOrdinaryAuthoredInk(pixel,paper,ink))return true;
 if(rect(ownShow)&&ownShow[0]<=x&&x<ownShow[2]&&ownShow[1]<=y&&y<ownShow[3]&&exactSameAuthoredShowAndMarkColor(pixel,ink,cache,paper))return true;
 for(const show of shows){if(!rect(show.box)||!Number.isSafeInteger(show.index)||show.index===mark.show||!(show.box[0]<=x&&x<show.box[2]&&show.box[1]<=y&&y<show.box[3]))continue;const other=inkRGB(show.ink);if(!other||other.join(',')===ink.join(','))continue;
  if(quantizedOrdinaryAuthoredInk(pixel,paper,other))return true;
  const [first,last]=show.index<mark.index?[other,ink]:[ink,other],key=first.join(',')+'@'+paper.join(',');if(!cache.has(key))cache.set(key,sourceAlphaColors(first,paper));
  if(cache.get(key).some(b=>pixel.every((v,i)=>v===b[i])||quantizedOrdinaryAuthoredInk(pixel,b,last)))return true;
 }
 return false;
}
// Whole-group and local selected authored marks are the same physical
// source role. The already issued bound SHOW/path and actual omitted clean
// plane authorize only those exact original pixels; use the same ordered
// native-color witness rather than the old pure-SKU single-alpha rule.
export function clearOrdinaryAuthoredGroupUnderline({binding,original,prior,base,clean,width:w,height:h,L,T,project,blocked,current,shows=[]}={}){
 try{
  const valid=q=>rect(q)&&q.every(Number.isSafeInteger),eq=(a,b)=>a.every((v,i)=>v===b[i]);
  if(current?.()!==true||!issuedOrdinaryUnderlineBindings.has(binding)||![w,h,L,T].every(Number.isSafeInteger)||w<=0||h<=0||![original,prior,base,clean].every(a=>a instanceof Uint8ClampedArray&&a.length===w*h*4)||typeof project!=='function'||typeof blocked!=='function')return null;
  const box=project(binding.sourceBox),own=project(binding.sourceShowBox),back=binding.backdrop==='#ffff00'?[255,255,0,255]:[255,255,255,255],cache=new Map(),offsets=[];
  if(!valid(box)||!valid(own)||box[0]<L||box[1]<T||box[2]>L+w||box[3]>T+h)return null;
  for(let y=box[1];y<box[3];y++)for(let x=box[0];x<box[2];x++){
   const k=((y-T)*w+x-L)*4,a=original.subarray(k,k+4),c=clean.subarray(k,k+4);
   if(eq(a,c))continue;
   if(blocked(x,y)||!eq(a,prior.subarray(k,k+4))||!eq(a,base.subarray(k,k+4))||!eq(c,back)||!exactAuthoredOrderedColor(a,binding,shows,x,y,cache,own,back))return null;
   offsets.push(k);
  }
  return current()&&offsets.length?Object.freeze({box:Object.freeze(box),offsets:Object.freeze(offsets),removed:offsets.length}):null;
 }catch{return null;}
}
export function verifyOrdinaryAuthoredUnderlineClean({marks,shows=[],project,mounted,original,clean,host,merged,width:w,height:h,blocked,current}={}){
 try{
  const valid=q=>rect(q)&&q.every(Number.isSafeInteger)&&q[0]>=0&&q[1]>=0&&q[2]<=w&&q[3]<=h,eq=(a,b)=>a.length===b.length&&a.every((v,i)=>v===b[i]),paper=[255,255,255,255],pixel=(a,k)=>a.subarray(k,k+4);
  if(current?.()!==true||!Number.isSafeInteger(w)||!Number.isSafeInteger(h)||w<=0||h<=0||![mounted,original,clean,host,merged].every(a=>a instanceof Uint8ClampedArray&&a.length===w*h*4)||!Array.isArray(marks)||!marks.length||marks.some(m=>!issuedOrdinaryUnderlineBindings.has(m))||typeof project!=='function'||typeof blocked!=='function')return 'scope';
  const cache=new Map();for(const mark of marks){const q=project(mark.sourceBox),ownShow=project(mark.sourceShowBox),back=mark.backdrop==='#ffff00'?[255,255,0,255]:paper;if(!valid(q))return 'scope';let changed=0;
   for(let y=q[1];y<q[3];y++)for(let x=q[0];x<q[2];x++){
    const k=(y*w+x)*4,a=pixel(original,k),b=pixel(mounted,k),c=pixel(clean,k),j=pixel(host,k),z=pixel(merged,k);
    if(blocked(x,y)){
     if(eq(a,b)&&eq(a,c)&&eq(a,j)&&eq(a,z))continue;
     return 'protected';
    }
    if(!eq(c,back))return 'protected';
    // The actual selected SHOW/mark combination may antialias differently
    // in the local crop and mounted viewport. The exact original paint
    // order and source-owned roles must represent both colors, with
    // independent omission and unchanged mounted host; never use a
    // generic tolerance or accept a protected/foreign ink difference.
    if(!eq(a,b)){
     if(eq(a,c)||eq(b,c)||!eq(b,j)||!eq(z,c)||!exactAuthoredOrderedColor(a,mark,shows,x,y,cache,ownShow,back)||!exactAuthoredOrderedColor(b,mark,shows,x,y,cache,ownShow,back))return 'protected';
    }
    if(!eq(a,c)){if(!eq(z,c))return 'uncleared';changed++;}
   }
   if(!changed)return 'empty';
  }
  return current()?'current':'scope';
 }catch{return 'scope';}
}
