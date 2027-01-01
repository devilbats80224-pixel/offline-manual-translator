export const nativeCanvasFits=(w,h)=>[w,h].every(n=>Number.isSafeInteger(n)&&n>0)&&Number.isSafeInteger(w*h*4);

// PDF.js 6.5.438 calls getNoAlphaContext for its destination, while
// intermediate layers need normal alpha. Keep both semantics exact.
export function boundedNativeCanvasFactory(make){
 return class NativeWorkerCanvasFactory{
  create(w,h){
   if(!nativeCanvasFits(w,h))throw Error('native PDF canvas geometry invalid');
   const canvas=make(w,h),context=canvas.getContext('2d',{willReadFrequently:true});
   if(!context||canvas.width!==w||canvas.height!==h)throw Error('native PDF canvas context unavailable');
   return {canvas,context};
  }
  getNoAlphaContext(canvas){
   if(!nativeCanvasFits(canvas?.width,canvas?.height))throw Error('native PDF canvas geometry invalid');
   const context=canvas.getContext('2d',{alpha:false,willReadFrequently:true});
   if(!context)throw Error('native PDF canvas context unavailable');
   return context;
  }
  reset(pair,w,h){
   if(!pair?.canvas||!nativeCanvasFits(w,h))throw Error('native PDF canvas geometry invalid');
   pair.canvas.width=w;pair.canvas.height=h;if(pair.canvas.width!==w||pair.canvas.height!==h)throw Error('native PDF canvas allocation unavailable');
  }
  destroy(pair){
   if(!pair?.canvas)return;
   pair.canvas.width=pair.canvas.height=1;
   pair.canvas=pair.context=null;
  }
 };
}
