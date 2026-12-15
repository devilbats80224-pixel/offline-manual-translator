// Proof for a bounded cover on a light, flat image label. A connected line
// exiting the OCR crop or a different pigment is not a removable background.
export function ocrFlatLabelBackdrop(pixels,w,h){
 if(!Number.isSafeInteger(w)||!Number.isSafeInteger(h)||w<14||h<12||
   w*h>350000||pixels?.length!==4*w*h)return null;
 const background=[pixels[0],pixels[1],pixels[2]];
 if(Math.min(...background)<222)return null;
 let ink=null, darkest=Infinity, marked=0;
 const rows=new Uint16Array(h),cols=new Uint16Array(w);
 for(let y=0,i=0;y<h;y++)for(let x=0;x<w;x++,i+=4){
   if(pixels[i+3]!==255)return null;
   const dr=background[0]-pixels[i],dg=background[1]-pixels[i+1],db=background[2]-pixels[i+2];
   if(Math.max(Math.abs(dr),Math.abs(dg),Math.abs(db))<=4)continue;
   if(x<3||x>=w-3||y<3||y>=h-3||Math.min(dr,dg,db)<-4)return null;
   marked++;rows[y]++;cols[x]++;
   const light=pixels[i]+pixels[i+1]+pixels[i+2];
   if(light<darkest){darkest=light;ink=[pixels[i],pixels[i+1],pixels[i+2]];}
 }
 if(!ink||marked<9||marked>w*h*.54||Math.max(...background.map((v,i)=>v-ink[i]))<85||
   rows.some(ct=>ct>(w-6)*.82)||cols.some(ct=>ct>(h-6)*.9))return null;
 const delta=background.map((v,i)=>v-ink[i]), max=Math.max(...delta), k=delta.indexOf(max);
 for(let i=0;i<pixels.length;i+=4){
   const mix=(background[k]-pixels[i+k])/max;
   if(mix<-.03||mix>1.03||delta.some((d,j)=>Math.abs(background[j]-pixels[i+j]-mix*d)>7))return null;
 }
 return {background,ink};
}
