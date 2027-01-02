// A printed abrasive grade is a specification, not a generic classifier.
// Numeric grit is bound before translation, independently of any vocabulary
// or catalogue match. Shared grade lists preserve the actual conjunction.
const number='(?:(?<![A-Za-z0-9./_-])|(?<=\\bw/))([0-9]{1,4})';
const material='(?:diamond|silicon carbide|aluminum oxide)';
const spec=()=>new RegExp(number+'[ \\t]*(?:('+material+')[ \\t]+)?Grit\\b','giu');
const sharedSource=()=>new RegExp(number+'[ \\t]+(and|or|to)[ \\t]+([0-9]{1,4})[ \\t]*(?:'+material+'[ \\t]+)?Grit\\b','giu');
const sharedTarget=()=>new RegExp(number+'[ \\t]*(and|or|to|與|和|及|或|、|至|到|[-–—])[ \\t]*([0-9]{1,4})[ \\t]*Grit\\b','giu');
const role=s=>/^(?:or|或)$/iu.test(s)?'or':/^(?:to|至|到|[-–—])$/iu.test(s)?'range':'and';
const materialZh={'diamond':'鑽石','silicon carbide':'碳化矽','aluminum oxide':'氧化鋁'};
export function printedAbrasiveGradeSpans(text){
 if(typeof text!=='string')return [];return [...text.matchAll(spec())].map(m=>({start:m.index,end:m.index+m[0].length,old:m[0],value:m[2]?m[1]+' Grit '+materialZh[m[2].toLowerCase()]:m[0],number:m[1]}));
}
function witness(text,source){
 const groups=[...text.matchAll(source?sharedSource():sharedTarget())].map(m=>({start:m.index,end:m.index+m[0].length,identity:[m[1],role(m[2]),m[3]]}));
 const single=printedAbrasiveGradeSpans(text).filter(m=>!groups.some(g=>g.start<=m.start&&g.end>=m.end)).map(m=>({start:m.start,identity:[m.number]}));
 return [...groups,...single].sort((a,b)=>a.start-b.start).map(x=>x.identity);
}
export function printedAbrasiveGradesMatch(source,target){return typeof source==='string'&&typeof target==='string'&&JSON.stringify(witness(source,true))===JSON.stringify(witness(target,false));}
// Historical target "N 號" used the old catalogue's generic grade label.
// Repair only an actual matching printed grade followed by an independently
// translated/equivalent abrasive noun. No attempt to guess another number,
// reorder specifications, or translate a genuinely missing entire sentence.
export function repairPrintedAbrasiveGrades(source,target){
 if(typeof source!=='string'||typeof target!=='string'||source===target||!/[\p{Script=Han}]/u.test(target))return target;
 if(printedAbrasiveGradesMatch(source,target))return target;
 const expected=witness(source,true);if(!expected.length)return target;
 const good=printedAbrasiveGradeSpans(target),edits=[];
 const noun=String.raw`(?:鑽石(?:研磨|磨粒)|(?:碳化矽|氧化鋁)(?:研磨|磨粒)|研磨(?:墊|帶|盤|片|頭|棒|圓片)|(?:Diamond|Silicon Carbide|Aluminum Oxide)[ \t]+Scrub(?:PAD|TIP|DISK|BELT)s?\b|(?:UltraSOLV[®™]?[ \t]+)?研磨(?:墊|帶|盤|片|頭|棒|圓片))`;
 // Shared source qualifiers (e.g. 360 and 800 Grit) may have two old
 // classifiers. Replace that complete coordinated role, not isolated numbers.
 for(const g of expected.filter(g=>g.length===3)){
  const [a,relation,b]=g,join=relation==='or'?'(?:or|或)':relation==='range'?'(?:to|至|到|[-–—])':'(?:and|與|和|及|、)',rx=new RegExp('(?<![A-Za-z0-9./_-])'+a+'[ \\t]*號[ \\t]*('+join+')[ \\t]*'+b+'[ \\t]*號(?=[ \\t]*'+noun+')','giu'),hits=[...target.matchAll(rx)];
  if(hits.length===1){const m=hits[0];edits.push({start:m.index,end:m.index+m[0].length,text:a+' '+m[1]+' '+b+' Grit '});}
 }
 const singles=new Map();for(const g of expected.filter(g=>g.length===1))singles.set(g[0],(singles.get(g[0])??0)+1);
 for(const [n,count] of singles){const existing=good.filter(v=>v.number===n).length,needed=count-existing;if(needed<=0)continue;
  const rx=new RegExp('(?<![A-Za-z0-9./_-])'+n+'[ \\t]*號(?=[ \\t]*'+noun+')','giu'),hits=[...target.matchAll(rx)].filter(m=>!edits.some(e=>m.index<e.end&&m.index+m[0].length>e.start));
  if(hits.length!==needed)continue;for(const m of hits)edits.push({start:m.index,end:m.index+m[0].length,text:n+' Grit '});
 }
 if(!edits.length)return target;let result=target;for(const e of edits.sort((a,b)=>b.start-a.start))result=result.slice(0,e.start)+e.text+result.slice(e.end).replace(/^[ \t]+/u,'');
 return printedAbrasiveGradesMatch(source,result)?result:target;
}

