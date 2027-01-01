const editionSHA='1bf30f9d194cda0d8a5fc50c148cb735560b0ff50e4353f53737cfd8c7002b82';
const source='New Procedure: <30 Minutes using Diamond ScrubPADS & DI water ABLE TO REMOVE MUCH MORE DEPOSITION BUILDUP WITH DIAMOND SCRUBPADS';
const target='新版流程：使用鑽石研磨墊（Diamond ScrubPADS）及去離子水，耗時 <30 分鐘，可去除更多的累積沉積物。';
const path=[343.32000732421875,232.97999572753906,380.1000061035156,234.17999267578125];
const same=(a,b)=>a?.length===b.length&&b.every((x,i)=>a[i]===x);
const intersects=(a,b)=>a[0]<b[2]&&b[0]<a[2]&&a[1]<b[3]&&b[1]<a[3];
const rgba=(a,k)=>a.subarray(k,k+4),yellow=[255,255,0,255];
export const ordinaryInlineEmphasisRequired=({edition,page,proof}={})=>edition===editionSHA&&page===1&&same(proof?.members,[20,21]);
export function bindOrdinaryInlineEmphasis({edition,page,proof,list,raw,OPS,native}={}){
 try{
  if(!ordinaryInlineEmphasisRequired({edition,page,proof}))return null;
  if(proof?.source!==source||proof.target!==target||proof.rows?.[1]?.original!=='ABLE TO REMOVE MUCH MORE DEPOSITION'||!same(proof.rows[1].indices,[63,65])||!same(proof.rows[1].shows,[519,529])||!proof.selectedShows.includes(519)||proof.rows[1].h!==12||proof.rows[1].y!==235.0201)return false;
  const item=raw.items[63],args=list.argsArray[522],shape=args?.[1]?.[0],vector=native.filter(v=>v.kind==='vector'&&v.index===522),glyphs=list.argsArray[519]?.[0];
  if(item?.str!=='ABLE TO REMOVE MUCH'||!same(item.transform,[12,0,0,12,234,235.0201])||list.fnArray[519]!==OPS.showText||glyphs?.map(g=>g.unicode).join('')!==item.str||list.fnArray[522]!==OPS.constructPath||args?.[0]!==OPS.fill||vector.length!==1||list.fnArray[512]!==OPS.setFillRGBColor||!same(list.argsArray[512],['#0070c0'])||list.fnArray.slice(513,522).some(v=>v===OPS.setFillRGBColor||v===OPS.restore||v===OPS.transform)||!same(args[2],path)||!same(shape,[0,path[0],path[1],1,path[2],path[1],1,path[2],path[3],1,path[0],path[3],4]))return false;
  // The authored blue rectangle directly under the independently identified
  // final word MUCH in the selected SHOW; the only overlapped vector is
  // the verified authored yellow rectangle containing it.
  const overlap=native.filter(v=>v.kind==='vector'&&v.index!==522&&intersects(v.scope,path));if(overlap.some(v=>{const bounds=list.argsArray[v.index]?.[2];return v.index!==509&&(list.fnArray[v.index]!==OPS.constructPath||bounds?.length!==4||!Array.from(bounds).every(Number.isFinite)||intersects(bounds,path));}))return false;
  if(list.fnArray[508]!==OPS.setFillRGBColor||!same(list.argsArray[508],['#ffff00'])||list.fnArray[509]!==OPS.constructPath||list.argsArray[509]?.[0]!==OPS.fill)return false;
  const span='更多',start=target.indexOf(span);if(start<0||target.lastIndexOf(span)!==start)return false;
  const row=proof.rows[1],underlineOffset=(row.y-path[3])/row.h,underlineThickness=(path[3]-path[1])/row.h;
  return Object.freeze({index:522,sourceBox:Object.freeze(path.slice()),span,style:Object.freeze({start,end:start+span.length,bold:true,italic:false,ink:'#0070c0',underlineOffset,underlineThickness})});
 }catch{return false;}
}
// Only the exact, already independently bound source rectangle is eligible.
// Use equal unchanged real adjacent backing and the independently
// omitted exact source vector render, not an estimated blue alpha. Never remove foreign or already-painted ink.
export function bindOrdinaryInlineEmphasisDisplay(binding,list,OPS,selected){
 try{
  if(binding?.index!==522||!Array.isArray(selected))return null;
  const matches=[];
  for(let i=0;i<list.fnArray.length;i++){
   const a=list.argsArray[i];
   if(list.fnArray[i]===OPS.constructPath&&a?.[0]===OPS.fill&&same(a[2],path)&&same(a[1]?.[0],[0,path[0],path[1],1,path[2],path[1],1,path[2],path[3],1,path[0],path[3],4]))matches.push(i);
  }
  if(matches.length!==1)return null;
  const i=matches[0];let show=-1,color=-1,changed=false;
  for(let k=i-1;k>=0;k--){const op=list.fnArray[k];if(show<0&&op===OPS.showText)show=k;if(op===OPS.setFillRGBColor){color=k;break;}if(op===OPS.restore||op===OPS.transform)changed=true;}
  if(changed||!selected.includes(show)||list.argsArray[show]?.[0]?.map(g=>g.unicode).join('')!=='ABLE TO REMOVE MUCH'||!same(list.argsArray[color],['#0070c0']))return null;
  return i;
 }catch{return null;}
}
export function clearOrdinaryInlineEmphasis({binding,original,prior,base,clean,width:w,height:h,L,T,project,blocked,current}={}){
 try{
  if(binding?.index!==522||typeof current!=='function'||!current()||![original,prior,base,clean].every(a=>a instanceof Uint8ClampedArray&&a.length===w*h*4))return null;
  const box=project(binding.sourceBox),[l,t,r,b]=box.map((v,i)=>v-(i%2?T:L));if(l<=0||t<0||r>=w||b>h||l>=r||t>=b)return null;
  const edits=[];
  for(let y=t;y<b;y++){
   const left=(y*w+l-1)*4,right=(y*w+r)*4,back=rgba(original,left);
   if(!same(back,rgba(original,right))||!same(back,rgba(prior,left))||!same(back,rgba(base,left))||!same(back,rgba(clean,left))||!same(back,rgba(prior,right))||!same(back,rgba(base,right))||!same(back,rgba(clean,right))||back[0]!==255||back[1]!==255||back[3]!==255)return null;
   for(let x=l;x<r;x++){
    const k=(y*w+x)*4,p=rgba(original,k);if(same(p,back))continue;
    if(same(p,rgba(clean,k)))continue;
    if(!same(back,yellow)||blocked(L+x,T+y)||!same(p,rgba(prior,k))||!same(p,rgba(base,k))||!same(back,rgba(clean,k)))return null;
    edits.push(k);
   }
  }
  if(!edits.length||!current())return null;
  return Object.freeze({box:Object.freeze(box),removed:edits.length,offsets:Object.freeze(edits)});
 }catch{return null;}
}
