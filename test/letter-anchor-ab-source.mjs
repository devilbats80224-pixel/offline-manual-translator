// Bounded source-only experiment. No model execution or translation approval.
import assert from 'node:assert/strict';
import {readFile,lstat,realpath} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import path from 'node:path';
import pins from './letter-anchor-ab-pins.json' with {type:'json'};
import {protect,restore,parseGlossary} from '../src/core.mjs';
import {defaultTerms} from '../src/glossary.mjs';
import {printedNumericInvariant} from '../src/printed-literal-policy.mjs';
import {translationIssues} from '../src/translation-quality.mjs';
import {admitsDomainSentence} from '../src/domain-candidate-admission.mjs';
const H=x=>createHash('sha256').update(x).digest('hex'),alphabet='ABCDEFGHJKLMNPQRSTUVWXYZ';
const marker=i=>'QZXMNK'+alphabet[i]+'XZQ';
export function buildLetterPlan(source,terms){
 if(typeof source!=='string'||source.length>550)return null;
 let legacy;try{legacy=protect(source,terms);}catch{return null;}
 if(!legacy.seq.length||legacy.seq.length>alphabet.length)return null;
 const seq=legacy.seq.map(([old,value],i)=>[old,marker(i),value]);let letter=legacy.text;
 for(const [old,key] of seq){if(letter.split(old).length!==2)return null;letter=letter.replace(old,key);}
 return {legacy:legacy.text,letter,seq};
}
export function restoreCompared(source,plan,raw,mode,maintenance=true){
 if(!plan||!['legacy','letter'].includes(mode)||typeof raw!=='string'||raw.length>2200||!/[\p{Script=Han}]/u.test(raw))return null;
 const rx=mode==='letter'?/QZXMNK[A-HJ-NP-Z]XZQ/gu:/QZXMNAB\d{4}CDXZQ/gu;
 const keys=plan.seq.map(s=>s[mode==='letter'?1:0]),found=[...raw.matchAll(rx)].map(m=>m[0]);
 if(JSON.stringify(found)!==JSON.stringify(keys))return null;
 const remainder=raw.replace(rx,'');
 if(/QZXMN|CDXZQ|XZQ|\p{Script=Latin}/iu.test(remainder))return null;
 // No damaged marker guessing and no foreign prose. Existing exact source
 // glossary, numeric and domain guards still apply to the complete target.
 let converted=raw;
 if(mode==='letter')for(const [old,key] of plan.seq)converted=converted.replace(key,old);
 let target;try{target=restore(converted,plan.seq.map(([old,,value])=>[old,value]));}catch{return null;}
 const cues=[[/\bbefore\b/iu,/(?:之前|以前|前)/u],[/\bafter\b/iu,/(?:之後|以後|後)/u],[/\buntil\b/iu,/(?:直到|直至|為止|待|等到)/u],[/\bunless\b/iu,/除非/u],[/\b(?:when|while)\b/iu,/(?:當|之時|時|期間|同時)/u],[/\bif\b/iu,/(?:如果|若|假如|倘若)/u],[/\b(?:not|never|without)\b/iu,/(?:不|勿|未|無|禁止|別)/u]];
 return target!==null&&cues.every(([en,zh])=>!en.test(source)||zh.test(target))&&printedNumericInvariant(source,target).exact&&!translationIssues(source,target,maintenance).length&&admitsDomainSentence(source,target)?target:null;
}
// Same independent native-observer coordinate and exact ordered span
// convention as the fixed51 receipt; no visual owner is inferred.
function viewportBox(v,x,y,w,h){
 const p=[[x,y],[x+w,y],[x,y+h],[x+w,y+h]].map(([a,b])=>v.convertToViewportPoint(a,b));
 assert.ok(p.every(q=>q.length===2&&q.every(Number.isFinite)));
 return [Math.min(...p.map(q=>q[0])),Math.min(...p.map(q=>q[1])),Math.max(...p.map(q=>q[0])),Math.max(...p.map(q=>q[1]))];
}
const norm=s=>s.normalize('NFC').replace(/\s+/gu,' ').trim();
function exactSpan(items,source){
 const needle=norm(source),matches=[],valid=x=>x&&typeof x.text==='string'&&x.text.length<=20000&&[x.x,x.y,x.w,x.h].every(Number.isFinite)&&x.w>=0&&x.h>0&&x.upright===true;
 if(!needle)return null;
 for(let i=0;i<items.length;i++){
  const start=items[i];if(!valid(start))continue;
  let joined='',lineStart=start,lines=1;
  for(let j=i;j<Math.min(items.length,i+32);j++){
   const v=items[j],last=items[j-1];if(!valid(v))break;
   if(j>i){
    if(Math.abs(v.y-last.y)<=1.25){if(v.x<last.x-.3||v.x>last.x+last.w+Math.max(8,last.h))break;}
    else{const down=last.y-v.y;if(++lines>6||down<last.h*.45||down>Math.max(last.h,v.h)*2.4||Math.abs(v.x-lineStart.x)>Math.max(12,start.h*2))break;lineStart=v;}
   }
   joined=norm(joined+' '+v.text);
   if(!needle.startsWith(joined))break;
   if(joined===needle){const span=items.slice(i,j+1);matches.push({start:i,end:j,itemsSha:H(JSON.stringify(span)),boxes:span.map(({x,y,w,h})=>[x,y,w,h])});break;}
  }
 }
 return matches.length===1?matches[0]:null;
}
export function verifyLetterNativeCustody(pin,items,pageGeometry,allLines){
 if(items.length>20000||H(JSON.stringify(items))!==pin.sourceNativeSHA||H(JSON.stringify(pageGeometry))!==pin.sourceGeometrySHA)return false;
 const source=allLines[pin.ordinal-1];if(typeof source!=='string'||H(source)!==pin.sourceSHA)return false;
 const spans=allLines.map(line=>allLines.filter(q=>norm(q)===norm(line)).length===1?exactSpan(items,line):null),span=spans[pin.ordinal-1];
 return !!span&&H(JSON.stringify(span))===pin.anchorSHA&&spans.filter(q=>q&&q.start<=span.end&&span.start<=q.end).length===1;
}
export async function loadLetterAnchorSources(root,heldout=null){
 const original=pins;
 const selected=heldout??original;
 if(heldout){assert.equal(heldout.schema,'letter-anchor-ab-heldout-source-v1');assert.equal(heldout.manifestSHA,original.manifestSHA);assert.equal(heldout.sourceReceiptRun,original.sourceReceiptRun);assert.deepEqual(heldout.previousSourceSHAs,original.rows.map(r=>r.sourceSHA));assert.equal(heldout.rows.length,9);assert.equal(new Set(heldout.rows.map(r=>r.sourceSHA)).size,9);assert.ok(heldout.rows.every(r=>!heldout.previousSourceSHAs.includes(r.sourceSHA)));}
 root=await realpath(root);
 const manifest=await readFile(path.join(root,'manifest.json'));assert.equal(H(manifest),pins.manifestSHA);
 const {getDocument,OPS,VerbosityLevel}=await import('pdfjs-dist/legacy/build/pdf.mjs');
 const {extractNativePdfPageText}=await import('../src/native-page-text.mjs');
 const registry=JSON.parse(manifest).rows,rows=[];
 if(!heldout){assert.equal(original.rows.length,5);assert.equal(new Set(original.rows.map(r=>r.document)).size,5);}
 for(const r of selected.rows){
  const m=registry.filter(x=>x.id===r.document);assert.equal(m.length,1);assert.equal(m[0].sha256,r.edition);
  assert.match(r.document,/^[a-z0-9-]+$/u);
  const locator=path.join(root,'fixtures',r.document+'.pdf');assert.equal(await realpath(locator),locator);assert.ok((await lstat(locator)).isFile());
  const file=await readFile(locator);assert.equal(H(file),r.edition);assert.equal(file.length,m[0].bytes);
  const task=getDocument({data:Uint8Array.from(file),isEvalSupported:false,disableFontFace:true,useSystemFonts:false,verbosity:VerbosityLevel.ERRORS});
  try{
   const pdf=await task.promise;assert.equal(pdf.numPages,m[0].pages);
   const pg=await pdf.getPage(r.page),raw=await pg.getTextContent(),viewport=pg.getViewport({scale:2}),section=(await extractNativePdfPageText({pg,raw,view:pg.getViewport({scale:1}),p:r.page,OPS})).section;
   const items=raw.items.filter(i=>typeof i.str==='string'&&i.str.trim()).map(i=>{const x=i.transform[4],y=i.transform[5],w=i.width,h=i.height;return {text:i.str,x,y,w,h,pixelBox:viewportBox(viewport,x,y,w,h),upright:Math.abs(i.transform[1])<.02&&Math.abs(i.transform[2])<.02&&i.transform[0]>0&&i.transform[3]>0};});
   assert.ok(verifyLetterNativeCustody(r,items,[pg.view,pg.rotate],section.units.map(u=>u.orig)),'exact current native source, geometry and exclusive anchor');
   const source=section.units[r.ordinal-1]?.orig;assert.equal(typeof source,'string');assert.equal(H(source),r.sourceSHA);
   assert.equal(section.units.filter(u=>H(u.orig)===r.sourceSHA).length,1);
   const plan=buildLetterPlan(source,parseGlossary(defaultTerms(r.profile)));assert.ok(plan);assert.equal(H(plan.legacy),r.legacyQuerySHA);assert.equal(plan.seq.length,r.anchorCount);
   rows.push({pin:r,source,plan});
  }finally{await task.destroy();}
 }
 return rows;
}
