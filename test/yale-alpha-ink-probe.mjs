// Diagnostic-only utility: no placement, no source export, no authority.
import {pdfInk} from '../src/pdf-style.mjs';
const nat=n=>Number.isSafeInteger(n)&&n>=0;
export const opaqueRGBA=(a,w,h)=>a instanceof Uint8ClampedArray&&nat(w)&&nat(h)&&w>0&&h>0&&w*h<=4_000_000&&a.length===4*w*h&&a.every((v,i)=>i%4!==3||v===255);
const box=(b,w,h)=>Array.isArray(b)&&b.length===4&&b.every(nat)&&b[2]>0&&b[3]>0&&b[0]+b[2]<=w&&b[1]+b[3]<=h;
export function cropRGBA(a,w,h,b){
 if(!opaqueRGBA(a,w,h)||!box(b,w,h))return null;
 const [x,y,bw,bh]=b,out=new Uint8ClampedArray(bw*bh*4);
 for(let r=0;r<bh;r++)out.set(a.subarray(4*((y+r)*w+x),4*((y+r)*w+x+bw)),r*bw*4);
 return out;
}
export function selectedOmissionDelta(a,b,w,h,owned){
 if(!opaqueRGBA(a,w,h)||!opaqueRGBA(b,w,h)||!box(owned,w,h))return null;
 const [l,t,bw,bh]=owned;let inside=0,outside=0;
 for(let i=0;i<a.length;i+=4){
  if(a[i]===b[i]&&a[i+1]===b[i+1]&&a[i+2]===b[i+2]&&a[i+3]===b[i+3])continue;
  const x=(i/4)%w,y=Math.floor(i/4/w);
  if(x>=l&&x<l+bw&&y>=t&&y<t+bh)inside++;else outside++;
 }
 return {inside,outside};
}
const neutralDark=ink=>{
 const m=typeof ink==='string'&&ink.match(/^rgb\((\d+), (\d+), (\d+)\)$/u);
 if(!m)return false;
 const rgb=m.slice(1).map(Number);
 return rgb.every(x=>x>=0&&x<=255)&&Math.max(...rgb)<80&&Math.max(...rgb)-Math.min(...rgb)<=20;
};
const screen=(a,b,w,h)=>{
 if(!opaqueRGBA(a,w,h)||!opaqueRGBA(b,w,h))return null;
 let d;const ink=pdfInk(a,b,r=>{d=r});
 return d?{reason:d.reason,changed:d.changed,leaders:d.leaders,neutralDark:neutralDark(ink)}:null;
};
const same=(a,b)=>a?.length===b?.length&&a.every((v,i)=>v===b[i]);
// Unlike a legitimate negative physical result, missing, repeated or
// changed selected-source omission cannot count as a completed diagnostic.
// Exact immutable Yale edition contains eight pages, not only the three
// diagnostic pages. Both manifest and opened original must match.
export function requireYaleSourcePageCount(pages){
 if(pages!==8)throw Error('source-page-count');
 return true;
}
export function requireYaleSelectedSource(calls,wrong){
 if(calls!==1||wrong!==false)throw Error('selected-source-identity');
 return true;
}
export function diagnoseYaleAlphaInk({defaultOriginal,defaultFree,alphaOriginal,alphaFree,alphaSelected,selectedDelta,width,height,probeWidth,probeHeight,sourceSelected}={}){
 const forced={sourceOnly:true,currentOCR:false,paintAuthority:false,hostAdmitted:false,acceptance:false};
 if(sourceSelected!==true||!nat(width)||!nat(height)||width<1||height<1||width*height>4_000_000||!nat(probeWidth)||!nat(probeHeight)||probeWidth<1||probeHeight<1||probeWidth>width||probeHeight>height||!selectedDelta||!nat(selectedDelta.inside)||!nat(selectedDelta.outside)||selectedDelta.inside+selectedDelta.outside>width*height)return {...forced,outcome:'held-source-selection'};
 const d=screen(defaultOriginal,defaultFree,probeWidth,probeHeight),a=screen(alphaOriginal,alphaFree,probeWidth,probeHeight),s=screen(alphaOriginal,alphaSelected,probeWidth,probeHeight);
 if(!d||!a||!s)return {...forced,outcome:'held-invalid-raster'};
 const evidence={...forced,defaultInk:d,alphaInk:a,selectedInk:s,selectedDelta,selectedMatchesAllFree:same(alphaFree,alphaSelected)};
 if(selectedDelta.outside!==0||selectedDelta.inside<20||!evidence.selectedMatchesAllFree)return {...evidence,outcome:'held-protected-or-incomplete-omission'};
 if(a.reason!=='confirmed'||s.reason!=='confirmed'||!a.neutralDark||!s.neutralDark)return {...evidence,outcome:'held-alpha-ink-unconfirmed'};
 if(d.reason==='mixed-hue')return {...evidence,outcome:'alpha-neutral-selected-source-diagnostic'};
 if(d.reason==='confirmed'&&d.neutralDark)return {...evidence,outcome:'default-already-neutral-source-diagnostic'};
 return {...evidence,outcome:'held-default-ink-unconfirmed'};
}
