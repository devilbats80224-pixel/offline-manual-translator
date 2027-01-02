import {createNativeStripeBudget} from './pdf-native-raster-stripes.mjs';

const instances=new WeakSet();
export const isNativeSourceRasterCache=value=>instances.has(value);
const validHash=s=>typeof s==='string'&&/^[a-f0-9]{64}$/u.test(s);
const provenScales=[1,1.8,2.7,4,5];
const same=(a,b)=>a?.length===b?.length&&a.every((v,i)=>v===b[i]);

// Scope: exactly one independently identified source PDF/page and its local
// PDF.js/canvas adapters. Cache original baseline pixels only. The independently
// reopened outputs are never cached or substituted by a matching signature.
export function createNativeSourceRasterCache({sourceSha,pageNumber,open,createCanvas,signal,limit}={}){
 if(!validHash(sourceSha)||!Number.isSafeInteger(pageNumber)||pageNumber<1||
    typeof open!=='function'||typeof createCanvas!=='function'||signal?.aborted)return null;
 const backing=createNativeStripeBudget(limit,{adaptive:limit===undefined});
 if(!backing)return null;
 const held=new Map();let closed=false,hits=0,evictions=0;
 const alive=()=>!closed&&!signal?.aborted;
 const valid=m=>alive()&&m?.sourceSha===sourceSha&&m.pageNumber===pageNumber&&provenScales.includes(m.scale)&&
  [m.width,m.height].every(v=>Number.isSafeInteger(v)&&v>0)&&Array.isArray(m.transform)&&
  m.transform.length===6&&m.transform.every(Number.isFinite)&&Array.isArray(m.group)&&m.group.length===4&&
  m.group.every(Number.isSafeInteger)&&m.group[0]>=0&&m.group[1]>=0&&m.group[2]<=m.width&&m.group[3]<=m.height&&
  m.group[0]<m.group[2]&&m.group[1]<m.group[3];
 const release=()=>{
  if(closed)return;
  closed=true;
  for(const lease of held.values())lease.archive.close();
  held.clear();
  signal?.removeEventListener('abort',release);
 };
 const budget=Object.freeze({
  ensureCapacity(n){return alive()&&backing.ensureCapacity(n);},
  reserve(n){
   if(!alive())return null;
   let free=backing.reserve(n);
   if(!free)for(const key of provenScales){
    const idle=held.get(key);
    if(!idle)continue;
    held.delete(key);idle.archive.close();evictions++;
    free=backing.reserve(n);
    if(free)break;
   }
   return free;
  },
  stats(){return {...backing.stats(),hits,evictions,idle:held.size};}
 });
 const cache=Object.freeze({
  budget,
  compatible:api=>alive()&&api?.open===open&&api?.createCanvas===createCanvas,
  keep(meta,archive){
   if(!valid(meta)||meta.mode!=='ownership'||held.has(meta.scale)||typeof archive?.close!=='function')return false;
   held.set(meta.scale,{meta:{...meta,transform:meta.transform.slice(),group:meta.group.slice()},archive});
   return true;
  },
  take(meta){
   if(!valid(meta)||meta.mode!=='final')return null;
   const old=held.get(meta.scale);
   if(!old||old.meta.width!==meta.width||old.meta.height!==meta.height||!same(old.meta.transform,meta.transform)||
      !same(old.meta.group,meta.group))return null;
   // This cache entry is no longer evictable while another proof reads it.
   held.delete(meta.scale);hits++;return old.archive;
  },
  close:release
 });
 signal?.addEventListener('abort',release,{once:true});
 instances.add(cache);
 return cache;
}
