// A deliberately conservative native intake proof. This does not grant
// permission to erase or redraw an unverified original PDF rectangle.
const matrixIsFlat=m=>m?.length===6&&m[0]>0&&m[3]>0&&!m[1]&&!m[2]&&[...m].every(Number.isFinite);
const same=(a,b,tol=.15)=>Math.abs(a-b)<=tol;

export function nativeRepeatedBomGlyphs({fnArray,argsArray},ops,{allowHyphen=false}={}){
 const seen=new Map(),stack=[];
 let state={flat:true,font:null,fontsize:0,hscale:100,visible:true,opaque:true},position=null;
 for(let i=0;i<fnArray.length;i++){
  const fn=fnArray[i],args=argsArray[i], m=args?.[0];
  if(fn===ops.save){stack.push({...state});position=null;continue;}
  if(fn===ops.restore){state=stack.pop()??{flat:false,font:null,fontsize:0,hscale:100,visible:false,opaque:false};position=null;continue;}
  if(fn===ops.transform){state.flat&&=m===1&&args.slice(1).join(',')==='0,0,1,0,0';position=null;continue;}
  if(fn===ops.setGState){
   position=null;
   // The operation proof excludes transparent or masked text. Resetting a
   // saved graphics state must not mark an unknown layer drawable.
   if(!Array.isArray(m))state.opaque=false;
   else for(const [key,value] of m){
    if(key==='ca'&&value!==1||key==='SMask'&&value!==false||key==='BM'&&value!=='Normal'||
       !['ca','CA','SMask','BM','LW','LC','LJ','ML','D','RI','FL'].includes(key))state.opaque=false;
   }
   continue;
  }
  if(fn===ops.setHScale){state.hscale=m;position=null;continue;}
  if(fn===ops.setTextRenderingMode){state.visible=m===0;position=null;continue;}
  if(fn===ops.setFont){state.font=m;state.fontsize=args?.[1];position=null;continue;}
  if(fn===ops.setTextMatrix){position=matrixIsFlat(m)&&state.flat&&state.visible&&state.opaque&&state.font&&state.fontsize>0&&Number.isFinite(state.hscale)&&state.hscale>0?m:null;continue;}
  if(fn!==ops.showText){position=null;continue;}
  const glyph=position&&m?.[0];
  if(glyph&&(/^[A-Z0-9]$/iu.test(glyph.unicode??'')||allowHyphen===true&&glyph.unicode==='-')&&glyph.width>0){
   const [sx,,,sy,x,y]=position;
   const scaleX=sx*state.fontsize*state.hscale/100,scaleY=sy*state.fontsize;
   const key=JSON.stringify([state.font,glyph.unicode,glyph.width,scaleX,scaleY]);
   const positions=seen.get(key)??[];
   // Repainting can differ by a few hundredths of a PDF point (under a
   // source pixel). Require both coordinates to match within that tolerance.
   const prior=positions.find(g=>same(g.x,x,.08)&&same(g.y,y,.08));
   if(prior){prior.count++;prior.operatorIndices.push(i);}
   else positions.push({font:state.font,char:glyph.unicode,x,y,size:scaleY,width:glyph.width*scaleX/1000,count:1,operatorIndices:[i]});
   seen.set(key,positions);
  }
  position=null;
 }
 return [...seen.values()].flat().filter(x=>x.count>=2);
}

