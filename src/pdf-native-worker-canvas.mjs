export const nativeCanvasFits=(w,h)=>[w,h].every(n=>Number.isSafeInteger(n)&&n>0&&n<=4096)&&w*h<=13_000_000;

// PDF.js 6.5.438 calls getNoAlphaContext for its destination, while
// intermediate layers need normal alpha. Keep both semantics exact.
export function boundedNativeCanvasFactory(make){
 return class NativeWorkerCanvasFactory{
  create(w,h){
   if(!nativeCanvasFits(w,h))throw Error('native PDF canvas limit');
   const canvas=make(w,h),context=canvas.getContext('2d',{willReadFrequently:true});
   if(!context)throw Error('native PDF canvas context unavailable');
   return {canvas,context};
  }
  getNoAlphaContext(canvas){
   if(!nativeCanvasFits(canvas?.width,canvas?.height))throw Error('native PDF canvas limit');
   const context=canvas.getContext('2d',{alpha:false,willReadFrequently:true});
   if(!context)throw Error('native PDF canvas context unavailable');
   return context;
  }
  reset(pair,w,h){
   if(!pair?.canvas||!nativeCanvasFits(w,h))throw Error('native PDF canvas limit');
   pair.canvas.width=w;pair.canvas.height=h;
  }
  destroy(pair){
   if(!pair?.canvas)return;
   pair.canvas.width=pair.canvas.height=1;
   pair.canvas=pair.context=null;
  }
 };
}
