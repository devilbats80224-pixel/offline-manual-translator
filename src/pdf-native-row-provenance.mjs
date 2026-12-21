import {inspectNativeRawShowScope,tokenize} from './pdf-native-row-span-pilot.mjs';
const hash=async data=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',data)),x=>x.toString(16).padStart(2,'0')).join('');
const latin1=s=>Uint8Array.from(s,c=>c.charCodeAt(0));
const normalized=s=>typeof s==='string'?s.normalize('NFC').replace(/\s+/gu,''):'';
const box=b=>Array.isArray(b)&&b.length===4&&b.every(Number.isFinite)&&b[0]<b[2]&&b[1]<b[3];
const envelops=(a,b)=>a[0]<=b[0]&&a[1]<=b[1]&&a[2]>=b[2]&&a[3]>=b[3];
const shared=(a,b)=>Math.min(a[2],b[2])>Math.max(a[0],b[0])&&Math.min(a[3],b[3])>Math.max(a[1],b[1]);
const same=(a,b)=>b&&Object.keys(a).every(k=>a[k]===b[k]);
function key(run){return JSON.stringify([run.text,run.bounds,run.state,run.glyphs]);}
const allowedCommands=new Set('BT ET Tf Tc Tw Tz Tr Tm Td TD T* TL Ts Tj TJ q Q cm gs Do CS cs SC sc SCN scn rg RG g G k K MP w J j M i m l c v y h re S s f f* n b B b* B*'.split(' '));
function sane(run){return run&&typeof run.text==='string'&&run.text.length<=1024&&box(run.bounds)&&run.state&&
 Array.isArray(run.glyphs)&&run.glyphs.length>0&&run.glyphs.length<=256;}

function uniqueWholeRunGroup(runs,unit){
 const words=unit.boxes.map(x=>normalized(x.text));
 if(words.some(x=>!x)||normalized(unit.text)!==words.join('')||words.join('').length>1000)return null;
 const groups=[];
 for(let start=0;start<runs.length;start++){
  if(!normalized(runs[start].text))continue;
  const picked=[];let i=start;
  for(const want of words){
   while(i<runs.length&&!normalized(runs[i].text))i++;
   let owned='';
   do{
    const token=normalized(runs[i]?.text);
    if(!token)break;
    owned+=token;
    if(!want.startsWith(owned))break;
    picked.push(i++);
   }while(owned!==want&&picked.length<16);
   if(owned!==want){picked.length=0;break;}
  }
  if(picked.length===0||picked.length>16)continue;
  groups.push(picked);
 }
 return groups.length===1?groups[0]:null;
}

// Isolated provenance protocol only. Independent local readers reopen both
// original and a no-paint text-mode marker copy; callers must implement those
// readers, not synthesize metadata from request claims. No UI imports this.
export async function produceNativeRowProvenance({source,pageNumber,unit,region,adapters}={}){
 if(!(source instanceof Uint8Array)||source.length<14||source.length>32*1024*1024||
    [37,80,68,70,45].some((v,i)=>source[i]!==v)||!globalThis.crypto?.subtle||
    !Number.isSafeInteger(pageNumber)||pageNumber<1||pageNumber>2048||
    typeof adapters?.read!=='function'||typeof adapters?.probe!=='function'||!box(region)||!unit)return null;
 const immutable=new Uint8Array(source);
 let target,sourceRect;
 try{target=structuredClone(unit);sourceRect=structuredClone(region);}catch{return null;}
 if(!Array.isArray(target.boxes)||target.boxes.length<2||target.boxes.length>3||
    target.boxes.some(b=>!b||![b.x,b.y,b.w,b.h].every(Number.isFinite)||b.w<=0||b.h<=0||!normalized(b.text)))return null;
 try{
  const sourceSha=await hash(immutable),sent={sourceSha,pageNumber};
  const original=await adapters.read({pdfBytes:immutable.slice(),...sent});
  if(!same(sent,original)||!/^[1-9]\d{0,7} \d{1,5} R$/u.test(original.streamRef??'')||
     !(original.decoded instanceof Uint8Array)||original.decoded.length>65536||
     !Array.isArray(original.runs)||original.runs.length>96||!original.runs.every(sane)||
     !Array.isArray(original.units)||original.units.length>1024)return null;
  const copy=structuredClone({runs:original.runs,units:original.units,graphics:original.graphics});
  const normalizedTarget=normalized(target.text);
  const sameUnit=copy.units.filter(u=>normalized(u?.text)===normalizedTarget);
  if(!normalizedTarget||sameUnit.length!==1||JSON.stringify(sameUnit[0].boxes)!==JSON.stringify(target.boxes))return null;
  const decoded=new Uint8Array(original.decoded),decodedSha=await hash(decoded),streamRef=original.streamRef;
  if(original.decodedSha!==decodedSha)return null;
  const text=Array.from(decoded,c=>String.fromCharCode(c)).join('');
  const words=tokenize(text);
  if(!words||words.some((t,i)=>t.kind==='word'&&(!allowedCommands.has(t.word)||t.word==='MP'&&words[i-1]?.kind!=='name')))return null;
  const raw=inspectNativeRawShowScope(text,copy.graphics,sourceRect);
  if(!raw||raw.length!==copy.runs.length||raw.length>96)return null;
  const found=uniqueWholeRunGroup(copy.runs,target);
  if(!found||found.length<2)return null;
  const chosen=new Set(found),nearby=copy.runs.filter((r,i)=>normalized(r.text)&&!chosen.has(i));
  if(nearby.length>128||found.some(i=>!envelops(sourceRect,copy.runs[i].bounds)||nearby.some(n=>shared(n.bounds,copy.runs[i].bounds))))return null;
  let probeText=text;
  for(const span of raw.toReversed())probeText=probeText.slice(0,span.from)+' 3 Tr 0 Tr '+probeText.slice(span.from);
  const probeSha=await hash(latin1(probeText));
  const identity={...sent,streamRef,decodedSha};
  const witnessed=await adapters.probe({pdfBytes:immutable.slice(),...identity,probeText});
  if(!same({...identity,probeSha},witnessed)||!Array.isArray(witnessed.runs)||witnessed.runs.length!==raw.length||
     witnessed.runs.some((run,i)=>!sane(run)||run.probeMarker!==i||key(run)!==key(copy.runs[i])))return null;
  const native=[];
  for(const i of found){
   const {from,to,state,k,explicitMatrix,transformed}=raw[i],r=copy.runs[i];
   if(!explicitMatrix||transformed||Object.entries(state).some(([k,v])=>k!=='mode'&&r.state[k]!==v)||
      r.state.horizontal!==true||r.state.fontMatrix!==.001)return null;
   native.push({offset:from,length:to-from,operandSha:await hash(decoded.subarray(from,to)),showKind:k,streamRef,
    bounds:r.bounds,mode:0,textState:r.state,glyphs:r.glyphs,operatorOrdinal:i,glyphText:r.text});
  }
  return {status:'isolated-provenance-only',sourceSha,streamRef,pageNumber,probeSha,
   receipt:{streamRef,sha256:decodedSha,sourceRect,spans:native.map(({offset,length,operandSha,showKind,bounds})=>({offset,length,operandSha,showKind,bounds}))},
   native,nearby:nearby.map(r=>({bounds:r.bounds})),graphics:copy.graphics};
 }catch{return null;}
}
