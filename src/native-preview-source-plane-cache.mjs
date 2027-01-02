import {equalReviewedFixedBytes} from './native-reviewed-fixed-bytes.mjs';
// Finite observation only: source raster custody is independent of target
// review/figure readiness. The cache still authenticates both actual host
// frames and every one-use plane before returning a Canvas.
export function previewSourcePlaneRoute({direct,selected,save,generic,sourceLease,viewport,sourceCurrent}={}){
 if(direct!==true)return 'direct-held';
 if(selected!==true)return 'page-held';
 if(save!==false)return 'save-held';
 if(generic!==false)return 'generic-held';
 if(sourceLease!==true)return 'lease-held';
 if(!viewport)return 'viewport-held';
 try{return sourceCurrent?.()===true?'route-current':'source-held';}catch{return 'source-held';}
}
// One actual original PDF page in the current compose operation. Text
// extraction and annotation *intent* are independent source reads; target
// display witnesses do not affect them. Never share across a page/parser,
// and never let a stale lease return a cached source. Save/generic callers
// retain their original uncached route. No pixels or placement authority.
export function createCurrentOriginalPageMetadataReaders({page,enabled,current}={}){
 const reads=new Map(),memo=enabled===true&&typeof current==='function';let live=true;
 const valid=()=>{try{return live=live&&current()===true;}catch{return live=false;}};
 function read(key,load){
  if(!memo)return load();
  if(!valid())return Promise.reject(Error('original page metadata source changed'));
  let pending=reads.get(key);
  if(!pending){pending=Promise.resolve().then(()=>{if(!valid())throw Error('original page metadata source changed');return load();});reads.set(key,pending);pending.catch(()=>{if(reads.get(key)===pending)reads.delete(key);});}
  return pending.then(value=>{if(!valid())throw Error('original page metadata source changed');return value;});
 }
 return Object.freeze({raw:()=>read('raw',()=>page.getTextContent()),anyAnnotations:()=>read('annotations-any',()=>page.getAnnotations({intent:'any'})),displayAnnotations:()=>read('annotations-default',()=>page.getAnnotations())});
}
// Source-only renderer reuse for one exact current ordinary Preview page.
// Never retains target pixels, translations, a paint/Save proof, or a
// PDF.js render task. The actual source canvases remain private to the
// serialized direct source reader and are released after one reuse.
const graphicSourcePlaneLeases=new WeakMap();
export function matchPreviewSourcePlaneGraphicLeases(base,next,{before,terminal=false}={}){
 try{const a=graphicSourcePlaneLeases.get(base),b=graphicSourcePlaneLeases.get(next);return !!a&&!!b&&a.role==='base'&&b.role==='current'&&a.record===b.record&&b.before===before&&b.live()===true&&b.live()===true&&(!terminal||b.exact()===true);}catch{return false;}
}
export function createPreviewSourcePlaneCache(){
 let saved=null,epoch=0,baseGraphicLease=null;
 const modes=new Set(['white','clean','embedded']),maxPixels=12000000;
 const hash=async bytes=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),x=>x.toString(16).padStart(2,'0')).join('');
 const own=(o,k)=>Object.getOwnPropertyDescriptor(o??{},k)?.value;
 const dims=c=>Number.isSafeInteger(c?.width)&&Number.isSafeInteger(c?.height)&&c.width>0&&c.height>0&&c.width*c.height<=maxPixels;
 const geometry=v=>{
  try{
   const names=['viewBox','transform','rotation','scale','userUnit','offsetX','offsetY','width','height'];
   const values=names.map(k=>own(v,k));
   if(!Array.isArray(values[0])||values[0].length!==4||!Array.isArray(values[1])||values[1].length!==6||!values[0].every(Number.isFinite)||!values[1].every(Number.isFinite)||!values.slice(2).every(Number.isFinite))return null;
   return JSON.stringify(values);
  }catch{return null;}
 };
 const pixels=async c=>{
  if(!dims(c))return null;
  const width=c.width,height=c.height,g=c.getContext('2d',{willReadFrequently:true}),b=g?.getImageData(0,0,width,height)?.data;
  if(!(b instanceof Uint8ClampedArray)||b.length!==width*height*4)return null;
  const digest=await hash(b);
  return c.width===width&&c.height===height?{width,height,digest,bytes:b}:null;
 };
 const same=(a,b)=>!!a&&!!b&&a.width===b.width&&a.height===b.height&&a.digest===b.digest;
 const exact=(c,s)=>{try{if(c.width!==s.width||c.height!==s.height)return false;const b=c.getContext('2d',{willReadFrequently:true}).getImageData(0,0,s.width,s.height).data;return equalReviewedFixedBytes(b,s.bytes,true);}catch{return false;}};
 const stamp=x=>({width:x.width,height:x.height,digest:x.digest});
 const current=c=>{try{return c.current()===true;}catch{return false;}};
 const input=c=>!!c&&!!c.document&&!!c.pageObject&&!!c.section&&typeof c.edition==='string'&&/^[a-f0-9]{64}$/u.test(c.edition)&&Number.isSafeInteger(c.page)&&c.page>0&&c.section.p===c.page&&c.pageObject.pageNumber===c.page&&dims(c.before)&&geometry(c.viewport)!==null&&current(c);
 const sameInput=(c,r)=>input(c)&&c.document===r.document&&c.pageObject===r.pageObject&&c.section===r.section&&c.edition===r.edition&&c.page===r.page&&geometry(c.viewport)===r.viewport;
 function dispose(r){if(!r)return;for(const p of r.planes.values())try{p.canvas.width=p.canvas.height=0;}catch{}r.planes.clear();}
 function clear(){epoch++;const old=saved;saved=null;baseGraphicLease=null;dispose(old);}
 async function remember(c,planes){
  clear();const generation=epoch,owned=new Set(),live=()=>generation===epoch;
  try{
   if(!input(c)||!live()||!Array.isArray(planes))return owned;
   const fixed={document:c.document,pageObject:c.pageObject,section:c.section,edition:c.edition,page:c.page,viewport:geometry(c.viewport),hostCanvas:c.before,host:null,planes:new Map()};
   const host=await pixels(c.before);if(!host||!sameInput(c,fixed)||!live())return owned;fixed.host=stamp(host);const snapshots=[];
   let total=0;
   for(const p of planes){
    if(!p||!modes.has(p.kind)||fixed.planes.has(p.kind)||!dims(p.canvas)||p.canvas===c.before||owned.has(p.canvas)||!sameInput(c,fixed)||!live())continue;
    const viewport=geometry(p.viewport),width=p.canvas.width,height=p.canvas.height;
    if(!viewport||Math.ceil(p.viewport.width)!==width||Math.ceil(p.viewport.height)!==height||total+width*height>maxPixels)continue;
    const pixel=await pixels(p.canvas);if(!pixel||!sameInput(c,fixed)||!live()||geometry(p.viewport)!==viewport)continue;
    fixed.planes.set(p.kind,{canvas:p.canvas,viewport,pixel:stamp(pixel)});snapshots.push({plane:p,pixel,viewport});owned.add(p.canvas);total+=width*height;
   }
   if(!owned.size||!sameInput(c,fixed)||!live()||!exact(c.before,host)||snapshots.some(p=>geometry(p.plane.viewport)!==p.viewport||!exact(p.plane.canvas,p.pixel)))return new Set();
   if(!live())return new Set();saved=fixed;if(fixed.planes.has('white')){baseGraphicLease=Object.freeze({});graphicSourcePlaneLeases.set(baseGraphicLease,{role:'base',record:fixed});}return owned;
  }catch{return new Set();}
 }
 async function take(c){
  const generation=++epoch,r=saved;saved=null;baseGraphicLease=null;if(!r)return null;
  const live=()=>generation===epoch;
  let closed=false,valid=true,currentGraphicLease=null,lastHost=null;
  const close=()=>{if(closed)return;closed=true;valid=false;if(currentGraphicLease)graphicSourcePlaneLeases.delete(currentGraphicLease);currentGraphicLease=null;lastHost=null;dispose(r);};
  try{
   const fixed=async()=>{
    if(closed||!valid||!live()||!sameInput(c,r)||!live())return valid=false;
    const old=await pixels(r.hostCanvas),now=await pixels(c.before);
    if(closed||!valid||!same(old,r.host)||!same(now,r.host)||!sameInput(c,r)||!live()||!exact(r.hostCanvas,old)||!exact(c.before,now)||!live())return valid=false;
    lastHost={old,now};return true;
   };
   if(!await fixed()){close();return null;}
   const used=new Set();
   const read=async(kind,viewport,observe)=>{
    try{
     const q=r.planes.get(kind),stamp=geometry(viewport);
     if(!q||used.has(kind)||!live()||!stamp||stamp!==q.viewport)return null;
     used.add(kind); // Synchronously reserve before any asynchronous proof.
     if(!await fixed()||geometry(viewport)!==stamp)return null;
     const actual=await pixels(q.canvas);
     if(!same(actual,q.pixel))return null;
     if(typeof observe==='function')observe();
     if(!await fixed()||closed||!valid||!live()||geometry(viewport)!==stamp||!exact(q.canvas,actual)||!live())return null;
     // Only this previously rendered source plane, never its render task.
     if(kind==='white'&&lastHost){const {old,now}=lastHost;currentGraphicLease=Object.freeze({});graphicSourcePlaneLeases.set(currentGraphicLease,{role:'current',record:r,before:c.before,live:()=>{try{return valid=valid&&!closed&&live()&&sameInput(c,r)&&live();}catch{return valid=false;}},exact:()=>{try{return valid=valid&&!closed&&live()&&exact(r.hostCanvas,old)&&exact(c.before,now)&&live();}catch{return valid=false;}}});}
     return q.canvas;
    }catch{return null;}
   };
   return Object.freeze({read,close,graphicLease:()=>!closed&&valid&&live()?currentGraphicLease:null});
  }catch{close();return null;}
 }
 return Object.freeze({remember,take,clear,graphicBaseLease:()=>saved&&baseGraphicLease?baseGraphicLease:null});
}
