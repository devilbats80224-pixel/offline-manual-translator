// Small closed role grammar for independently reviewed common technical labels.
// It does not infer the meaning of a source fragment or grant TM/paint authority.
const staticRoles=new Map([
 ['Time:', ['context-duration-field-label','時間 :']],
 ['Scan Speed',['context-scan-speed-setting-label','掃描速度']],
 ['Current Method',['context-current-method-heading','當前方法']],
 ['Reduced recovery time',['context-reduced-recovery-outcome','恢復時間縮短']],
 ['CAUTION',['context-caution-signal','注意（CAUTION）']],
 ['XY Button',['context-xy-button-label','XY 按鈕']],
]);
const figures=new Map([['Scan Window','掃描視窗'],['XY Window','XY 視窗'],['Analysis Window','分析視窗'],['Recipe Editor','配方編輯器']]);
const fixtureOnly=typeof __LITE__!=='undefined'&&__LITE__;
export const reviewedContextualLabelRoles=Object.freeze(fixtureOnly?[]:[...staticRoles.values()].map(x=>x[0]).concat(['context-scan-recipe-toc-heading','context-figure-toc-heading']));
const shape=source=>{
 if(fixtureOnly||typeof source!=='string'||source.length>240||/[\x00-\x1f\x7f\u2028\u2029]/u.test(source))return null;
 const s=source.trim(),fixed=staticRoles.get(s);if(fixed)return {role:fixed[0],text:fixed[1]};
 let m=s.match(/^Set up a Scan Recipe\s*\.{6,}\s*(\d{1,3})$/u);
 if(m)return {role:'context-scan-recipe-toc-heading',text:'設定掃描配方 ······ '+m[1]};
 m=s.match(/^Figure (\d{1,3}), (Scan Window|XY Window|Analysis Window|Recipe Editor)\s*\.{6,}\s*(\d{1,3})$/u);
 if(m)return {role:'context-figure-toc-heading',text:'圖 '+m[1]+'：'+figures.get(m[2])+' ······ '+m[3]};
 return null;
};
export function exactReviewedContextualLabel(source,target,role){
 const v=shape(source);return Boolean(v&&v.role===role&&v.text===target);
}
const ownStrings=lines=>Array.isArray(lines)&&lines.length>1&&lines.length<=1500&&Array.from({length:lines.length},(_,i)=>Object.getOwnPropertyDescriptor(lines,String(i))).every(d=>d&&Object.hasOwn(d,'value')&&typeof d.value==='string'&&d.value.length<=20000);
const tocLine=s=>/^[^.!?]{2,160}\s*\.{6,}\s*\d{1,3}$/u.test(s);
const norm=s=>s.trim().toLowerCase().replace(/\s+/gu,' ');
const userConflict=(source,target,terms)=>{
 if(!(terms instanceof Map))return false;
 const key=norm(source),bundledCaution=source==='CAUTION'&&terms.get(key)==='注意'&&!(terms.userKeys instanceof Set&&terms.userKeys.has(key));
 if(terms.has(key)&&terms.get(key)!==target&&!bundledCaution)return true;
 if(!(terms.userKeys instanceof Set))return false;
 const sourceWords=' '+norm(source).replace(/[^a-z0-9]+/gu,' ').trim()+' ';
 for(const k of terms.userKeys){
  if(typeof k!=='string'||!k.trim())continue;
  const key=norm(k).replace(/[^a-z0-9]+/gu,' ').trim();
  if(key&&sourceWords.includes(' '+key+' ')&&!(norm(k)===norm(source)&&terms.get(k)===target))return true;
 }
 return false;
};
export function readReviewedContextualLabel(source,terms,lines){
 const v=shape(source);if(!v||!ownStrings(lines)||userConflict(source,v.text,terms))return null;
 const hits=[];for(let i=0;i<lines.length;i++)if(lines[i]===source)hits.push(i);if(hits.length!==1)return null;
 const i=hits[0],prev=lines[i-1]?.trim()??'',next=lines[i+1]?.trim()??'';
 let valid=false;
 switch(v.role){
  case 'context-duration-field-label':valid=/\bDI water\b/iu.test(prev)&&/\bIPA\b/u.test(prev)&&/\b\d+(?:\.\d+)?\s+(?:minutes?|hours?|seconds?)\b/iu.test(next);break;
  case 'context-scan-speed-setting-label':valid=prev==='Scan Length'&&next==='Sampling Rate';break;
  case 'context-current-method-heading':valid=/^[A-Za-z][A-Za-z0-9®™ -]{1,60}\s+Method$/u.test(next)&&next!=='Current Method';break;
  case 'context-reduced-recovery-outcome':valid=/\bTool Recovery[:：]?$/iu.test(prev)&&/^Defects?\s*[:：]/iu.test(next);break;
  case 'context-caution-signal':valid=/^(?:Do not|Never)\s+\S.{4,}[.!]?$/u.test(next);break;
  case 'context-xy-button-label':valid=(prev==='Line Cursors'&&/^Figure \d+, (?:Analysis Window|Recipe Editor)$/u.test(next))||(next==='Line Cursors'&&/^Figure \d+, (?:Analysis Window|Recipe Editor)$/u.test(prev));break;
  case 'context-scan-recipe-toc-heading':
  case 'context-figure-toc-heading':valid=(tocLine(prev)||tocLine(next))&&lines.filter(tocLine).length>=3;break;
 }
 return valid?v.text:null;
}
