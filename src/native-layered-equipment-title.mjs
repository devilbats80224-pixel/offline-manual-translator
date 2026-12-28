// Closed equipment title role; arbitrary English/other models are not literals.
// Overlaid raw fragments must account for the complete logical title and
// the same measured cardinal display advances. This is source only.
const title=/^AMAT Centura®\* Chamber$/u;
const finite=a=>Array.isArray(a)&&a.every(Number.isFinite);
const overlap=(a,b)=>Math.min(a[2],b[2])>Math.max(a[0],b[0])&&Math.min(a[3],b[3])>Math.max(a[1],b[1]);
const own=(o,k)=>{const d=o&&Object.getOwnPropertyDescriptor(o,k);return d&&Object.hasOwn(d,'value')?d.value:undefined;};
const dataArray=a=>Array.isArray(a)&&Array.from({length:a.length},(_,i)=>Object.getOwnPropertyDescriptor(a,String(i))).every(d=>d&&Object.hasOwn(d,'value'));
export const isLayeredEquipmentTitle=s=>typeof s==='string'&&title.test(s);
export function layeredEquipmentTitleSource({source,items,view,rect}={}){
 try{
  if(!isLayeredEquipmentTitle(source)||!Array.isArray(items)||items.length>1500||!dataArray(items)||!finite(view?.transform)||view.transform.length!==6||![90,270].includes(view.rotation)||!Number.isFinite(view.scale)||view.scale<=0||view.scale>3||!finite(rect)||rect.length!==4||rect[0]>=rect[2]||rect[1]>=rect[3])return null;
  const [a,b,c,d,e,f]=view.transform,p=(x,y)=>[a*x+c*y+e,b*x+d*y+f],tolerance=.25*view.scale,near=(x,y)=>Math.abs(x-y)<=tolerance,crop=[rect[0]-2,rect[1]-2,rect[2]+2,rect[3]+2],runs=[];
  for(let i=0;i<items.length;i++){
   const item=items[i],s=own(item,'str');if(typeof s!=='string')return null;if(!s.trim())continue;
   const m=own(item,'transform'),w=own(item,'width'),h=own(item,'height');
   if(!dataArray(m)||!finite(m)||m.length!==6||!Number.isFinite(w)||w<=0||!Number.isFinite(h)||h<=0)return null;
   const u=Math.hypot(m[0],m[1]),n=Math.hypot(m[2],m[3]);if(!u||!n)return null;
   const [x,y]=m.slice(4),dx=w*m[0]/u,dy=w*m[1]/u,ex=h*m[2]/n,ey=h*m[3]/n,left=p(x,y),right=p(x+dx,y+dy),top=p(x+ex,y+ey),end=p(x+dx+ex,y+dy+ey),points=[left,right,top,end],q=[Math.min(...points.map(x=>x[0])),Math.min(...points.map(x=>x[1])),Math.max(...points.map(x=>x[0])),Math.max(...points.map(x=>x[1]))];
   if(!finite(q))return null;if(!overlap(q,crop))continue;
   if(own(item,'dir')!=='ltr'||!near(left[1],right[1])||!near(left[0],top[0])||right[0]<=left[0]||top[1]>=left[1]||s!==s.trim()||s.length>source.length)return null;
   const alternatives=[];for(let j=source.indexOf(s);j>=0;j=source.indexOf(s,j+1))alternatives.push(j);
   if(!alternatives.length||runs.length>=24)return null;runs.push({i,item,s,start:left[0],end:right[0],baseline:left[1],top:top[1],alternatives});
  }
  if(runs.length<2||runs.some(r=>!near(r.baseline,runs[0].baseline)||!near(r.top,runs[0].top)))return null;
  const L=Math.min(...runs.map(r=>r.start)),R=Math.max(...runs.map(r=>r.end));
  if(rect[0]<L-2||rect[2]>R+2||L<rect[0]-2||R>rect[2]+2||rect[1]<runs[0].top-2||rect[3]>runs[0].baseline+3||rect[1]>runs[0].baseline)return null;
  const ordered=runs.slice().sort((x,y)=>x.alternatives.length-y.alternatives.length),solutions=[];let attempts=0;
  const visit=(k,points,covered,bindings)=>{
   if(++attempts>256||solutions.length>1)return;
   if(k===ordered.length){if([...source].every((ch,i)=>ch===' '||covered.has(i)))solutions.push(bindings.slice());return;}
   const run=ordered[k];for(const start of run.alternatives){const end=start+run.s.length,pairs=[[start,run.start],[end,run.end]];
    if(pairs.some(([i,x])=>points.some(([j,y])=>i===j?!near(x,y):i<j?x>=y-tolerance:x<=y+tolerance)))continue;
    const next=new Set(covered);for(let i=start;i<end;i++)next.add(i);
    visit(k+1,[...points,...pairs],next,[...bindings,{i:run.i,start,end}]);
   }
  };
  visit(0,[],new Set(),[]);if(attempts>256||solutions.length!==1)return null;
  const bindings=solutions[0].sort((a,b)=>a.i-b.i);return Object.freeze({source,indices:Object.freeze(bindings.map(b=>b.i)),bindings:Object.freeze(bindings.map(Object.freeze)),sourceOnly:true,paintAuthority:false});
 }catch{return null;}
}
