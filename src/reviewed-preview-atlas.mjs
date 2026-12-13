// Only compiled-in publisher-authorized manifests. Never extract URLs or
// trusted page assets from the user's upload or an automatic search result.
export const publishedReviewedAtlases=Object.freeze([]);
const maxBytes=16*1024*1024,maxAxis=1440,maxPages=80;
const hash=/^[0-9a-f]{64}$/u,slug=/^[a-z0-9][a-z0-9.-]{0,79}$/u;
const int=(x,min,max)=>Number.isInteger(x)&&x>=min&&x<=max;
export async function atlasDigest(bytes){
 const d=new Uint8Array(await globalThis.crypto.subtle.digest('SHA-256',bytes));
 return Array.from(d,b=>b.toString(16).padStart(2,'0')).join('');
}
function isWebP(view){
 return view.byteLength>=20&&view[0]===82&&view[1]===73&&view[2]===70&&view[3]===70&&
  view[8]===87&&view[9]===69&&view[10]===66&&view[11]===80;
}
export async function prepareReviewedPreviewAtlas({id,edition,pages,expectedRevision,packs=publishedReviewedAtlases,prove,read}){
 if(!slug.test(id??'')||!hash.test(edition??'')||!int(pages,1,maxPages)||typeof prove!=='function'||typeof read!=='function')return null;
 try{
  const candidates=packs.filter(p=>p?.id===id&&p.edition===edition&&p.distribution==='approved'&&(!expectedRevision||p.revision===expectedRevision));
  if(candidates.length!==1)return null;
  const pack=candidates[0];
  if(pack.schema!==1||!slug.test(pack.revision)||pack.format!=='webp'||!hash.test(pack.sha)||!int(pack.bytes,40,maxBytes)||pack.pages?.length!==pages)return null;
  let total=0;
  for(const [i,p] of pack.pages.entries()){
   if(p?.page!==i+1||!hash.test(p.proof)||!int(p.width,1,maxAxis)||!int(p.height,1,maxAxis)||
      !int(p.left,20,maxBytes)||!int(p.right,20,maxBytes))return null;
   total+=p.left+p.right;
  }
  if(total!==pack.bytes)return null;
  const proof=await prove();
  if(!Array.isArray(proof)||proof.length!==pages||proof.some((v,i)=>v!==pack.pages[i].proof))return null;
  const bytes=await read({sha:pack.sha,bytes:pack.bytes});
  if(!(bytes instanceof Uint8Array)||bytes.byteLength!==pack.bytes||await atlasDigest(bytes)!==pack.sha)return null;
  let offset=0;
  const result=[];
  for(const p of pack.pages){
   const a=bytes.subarray(offset,offset+=p.left),b=bytes.subarray(offset,offset+=p.right);
   if(!isWebP(a)||!isWebP(b))return null;
   result.push({width:p.width,height:p.height,before:new Blob([a],{type:'image/webp'}),after:new Blob([b],{type:'image/webp'})});
  }
  return {revision:pack.revision,pages:result};
 }catch{return null;}
}

// The upload never becomes a URL or request body. This path is derived only
// from a compiled-in verified digest, and redirects are never accepted.
export async function readSiteAtlas({sha,bytes}){
 if(!hash.test(sha)||!int(bytes,40,maxBytes)||location.protocol!=='https:'&&location.hostname!=='127.0.0.1')return null;
 const url=new URL('./assets/reviewed-atlas/'+sha+'.webp-pairs',location.href);
 const res=await fetch(url,{mode:'same-origin',credentials:'same-origin',redirect:'error',referrerPolicy:'no-referrer'});
 if(!res.ok||res.url!==url.href||!res.body)return null;
 const reader=res.body.getReader(),out=new Uint8Array(bytes);let offset=0;
 try{
  for(;;){
   const {done,value}=await reader.read();
   if(done)break;
   if(!value||offset+value.byteLength>bytes){await reader.cancel();return null;}
   out.set(value,offset);offset+=value.byteLength;
  }
  return offset===bytes?out:null;
 }finally{reader.releaseLock();}
}
async function withAtlasImage(blob,width,height,draw){
 const url=URL.createObjectURL(blob),image=new Image();
 try{
  image.src=url;await image.decode();
  if(image.naturalWidth!==width||image.naturalHeight!==height)throw Error('對照預覽尺寸不相符。');
  draw?.(image);
 }finally{URL.revokeObjectURL(url);image.removeAttribute('src');}
}
export async function validateAtlasImages(atlas){
 try{
  // At most two full images are decoded at once on a phone.
  for(const p of atlas.pages)await Promise.all([withAtlasImage(p.before,p.width,p.height),withAtlasImage(p.after,p.width,p.height)]);
  return true;
 }catch{return false;}
}
export async function paintAtlasImages(atlas,page,canvases){
 const p=atlas.pages[page-1];
 if(!p||canvases.length!==2)return false;
 await Promise.all([p.before,p.after].map((b,i)=>withAtlasImage(b,p.width,p.height,img=>{
  const c=canvases[i];c.width=p.width;c.height=p.height;c.getContext('2d').drawImage(img,0,0);
 })));
 return true;
}
