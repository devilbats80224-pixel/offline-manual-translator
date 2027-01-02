import {sourceInkFont} from './native-artwork-source.mjs';
import {boundedSourceSHA256} from './bounded-source-sha.mjs';
import {pdfInk} from './pdf-style.mjs';
import {adjacentOperatorSnapshot} from './rotated-native-frame.mjs';
const close=(a,b,e)=>Number.isFinite(a)&&Number.isFinite(b)&&Math.abs(a-b)<=e;
const glyph=(list,i,ops)=>list?.fnArray?.[i]===ops.showText&&Array.isArray(list.argsArray?.[i]?.[0])&&list.argsArray[i][0].length<=1024&&list.argsArray[i][0].every(v=>Number.isFinite(v)||v&&typeof v.unicode==='string')?list.argsArray[i][0].map(v=>typeof v==='number'?'':v.unicode).join(''):null;
const digest=v=>boundedSourceSHA256(JSON.stringify(v));
const rectangle=(b,w,h)=>Array.isArray(b)&&b.length===4&&b.every(Number.isSafeInteger)&&b[0]>=0&&b[1]>=0&&b[2]>0&&b[3]>0&&b[0]+b[2]<=w&&b[1]+b[3]<=h;
// Both operands are explicit [left, top, width, height], never mixed
// rectangle conventions. Non-finite/degenerate source projections hold.
const overlap=(a,b)=>Math.min(a[0]+a[2],b[0]+b[2])>Math.max(a[0],b[0])&&Math.min(a[1]+a[3],b[1]+b[3])>Math.max(a[1],b[1]);
const plans=new WeakMap();
// A single PDF.js native text item may contain several separately reset
// showText operations. This is an ink-only candidate, never a permission to
// remove multiple independent rows or to flatten their translated styling.
// Each inter-show transition must have exactly one explicit upright matrix
// reset (otherwise omission could shift the advanced glyph cursor) and only
// finite char/word spacing. All operators, including inherited paint state,
// are compared against the original full-page snapshot at render time.
function resetShowGroup(source,list,ops){
 const snap=adjacentOperatorSnapshot(list);if(!snap)return null;
 const {fnArray:fn,argsArray:args}=snap.list;
 const spacing=new Set([ops.setCharSpacing,ops.setWordSpacing].filter(Number.isInteger));
 const candidates=[];
 for(let start=0;start<fn.length;start++){
  if(fn[start]!==ops.showText)continue;
  let text=glyph(snap.list,start,ops);if(!text?.trim()||!source.startsWith(text)||source===text)continue;
  const selected=[start];let resets=0;
  for(let j=start+1;j<Math.min(fn.length,start+40);j++){
   const a=args[j],op=fn[j];
   if(spacing.has(op)){
    if(!Array.isArray(a)||a.length!==1||!Number.isFinite(a[0])||Math.abs(a[0])>1000)break;
   }else if(op===ops.setTextMatrix){
    const m=a?.[0];if(++resets!==1||!Array.isArray(a)||a.length!==1||m?.length!==6||!Array.from(m).every(Number.isFinite)||m[0]<=0||m[3]<=0||Math.abs(m[1])>.02||Math.abs(m[2])>.02)break;
   }else if(op===ops.showText){
    const next=glyph(snap.list,j,ops);if(resets!==1||!next?.trim()||selected.length>=8)break;
    selected.push(j);text+=next;resets=0;
    if(!source.startsWith(text))break;
    if(text===source){candidates.push(selected.slice());break;}
   }else break;
  }
 }
 if(candidates.length!==1)return null;
 // A second lexical occurrence is ambiguous even if its resets or graphics
 // would have made it ineligible. Count all consecutive raw showText
 // sequences independently of the allowed transition grammar.
 const shows=fn.flatMap((op,i)=>op===ops.showText?[i]:[]);let lexical=0;
 for(let a=0;a<shows.length;a++){
  let text='';for(let b=a;b<Math.min(a+8,shows.length);b++){
   const part=glyph(snap.list,shows[b],ops);if(!part?.trim())break;
   text+=part;if(!source.startsWith(text))break;
   if(text===source){if(++lexical>1)return null;break;}
  }
 }
 if(lexical!==1)return null;
 const selected=candidates[0],style=sourceInkFont(snap.list,selected,ops);
 return style?.ink==='#000000'?{selected,style,seal:snap.seal}:null;
}

