import {boundedSourceSHA256 as H} from './bounded-source-sha.mjs';
import {fo13NativeEdition,fo13ExteriorStrokeSHA,fo13ExteriorStrokeScope} from './public-fo13-native-binding.mjs';
const roster='347b7f4c059d38a2bd7813df70ae91ffeb2a4795735c8f8d37de268530e5867a';
export const fo13ExteriorStroke942SHA='f474647ee05a9f6ced7923a0ca9206ef20a0e6b7ba633fbab2e9c2822b0e63fb';
export const fo13ExteriorStroke942Scope=Object.freeze([180.9779983520508,457.8948,263.35,466.4807999656677]);
const identity=[1,0,0,1,0,0],same=(a,b)=>JSON.stringify(a)===JSON.stringify(b),finite=Number.isFinite;
const matrix=a=>Array.isArray(a)&&a.length===6&&a.every(finite);
const compose=([a,b,c,d,e,f],[g,h,i,j,k,l])=>[a*g+c*h,b*g+d*h,a*i+c*j,b*i+d*j,a*k+c*l+e,b*k+d*l+f];
const point=([a,b,c,d,e,f],x,y)=>[a*x+c*y+e,b*x+d*y+f];
// Native path geometry only. No clipping, fill, text or paint authority.
// Bounds follow the actual affine transform and positive native pen width;
// unknown or hairline geometry does not authorize an exterior correction.
export function nativeSourceStrokeEnvelopes(list,OPS){
 try{
  if(!Array.isArray(list?.fnArray)||!Array.isArray(list.argsArray)||list.fnArray.length!==list.argsArray.length||!OPS)return null;
  let state={matrix:identity,pen:1,known:true};const stack=[],out=[];
  const push=()=>stack.push({...state,matrix:state.matrix.slice()}),pop=()=>{state=stack.pop()??{matrix:identity,pen:0,known:false};};
  const transform=m=>{if(!state.known||!matrix(m)){state.known=false;return;}state.matrix=compose(state.matrix,m);if(!matrix(state.matrix))state.known=false;};
  for(const [index,op] of list.fnArray.entries()){
   const a=list.argsArray[index];
   if(op===OPS.save){push();continue;}if(op===OPS.restore){pop();continue;}
   if(op===OPS.paintFormXObjectBegin){push();if(a?.[0])transform(a[0]);continue;}if(op===OPS.paintFormXObjectEnd){pop();continue;}
   if(op===OPS.beginGroup){push();if(a?.[0]?.matrix)transform(a[0].matrix);continue;}if(op===OPS.endGroup){pop();continue;}
   if(op===OPS.transform){transform(a);continue;}
   if(op===OPS.setLineWidth){state.pen=finite(a?.[0])?a[0]:0;continue;}
   if(op===OPS.setGState&&Array.isArray(a?.[0])){for(const [key,value] of a[0])if(key==='LW')state.pen=finite(value)?value:0;continue;}
   if(op!==OPS.constructPath||a?.[0]!==OPS.stroke||!state.known||!(state.pen>0)||!matrix(state.matrix))continue;
   const q=a[2];if(!q||q.length!==4||!Array.from(q).every(finite)||q[0]>q[2]||q[1]>q[3])continue;
   const m=state.matrix,p=[point(m,q[0],q[1]),point(m,q[2],q[1]),point(m,q[0],q[3]),point(m,q[2],q[3])],dx=state.pen*Math.hypot(m[0],m[2])/2,dy=state.pen*Math.hypot(m[1],m[3])/2;
   const scope=[Math.min(...p.map(q=>q[0]))-dx,Math.min(...p.map(q=>q[1]))-dy,Math.max(...p.map(q=>q[0]))+dx,Math.max(...p.map(q=>q[1]))+dy];
   if(!scope.every(finite)||scope[0]>=scope[2]||scope[1]>=scope[3]||scope[0]<0||scope[1]<0||scope[2]>612||scope[3]>792)continue;
   out.push(Object.freeze({index,pathSHA:H(JSON.stringify(a)),scope:Object.freeze(scope)}));
  }
  return Object.freeze(out);
 }catch{return null;}
}
// Exact current original page5 roster already read from the authenticated
// source edition. Pin both actually observed retained vector operators;
// every other eligible stroke still comes only from this same native page.
export function fo13CurrentNativeStrokeInventory({edition,list,OPS}={}){
 try{if(edition!==fo13NativeEdition||H(JSON.stringify(list?.fnArray))!==roster)return null;
 const strokes=nativeSourceStrokeEnvelopes(list,OPS);if(!strokes)return null;
 for(const [index,sha,scope] of [[765,fo13ExteriorStrokeSHA,fo13ExteriorStrokeScope],[942,fo13ExteriorStroke942SHA,fo13ExteriorStroke942Scope]]){
  const hit=strokes.find(r=>r.index===index);if(!hit||hit.pathSHA!==sha||!same(hit.scope,scope))return null;
 }
 return strokes;}catch{return null;}
}
