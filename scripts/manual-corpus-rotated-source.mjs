// OCR crops are normalized in the oriented raster's bottom-left coordinate
// space. Map all four corners back into the original PDF crop box.
export function rotatedObservationBox(view,rotation,raster,box){
 const numeric=(v,n)=>Array.isArray(v)&&v.length===n&&v.every(Number.isFinite);
 if(!numeric(view,4)||!numeric(raster,2)||!numeric(box,4)||![90,270].includes(rotation))return null;
 const [x0,y0,x1,y1]=view,[rw,rh]=raster,[x,y,w,h]=box;
 const pw=x1-x0,ph=y1-y0;
 if(pw<=0||ph<=0||!Number.isSafeInteger(rw)||!Number.isSafeInteger(rh)||rw<1||rh<1||rw*rh>8_000_000||
  Math.abs(rh-rw*pw/ph)>1.5||x<0||y<0||w<=0||h<=0||x+w>1.000001||y+h>1.000001)return null;
 const map=(a,b)=>rotation===90?[x1-b*pw,y0+a*ph]:[x0+b*pw,y1-a*ph];
 const p=[map(x,y),map(x+w,y),map(x,y+h),map(x+w,y+h)];
 const xs=p.map(a=>a[0]),ys=p.map(a=>a[1]);
 return [Math.min(...xs),Math.min(...ys),Math.max(...xs),Math.max(...ys)];
}