// PDF.js moveText resets x/y from lineX/lineY, not the showText-advanced
// cursor. Permit only the observed horizontal positive relative reset and
// one literal terminal space trimmed by native extraction. Internal spacing,
// other state, ambiguous lexical occurrence, and foreign text remain held.
function relativeResetShowGroup(source,list,ops,resolveFont,rendererVersion){
 if(rendererVersion!=='6.5.438'||typeof resolveFont!=='function'||!source||source!==source.trim()||!Number.isInteger(ops.moveText))return null;
 const snap=adjacentOperatorSnapshot(list);if(!snap)return null;
 const {fnArray:fn,argsArray:args}=snap.list;
 const boundedMove=i=>[ops.moveText,ops.setLeadingMoveText].filter(Number.isInteger).includes(fn[i])&&Array.isArray(args[i])&&args[i].length===2&&args[i].every(n=>Number.isFinite(n)&&Math.abs(n)<=10000)&&args[i].some(n=>n!==0);
 const isMove=i=>boundedMove(i)&&fn[i]===ops.moveText&&args[i][0]>0&&args[i][1]===0;
 const spacing=i=>[ops.setCharSpacing,ops.setWordSpacing].filter(Number.isInteger).includes(fn[i])&&Array.isArray(args[i])&&args[i].length===1&&Number.isFinite(args[i][0])&&Math.abs(args[i][0])<=1000;
 const font=i=>fn[i]===ops.setFont&&Array.isArray(args[i])&&args[i].length===2&&typeof args[i][0]==='string'&&Number.isFinite(args[i][1])&&args[i][1]>0;
 // The start and the very next foreign text must independently reset.
 // Neither clipping, paths, nor any unknown state may bridge the selected
 // owner boundary. Font changes outside the selected text are harmless only
 // before the new cursor reset.
 const boundedReset=(start,dir)=>{
  for(let i=start;i>=0&&i<fn.length&&Math.abs(i-start)<10;i+=dir){
   if(boundedMove(i))return true;
   if(dir>0&&Number.isInteger(ops.endText)&&fn[i]===ops.endText)return true;
   if(!spacing(i)&&!font(i))return false;
  }return false;
 };
 const candidates=[],wanted=source+' ';
 for(let start=0;start<fn.length;start++){
  if(fn[start]!==ops.showText||!boundedReset(start-1,-1))continue;
  let text=glyph(snap.list,start,ops);if(!text?.trim()||!wanted.startsWith(text))continue;
  const selected=[start];let resets=0;
  if(text===wanted&&boundedReset(start+1,1))candidates.push(selected.slice());
  for(let j=start+1;text!==wanted&&j<Math.min(fn.length,start+40);j++){
   if(spacing(j))continue;
   if(isMove(j)){if(++resets!==1)break;continue;}
   if(fn[j]!==ops.showText||resets!==1||selected.length>=8)break;
   const next=glyph(snap.list,j,ops);if(!next?.trim())break;
   selected.push(j);text+=next;resets=0;
   if(!wanted.startsWith(text))break;
   if(text===wanted&&boundedReset(j+1,1))candidates.push(selected.slice());
  }
 }
 if(candidates.length!==1)return null;
 // Independently reject every second exact or terminal-space occurrence,
 // regardless of whether the neighboring cursor grammar would admit it.
 const shows=fn.flatMap((op,i)=>op===ops.showText?[i]:[]);let lexical=0;
 for(let a=0;a<shows.length;a++){
  let text='';for(let b=a;b<Math.min(a+8,shows.length);b++){
   const part=glyph(snap.list,shows[b],ops);if(!part?.trim())break;
   text+=part;if(!wanted.startsWith(text))break;
   if(text===source||text===wanted){if(++lexical>1)return null;break;}
  }
 }
 if(lexical!==1)return null;
 const selected=candidates[0],style=sourceInkFont(snap.list,selected,ops);
 if(style?.ink!=='#000000')return null;
 const terminal=args[selected.at(-1)]?.[0]?.at(-1);
 // PDF.js 6.5.438 CanvasGraphics.showText skips ordinary glyph paint
 // precisely when !glyph.isInFont && !font.missingFile. A Unicode space
 // alone is not a blank glyph, especially with a missing/invalid font.
 if(!terminal||terminal.unicode!==' '||terminal.fontChar!==' '||terminal.isSpace!==true||terminal.isInFont!==false||
    terminal.accent!==null||terminal.isRotated!==false||terminal.vmetric!==undefined||!Number.isFinite(terminal.width)||terminal.width<0)return null;
 const resolved=resolveFont(style.font),flags=['missingFile','isInvalidPDFjsFont','isType3Font','vertical','loadedName'];
 if(!resolved||typeof resolved!=='object')return null;
 const proto=Object.getPrototypeOf(resolved),descriptor=(obj,key)=>obj&&Object.getOwnPropertyDescriptor(obj,key);
 // The pinned PDF.js FontFaceObject exposes these exact fields through
 // prototype getters over private font data. Capture their identities;
 // unknown or shadowing instance accessors never confer a blank proof.
 const pinnedFontPrototype=typeof descriptor(proto,'createNativeFontFace')?.value==='function'&&typeof descriptor(proto,'getPathGenerator')?.value==='function';
 const readers=flags.map(key=>{
  const d=descriptor(resolved,key),p=descriptor(proto,key);
  if(d)return Object.hasOwn(d,'value')?{key,own:true}:null;
  return pinnedFontPrototype&&typeof p?.get==='function'&&!p.set?{key,own:false,get:p.get}:null;
 });
 if(readers.some(x=>!x))return null;
 const fontCurrent=()=>{try{return resolveFont(style.font)===resolved&&Object.getPrototypeOf(resolved)===proto&&readers.every(r=>{
  const d=descriptor(resolved,r.key),p=descriptor(proto,r.key),expected=r.key==='loadedName'?style.font:false;
  if(r.own)return !!d&&Object.hasOwn(d,'value')&&d.value===expected;
  return !d&&p?.get===r.get&&!p.set&&r.get.call(resolved)===expected;
 });}catch{return false;}};
 if(!fontCurrent())return null;
 return {selected,style,seal:snap.seal,fontCurrent};
}