// After one natural inference, restore only equivalent actual printed grade
// spellings before exact literal alignment (never invent a missing value).
export function rebindPrintedAbrasiveGrades(source,target){
 const repaired=repairPrintedAbrasiveGrades(source,target);
 if(typeof repaired!=='string'||!printedAbrasiveGradesMatch(source,repaired))return repaired;
 const a=printedAbrasiveGradeSpans(source),b=printedAbrasiveGradeSpans(repaired);if(a.length!==b.length||a.some((x,i)=>x.number!==b[i].number))return repaired;
 let result=repaired;for(let i=a.length-1;i>=0;i--){if(a[i].old!==a[i].value||b[i].old!==b[i].value)continue;const q=b[i];result=result.slice(0,q.start)+a[i].old+result.slice(q.end);}
 return result;
}

// The material in an embedded printed grade ("360 Diamond Grit") is
// descriptive, while the adjoining product mark (ScrubBELT™, etc.) is
// opaque. Normalize only when the complete current source grade + mark
// and the same independently translated abrasive product occur uniquely.
// Already natural Chinese, range grades, legal names, unrelated words,
// and historical canonical targets are untouched.
export function normalizeEmbeddedDiamondGrade(source,target){
 if(typeof source!=='string'||typeof target!=='string')return target;
 const rx=()=>/(?<![A-Za-z0-9./_-])([0-9]{1,4})[ \t]+Diamond[ \t]+Grit[ \t]+(Scrub(?:PAD|TIP|DISK|BELT)s?[®™]?)(?![A-Za-z0-9_/-]|\.[A-Za-z0-9]|[®™])/giu;
 const roles=[...source.matchAll(rx())],edits=[];
 for(const m of target.matchAll(rx())){
  const exact=q=>q[1]===m[1]&&q[2]===m[2];
  if(roles.filter(exact).length!==1||[...target.matchAll(rx())].filter(exact).length!==1)continue;
  const end=m.index+m[0].length,noun=target.slice(end).match(/^[ \t]+(鑽石)?(研磨(?:墊|帶|盤|片|頭|棒|尖端|圓片))/u);
  if(!noun)continue;
  const material=m[2].toLowerCase(),family=/^scrubpad/u.test(material)?'墊':/^scrubbelt/u.test(material)?'帶':/^scrubdisk/u.test(material)?'(?:盤|片|圓片)':'(?:頭|棒|尖端)';
  if(!new RegExp('^研磨'+family+'$','u').test(noun[2]))continue;
  edits.push({a:m.index,b:end+noun[0].length,t:m[1]+' Grit '+m[2]+' 鑽石'+noun[2]});
 }
 let out=target;
 for(const e of edits.reverse())out=out.slice(0,e.a)+e.t+out.slice(e.b);
 return printedAbrasiveGradesMatch(source,out)?out:target;
}
