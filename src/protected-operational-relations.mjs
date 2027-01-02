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
function readReservationControls(t,prev,next,typed=false){
 // The named system and both distinct required command labels must be
 // printed in their own roles. Ordinary uses of "coral" are not equipment.
 const lead='Before using (?:this|the) system, you must ';
 const re=new RegExp('^'+lead+'first (RESERVE THE SYSTEM) in (CORAL)[.;]? '+lead+'use the (ENGAGE THE MACHINE) in (CORAL)[.]?$','iu');
 const m=t.match(re);
 if(!m||m[1]!=='RESERVE THE SYSTEM'||m[2]!=='CORAL'||m[3]!=='ENGAGE THE MACHINE'||m[4]!==m[2]||
    !/\b(?:chamber|wafer|equipment|tool)\b/iu.test(prev??'')||!/\b(?:wafers?|chamber|process|tool)\b/iu.test(next??''))return null;
 const target='使用本系統前，必須先在 '+m[2]+' 使用「'+m[1]+'」（預約系統）；使用本系統前，也必須在 '+m[4]+' 使用「'+m[3]+'」（啟用機台）。';
 return typed?{kind:'required-reservation-controls',nodes:[{role:'action',predicate:'reserve',object:m[1],location:m[2],modality:'must'},{role:'action',predicate:'engage',object:m[3],location:m[4],modality:'must'},{role:'condition',predicate:'use-system'}],edges:[{from:0,to:1,role:'before'},{from:0,to:2,role:'before'},{from:1,to:2,role:'before'}],target}:target;
}
function readContinueScrub(t,prev,next,boundaryNext,typed=false){
 const m=t.match(/^Using the same (?:technique|method) described above, continue to scrub the remaining areas of (HDP dome|Degas Heater)(?: \(See Fig\.? ([1-9]\d{0,3})\))?[.]?$/iu);
 if(!m)return null;
 const n=step(prev),following=step(next);
 if(!n||!(sameNext(n,following)||disclaimer(next)||next===undefined&&disclaimer(boundaryNext)))return null;
 const object=/^HDP dome$/iu.test(m[1])?(m[1].startsWith('HDP')?'HDP 圓頂':null):'除氣加熱器（'+m[1]+'）';
 const target=object?'使用上述相同技巧，繼續刷洗'+(object.startsWith('HDP')?' ':'')+object+'的剩餘區域'+(m[2]?'（見圖 '+m[2]+'）':'')+'。':null;
 return typed&&target?{kind:'continued-scrub-operation',nodes:[{role:'reference',predicate:'same-method'},{role:'action',predicate:'continue-scrub',object:m[1],extent:'remaining-areas',figure:m[2]??null}],edges:[{from:0,to:1,role:'method'}],target}:target;
}
function readPostCleanState(t,prev,next,typed=false){
 const m=t.match(/^([1-9]\d{0,3})\. If the (?:clean|cleaning process) is (?:done|complete|completed)[,]? set the (scrubber) to (BYPASS)[.]?$/iu);
 if(!m||m[3]!=='BYPASS'||!sameNext(numbered(prev),m[1])||
    !/\b(?:wafer|control)\b/iu.test(prev??'')||
    !(sameNext(m[1],numbered(next))||pageLabel(next)))return null;
 const target=m[1]+'. 如果清潔程序已完成，將洗滌器（'+m[2]+'）設定為「'+m[3]+'」（旁通）。';
 return typed?{kind:'conditioned-control-state',nodes:[{role:'condition',predicate:'complete',subject:'cleaning-process',polarity:'positive'},{role:'action',predicate:'set',object:m[2],state:m[3],polarity:'positive'}],edges:[{from:0,to:1,role:'if-condition'}],target}:target;
}
function readLoadRunProgram(t,prev,next,typed=false){
 const m=t.match(/^([1-9]\d{0,3})\. In (System>Control System) load (MAINT CLEAN) and run it[.]?$/iu);
 if(!m||m[2]!=='System>Control System'||m[3]!=='MAINT CLEAN'||
    !sameNext(numbered(prev),m[1])||!sameNext(m[1],numbered(next))||
    !/\b(?:Wafer|Control Handler)\b/iu.test(next??''))return null;
 const target=m[1]+'. 在「'+m[2]+'」中載入「'+m[3]+'」並執行。';
 return typed?{kind:'ordered-program-actions',nodes:[{role:'action',predicate:'load',object:m[3],location:m[2],polarity:'positive'},{role:'action',predicate:'run',object:m[3],polarity:'positive'}],edges:[{from:0,to:1,role:'before'}],target}:target;
}
function readRpsPreparation(t,prev,next,typed=false){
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
 const target='清潔 '+introductory[1]+' 裝置前：小心地從機台拆下整套 '+removal[1]+' 裝置，拆卸'+material.slice(0,-1).join('、')+'及'+material.at(-1)+'。將整套 '+placement[1]+' 裝置放到保養推車（'+placement[2]+'）上。';
 return typed?{kind:'rps-preparation-sequence',nodes:[{role:'condition',predicate:'clean',object:introductory[1]},{role:'action',predicate:'remove',object:removal[1]},{role:'action',predicate:'dismantle',objects:parts.slice(1)},{role:'action',predicate:'place',object:placement[1],destination:placement[2]}],edges:[{from:1,to:0,role:'before'},{from:2,to:0,role:'before'},{from:3,to:0,role:'before'},{from:1,to:2,role:'before'},{from:2,to:3,role:'before'}],target}:target;
}
function readLithographyPractice(t,prev,next,typed=false){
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
 const target=['步進式曝光製程要成功，需要練習。','建議操作員在有經驗的 '+recommended[1]+' 使用者或團隊成員協助下開始使用。','即使是初學者，機台操作通常也不太困難，但評估結果及修正製程可能有困難。','必須維持一致的光阻處理流程，才能控制光微影結果。'].join('');
 return typed?{kind:'lithography-practice-relations',nodes:[{role:'requirement',predicate:'practice',object:'stepper-processing'},{role:'recommendation',predicate:'assistance',object:recommended[1]},{role:'contrast',predicate:'evaluate-and-correct',modality:'may-be-difficult'},{role:'requirement',predicate:'consistent-resist-processing',purpose:'control-photolithographic-results'}],edges:[],target}:target;
}
export function readProtectedOperationalRelation(source,lines,context={}){
 const c=nativeContext(source,lines,context);if(!c)return null;
 const {t,prev,next,boundaryNext}=c;
 return readReservationControls(t,prev,next)??readContinueScrub(t,prev,next,boundaryNext)??readPostCleanState(t,prev,next)??
  readLoadRunProgram(t,prev,next)??readRpsPreparation(t,prev,next)??readLithographyPractice(t,prev,next);
}

// Positive relation IR from exactly the same verifier and renderer used by
// current application. New variants of those source grammars may select the
// same positive meaning, but no changed condition, command or source role
// acquires authority. The atomic relation keeps its source predicate/argument
// linkage when the model is called rather than locking isolated nouns.
export function readProtectedOperationalRelationIR(source,lines,context={}){
 const c=nativeContext(source,lines,context);if(!c)return null;
 const r=readReservationControls(c.t,c.prev,c.next,true)??readContinueScrub(c.t,c.prev,c.next,c.boundaryNext,true)??readPostCleanState(c.t,c.prev,c.next,true)??readLoadRunProgram(c.t,c.prev,c.next,true)??readRpsPreparation(c.t,c.prev,c.next,true)??readLithographyPractice(c.t,c.prev,c.next,true);
 if(!r)return null;
 return {schema:'positive-operational-relation-v1',source,kind:r.kind,nodes:r.nodes,edges:r.edges,target:r.target,neighborWitness:[c.prev,source,c.next]};
}
