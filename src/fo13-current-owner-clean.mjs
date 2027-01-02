import {boundedSourceSHA256 as H} from './bounded-source-sha.mjs';
import {fo13NativeEdition,fo13Page4Operators,fo13Page4Scope,exactFo13Page4Request,fo13NativeScopes,fo13OperatorGroups,exactFo13NativeRequest} from './public-fo13-native-binding.mjs';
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
function cropGeometry(viewport,width,height,scope=fo13Page4Scope){
 try{
  if(viewport.rotation!==0||!same(viewport.viewBox,[0,0,612,792])||width!==Math.ceil(viewport.width)||height!==Math.ceil(viewport.height))return null;
  const [x0,y0]=viewport.convertToViewportPoint(scope[0],scope[3]),[x1,y1]=viewport.convertToViewportPoint(scope[2],scope[1]);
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

// Page5 carries the independently approved two-line source and nine SHOWs.
// Reuse the same current live original, not a reopened full clean renderer.
const p5Roster='347b7f4c059d38a2bd7813df70ae91ffeb2a4795735c8f8d37de268530e5867a';
const p5Shows=Object.freeze(fo13OperatorGroups.flat());
export function fo13Page5CurrentOwnerFilter({page,edition,request,list,OPS,current}={}){
 try{
  const live=()=>typeof current==='function'&&current()===true&&edition===fo13NativeEdition&&exactFo13NativeRequest(edition,request);
  if(!live()||page?.pageNumber!==5||page.rotate!==0||!same(page.view,request.view)||H(JSON.stringify(list?.fnArray))!==p5Roster||p5Shows.some(i=>list.fnArray[i]!==OPS.showText))return null;
  const glyphs=i=>list.argsArray[i]?.[0]?.map(g=>g?.unicode??'').join('')??'';
  if(p5Shows.map(glyphs).join('').replace(/\s/gu,'')!==request.rows[0].original.replace(/\s/gu,'')||!live())return null;
  const seen=new Set();let valid=true;
  return {filter(i,active){if(!valid)return false;if(!p5Shows.includes(i))return true;if(!live()||active?.fnArray&&active.fnArray[i]!==OPS.showText){valid=false;return false;}
    seen.add(i);return false;
   },current:()=>valid&&live(),complete:()=>valid&&live()&&seen.size===p5Shows.length};
 }catch{return null;}
}
export async function prepareFo13Page5CurrentOwnerClean({page,edition,request,OPS,viewport,before,createCanvas,current}={}){
 let output,crop;try{
  const live=()=>typeof current==='function'&&current()===true;
  if(!live()||!before||typeof createCanvas!=='function')return null;
  const {width,height}=before,regions=fo13NativeScopes.map(scope=>cropGeometry(viewport,width,height,scope));
  if(regions.some(r=>!r)||regions[0][3]>regions[1][1])return null;
  const ctx=before.getContext('2d',{willReadFrequently:true}),original=ctx.getImageData(0,0,width,height),attrs=ctx.getContextAttributes?.();
  if(!reviewedFixedBytes(original.data,true)||!attrs||typeof attrs.alpha!=='boolean')return null;
  const list=await page.getOperatorList(),owners=[];
  const unchanged=()=>equalReviewedFixedBytes(original.data,ctx.getImageData(0,0,width,height).data,true);
  if(!live()||!unchanged())return null;
  output=createCanvas(width,height);if(!output||output===before||output.width!==width||output.height!==height)return null;
  const out=output.getContext('2d',{alpha:attrs.alpha,colorSpace:attrs.colorSpace,willReadFrequently:true}),expected=new Uint8ClampedArray(original.data);
  out.putImageData(original,0,0);
  for(const [l,t,r,b] of regions){
   const owner=fo13Page5CurrentOwnerFilter({page,edition,request,list,OPS,current:live});if(!owner?.current())return null;
   const w=r-l,h=b-t;crop=createCanvas(w,h);if(!crop||crop===before||crop===output||crop.width!==w||crop.height!==h)return null;
   const g=crop.getContext('2d',{alpha:attrs.alpha,colorSpace:attrs.colorSpace,willReadFrequently:true}),actual=g?.getContextAttributes?.();
   if(!actual||actual.alpha!==attrs.alpha||actual.colorSpace!==attrs.colorSpace||!owner.current())return null;
   await page.render({canvas:crop,viewport,transform:[1,0,0,1,-l,-t],background:'white',operationsFilter:owner.filter}).promise;
   if(!owner.complete()||!unchanged())return null;
   const pixels=g.getImageData(0,0,w,h);if(!reviewedFixedBytes(pixels.data,true))return null;
   out.putImageData(pixels,l,t);for(let y=0;y<h;y++)expected.set(pixels.data.subarray(y*w*4,(y+1)*w*4),((t+y)*width+l)*4);
   owners.push(owner);crop.width=crop.height=1;crop=null;
  }
  const proofCurrent=()=>owners.length===regions.length&&owners.every(o=>o.complete());
  if(!proofCurrent()||!equalReviewedFixedBytes(expected,out.getImageData(0,0,width,height).data,true)||!unchanged())return null;
  const prepared=output;output=null;return {canvas:prepared,regions,current:proofCurrent};
 }catch{return null;}finally{if(crop)crop.width=crop.height=1;if(output)output.width=output.height=1;}
}
