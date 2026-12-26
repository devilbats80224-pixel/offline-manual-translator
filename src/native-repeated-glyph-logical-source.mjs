// Source-only logical readings of deliberately repeated native glyph passes.
// The original row/physical operations remain intact. No paint/translation,
// automatic memory, or permission to remove a decoded blank is returned.
import {adjacentOperatorSnapshot,nativeLineMatrix} from './rotated-native-frame.mjs';
import {nativeLineSourceProjection} from './native-item-ownership.mjs';
import {boundedSourceSHA256 as sha} from './bounded-source-sha.mjs';
const eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const close=(a,b)=>Number.isFinite(a)&&Number.isFinite(b)&&Math.abs(a-b)<.0001;
const glyphOK=g=>g&&typeof g.unicode==='string'&&g.unicode.length===1&&typeof g.fontChar==='string'&&g.isInFont===true&&g.isSpace===false&&g.isRotated===false&&!g.accent&&!g.vmetric&&Number.isFinite(g.width)&&g.width>0;
const fontOK=(f,id)=>f&&f.loadedName===id&&f.disableFontFace===true&&f.missingFile===false&&f.isInvalidPDFjsFont===false&&f.isType3Font===false&&f.vertical===false&&!f.remeasure&&eq(f.fontMatrix,[.001,0,0,.001,0,0]);
function pathArray(path){
 if(!ArrayBuffer.isView(path)||![Float32Array,globalThis.Float16Array].filter(Boolean).some(T=>Object.getPrototypeOf(path)===T.prototype))return null;
 const n=Object.getOwnPropertyDescriptor(Object.getPrototypeOf(Uint8Array.prototype),'length').get.call(path);
 if(n<4||n>8192||Reflect.ownKeys(path).length!==n)return null;
 const values=[];for(let i=0;i<n;i++){const d=Object.getOwnPropertyDescriptor(path,String(i));if(!d||!Object.hasOwn(d,'value')||!Number.isFinite(d.value))return null;values.push(d.value);}
 return values;
}
function glyphHull(path,m,size,x){
 let b=[Infinity,Infinity,-Infinity,-Infinity],open=false;
 for(let i=0;i<path.length;){
  const op=path[i++],n=[2,2,6,4,0][op];if(n===undefined||i+n>path.length||op!==0&&!open)return null;
  if(op===0)open=true;if(op===4)open=false;
  for(let j=0;j<n;j+=2){const a=path[i+j]*size+x,c=path[i+j+1]*size,px=m[0]*a+m[2]*c+m[4],py=m[1]*a+m[3]*c+m[5];b=[Math.min(b[0],px),Math.min(b[1],py),Math.max(b[2],px),Math.max(b[3],py)];}
  i+=n;
 }
 return b.every(Number.isFinite)&&b[0]<b[2]&&b[1]<b[3]?b:null;
}
const hullAll=bs=>[Math.min(...bs.map(b=>b[0])),Math.min(...bs.map(b=>b[1])),Math.max(...bs.map(b=>b[2])),Math.max(...bs.map(b=>b[3]))];
const overlap=(a,b)=>Math.max(0,Math.min(a[2],b[2])-Math.max(a[0],b[0]))*Math.max(0,Math.min(a[3],b[3])-Math.max(a[1],b[1]));
const area=b=>(b[2]-b[0])*(b[3]-b[1]);
const contained=(a,b)=>a[0]>=b[0]&&a[1]>=b[1]&&a[2]<=b[2]&&a[3]<=b[3];
function nativePair(unit,items){
 const pairs=[];
 for(let i=0;i+1<items.length;i++){
  const a=items[i],b=items[i+1],t=a.str,m=a.transform,n=b.transform;
  if(typeof t!=='string'||!t.trim()||t!==b.str||unit.orig!==t+t||a.dir!=='ltr'||b.dir!=='ltr'||a.fontName!==b.fontName||
     !Array.isArray(m)||!Array.isArray(n)||m.length!==6||n.length!==6||!m.every(Number.isFinite)||!n.every(Number.isFinite)||
     m[0]!==0||m[3]!==0||m[1]!==-m[2]||m[1]<=0||m.slice(0,5).some((v,j)=>v!==n[j])||!Number.isFinite(a.width)||!Number.isFinite(b.width)||!Number.isFinite(a.height)||!Number.isFinite(b.height)||a.height!==b.height)continue;
  const projected=nativeLineSourceProjection([a,b]);
  if(['text','orig','x','y','w','h'].every(k=>projected[k]===unit.boxes[0][k]))pairs.push({i,a,b,t});
 }
 return pairs.length===1?pairs[0]:null;
}
function rectangle(arg,OPS,paint=OPS.endPath){
 if(!Array.isArray(arg)||arg.length!==3||arg[0]!==paint||!Array.isArray(arg[1])||arg[1].length!==1)return null;
 const p=Array.from(arg[1][0]??[]),r=Array.from(arg[2]??[]);
 if(r.length!==4||!r.every(Number.isFinite)||r[0]>=r[2]||r[1]>=r[3])return null;
 const [l,b,h,t]=r;return eq(p,[0,l,b,1,h,b,1,h,t,1,l,t,4])?r:null;
}
const clipUnion=(a,b)=>{if(a[0]>b[0])[a,b]=[b,a];return a[1]===b[1]&&a[3]===b[3]&&a[2]===b[0]?[a[0],a[1],b[2],a[3]]:null;};
// Scan only the pinned simple PDF.js text dialect. Other saved graphics are
// allowed only inside balanced restore scopes; selected clip candidates must
// be a complete isolated save/clip/rectangle/BT/single show/ET/restore block.
// Unknown top-level paint/CTM state never enters a candidate.
function collect(list,OPS,kind){
 const {fnArray:fn,argsArray:a}=list,shows=[],allShows=[],stack=[],topPaint=[];let st={font:null,size:0,cs:0,ws:0,offset:0,reset:-1,bt:-1,black:true},open=false;
 const simple=new Set([OPS.beginText,OPS.endText,OPS.dependency,OPS.setTextMatrix,OPS.showText,OPS.moveText,OPS.setLeadingMoveText,OPS.setFlatness].filter(Number.isInteger));
 const nested=new Set([...simple,OPS.eoClip,OPS.clip,OPS.constructPath,OPS.setFillRGBColor,OPS.transform,OPS.paintImageXObject,OPS.setFont,OPS.setCharSpacing,OPS.setWordSpacing].filter(Number.isInteger));
 for(let n=0;n<fn.length;n++){
  const op=fn[n],v=a[n],depth=stack.length;
  if(op===OPS.save){stack.push({...st,open,save:n});continue;}
  if(op===OPS.restore){const old=stack.pop();if(!old)return null;open=old.open;st={...old};continue;}
  if(op===OPS.beginText){if(open||v!==null&&(!Array.isArray(v)||v.length))return null;open=true;st.bt=n;st.reset=-1;st.offset=0;}
  else if(op===OPS.endText){if(!open||v!==null&&(!Array.isArray(v)||v.length))return null;open=false;}
  else if(op===OPS.dependency){if(!Array.isArray(v)||!v.length||!v.every(x=>typeof x==='string'&&x.length))return null;}
  else if(op===OPS.setFlatness){if(!Array.isArray(v)||v.length!==1||!Number.isFinite(v[0])||v[0]<0||v[0]>100)return null;}
  else if(op===OPS.setFont){if(!Array.isArray(v)||v.length!==2||typeof v[0]!=='string'||!Number.isFinite(v[1])||v[1]<=0||v[1]>100)return null;[st.font,st.size]=v;}
  else if(op===OPS.setCharSpacing||op===OPS.setWordSpacing){if(!Array.isArray(v)||v.length!==1||!Number.isFinite(v[0]))return null;if(op===OPS.setCharSpacing)st.cs=v[0];else st.ws=v[0];}
  else if(op===OPS.setFillRGBColor){if(!Array.isArray(v)||v.length!==1||!/^#[\da-f]{6}$/iu.test(v[0]))return null;st.black=v[0]==='#000000';}
  else if(op===OPS.setTextMatrix||op===OPS.moveText||op===OPS.setLeadingMoveText){const q=op===OPS.setTextMatrix?v?.[0]:v,arity=op===OPS.setTextMatrix?6:2;if(!open||q?.length!==arity||!Array.from(q).every(Number.isFinite))return null;st.offset=0;st.reset=n;}
  else if(op===OPS.showText){
   if(!open||!st.font||!st.size||!Array.isArray(v?.[0]))return null;
   const gs=[];
   for(const g of v[0]){if(typeof g==='number'){if(!Number.isFinite(g))return null;st.offset-=g*st.size*.001;continue;}if(!g||typeof g.unicode!=='string'||!Number.isFinite(g.width))return null;gs.push({g,x:st.offset});st.offset+=g.width*st.size*.001+st.cs+(g.isSpace?st.ws:0);}
   const state=st.reset>=0?nativeLineMatrix(fn,a,OPS,n,false):null,m=state?.matrix;let clip=null;
   if(st.black&&m){
     if(depth===1){
      const k=stack[0].save;
      if(fn[k+1]===OPS.clip&&fn[k+2]===OPS.constructPath&&fn[k+3]===OPS.beginText&&st.bt===k+3&&fn[n+1]===OPS.endText&&fn[n+2]===OPS.restore&&fn[n-1]===OPS.setTextMatrix&&
         fn.slice(k+4,n-1).every(x=>[OPS.setCharSpacing,OPS.setWordSpacing].includes(x)))clip=rectangle(a[k+2],OPS);
     }
     if(depth===0||clip)shows.push({n,gs,raw:v[0],m,font:st.font,size:st.size,cs:st.cs,ws:st.ws,bt:st.bt,reset:st.reset,depth,clip});
    }
    allShows.push({n,gs,m,font:st.font,size:st.size,depth,clip});
  }else if(!depth&&op===OPS.constructPath){const r=rectangle(v,OPS,OPS.fill);if(!r||!st.black)return null;topPaint.push(r);}
  else if(!depth&&!simple.has(op))return null;else if(depth&&!nested.has(op))return null;
  if(shows.length>4000||allShows.length>8000)return null;
 }
 return stack.length===0&&!open?{shows,allShows,topPaint}:null;
}
function foreignClear(items,pair,bounds){
 for(let i=0;i<items.length;i++){const r=items[i];if(i===pair.i||i===pair.i+1||!r.str?.trim())continue;
  const m=r.transform;if(!Array.isArray(m)||m.length!==6||m[0]!==0||m[3]!==0||m[1]<=0||m[1]!==-m[2]||![r.width,r.height,m[4],m[5]].every(Number.isFinite))return false;
  // Broad original advance/height protection, never a glyph deletion mask.
  if(overlap([m[4]-r.height,m[5],m[4],m[5]+r.width],bounds)>0)return false;
 }
 return true;
}
const text=show=>show.gs.map(x=>x.g.unicode).join('');
const mapped=(show,gs)=>[show.m[0]*show.size,show.m[1]*show.size,show.m[2]*show.size,show.m[3]*show.size,show.m[4]+show.m[0]*gs.x,show.m[5]+show.m[1]*gs.x];
const sameMatrix=(a,b)=>a?.length===6&&b?.length===6&&a.every((v,i)=>close(v,b[i]));
// One source row, one raw pair, exact original list and resolved font/path.
// The source result is an incomplete/label reading; no prose escalation.
function evaluateRepeatedNativeGlyph({unit,items,list,OPS,rotation,resolveFont,resolvePath,kind}={},structural=false){
 try{
  if(!['overprint','multi-clip'].includes(kind)||rotation!==90||unit?.boxes?.length!==1||unit.orig!==unit.text||typeof unit.orig!=='string'||unit.orig.length>240||!Array.isArray(items)||items.length>1500||!structural&&(typeof resolveFont!=='function'||typeof resolvePath!=='function'))return null;
  const pair=nativePair(unit,items),snap=adjacentOperatorSnapshot(list);
  if(!pair||!snap)return null;
  const rawSeal=()=>adjacentOperatorSnapshot({fnArray:items.map(()=>0),argsArray:items})?.seal,rawBound=rawSeal();
  const unitBound=JSON.stringify([unit.orig,unit.text,unit.boxes]),boxRef=unit.boxes[0],boxArray=unit.boxes,refs=items.slice(),transforms=items.map(r=>r.transform),fnRef=list.fnArray,argsRef=list.argsArray;let revoked=false;
  const current=()=>{if(revoked)return false;try{if(!rawBound||refs.length!==items.length||refs.some((r,i)=>r!==items[i]||r.transform!==transforms[i])||list.fnArray!==fnRef||list.argsArray!==argsRef||rawSeal()!==rawBound||unit.boxes!==boxArray||unit.boxes[0]!==boxRef||JSON.stringify([unit.orig,unit.text,unit.boxes])!==unitBound||adjacentOperatorSnapshot(list)?.seal!==snap.seal)revoked=true;}catch{revoked=true;}return !revoked;};
  const collected=collect(snap.list,OPS,kind);if(!collected)return null;const {shows,allShows,topPaint}=collected;
  const {a,b,t}=pair,candidates=[];
  for(let i=0;i<shows.length;i++){
   if(kind==='overprint'){
    const [x,y,z]=shows.slice(i,i+3);
    if(!z||x.depth||y.depth||z.depth||x.n+2!==y.n||y.n+2!==z.n||snap.list.fnArray[x.n+1]!==OPS.setCharSpacing||snap.list.fnArray[y.n+1]!==OPS.setCharSpacing||
       x.bt!==y.bt||x.bt!==z.bt||x.reset!==y.reset||x.reset!==z.reset||x.font!==a.fontName||x.font!==y.font||x.font!==z.font||x.size!==y.size||x.size!==z.size||
       text(x)+text(y)!==t||text(z)!==t||[x,y,z].some(q=>q.raw.some(g=>typeof g==='number'))||y.cs>=0||!sameMatrix(mapped(x,x.gs[0]),a.transform)||!sameMatrix(mapped(z,z.gs[0]),b.transform))continue;
    candidates.push({first:[x,y],second:[z],space:null});
   }else{
    const [x,y,space,z]=shows.slice(i,i+4);
    if(!z||!x.clip||!y.clip||!z.clip||space.depth||text(space)!==' '||space.gs.length!==1||space.raw.length!==1||!eq(y.clip,z.clip)||!clipUnion(x.clip,y.clip)||
       x.font!==a.fontName||[y,space,z].some(q=>q.font!==x.font||q.size!==x.size)||x.size!==1||
       text(x)!==t.replace(/ /g,'')||text(y)+' '+text(z)!==t||!sameMatrix(mapped(x,x.gs[0]),a.transform)||!sameMatrix(mapped(y,y.gs[0]),b.transform)||
       x.raw.filter(v=>typeof v==='number').length!==1||x.raw.find(v=>typeof v==='number')>=0||x.raw.findIndex(v=>typeof v==='number')!==y.gs.length)continue;
    candidates.push({first:[x],second:[y,z],space});
   }
  }
  if(candidates.length!==1||!current())return null;
  const {first,second,space}=candidates[0];
  const left=first.flatMap(s=>s.gs.map(g=>({s,...g}))),right=second.flatMap(s=>s.gs.map(g=>({s,...g})));
  if(left.length!==right.length||left.length<2||left.length>80||!left.every((x,i)=>glyphOK(x.g)&&glyphOK(right[i].g)&&eq(x.g,right[i].g)))return null;
  if(structural){
   // Only a bounded locator for the isolated realm; no source-reading/paint
   // claim until the original full path/foreign/suffix proof below succeeds.
   const shows=[...first,...(space?[second[0],space,second[1]]:second)];
   const glyphChars=[...new Set(shows.flatMap(s=>s.gs.map(({g})=>g.fontChar)))];
   if(!current()||glyphChars.some(c=>typeof c!=='string'||c.length>8))return null;
   return Object.freeze({kind,fontName:a.fontName,source:t,originalSource:unit.orig,rawIndices:Object.freeze([pair.i,pair.i+1]),operators:Object.freeze(shows.map(s=>s.n)),glyphChars:Object.freeze(glyphChars),
    geometry:JSON.stringify([a.transform,b.transform,a.width,b.width,a.height,b.height,unit.boxes.map(({x,y,w,h})=>[x,y,w,h])]),
    glyphGraph:JSON.stringify(shows.map(({n,gs,raw,m,size,cs,ws,bt,reset,depth,clip})=>[n,gs,raw,m,size,cs,ws,bt,reset,depth,clip]))});
  }
  const font=resolveFont(a.fontName);
  if(!current()||!fontOK(font,a.fontName))return null;
  const fontMatrix=font.fontMatrix,fontBound=JSON.stringify(fontMatrix),paths=new Map();
  const pathCurrent=()=>{
   if(!current()||!fontOK(font,a.fontName)||font.fontMatrix!==fontMatrix||JSON.stringify(font.fontMatrix)!==fontBound){revoked=true;return false;}
   for(const {original,values} of paths.values()){if(!eq(pathArray(original),values)){revoked=true;return false;}}
   return true;
  };
  const getPath=c=>{
   if(!paths.has(c)){
    if(!pathCurrent())return null;
    const original=resolvePath(font,c),values=pathArray(original);
    if(!values||!pathCurrent())return null;
    paths.set(c,{original,values});
   }
   return pathCurrent()?paths.get(c).values:null;
  };
  const leftH=[],rightH=[];
  for(let i=0;i<left.length;i++){const l=left[i],r=right[i],path=getPath(l.g.fontChar);if(!path)return null;const p=glyphHull(path,l.s.m,l.s.size,l.x),q=glyphHull(path,r.s.m,r.s.size,r.x);if(!p||!q||overlap(p,q)/Math.min(area(p),area(q))<.995)return null;leftH.push(p);rightH.push(q);}
  const span=gs=>{const a=gs[0],b=gs.at(-1);return b.s.m[5]+b.s.m[1]*(b.x+b.g.width*b.s.size*.001)-(a.s.m[5]+a.s.m[1]*a.x);};
  if(!close(span(left),a.width)||!close(span(right),b.width))return null;
  const hull=hullAll([...leftH,...rightH]);
  if(!foreignClear(items,pair,hull)||topPaint.some(r=>overlap(r,hull)>0))return null;
  const selectedOps=new Set([...first,...second,...(space?[space]:[])].map(s=>s.n)),lastSelected=Math.max(...selectedOps);
  for(const s of allShows){
   if(selectedOps.has(s.n))continue;
   // Full-list textual custody, even after the selected pair: another
   // top-level authored show whose advance envelope enters this owner is
   // foreign, regardless of whether PDF.js produced a native text item.
   if(s.m&&(!s.depth||s.clip)){
    for(const {g,x} of s.gs){if(!g.unicode?.trim())continue;
     const w=g.width*s.size*.001,h=s.size,m=s.m;
     const corners=[[x,0],[x+w,0],[x,h],[x+w,h]].map(([u,v])=>[m[0]*u+m[2]*v+m[4],m[1]*u+m[3]*v+m[5]]);
     const b=[Math.min(...corners.map(p=>p[0])),Math.min(...corners.map(p=>p[1])),Math.max(...corners.map(p=>p[0])),Math.max(...corners.map(p=>p[1]))];
     const bounded=s.clip?[Math.max(b[0],s.clip[0]),Math.max(b[1],s.clip[1]),Math.min(b[2],s.clip[2]),Math.min(b[3],s.clip[3])]:b;
     if(area(bounded)>0&&bounded[0]<bounded[2]&&bounded[1]<bounded[3]&&overlap(bounded,hull)>0)return null;
    }
   }else if(!s.m||s.depth&&!s.clip){
    // No reconstructed matrix/clip authority. A repeated complete matching
    // label in such a scope may not be silently excluded from uniqueness.
    if(s.n>lastSelected&&text(s).trim()||s.font===a.fontName&&text(s).replace(/ /g,'')===t.replace(/ /g,''))return null;
   }
  }
  if(kind==='multi-clip'){
   if(!contained(hull,clipUnion(first[0].clip,second[0].clip)))return null;
   const g=space.gs[0].g;
   // No assumption that Unicode space means blank ink: the raw operator is
   // retained, and its exact nonpaintable glyph state is checked in the
   // pinned font. It is only a source reading separator.
   if(g.unicode!==' '||g.fontChar!=='\u0003'||g.isSpace!==false||g.isInFont!==false||g.isRotated!==false||g.accent||g.vmetric||!Number.isFinite(g.width)||g.width<=0||!getPath(g.fontChar))return null;
   const p=mapped(space,space.gs[0]),next=mapped(second[1],second[1].gs[0]),prior=leftH[second[0].gs.length-1];
   if(p[4]!==b.transform[4]&&!close(p[4],b.transform[4])||!(p[5]>prior[1]&&p[5]<next[5]))return null;
  }else{
   // The authored negative spacing is the rewind. Require its actual
   // second baseline and every glyph to be in the measured original
   // repeated owner, not just two similar nearby strings.
   const pre=first[0],tail=first[1],repeat=second[0];
   if(!(tail.cs<0&&repeat.gs[0].x-pre.gs[0].x===((tail.gs.at(-1).x+tail.gs.at(-1).g.width*tail.size*.001+tail.cs)-pre.gs[0].x)))return null;
  }
  if(!pathCurrent())return null;
  return Object.freeze({source:t,sourceSHA:sha(t),previousSourceSHA:sha(unit.orig),rawIndices:Object.freeze([pair.i,pair.i+1]),operators:Object.freeze([...first.map(s=>s.n),...(space?[second[0].n,space.n,second[1].n]:second.map(s=>s.n))]),kind,sourceOnly:true,paintAuthority:false,automaticStore:false,reusePreviousMemory:false});
 }catch{return null;}
}

export function repeatedNativeGlyphLogicalSource(input){return evaluateRepeatedNativeGlyph(input);}
export function repeatedNativeGlyphCandidate(input){return evaluateRepeatedNativeGlyph(input,true);}
