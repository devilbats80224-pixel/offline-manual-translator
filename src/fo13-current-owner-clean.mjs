import {boundedSourceSHA256 as H} from './bounded-source-sha.mjs';
import {fo13NativeEdition,fo13Page4Operators,fo13Page4Scope,exactFo13Page4Request} from './public-fo13-native-binding.mjs';
import {reviewedFixedBytes,equalReviewedFixedBytes} from './native-reviewed-fixed-bytes.mjs';
const roster='ef67ba0fdda8e9f827b742c5b1ad9b92f13078fa35f83889453479b014ea455b';
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
// An exact live page4 owner only. The original parser/worker already
// established its raw three-SHOW omission and original resource closure;
// reconstruct the same source removal on this actual host renderer.
export function fo13Page4CurrentOwnerFilter({page,edition,request,list,OPS,current}={}){
 try{
  const live=()=>typeof current==='function'&&current()===true&&edition===fo13NativeEdition&&exactFo13Page4Request(edition,request,edition);
  if(!live()||page?.pageNumber!==4||page.rotate!==0||!same(page.view,request.view)||H(JSON.stringify(list?.fnArray))!==roster||fo13Page4Operators.some(i=>list.fnArray[i]!==OPS.showText))return null;
  const glyphs=i=>list.argsArray[i]?.[0]?.map(g=>g?.unicode??'').join('')??'';
  const words=fo13Page4Operators.map(glyphs).join('').replace(/\s/gu,''),expected=request.rows[0].original.replace(/\s/gu,'');
  if(words!==expected||!live())return null;
  const seen=new Set();let valid=true;
  return {filter(i,active){if(!valid)return false;if(!fo13Page4Operators.includes(i))return true;if(!live()){valid=false;return false;}
    if(active?.fnArray&&active.fnArray[i]!==OPS.showText){valid=false;return false;}
    seen.add(i);return false;
   },current:()=>valid&&live(),complete:()=>valid&&live()&&seen.size===fo13Page4Operators.length};
 }catch{return null;}
}
function cropGeometry(viewport,width,height){
 try{
  if(viewport.rotation!==0||!same(viewport.viewBox,[0,0,612,792])||width!==Math.ceil(viewport.width)||height!==Math.ceil(viewport.height))return null;
  const [x0,y0]=viewport.convertToViewportPoint(fo13Page4Scope[0],fo13Page4Scope[3]),[x1,y1]=viewport.convertToViewportPoint(fo13Page4Scope[2],fo13Page4Scope[1]);
  const [l,t,r,b]=[Math.floor(x0),Math.floor(y0),Math.ceil(x1),Math.ceil(y1)];
  return [l,t,r,b].every(Number.isSafeInteger)&&l>=0&&t>=0&&r<=width&&b<=height&&r>l&&b>t?[l,t,r,b]:null;
 }catch{return null;}
}
// Exact source original outside the owner is copied unchanged. The only
// new source paint is the small original live owner crop, not a re-rendered
// full page or a borrowed whiteout. No target authority is issued here.
export async function prepareFo13Page4CurrentOwnerClean({page,edition,request,OPS,viewport,before,createCanvas,current}={}){
 let crop,output;try{
  const live=()=>typeof current==='function'&&current()===true;
  if(!live()||!before||typeof createCanvas!=='function')return null;
  const {width,height}=before,region=cropGeometry(viewport,width,height);if(!region)return null;
  const [l,t,r,b]=region,w=r-l,h=b-t,ctx=before.getContext('2d',{willReadFrequently:true}),original=ctx.getImageData(0,0,width,height),attrs=ctx.getContextAttributes?.();
  if(!reviewedFixedBytes(original.data,true)||!attrs||typeof attrs.alpha!=='boolean')return null;
  const list=await page.getOperatorList(),owner=fo13Page4CurrentOwnerFilter({page,edition,request,list,OPS,current:live});if(!owner?.current())return null;
  crop=createCanvas(w,h);if(!crop||crop===before||crop.width!==w||crop.height!==h)return null;
  const g=crop.getContext('2d',{alpha:attrs.alpha,colorSpace:attrs.colorSpace,willReadFrequently:true}),actual=g?.getContextAttributes?.();
  if(!actual||actual.alpha!==attrs.alpha||actual.colorSpace!==attrs.colorSpace||!owner.current())return null;
  await page.render({canvas:crop,viewport,transform:[1,0,0,1,-l,-t],background:'white',operationsFilter:owner.filter}).promise;
  if(!owner.complete()||!equalReviewedFixedBytes(original.data,ctx.getImageData(0,0,width,height).data,true))return null;
  const pixels=g.getImageData(0,0,w,h);if(!reviewedFixedBytes(pixels.data,true))return null;
  output=createCanvas(width,height);if(!output||output===before||output===crop||output.width!==width||output.height!==height)return null;
  const out=output.getContext('2d',{alpha:attrs.alpha,colorSpace:attrs.colorSpace,willReadFrequently:true});out.putImageData(original,0,0);out.putImageData(pixels,l,t);
  const actualClean=out.getImageData(0,0,width,height).data,expected=new Uint8ClampedArray(original.data);
  for(let y=0;y<h;y++)expected.set(pixels.data.subarray(y*w*4,(y+1)*w*4),((t+y)*width+l)*4);
  if(!owner.complete()||!equalReviewedFixedBytes(expected,actualClean,true)||!equalReviewedFixedBytes(original.data,ctx.getImageData(0,0,width,height).data,true))return null;
  const prepared=output;output=null;return {canvas:prepared,region,current:owner.complete};
 }catch{return null;}finally{if(crop)crop.width=crop.height=1;if(output)output.width=output.height=1;}
}
