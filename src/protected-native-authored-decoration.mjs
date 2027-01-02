import{pdfVectorMarks}from './pdf-style.mjs';
const rect=q=>Array.isArray(q)&&q.length===4&&q.every(Number.isFinite)&&q[0]<q[2]&&q[1]<q[3],same=(a,b)=>JSON.stringify(a)===JSON.stringify(b),union=qs=>[Math.min(...qs.map(q=>q[0])),Math.min(...qs.map(q=>q[1])),Math.max(...qs.map(q=>q[2])),Math.max(...qs.map(q=>q[3]))];
// PDF fill implicitly closes an exactly rectangular four-vertex path.
const isFourVertexRect=p=>p?.length===12&&p[0]===0&&p[3]===1&&p[6]===1&&p[9]===1&&((p[2]===p[5]&&p[4]===p[7]&&p[8]===p[11]&&p[1]===p[10])||(p[1]===p[4]&&p[5]===p[8]&&p[7]===p[10]&&p[11]===p[2]));
export function preparedNativeRectangleMarks(list,OPS){const args=list.argsArray.map((a,i)=>list.fnArray[i]===OPS.constructPath&&a?.[0]===OPS.fill&&a?.[1]?.length===1&&isFourVertexRect(a[1][0])?[a[0],[Float32Array.from([...a[1][0],4])],a[2]]:a);return pdfVectorMarks({fnArray:list.fnArray,argsArray:args},OPS);}
const literal=/^[A-Z][A-Z0-9._+/-]*[0-9][A-Z0-9._+/-]*$/u,headingEnd=/[：:]\s*$/u;
// Native fill ownership is independent of raster pixels: exact authored SHOW
// roles, actual source glyph bounds and a rectangle of the same authored ink
// below their baselines. A source with an actual annotation is left to its
// independent native link transaction, never invented from decoration alone.
export function bindPreparedNativeAuthoredDecorations({owners,styles,list,OPS,annotations=[]}={}){
 try{if(!Array.isArray(owners)||!(styles instanceof Map)||!Array.isArray(annotations))return null;const out=[],marks=preparedNativeRectangleMarks(list,OPS);for(const mark of marks){const box=mark.box;if(mark.ink!=='#000000'&&!/^#[0-9a-f]{6}$/u.test(mark.ink??'')||!rect(box)||list.argsArray[mark.pathIndex]?.[0]!==OPS.fill)continue;const thickness=box[3]-box[1],path=list.argsArray[mark.pathIndex];if(!rect(Array.from(path?.[2]??[])))continue;
  const candidates=[];for(const o of owners){if(o.partialSource)continue;const lines=styles.get(o.ordinals[0])??[];for(const line of lines){for(let i=0;i<line.length;i++){for(let j=i;j<line.length&&line[j].ink===mark.ink&&line[i].ink===mark.ink;j++){
   const roles=line.slice(i,j+1);if(roles.some(r=>!rect(r.bounds)))continue;const q=union(roles.map(r=>r.bounds)),baseline=roles.map(r=>r.bounds[1]+(r.bounds[3]-r.bounds[1])*.2);if(box[3]>=Math.min(...baseline)||box[1]<Math.min(...roles.map(r=>r.bounds[1]))-thickness||Math.abs(box[0]-q[0])>thickness||Math.abs(box[2]-q[2])>thickness)continue;
   const raw=roles.map(r=>r.text).join('').trim(),source=o.source.trim(),target=o.target.trim();let start=0,end=0,role='';
   if(raw.replace(/\s/gu,'')===source.replace(/\s/gu,'')){end=target.length;role='heading';}
   else if(literal.test(raw)){start=target.indexOf(raw);if(start<0||target.indexOf(raw,start+1)>=0)continue;end=start+raw.length;role='printed-code';}
   else if(headingEnd.test(source)&&headingEnd.test(target)&&raw.replace(/\s/gu,'')===source.replace(headingEnd,'').replace(/\s/gu,'')&&roles.every(r=>r.bold)){end=target.replace(headingEnd,'').length;role='heading';}
   else continue;if(!end||annotations.some(a=>rect(a.rect)&&a.rect[0]<box[2]&&box[0]<a.rect[2]&&a.rect[1]<q[3]&&box[1]<a.rect[3]))continue;
   candidates.push({ownerOrdinal:o.ordinals[0],start,end,ink:mark.ink,role,index:mark.pathIndex,bounds:box.slice(),localBounds:Array.from(path[2]),showIndices:roles.map(r=>r.index),sourceText:raw,sourceTarget:target,thickness:thickness/Math.max(...roles.map(r=>r.bounds[3]-r.bounds[1])),offset:(Math.min(...baseline)-box[3])/Math.max(...roles.map(r=>r.bounds[3]-r.bounds[1]))});
  }}}}
  if(candidates.length===1)out.push(Object.freeze({...candidates[0],bounds:Object.freeze(candidates[0].bounds),localBounds:Object.freeze(candidates[0].localBounds),showIndices:Object.freeze(candidates[0].showIndices)}));else if(candidates.length>1)return null;
 }return Object.freeze(out);}catch{return null;}
}
export function preparedDecorationTargetSegments(mark,offset,text){const start=Math.max(0,mark.start-offset),end=Math.min(text.length,mark.end-offset);return start<end?{start,end}:null;}
// Independently recover the raw `re f` terminal with the actual active
// affine transform and local Float32 path bounds. All other raw commands
// remain exactly identical. No arbitrary byte offsets or inferred shapes.
export function preparedDecorationRawEdits(decoded,decorations,tokenize){
 try{if(!(decoded instanceof Uint8Array)||!Array.isArray(decorations)||typeof tokenize!=='function')return null;if(!decorations.length)return [];const raw=Array.from(decoded,x=>String.fromCharCode(x)).join(''),ts=tokenize(raw,{genericOwned:true});if(!ts)return null;let m=[1,0,0,1,0,0];const stack=[],matches=new Map(decorations.map(d=>[d,[]]));const nums=(i,n)=>{const a=ts.slice(i-n,i);return a.length===n&&a.every(t=>t.kind==='number')?a.map(x=>Number(x.word)):null;};for(let i=0;i<ts.length;i++){const t=ts[i];if(t.word==='q'){stack.push(m);continue;}if(t.word==='Q'){m=stack.pop();if(!m)return null;continue;}if(t.word==='cm'){const a=nums(i,6);if(!a)return null;const[s,b,c,d,e,f]=m,[g,h,j,l,x,y]=a;m=[s*g+c*h,b*g+d*h,s*j+c*l,b*j+d*l,s*x+c*y+e,b*x+d*y+f];continue;}if(t.word!=='f'||m[1]!==0||m[2]!==0||m[0]<=0||m[3]<=0)continue;let local;if(ts[i-1]?.word==='re'){const a=nums(i-1,4);if(!a)continue;const[x,y,w,h]=a;local=[x,y,x+w,y+h].map(Math.fround);}else if(['l','l','l','m'].every((k,j)=>ts[i-1-j*3]?.word===k)){const pp=[i-10,i-7,i-4,i-1].map(j=>nums(j,2));if(pp.some(q=>!q))continue;const p=pp.flatMap((q,j)=>[j===0?0:1,...q.map(Math.fround)]);if(!isFourVertexRect(p))continue;local=union(pp.map(q=>[q[0],q[1],q[0],q[1]])).map(Math.fround);}else continue;const box=[local[0]*m[0]+m[4],local[1]*m[3]+m[5],local[2]*m[0]+m[4],local[3]*m[3]+m[5]];for(const d of decorations)if(same(d.localBounds,local)&&same(d.bounds,box))matches.get(d).push({offset:t.from,length:t.to-t.from,value:'n'});}
 const result=[...matches.values()];if(result.some(v=>v.length!==1)||new Set(result.map(v=>v[0].offset)).size!==result.length)return null;return result.map(v=>Object.freeze(v[0]));}catch{return null;}
}
