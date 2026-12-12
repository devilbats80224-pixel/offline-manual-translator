// Only results from exactly identical rendered pixels and the same OCR mode
// can be reused. Origin offsets are applied later, outside this cache.
export function ocrCropCache({crypto=globalThis.crypto,maxEntries=192,maxBytes=1_500_000}={}){
 const entries=new Map();
 let hits=0,misses=0,bytes=0;
 return {
   async read(image,mode,recognize){
     let key;
     try{
       if(crypto?.subtle&&image.data.byteLength<=9_500_000){
         const digest=await crypto.subtle.digest('SHA-256',image.data);
         key=image.width+'x'+image.height+':'+mode+':'+Array.from(new Uint8Array(digest)).map(x=>x.toString(16).padStart(2,'0')).join('');
       }
     }catch{}
     if(key&&entries.has(key)){
       hits++;
       const e=entries.get(key);
       return JSON.parse(e.data);
     }
     misses++;
     const result=await recognize();
     if(key&&entries.size<maxEntries){
       const rows=result.filter(x=>x?.bbox).map(({text,bbox,confidence})=>({text,bbox,confidence}));
       const data=JSON.stringify(rows),cost=data.length*2;
       if(bytes+cost<=maxBytes){entries.set(key,{data});bytes+=cost;}
     }
     return result;
   },
   stats(){return {hits,misses};},
 };
}
