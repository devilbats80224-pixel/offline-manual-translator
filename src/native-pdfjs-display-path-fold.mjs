// PDF.js 6.5.438 QueueOptimizer exact save/transform/constructPath/restore
// projection. The caller must separately seal BOTH genuine operator lists;
// this detached canonical graph never replaces their raw custody or grants
// paint. Only exact recognized path operands are projected, not ignored.
const own=(o,k)=>Object.getOwnPropertyDescriptor(o,k)?.value;
const simple=x=>x===null||x===undefined||Array.isArray(x)&&x.length===0;
const finite=x=>Number.isFinite(x);
function foldedPath(args,m,OPS){
 if(!Array.isArray(args)||args.length!==3||!Array.isArray(m)||m.length!==6||!m.every(finite)||!Array.isArray(args[1])||args[1].length!==1)return null;
 const draw=args[0],fills=[OPS.fill,OPS.eoFill],strokes=[OPS.stroke,OPS.closeStroke,OPS.fillStroke,OPS.eoFillStroke,OPS.closeFillStroke,OPS.closeEOFillStroke];
 if(!Number.isSafeInteger(draw)||!fills.includes(draw)&&!strokes.includes(draw)||strokes.includes(draw)&&(m[0]!==1||m[1]!==0||m[2]!==0||m[3]!==1))return null;
 const raw=args[1][0],bounds=args[2];
 if(!(raw instanceof Float32Array)||!(bounds instanceof Float32Array)||bounds.length!==4||!raw.length||!raw.every(finite)||!bounds.every(finite))return null;
 const [m0,m1,m2,m3,m4,m5]=m,[r0,r1,r2,r3]=bounds;
 let a0=m0*r0+m4,a2=a0,a1=m0*r2+m4,a3=a1,b0=m3*r1+m5,b2=b0,b1=m3*r3+m5,b3=b1;
 if(m1!==0||m2!==0){const u=m1*r0,v=m1*r2,w=m2*r1,x=m2*r3;a0+=w;a3+=w;a1+=x;a2+=x;b0+=u;b3+=u;b1+=v;b2+=v;}
 const box=new Float32Array([Math.min(a0,a1,Math.min(a2,a3)),Math.min(b0,b1,Math.min(b2,b3)),Math.max(a0,a1,Math.max(a2,a3)),Math.max(b0,b1,Math.max(b2,b3))]);
 const buffer=new Float32Array(raw);
 for(let i=0;i<buffer.length;){const op=buffer[i++],n=op===0||op===1?2:op===2?6:op===4?0:-1;if(n<0||i+n>buffer.length)return null;
  for(let end=i+n;i<end;i+=2){const x=buffer[i],y=buffer[i+1];buffer[i]=x*m0+y*m2+m4;buffer[i+1]=x*m1+y*m3+m5;}}
 if(!box.every(finite)||!buffer.every(finite))return null;
 return [draw,[buffer],box];
}
export function projectPdfjsDisplayPathFolds(detached,OPS){
 try{
  const fn=detached.fnArray,args=detached.argsArray,keys=['save','transform','constructPath','restore','fill','eoFill','stroke','closeStroke','fillStroke','eoFillStroke','closeFillStroke','closeEOFillStroke'];
  const values=Object.fromEntries(keys.map(k=>[k,own(OPS,k)])),enabled=keys.every(k=>Number.isSafeInteger(values[k]))&&new Set(Object.values(values)).size===keys.length;
  const fnArray=[],argsArray=[],orig=[];
  for(let i=0;i<fn.length;i++){
   if(enabled&&fn[i]===values.save&&fn[i+1]===values.transform&&fn[i+2]===values.constructPath&&fn[i+3]===values.restore&&simple(args[i])&&simple(args[i+3])){
    const folded=foldedPath(args[i+2],args[i+1],values);if(folded){fnArray.push(values.constructPath);argsArray.push(folded);orig.push(i+2);i+=3;continue;}}
   fnArray.push(fn[i]);argsArray.push(args[i]);orig.push(i);
  }
  return {list:{fnArray,argsArray},orig};
 }catch{return null;}
}
