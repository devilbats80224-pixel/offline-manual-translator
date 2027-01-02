// A source-unreadable photo is not a missing translation option. Keep
// the original photo exactly, and independently check only that original
// photo's measured source extent in the normal current mounted frame.
// This never certifies the unreadable text, semantic learning, or Save.
import UPNGModule from '@pdf-lib/upng';
import {exactSourceBytesSHA256} from './bounded-source-sha.mjs';
import {readCurrentPreservedUnreadableGraphicSource} from './fresh-reviewed-graphic-source.mjs';
const UPNG=UPNGModule.default??UPNGModule,cache=new WeakMap();
function pixels(b,w,h){
 if(!(b instanceof Uint8Array))return null;
 const d=UPNG.decode(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength));
 if(d.width!==w||d.height!==h)return null;const f=UPNG.toRGBA8(d);return f.length===1?new Uint8Array(f[0]):null;
}
export function currentPreservedUnreadableGraphicFrame({frame,image,doc,nativeSection}={}){
 try{
  const page=frame?.page,proof=readCurrentPreservedUnreadableGraphicSource(image,{doc,page}),view=nativeSection?.view,w=frame?.canvasWidth,h=frame?.canvasHeight;
  if(!proof?.current()||!frame?.current?.()||doc?.fileDigest!==frame.sourceSHA||doc.sections?.[page-1]!==nativeSection||nativeSection.p!==page||view?.rotation!==0||frame.rotation!==0||!Array.isArray(view.viewBox)||view.viewBox.length!==4||!view.viewBox.every(Number.isFinite)||!Number.isSafeInteger(w)||!Number.isSafeInteger(h)||w<1||h<1)return false;
  const [l,b,r,t]=view.viewBox,scale=Math.min(w/(r-l),h/(t-b));if(!(scale>0)||frame.width!==r-l||frame.height!==t-b||Math.ceil((r-l)*scale)!==w||Math.ceil((t-b)*scale)!==h)return false;
  if(exactSourceBytesSHA256(frame.originalPNG)!==frame.originalPNGSHA||exactSourceBytesSHA256(frame.png)!==frame.pngSHA)return false;
  const old=cache.get(frame);if(old?.image===image&&old.doc===doc&&old.before===frame.originalPNG&&old.after===frame.png&&old.originalPNGSHA===frame.originalPNGSHA&&old.pngSHA===frame.pngSHA)return old.ok&&proof.current()&&frame.current();
  const before=pixels(frame.originalPNG,w,h),after=pixels(frame.png,w,h);if(!before||!after||before.length!==after.length||before.length!==w*h*4)return false;
  let ok=true;for(const owner of proof.owners){const q=owner.box;if(!Array.isArray(q)||q.length!==4||!q.every(Number.isFinite)||q[0]<l||q[2]>r||q[1]<b||q[3]>t||q[0]>=q[2]||q[1]>=q[3])return false;
   // Exact original source photo only, not a pixel-equality criterion on
   // any translated content or target geometry.
   const [x0,y0,x1,y1]=[Math.floor((q[0]-l)*scale),Math.floor((t-q[3])*scale),Math.ceil((q[2]-l)*scale),Math.ceil((t-q[1])*scale)];
   for(let y=y0;ok&&y<y1;y++)for(let k=(y*w+x0)*4;k<(y*w+x1)*4;k++)if(before[k]!==after[k]){ok=false;break;}
   if(!ok)break;
  }
  if(!proof.current()||!frame.current())return false;
  cache.set(frame,{image,doc,before:frame.originalPNG,after:frame.png,originalPNGSHA:frame.originalPNGSHA,pngSHA:frame.pngSHA,ok});return ok;
 }catch{return false;}
}
