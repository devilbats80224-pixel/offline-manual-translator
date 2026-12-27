// Complete source-role relations, not a global glossary substitution or
// authority to perform an equipment operation. Require an unambiguous native
// row and independently printed neighboring role before constructing a reading.
const normalize=x=>x.trim().replace(/\s+/gu,' ');
const step=x=>typeof x==='string'?x.match(/^Step ([1-9]\d{0,3})\s*[:.]?$/iu)?.[1]:null;
const numbered=x=>typeof x==='string'?x.match(/^([1-9]\d{0,3})\.\s+\S/u)?.[1]:null;
const pageLabel=x=>{const m=typeof x==='string'?x.match(/^Page ([1-9]\d{0,3}) of ([1-9]\d{0,3})$/iu):null;return !!m&&Number(m[1])<=Number(m[2]);};
const disclaimer=x=>typeof x==='string'&&/^This Document (?:Is )?For Reference Only[.!]?$/iu.test(x);
const sameNext=(a,b)=>typeof a==='string'&&typeof b==='string'&&Number(b)===Number(a)+1;
const own=(o,k)=>o&&Object.getOwnPropertyDescriptor(o,k)?.value;
function exactLines(value,max=260){
 if(!Array.isArray(value)||Object.getPrototypeOf(value)!==Array.prototype||value.length>max||Reflect.ownKeys(value).length!==value.length+1)return null;
 const rows=Array.from({length:value.length},(_,i)=>own(value,String(i)));
 return rows.every(x=>typeof x==='string'&&x.length<=8000)?rows:null;
}
function nativeContext(source,lines,context){
 if(typeof source!=='string'||source.length>800||/[\u0000-\u001f\u007f\uFFFD]/u.test(source)||
    !Array.isArray(lines))return null;
 const exact=exactLines(lines);if(!exact||exact.length<3)return null;
 const t=normalize(source),rows=exact.map(normalize),matches=rows.flatMap((r,i)=>r===t?[i]:[]);
 if(matches.length!==1||exact[matches[0]]!==source)return null;
 const i=matches[0];
 // Only the explicit next native page may supply a page-boundary header.
 const page=own(context,'sourcePage'),adjacent=own(own(context,'nativeAdjacentPageLines'),'next');
 const following=Number.isSafeInteger(page)&&page>0&&page<Number.MAX_SAFE_INTEGER&&adjacent&&Object.getPrototypeOf(adjacent)===Object.prototype&&Reflect.ownKeys(adjacent).length===2&&own(adjacent,'page')===page+1?exactLines(own(adjacent,'lines')):null;
 const boundaryNext=i===rows.length-1&&following?.length?normalize(following[0]):undefined;
 return {t,prev:rows[i-1],next:rows[i+1],boundaryNext};
}
function readReservationControls(t,prev,next){
 // The named system and both distinct required command labels must be
 // printed in their own roles. Ordinary uses of "coral" are not equipment.
 const lead='Before using (?:this|the) system, you must ';
 const re=new RegExp('^'+lead+'first (RESERVE THE SYSTEM) in (CORAL)[.;]? '+lead+'use the (ENGAGE THE MACHINE) in (CORAL)[.]?$','iu');
 const m=t.match(re);
 if(!m||m[1]!=='RESERVE THE SYSTEM'||m[2]!=='CORAL'||m[3]!=='ENGAGE THE MACHINE'||m[4]!==m[2]||
    !/\b(?:chamber|wafer|equipment|tool)\b/iu.test(prev??'')||!/\b(?:wafers?|chamber|process|tool)\b/iu.test(next??''))return null;
 return '使用本系統前，必須先在 '+m[2]+' 使用「'+m[1]+'」（預約系統）；使用本系統前，也必須在 '+m[4]+' 使用「'+m[3]+'」（啟用機台）。';
}
function readContinueScrub(t,prev,next,boundaryNext){
 const m=t.match(/^Using the same (?:technique|method) described above, continue to scrub the remaining areas of (HDP dome|Degas Heater)(?: \(See Fig\.? ([1-9]\d{0,3})\))?[.]?$/iu);
 if(!m)return null;
 const n=step(prev),following=step(next);
 if(!n||!(sameNext(n,following)||disclaimer(next)||next===undefined&&disclaimer(boundaryNext)))return null;
 const object=/^HDP dome$/iu.test(m[1])?(m[1].startsWith('HDP')?'HDP 圓頂':null):'除氣加熱器（'+m[1]+'）';
 return object?'使用上述相同技巧，繼續刷洗'+(object.startsWith('HDP')?' ':'')+object+'的剩餘區域'+(m[2]?'（見圖 '+m[2]+'）':'')+'。':null;
}
function readPostCleanState(t,prev,next){
 const m=t.match(/^([1-9]\d{0,3})\. If the (?:clean|cleaning process) is (?:done|complete|completed)[,]? set the (scrubber) to (BYPASS)[.]?$/iu);
 if(!m||m[3]!=='BYPASS'||!sameNext(numbered(prev),m[1])||
    !/\b(?:wafer|control)\b/iu.test(prev??'')||
    !(sameNext(m[1],numbered(next))||pageLabel(next)))return null;
 return m[1]+'. 如果清潔程序已完成，將洗滌器（'+m[2]+'）設定為「'+m[3]+'」（旁通）。';
}
function readLoadRunProgram(t,prev,next){
 const m=t.match(/^([1-9]\d{0,3})\. In (System>Control System) load (MAINT CLEAN) and run it[.]?$/iu);
 if(!m||m[2]!=='System>Control System'||m[3]!=='MAINT CLEAN'||
    !sameNext(numbered(prev),m[1])||!sameNext(m[1],numbered(next))||
    !/\b(?:Wafer|Control Handler)\b/iu.test(next??''))return null;
 return m[1]+'. 在「'+m[2]+'」中載入「'+m[3]+'」並執行。';
}
function readRpsPreparation(t,prev,next){
 if(!sameNext(step(prev),step(next)))return null;
 // Parse every complete clause and all four distinct disconnected roles.
 // No omitted/extra part admits a partial preparation reading.
 const introductory=t.match(/^Before cleaning the (RPS) unit[.:] /iu);if(!introductory||introductory[1]!=='RPS')return null;
 const body=t.slice(introductory[0].length);
 const removal=body.match(/^Carefully remove the whole (RPS) unit from the (?:machine|equipment), dismantle the ([^.]+)[.] /iu);
 if(!removal||removal[1]!==introductory[1])return null;
 const parts=removal[2].match(/^(gas inlet), (power cable), (signal cable) and (manifold)$/iu);
 if(!parts)return null;
 const placement=body.slice(removal[0].length).match(/^(?:Put|Place) the whole (RPS) unit on the (PM trolley)[.]?$/iu);
 if(!placement||placement[1]!==introductory[1]||placement[2]!=='PM trolley')return null;
 const names=new Map([['gas inlet','氣體入口'],['power cable','電源線'],['signal cable','訊號線'],['manifold','歧管']]);
 const material=parts.slice(1).map(p=>names.get(p.toLowerCase()));if(material.some(x=>!x))return null;
 return '清潔 '+introductory[1]+' 裝置前：小心地從機台拆下整套 '+removal[1]+' 裝置，拆卸'+material.slice(0,-1).join('、')+'及'+material.at(-1)+'。將整套 '+placement[1]+' 裝置放到保養推車（'+placement[2]+'）上。';
}
function readLithographyPractice(t,prev,next){
 // Resolve resist as photoresist only in a complete lithography discussion.
 // Each of the four sentence roles must be present and ordered; this cannot
 // bind an isolated electrical-resistance phrase or a partial paragraph.
 if(!/^(?:Final Words|Practice Guidance)$/iu.test(prev??'')||!/\bmetrology\b/iu.test(next??''))return null;
 const s=t.split(/(?<=[.]) +/u);if(s.length!==4)return null;
 if(!/^Successful stepper processing (?:requires|needs) practice[.]$/iu.test(s[0]))return null;
 const recommended=s[1].match(/^It is recommended that operators begin use with assistance from an experienced (CNF) user or group member[.]$/iu);
 if(!recommended||recommended[1]!=='CNF')return null;
 if(!/^Tool operation is usually not (?:much of a|a major) problem, even for beginners, but evaluating results and making corrections to the process can be[.]$/iu.test(s[2]))return null;
 if(!/^Consistent resist processing must be done to control (?:any|the) photolithographic results[.]$/iu.test(s[3]))return null;
 return ['步進式曝光製程要成功，需要練習。','建議操作員在有經驗的 '+recommended[1]+' 使用者或團隊成員協助下開始使用。','即使是初學者，機台操作通常也不太困難，但評估結果及修正製程可能有困難。','必須維持一致的光阻處理流程，才能控制光微影結果。'].join('');
}
export function readProtectedOperationalRelation(source,lines,context={}){
 const c=nativeContext(source,lines,context);if(!c)return null;
 const {t,prev,next,boundaryNext}=c;
 return readReservationControls(t,prev,next)??readContinueScrub(t,prev,next,boundaryNext)??readPostCleanState(t,prev,next)??
  readLoadRunProgram(t,prev,next)??readRpsPreparation(t,prev,next)??readLithographyPractice(t,prev,next);
}
