import {reviewedImageOwnerClaims} from './public-technical-image-claim.mjs';
import {namedUprightRasterPlacements,sameUprightRasterPlacement} from './pdf-image-bounds.mjs';
import {createOptionalPdfArtworkWait} from './pdf-optional-artwork.mjs';
const hash=async b=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',b)),x=>x.toString(16).padStart(2,'0')).join('');
export function exactReviewedImageOwnerClaim(a,b){return a?.page===b?.page&&a?.rotation===b?.rotation&&sameUprightRasterPlacement(a,b)&&a?.rgbaSHA===b?.rgbaSHA;}
export async function readCanonicalReviewedImageOwnerBatch({source,edition,open,OPS}={}){
 const claims=reviewedImageOwnerClaims(edition);
 if(!claims.length||claims.length>16||!(source instanceof Uint8Array)||!source.length||source.length>60*1024*1024||typeof open!=='function'||!OPS||await hash(source)!==edition)return [];
 const task=open(source.slice(),{isOffscreenCanvasSupported:false,isImageDecoderSupported:false}),proved=[];
 try{
  const doc=await task.promise;
  for(const page of [...new Set(claims.map(x=>x.page))]){
   const pg=await doc.getPage(page),artwork=createOptionalPdfArtworkWait();
   try{
    const positions=namedUprightRasterPlacements(await pg.getOperatorList(),OPS);
    for(const expected of claims.filter(x=>x.page===page)){
     if(pg.rotate!==expected.rotation)continue;
     const hits=positions.filter(x=>sameUprightRasterPlacement(x,expected));
     if(hits.length!==1)continue;
     const x=hits[0],image=await artwork.read(x.name.startsWith('g_')?pg.commonObjs:pg.objs,x.name),count=x.width*x.height;
     if(!image||image.bitmap||image.width!==x.width||image.height!==x.height||!Number.isSafeInteger(count)||count<=0||count>2_000_000)continue;
     let pixels;
     if(image.data?.length===count*4)pixels=image.data;
     else if(image.data?.length===count*3){pixels=new Uint8Array(count*4);for(let i=0;i<count;i++){pixels.set(image.data.subarray(i*3,i*3+3),i*4);pixels[i*4+3]=255;}}
     else continue;
     let opaque=true;for(let i=3;i<pixels.length;i+=4)if(pixels[i]!==255){opaque=false;break;}
     if(!opaque||await hash(pixels)!==expected.rgbaSHA)continue;
     proved.push({...expected,anchor:expected.anchor.slice()});
    }
   }finally{pg.cleanup();}
  }
  return proved;
 }finally{await task.destroy();}
}
