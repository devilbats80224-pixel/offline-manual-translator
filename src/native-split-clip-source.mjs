// Source-only proof for complementary clipped repetitions. Never supplies
// a glyph omission, overlay, TM record or approved translation.
import {adjacentOperatorSnapshot} from './rotated-native-frame.mjs';
import {nativeLineSourceProjection} from './native-item-ownership.mjs';
const eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const close=(a,b)=>Number.isFinite(a)&&Number.isFinite(b)&&Math.abs(a-b)<.0001;
const exactRect=(a,OPS)=>{
 if(!Array.isArray(a)||a.length!==3||a[0]!==OPS.endPath||!Array.isArray(a[1])||a[1].length!==1)return null;
 const p=Array.from(a[1][0]??[]),r=Array.from(a[2]??[]);
 if(r.length!==4||!r.every(Number.isFinite)||r[0]>=r[2]||r[1]>=r[3])return null;
 const [l,b,h,t]=r;
 return eq(p,[0,l,b,1,h,b,1,h,t,1,l,t,4])?r:null;
};
const union=(a,b)=>{
 if(a[0]>b[0])[a,b]=[b,a];
 if(a[1]===b[1]&&a[3]===b[3]&&a[2]===b[0])return [a[0],a[1],b[2],a[3]];
 return null;
};
const hull=(path,m,advance)=>{
 let box=[Infinity,Infinity,-Infinity,-Infinity],closed=true;
 if(!path||path.length<1||path.length>8192)return null;
 for(let i=0;i<path.length;){
  const op=path[i++],n=[2,2,6,4,0][op];
  if(n===undefined||i+n>path.length||op!==0&&op!==4&&closed)return null;
  if(op===0)closed=false;
  if(op===4){if(closed)return null;closed=true;}
  for(let j=0;j<n;j+=2){
   const x=path[i+j]+advance,y=path[i+j+1],px=m[0]*x+m[2]*y+m[4],py=m[1]*x+m[3]*y+m[5];
   if(!Number.isFinite(px)||!Number.isFinite(py))return null;
   box=[Math.min(box[0],px),Math.min(box[1],py),Math.max(box[2],px),Math.max(box[3],py)];
  }i+=n;
 }
 return closed&&box.every(Number.isFinite)?box:null;
};
// Only top-level simple text state and individually restored graphics scopes.
// A selected clip must be a complete isolated save/clip/rect/BT/single-show/
// ET/restore scope, with no CTM, alpha, stroke, render-mode or other change.
function splitClipStructure({unit,items,list,OPS,rotation}={}){
 try{
  if(rotation!==90||!unit||unit.boxes?.length!==1||typeof unit.orig!=='string'||unit.orig.length>240||!Array.isArray(items)||items.length>1500)return null;
  const box=unit.boxes[0],pairs=[];
  for(let i=0;i+1<items.length;i++){
   const a=items[i],b=items[i+1],t=a.str;
   if(typeof t!=='string'||!t.trim()||t!==b.str||unit.orig!==t+t||a.dir!=='ltr'||b.dir!=='ltr'||a.fontName!==b.fontName||
    !eq(a.transform,b.transform)||!close(a.width,b.width)||!close(a.height,b.height)||!Array.isArray(a.transform)||a.transform.length!==6||a.transform[0]!==0||a.transform[3]!==0||a.transform[1]!==-a.transform[2]||a.transform[1]<=0)continue;
   const projected=nativeLineSourceProjection([a,b]);
   if(['text','orig','x','y','w','h'].every(k=>projected[k]===box[k]))pairs.push({i,a,b,t});
  }
  if(pairs.length!==1)return null;
  const {i,a,t}=pairs[0];if(items.some((x,n)=>n!==i&&n!==i+1&&x.str?.trim()&&eq(x.transform,a.transform)))return null;
  const snap=adjacentOperatorSnapshot(list);if(!snap)return null;
  const {fnArray:fn,argsArray:args}=snap.list;
  let depth=0,font=null,cs=0,ws=0,selected=[];
  const simple=new Set([OPS.beginText,OPS.endText,OPS.dependency,OPS.setTextMatrix,OPS.showText,OPS.moveText].filter(Number.isInteger));
  const nested=new Set([...simple,OPS.eoClip,OPS.clip,OPS.constructPath,OPS.setFillRGBColor,OPS.transform,OPS.paintImageXObject,OPS.setFont,OPS.setCharSpacing,OPS.setWordSpacing].filter(Number.isInteger));
  for(let j=0;j<fn.length;j++){
   const op=fn[j],arg=args[j];
   if(op===OPS.save){
    if(depth===0&&fn[j+1]===OPS.clip&&fn[j+2]===OPS.constructPath&&fn[j+3]===OPS.beginText){
     const clip=exactRect(args[j+2],OPS);
     let k=j+4,c=cs,w=ws;
     if(fn[k]===OPS.setCharSpacing){c=args[k++]?.[0];}
     if(fn[k]===OPS.setWordSpacing){w=args[k++]?.[0];}
     const m=Array.from(args[k]?.[0]??[]),g=args[k+1]?.[0];
     if(clip&&font&&font[0]===a.fontName&&font[1]===1&&Number.isFinite(c)&&Number.isFinite(w)&&fn[k]===OPS.setTextMatrix&&m.length===6&&m.every((v,n)=>close(v,a.transform[n]))&&fn[k+1]===OPS.showText&&fn[k+2]===OPS.endText&&fn[k+3]===OPS.restore&&Array.isArray(g)&&g.map(x=>x?.unicode??'').join('')===t){
      selected.push({op:k+1,clip,m,g,cs:c,ws:w});if(selected.length>2)return null;
     }
    }
    depth++;
   }else if(op===OPS.restore){if(--depth<0)return null;if(depth===0&&selected.length===2)break;}
   else if(depth===0){
    if(op===OPS.setFont){if(!Array.isArray(arg)||arg.length!==2||typeof arg[0]!=='string'||!Number.isFinite(arg[1])||arg[1]<=0)return null;font=arg;}
    else if(op===OPS.setCharSpacing||op===OPS.setWordSpacing){if(!Array.isArray(arg)||arg.length!==1||!Number.isFinite(arg[0]))return null;if(op===OPS.setCharSpacing)cs=arg[0];else ws=arg[0];}
    else if(!simple.has(op))return null;
   }else if(!nested.has(op))return null;
  }
  if(depth!==0||selected.length!==2)return null;
  const [s,q]=selected,whole=union(s.clip,q.clip);
  const rawMatches=fn.flatMap((op,n)=>op===OPS.showText&&Array.isArray(args[n]?.[0])&&args[n][0].map(x=>x?.unicode??'').join('')===t?[n]:[]);
  if(!eq(rawMatches,[s.op,q.op]))return null;
  if(!whole||!eq(s.m,q.m)||!eq(s.g,q.g)||s.cs!==q.cs||s.ws!==q.ws)return null;
  return {i,a,t,s,q,whole};
 }catch{return null;}
}
// Structural candidate is not a source reading proof. Its two selected
// scopes and exact original pair are only a bounded re-open selector.
export function splitClipNativeCandidate(input){
 const p=splitClipStructure(input);
 if(!p)return null;
 const {i,a,t,s,q,whole}=p;
 return Object.freeze({source:t,originalSource:input.unit.orig,rawIndices:Object.freeze([i,i+1]),operators:Object.freeze([s.op,q.op]),
  fontName:a.fontName,glyphChars:Object.freeze([...new Set(s.g.filter(g=>g&&typeof g==='object').map(g=>g.fontChar))]),
  geometry:JSON.stringify([a.transform,a.width,a.height,s.clip,q.clip,s.m,q.m,s.g,q.g,s.cs,s.ws,whole])});
}
export function splitClipNativeSource({resolveFont,resolvePath,...input}={}){
 try{
  if(typeof resolveFont!=='function'||typeof resolvePath!=='function')return null;
  const p=splitClipStructure(input);if(!p)return null;
  const {i,a,t,s,q,whole}=p,unit=input.unit;
  const f=resolveFont(a.fontName);
  if(!f||f.loadedName!==a.fontName||f.disableFontFace!==true||f.missingFile!==false||f.isInvalidPDFjsFont!==false||f.isType3Font!==false||f.vertical!==false||f.remeasure||!eq(f.fontMatrix,[.001,0,0,.001,0,0]))return null;
  let advance=0,ink=0;
  for(const g of s.g){
   if(typeof g==='number'){if(!Number.isFinite(g))return null;advance-=g/1000;continue;}
   if(!g||typeof g.fontChar!=='string'||typeof g.unicode!=='string'||g.isRotated!==false||g.accent||g.vmetric||!Number.isFinite(g.width)||g.width<0||g.isInFont!==true)return null;
   const path=resolvePath(f,g.fontChar),b=hull(path,s.m,advance);
   if(!b||b[0]<whole[0]||b[1]<whole[1]||b[2]>whole[2]||b[3]>whole[3])return null;
   ink++;advance+=g.width/1000+s.cs+(g.isSpace?s.ws:0);
  }
  if(!ink||Math.abs(advance*a.transform[1]-a.width)>.05)return null;
  return Object.freeze({source:t,originalSource:unit.orig,rawIndices:Object.freeze([i,i+1]),operators:Object.freeze([s.op,q.op]),sourceOnly:true,paintAuthority:false,automaticStore:false});
 }catch{return null;}
}
