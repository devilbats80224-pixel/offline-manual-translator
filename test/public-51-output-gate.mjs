import {sha} from './public-51-batch-gate.mjs';
import {translationIssues} from '../src/translation-quality.mjs';
import {readPublisherLiteralTable} from '../src/publisher-literal-table.mjs';
const need=x=>{if(!x)throw Error('output census guard');};
const norm=x=>x.normalize('NFC').replace(/\s+/gu,' ').trim();
const compact=x=>norm(x).replace(/ /gu,'');
const han=x=>/\p{Script=Han}/u.test(x),latin=x=>/[A-Za-z]/u.test(x);
const numberOnly=/^(?:[-+−±]?(?:\d+(?:\.\d+)?|\.\d+)(?:\s*[%°℃″′])?)(?:\s*[-–/,.:]\s*\d+(?:\.\d+)?)*$/u;
const counts=keys=>Object.fromEntries(keys.split(' ').map(k=>[k,0]));
const validItems=a=>Array.isArray(a)&&a.length<=20000&&a.every(i=>typeof i.text==='string'&&i.text.length<=20000&&[i.x,i.y,i.w,i.h].every(Number.isFinite));
const within=(i,s)=>Math.abs(i.x-s.x)<=2&&Math.abs(i.y-s.y)<=2&&i.w>=0&&i.h>=0;
const layoutBad=new Set(['overflow','image-overlap','style-unresolved','unsupported-layout','native-paper-safety-unplaced','image-caption-unplaced','manual-image-caption-unplaced']);
function exactMatches(items,text){
 const needle=compact(text),hits=[];
 if(!needle)return [];
 // Contiguous native items on the same physical baseline only. Distinct
 // duplicate occurrences are ambiguous, never assigned by DOM index.
 for(let i=0;i<items.length;i++){
  let joined='';const first=items[i];
  for(let j=i;j<Math.min(items.length,i+8);j++){
   const v=items[j],last=items[j-1];
   if(j>i&&(Math.abs(v.y-first.y)>1||v.x<last.x-.3||v.x>last.x+last.w+8))break;
   joined+=compact(v.text);
   if(!needle.startsWith(joined))break;
   if(joined===needle){hits.push({start:i,end:j,box:{x:first.x,y:first.y,w:v.x+v.w-first.x,h:Math.max(...items.slice(i,j+1).map(z=>z.h))}});break;}
  }
 }
 return hits;
}
function uniqueExact(items,text){const matches=exactMatches(items,text);return matches.length===1?matches[0]:null;
}
export function comparePage({page,body=null,ocr=null,native,output=null,layout=[],samePageGeometry=false}){
 need(Number.isInteger(page)&&page>0&&validItems(native)&&(!output||validItems(output))&&Array.isArray(layout)&&layout.length<=20000);
 const result={page,nativeItems:native.length,nativeBoundItems:0,nativeUnboundItems:native.length,bodyRows:0,ocrRows:0,bodyPaired:false,ocrPaired:false,visualCoverage:'unverified',
  reading:counts('knownLiteral unchangedEnglishCandidate noChineseCandidate emptyTarget screenFlagged chineseScreenClear unknown'),
  placement:counts('knownLiteral actualUnplacedReport unchangedNativeRegion searchableAtOriginalAnchor unknown'),
  semanticAcceptance:0,nativeVisibleAcceptance:0,termActivation:'unverified'};
 const seen=new Set();
 for(const [kind,pair] of [['body',body],['ocr',ocr]]){
  if(!pair||!Array.isArray(pair.source)||!Array.isArray(pair.target)||pair.source.length!==pair.target.length||
    pair.source.length>20000||!pair.source.every(x=>typeof x==='string'&&x.length<=20000)||!pair.target.every(x=>typeof x==='string'&&x.length<=20000))continue;
  result[kind+'Paired']=true;result[kind+'Rows']=pair.source.length;
  const countsBySource=new Map();for(const s of pair.source){const k=compact(s);countsBySource.set(k,(countsBySource.get(k)??0)+1);}
  for(let i=0;i<pair.source.length;i++){
   const s=pair.source[i],t=pair.target[i],same=norm(s)===norm(t),sourceMatch=kind==='body'&&countsBySource.get(compact(s))===1?uniqueExact(native,s):null;
   if(sourceMatch){for(let j=sourceMatch.start;j<=sourceMatch.end;j++)seen.add(j);}
   // Exemptions use explicit current package source-table rule or pure
   // numeric punctuation, never uppercase/no-Han alone.
   const exactLiteral=Boolean(same&&sourceMatch&&(numberOnly.test(norm(s))||readPublisherLiteralTable(s,pair.source)===s));
   let reading='unknown';
   if(exactLiteral)reading='knownLiteral';
   else if(!t.trim()&&s.trim())reading='emptyTarget';
   else if(same&&latin(s))reading='unchangedEnglishCandidate';
   else if(latin(s)&&!han(t))reading='noChineseCandidate';
   else if(latin(s)&&han(t))reading=translationIssues(s,t,false).length?'screenFlagged':'chineseScreenClear';
   result.reading[reading]++;
   let placement='unknown';
   const matched=layout.filter(r=>r?.page===page&&typeof r.source==='string'&&typeof r.translation==='string'&&norm(r.source)===norm(s)&&norm(r.translation)===norm(t));
   if(exactLiteral)placement='knownLiteral';
   else if(matched.length===1&&layoutBad.has(matched[0].state))placement='actualUnplacedReport';
   else if(sourceMatch&&output&&samePageGeometry&&compact(s)!==compact(t)&&han(t)){
    const target=uniqueExact(output,t),old=exactMatches(output,s);
    if(old.some(x=>within(x.box,sourceMatch.box)))placement='unchangedNativeRegion';
    else if(target&&within(target.box,sourceMatch.box)&&old.length===0)
      placement='searchableAtOriginalAnchor';
   }
   result.placement[placement]++;
  }
 }
 result.nativeBoundItems=seen.size;result.nativeUnboundItems=native.length-seen.size;
 return result;
}
export function outputIdentity({sourceSha,packageSha,outputSha,rows}){
 need([sourceSha,packageSha,outputSha].every(x=>/^[a-f0-9]{64}$/u.test(x))&&Array.isArray(rows)&&rows.every((p,i)=>p.page===i+1));
 return sha(JSON.stringify([sourceSha,packageSha,outputSha,rows]));
}
