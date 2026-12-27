// A source-only vector witness for auditable, axis-aligned opaque rectangle
// fills. This is not generic graphics/OCR completion or paint authority.
// The caller must independently rebind original PDF bytes, native owner and
// actual five-scale source/target/worker/protected pixels.
const own=(o,k)=>{const d=o&&Object.getOwnPropertyDescriptor(o,k);return d&&Object.hasOwn(d,'value')?d.value:undefined;};
const dense=a=>Array.isArray(a)&&Object.getPrototypeOf(a)===Array.prototype&&Reflect.ownKeys(a).length===a.length+1&&Array.from({length:a.length},(_,i)=>Object.getOwnPropertyDescriptor(a,String(i))).every(d=>d&&Object.hasOwn(d,'value'));
const valid=n=>Number.isFinite(n)&&Math.abs(n)<100000;
const box=q=>dense(q)&&q.length===4&&q.every(valid)&&q[0]<q[2]&&q[1]<q[3];
const contains=(a,b)=>a[0]<=b[0]&&a[1]<=b[1]&&a[2]>=b[2]&&a[3]>=b[3];
const overlap=(a,b)=>Math.min(a[2],b[2])>Math.max(a[0],b[0])&&Math.min(a[3],b[3])>Math.max(a[1],b[1]);
const typed=(v,n)=>v instanceof Float32Array&&Object.getPrototypeOf(v)===Float32Array.prototype&&v.buffer instanceof ArrayBuffer&&v.buffer.resizable!==true&&v.length===n&&Reflect.ownKeys(v).length===n&&!['buffer','length','byteLength','byteOffset','constructor','slice'].some(k=>Object.hasOwn(v,k))&&Float32Array.prototype.every.call(v,valid);
const textOps=['dependency','beginText','endText','setFont','setCharSpacing','setWordSpacing','setHScale','setLeading','setTextMatrix','moveText','setLeadingMoveText','nextLine','setTextRise','showText','showSpacedText','nextLineShowText','nextLineSetSpacingShowText','setTextRenderingMode'];
const graphicOps=['save','restore','transform','setFillRGBColor','setFillGray','constructPath','beginMarkedContent','beginMarkedContentProps','endMarkedContent'];
const tags=new Set(['Artifact','P','Span','InlineShape','LBody','LI','L','Figure','Table','TR','TH','TD','Document','Sect','Div','H','H1','H2','H3','H4','H5','H6']);
const provenance=new WeakSet();
export function exactRectVectorSourceWitness({list,OPS,view,annotationCount,allowInvisibleText=false}={}){
 try{
  const fnArray=own(list,'fnArray'),argsArray=own(list,'argsArray');
  if(annotationCount!==0||typeof allowInvisibleText!=='boolean'||!box(view)||!dense(fnArray)||!dense(argsArray)||fnArray.length!==argsArray.length||fnArray.length<1||fnArray.length>6000)return null;
  const names=new Map([...textOps,...graphicOps].map(k=>[OPS[k],k]).filter(([n])=>Number.isInteger(n)));
  if(!Number.isInteger(OPS.constructPath)||!Number.isInteger(OPS.fill)||!Number.isInteger(OPS.eoFill))return null;
  const stack=[],marked=[],rects=[],records=[];let m=[1,0,0,1,0,0],ink='#000000',inText=false,mode=0;
  for(const [i,op] of fnArray.entries()){
   const n=names.get(op),a=argsArray[i];if(!n)return null;
   if(n==='beginText'){if(inText)return null;inText=true;continue;}
   if(n==='endText'){if(!inText)return null;inText=false;continue;}
   if(n==='setTextRenderingMode'){if(!dense(a)||a.length!==1||(!allowInvisibleText&&a[0]!==0)||(a[0]!==0&&a[0]!==3))return null;mode=a[0];continue;}
   if(n==='save'){if(stack.length>=32)return null;stack.push({m,ink,mode});continue;}
   if(n==='restore'){if(!stack.length)return null;({m,ink,mode}=stack.pop());continue;}
   if(n==='transform'){
    if(!dense(a)||a.length!==6||!a.every(valid)||a[1]!==0||a[2]!==0||a[0]<=0||a[3]<=0)return null;
    const [s,b,c,d,e,f]=m,[g,h,j,l,x,y]=a;m=[s*g+c*h,b*g+d*h,s*j+c*l,b*j+d*l,s*x+c*y+e,b*x+d*y+f];if(!m.every(valid)||m[0]<=0||m[3]<=0)return null;continue;
   }
   if(n==='setFillRGBColor'||n==='setFillGray'){
    if(!dense(a)||a.length!==1||typeof a[0]!=='string'||!/^#[0-9a-f]{6}$/iu.test(a[0]))return null;ink=a[0];continue;
   }
   if(n==='beginMarkedContent'||n==='beginMarkedContentProps'){
    if(!dense(a)||marked.length>=32)return null;
    if(n==='beginMarkedContentProps'){if(a.length!==2||!tags.has(a[0])||!Number.isSafeInteger(a[1])||a[1]<0)return null;marked.push([a[0],a[1]]);}
    else {const v=a[0],name=own(v,'name');if(a.length!==1||!v||Object.getPrototypeOf(v)!==Object.prototype||Reflect.ownKeys(v).length!==1||!tags.has(name))return null;marked.push([name,null]);}
    continue;
   }
   if(n==='endMarkedContent'){if(!marked.length)return null;marked.pop();continue;}
   if(n!=='constructPath')continue;
   // No clipping, shading, stroke, alpha/overprint, patterns, image,
   // annotation, optional content, path-text clipping or unknown op can
   // reach this witness. A rectangle is proved by all four actual vertices,
   // not the PDF.js hint rectangle alone.
   if(inText||mode!==0||!dense(a)||a.length!==3||![OPS.fill,OPS.eoFill].includes(a[0])||!dense(a[1])||a[1].length!==1||!typed(a[1][0],13)||!typed(a[2],4)||records.length>=512)return null;
   const path=a[1][0],raw=a[2];if(path[0]!==0||path[3]!==1||path[6]!==1||path[9]!==1||path[12]!==4)return null;
   const pts=[[path[1],path[2]],[path[4],path[5]],[path[7],path[8]],[path[10],path[11]]],xs=pts.map(p=>p[0]),ys=pts.map(p=>p[1]),q=[Math.min(...xs),Math.min(...ys),Math.max(...xs),Math.max(...ys)];
   if(!box(q)||!q.every((v,k)=>v===raw[k])||new Set(pts.map(p=>JSON.stringify(p))).size!==4||pts.some((p,k)=>p[0]!==q[0]&&p[0]!==q[2]||p[1]!==q[1]&&p[1]!==q[3]||(p[0]===pts[(k+1)%4][0])===(p[1]===pts[(k+1)%4][1])))return null;
   const scope=[q[0]*m[0]+m[4],q[1]*m[3]+m[5],q[2]*m[0]+m[4],q[3]*m[3]+m[5]];
   if(!box(scope)||!contains(view,scope))return null;
   rects.push(Object.freeze(scope));records.push([a[0]===OPS.fill?'fill':'eoFill',Array.from(path),q,m.slice(),ink,marked.map(v=>v.slice()),scope]);
  }
  if(stack.length||marked.length||inText||mode!==0||!rects.length)return null;
  const witness=Object.freeze({rects:Object.freeze(rects),vectorCount:rects.length,signature:JSON.stringify(records),sourceOnly:true,graphicTranslation:false,paintAuthority:false});provenance.add(witness);return witness;
 }catch{return null;}
}
export function exactRectVectorSourcesEqual(a,b){return provenance.has(a)&&provenance.has(b)&&a.signature===b.signature&&a.vectorCount===b.vectorCount;}
export function rectVectorDisjointFromScopes(witness,scopes){return provenance.has(witness)&&dense(scopes)&&scopes.length>0&&scopes.every(box)&&scopes.every(q=>!witness.rects.some(r=>overlap(r,q)));}