// One exact upright native show, not a guess based on text color or arbitrary
// OCR. The original glyph extent owns an actual selected-omission probe only.
export function planNeutralNativeInk({source,box,items,list,ops,viewport,probe,top,bottom,width,height,resolveFont,rendererVersion}={}){
 try{
  if(typeof source!=='string'||!source.trim()||source.length>240||!box||!Array.isArray(items)||items.length>60000||!list?.fnArray||list.fnArray.length>60000||!rectangle(probe,width,height)||!Number.isSafeInteger(width*height*4)||!Number.isFinite(top)||!Number.isFinite(bottom))return null;
  const matches=items.filter(i=>i?.str===source),item=matches[0],t=item?.transform;
  if(matches.length!==1||item.dir!=='ltr'||!Array.isArray(t)||t.length!==6||t.some(v=>!Number.isFinite(v))||t[0]<=0||t[3]<=0||Math.abs(t[1])>.02||Math.abs(t[2])>.02||!close(t[4],box.x,.2)||!close(t[5],box.y,.2)||!close(item.width,box.w,.5)||!close(item.height,box.h,.24))return null;
  const extent=(x,y,w,h)=>{
   if(![x,y,w,h].every(Number.isFinite)||w<=0||h<=0)return null;
   const p=[[x,y],[x+w,y],[x,y+h],[x+w,y+h]].map(q=>viewport.convertToViewportPoint(...q));
   if(p.some(q=>!Array.isArray(q)||q.length!==2||!q.every(Number.isFinite)))return null;
   const l=Math.min(...p.map(q=>q[0])),t=Math.min(...p.map(q=>q[1])),r=Math.max(...p.map(q=>q[0])),b=Math.max(...p.map(q=>q[1])),rw=r-l,rh=b-t;
   return Number.isFinite(rw)&&Number.isFinite(rh)&&rw>0&&rh>0?[l,t,rw,rh]:null;
  };
  const [l]=viewport.convertToViewportPoint(t[4],t[5]),[r]=viewport.convertToViewportPoint(t[4]+item.width,t[5]);
  const owned=[Math.floor(l),Math.floor(top),Math.ceil(r)-Math.floor(l),Math.ceil(bottom)-Math.floor(top)];
  if(!rectangle(owned,width,height)||owned[0]<probe[0]||owned[1]<probe[1]||owned[0]+owned[2]>probe[0]+probe[2]||owned[1]+owned[3]>probe[1]+probe[3])return null;
  // Individual other source shapes may not be covered by the measured crop.
  // Unknown non-upright neighbors are conservatively held here; the normal
  // layout route remains unchanged, and no neighbor is edited by this proof.
  for(const i of items){if(i===item||typeof i?.str!=='string'||!i.str.trim())continue;const m=i.transform;
   if(!Array.isArray(m)||m.length!==6||m.some(v=>!Number.isFinite(v))||Math.abs(m[1])>.02||Math.abs(m[2])>.02||m[0]<=0||m[3]<=0||!Number.isFinite(i.width)||!Number.isFinite(i.height))return null;
   const neighbor=extent(m[4],m[5]-i.height*.25,i.width,i.height*1.25);
   if(!neighbor||overlap(probe,neighbor))return null;
  }
  let selected=[];for(let i=0;i<list.fnArray.length;i++)if(glyph(list,i,ops)===source)selected.push(i);
  const group=selected.length===0?(resetShowGroup(source,list,ops)??relativeResetShowGroup(source,list,ops,resolveFont,rendererVersion)):null;
  if(group)selected=group.selected;
  const style=group?.style??(selected.length===1?sourceInkFont(list,selected,ops):null);
  if(!style||style.ink!=='#000000')return null;
  const index=selected[0],operand=group?null:digest(list.argsArray[index]);if(!group&&!operand)return null;
  const calls=new Set();let wrong=false;
  const complete=()=>{if(group?.fontCurrent&&!group.fontCurrent())wrong=true;return calls.size===selected.length&&!wrong;};
  const token=Object.freeze({font:style.font,owned:Object.freeze(owned),filter(i,actual){if(group?.fontCurrent&&wrong||!selected.includes(i))return true;
  if(calls.has(i)||i!==selected[calls.size]){wrong=true;return true;}calls.add(i);try{
   if(group){if(group.fontCurrent&&!group.fontCurrent()||adjacentOperatorSnapshot(actual)?.seal!==group.seal){wrong=true;return true;}}
   else{const rebound=sourceInkFont(actual,[i],ops);if(glyph(actual,i,ops)!==source||digest(actual.argsArray[i])!==operand||rebound?.font!==style.font||rebound?.ink!==style.ink){wrong=true;return true;}}
  }catch{wrong=true;return true;}return false;},selected:complete});
  plans.set(token,{width,height,probe:probe.slice(),selected:complete,used:false});return token;
 }catch{return null;}
}
const rgba=(a,n)=>a instanceof Uint8ClampedArray&&a.length===n*4&&a.every((x,i)=>i%4!==3||x===255);
const same=(a,b)=>a.length===b.length&&a.every((v,i)=>v===b[i]);
function crop(a,w,box){const [x,y,bw,bh]=box,c=new Uint8ClampedArray(bw*bh*4);for(let i=0;i<bh;i++)c.set(a.subarray(4*((y+i)*w+x),4*((y+i)*w+x+bw)),4*i*bw);return c;}
const neutralDark=ink=>{const m=typeof ink==='string'&&ink.match(/^rgb\((\d+), (\d+), (\d+)\)$/u);if(!m)return false;const c=m.slice(1).map(Number);return Math.max(...c)<80&&Math.max(...c)-Math.min(...c)<=20;};
// Only replace a *mixed-hue diagnostic* with independently proved neutral
// ink, never replace the original clean background or authorize a stamp.
export function recoverNeutralNativeInk({plan,width,height,probe,defaultOriginal,defaultFree,alphaOriginal,alphaFree,alphaSelected}={}){
 try{
  const sealed=plans.get(plan);
  if(!sealed||sealed.used||sealed.width!==width||sealed.height!==height||!Number.isSafeInteger(width)||!Number.isSafeInteger(height)||!Number.isSafeInteger(width*height*4)||!rectangle(probe,width,height)||!same(probe,sealed.probe)||!rectangle(plan.owned,width,height)||!sealed.selected())return null;
  sealed.used=true;
  const n=width*height,m=probe[2]*probe[3];if(!rgba(defaultOriginal,m)||!rgba(defaultFree,m)||![alphaOriginal,alphaFree,alphaSelected].every(a=>rgba(a,n)))return null;
  let defaultReason;pdfInk(defaultOriginal,defaultFree,d=>defaultReason=d.reason);if(defaultReason!=='mixed-hue')return null;
  const [l,t,w,h]=plan.owned;let changed=0;
  for(let k=0;k<n;k++){const i=k*4;if(alphaOriginal[i]===alphaSelected[i]&&alphaOriginal[i+1]===alphaSelected[i+1]&&alphaOriginal[i+2]===alphaSelected[i+2]&&alphaOriginal[i+3]===alphaSelected[i+3])continue;
   const x=k%width,y=Math.floor(k/width);if(x<l||x>=l+w||y<t||y>=t+h)return null;changed++;
  }
  if(changed===0)return null;
  const normal=crop(alphaOriginal,width,probe),free=crop(alphaFree,width,probe),selected=crop(alphaSelected,width,probe);
  if(!same(free,selected)||!same(free,defaultFree))return null;
  const a=pdfInk(normal,free),b=pdfInk(normal,selected);return a===b&&neutralDark(a)?a:null;
 }catch{return null;}
}