const isSkuRow=/^• \([1-9]\d*\) [A-Z][A-Z\d-]*\d[A-Z\d-]* \d{2,4} Grit Diamond Scrub(?:PAD|BELT|DISK)[®™]?$/u;
function readRow(bullet,runs,witnesses){
 const m=bullet.transform, size=m[3], x=m[4], y=m[5];
 const candidates=runs.filter(r=>r!==bullet&&r.transform[4]>x&&r.transform[4]<x+size*34&&same(r.transform[5],y)&&same(r.transform[3],size));
 candidates.sort((a,b)=>a.transform[4]-b.transform[4]);
 if(candidates.length<3||candidates.length>16)return null;
 let text='•',last=bullet,hits=0;
 const used=[bullet],duplicates=[];
 for(const run of candidates){
  const src=run.str.trim(), start=run.transform[4], gap=start-(last.transform[4]+last.width);
  if(!src||last!==bullet&&gap>size*.9)break;
  if(last===bullet){
   if(gap>size*1.4||gap<0||!/^\(/u.test(src))return null;
   text+=' '+src;
  }else if(gap<-.35){
   const char=src[0],font=run.fontName;
   // Width and both operators' identical visible glyph position must agree;
   // coincident unlike glyphs, multiple overlaps or hidden glyphs are held.
   const evidence=witnesses.filter(g=>g.font===font&&g.char===char&&same(g.x,start)&&same(g.y,y)&&same(g.size,size)&&same(g.width,-gap,.18));
   if(evidence.length!==1||last.fontName!==font||!text.endsWith(char)||src.length<2)return null;
   text+=src.slice(1);hits++;duplicates.push(evidence[0]);
  }else text+=(gap>=size*.23?' ':'')+src;
  used.push(run);last=run;
 }
 if(!hits)return null;
 // A trademark can ride above this row only when it has a unique adjacent
 // raw glyph and its smaller font/vertical offset agree with the source.
 const end=last.transform[4]+last.width;
 const brands=runs.filter(r=>/^[®™]$/u.test(r.str.trim())&&
  r.fontName===last.fontName&&r.transform[3]<=size*.85&&r.transform[5]-y>1&&r.transform[5]-y<size*.67&&
  r.transform[4]-end>=-.18&&r.transform[4]-end<=size*.27);
 if(brands.length>1)return null;
 if(brands.length===1){text+=brands[0].str.trim();used.push(brands[0]);}
 return isSkuRow.test(text)?{text,indices:used.map(r=>r.index),duplicates,x,y,size}:null;
}

// Avoid opening PDF.js operator lists for ordinary text-only pages. Only
// probe on a paired horizontal bullet/graded abrasive pattern.
export function mayHaveNativeInterleavedBomRows(stream){
 const baselines=stream.filter(r=>matrixIsFlat(r.transform)&&r.str?.trim()==='•');
 if(baselines.length<2)return false;
 const typed=stream.filter(r=>matrixIsFlat(r.transform)&&/\bGrit\s+Dia/iu.test(r.str??''));
 return baselines.filter(b=>typed.some(r=>same(b.transform[5],r.transform[5])&&r.transform[4]>b.transform[4]&&r.transform[4]-b.transform[4]<b.transform[3]*34)).length>=2;
}

export function recoverNativeInterleavedBomRows(stream,witnesses){
 if(!witnesses.length)return [];
 const runs=stream.flatMap((r,index)=>matrixIsFlat(r.transform)&&r.str?.trim()&&r.width>0?[{...r,index}]:[]);
 const rows=runs.filter(r=>r.str.trim()==='•').map(r=>readRow(r,runs,witnesses)).filter(Boolean);
 const proven=rows.filter(a=>rows.some(b=>{
  if(a===b||!same(a.x,b.x,1)||!same(a.size,b.size,.25)||Math.abs(a.y-b.y)<a.size*.85||Math.abs(a.y-b.y)>a.size*1.5)return false;
  // One row's pages may be represented intermittently in the stream; require
  // actual A,B,A (or B,A,B) before calling it interleaved native text.
  const [lo,hi]=[Math.min(...a.indices),Math.max(...a.indices)];
  const [low,high]=[Math.min(...b.indices),Math.max(...b.indices)];
  return lo<low&&low<hi&&hi<high||low<lo&&lo<high&&high<hi;
 }));
 if(proven.some((r,i)=>proven.slice(i+1).some(s=>s.indices.some(x=>r.indices.includes(x)))))return [];
 return proven.sort((a,b)=>b.y-a.y);
}

// Original quantity, SKU and grit number remain native ink. Reflow only the
// text after the printed grade, with a separate cap for an owned trademark.
export function planRecoveredBomPaint(box,source,translation,items){
 const m=source.match(/^• \(([1-9]\d*)\) ([A-Z][A-Z\d-]*\d[A-Z\d-]*) (\d{2,4}) Grit Diamond (ScrubPAD|ScrubBELT|ScrubDISK)([®™]?)$/u);
 const proof=box?.proof;
 if(!box?.recoveredBom||!m||proof?.duplicateOperators?.length<2||
    !proof?.duplicateOperators?.every(x=>x.length>=2))return null;
 const zh={ScrubPAD:'研磨墊',ScrubBELT:'研磨帶',ScrubDISK:'研磨盤'}[m[4]];
 const name=m[4]+m[5],head='• ('+m[1]+') '+m[2]+' '+m[3]+' ';
 if(translation!==head+'Grit 鑽石'+zh+'（Diamond '+name+'）')return null;
 const owned=new Set(proof.sourceItemIndices);
 if(owned.size!==proof.sourceItemIndices.length)return null;
 const parts=[...owned].map(i=>items[i]);
 if(parts.some(r=>!matrixIsFlat(r?.transform)||!Number.isFinite(r?.width)||r.width<=0))return null;
 const grades=parts.filter(r=>r.str.trim()===m[3]&&same(r.transform[5],box.y));
 if(grades.length!==1)return null;
 const grade=grades[0], size=grade.transform[3],edge=grade.transform[4]+grade.width;
 if(!Number.isFinite(size)||size<=0)return null;
 // Only the proven item's grade-to-description word gap may be masked.
 const following=parts.filter(r=>same(r.transform[5],box.y)&&r.transform[4]>=edge-.18);
 if(!following.length)return null;
 const first=Math.min(...following.map(r=>r.transform[4]));
 const overlap=parts.filter(r=>r!==grade&&same(r.transform[5],box.y)&&r.transform[4]<edge&&r.transform[4]+r.width>edge&&
  r.str.trim().startsWith(m[3].at(-1)+' Grit '));
 let left;
 if(first-edge>=size*.20&&first-edge<=size*.55)left=edge+(first-edge)*.48;
 else if(overlap.length===1&&proof.duplicateGlyphs?.some(q=>q.char===m[3].at(-1)&&same(q.x,overlap[0].transform[4])&&
     same(q.y,box.y)&&same(q.x+q.width,edge,.27)))left=edge+size*.13;
 else return null;
 const body=[left,box.y-size*.22,box.x+box.w+.85,box.y+size*.90];
 if(!body.every(Number.isFinite)||body[2]<=body[0]||body[3]<=body[1])return null;
 const brands=parts.filter(r=>r.transform[5]>box.y+1);
 if(brands.length!==Number(Boolean(m[5]))||brands.length&&brands[0].str.trim()!==m[5])return null;
 const mark=brands[0],cap=mark?[mark.transform[4]-.9,body[3],body[2],mark.transform[5]+mark.height*.96]:null;
 if(cap&&(cap[0]<body[0]||cap[0]>=cap[2]||cap[1]>=cap[3]))return null;
 const blocks=cap?[body,cap]:[body];
 const intersects=(a,b)=>Math.min(a[2],b[2])>Math.max(a[0],b[0])&&Math.min(a[3],b[3])>Math.max(a[1],b[1]);
 if(items.some((r,i)=>{
  if(owned.has(i)||!r?.str?.trim())return false;
  const [x,y]=r.transform.slice(4),h=r.height;
  // A producer may emit the same raised glyph again with trailing advance.
  // A coincident standalone mark supplies its actual ink bound. Never trim
  // whitespace geometrically without that independent raw source item.
  const isolated=/^[®™]\s+$/u.test(r.str)?items.find(q=>q.str===r.str.trim()&&q.fontName===r.fontName&&
   q.transform?.every((v,k)=>same(v,r.transform[k]))&&q.width>0&&q.width<r.width):null;
  const w=isolated?.width??r.width;
  return blocks.some(b=>intersects(b,[x-.2,y-h*.22,x+w+.2,y+h*.90]));
 }))return null;
 return {body,cap,tail:'Grit 鑽石'+zh+'（'+name+'）'};
}

export function verifyBomPaintPixels(normal,clean,w,h,blocks){
 if(normal?.length!==w*h*4||clean?.length!==normal.length||!Number.isSafeInteger(w)||!Number.isSafeInteger(h)||w<1||h<1||!Number.isSafeInteger(w*h*4))return false;
 const contains=(x,y)=>blocks.some(([l,t,r,b])=>x>=l&&x<r&&y>=t&&y<b);
 let ink=0,touched=0;
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  if(!contains(x,y))continue;
  touched++;
  const q=(y*w+x)*4,base=clean.subarray(q,q+4),pixel=normal.subarray(q,q+4);
  if(!base.every(v=>v===255)||pixel[3]!==255)return false;
  if(pixel.every(v=>v===255))continue;
  if(Math.min(...pixel.slice(0,3))<225&&Math.max(...pixel.slice(0,3))-Math.min(...pixel.slice(0,3))>44)return false;
  if(!contains(x-1,y)||!contains(x+1,y)||!contains(x,y-1)||!contains(x,y+1))return false;
  ink++;
 }
 return ink>=12&&ink<touched*.55;
}
