// Offline sealed PDF source diagnostics. Feature not wired into product.
const ws=c=>c!==undefined&&"\0\t\n\f\r ".includes(c);
const delim=c=>c!==undefined&&"()<>[]{}/%".includes(c);
export function tokenize(s,{genericOwned=false}={}){
 if(typeof s!=='string'||!genericOwned&&s.length>64*1024)return null;
 let i=0,out=[];
 function space(){
  while(i<s.length){
   if(ws(s[i])){i++;continue;}
   if(s[i]==='%'){while(i<s.length&&s[i]!=='\r'&&s[i]!=='\n')i++;continue;}
   break;
  }
 }
 function atom(depth=0){
  if(!genericOwned&&depth>12)return null;
  space();
  if(i>=s.length)return null;
  const from=i,c=s[i++],token=(kind)=>({from,to:i,kind});
  if(c==='('){
   let level=1;
   while(i<s.length){const n=s[i++];if(n==='\\'){if(i>=s.length)return null;i++;continue;}if(n==='(')level++;if(n===')'&&!--level)return token('literal');}
   return null;
  }
  if(c==='['||c==='<'&&s[i]==='<'){
   const arr=c==='[';if(!arr)i++;
   const items=[];
   while(i<s.length){
    while(ws(s[i]))i++;
    if(arr?s[i]===']':s[i]==='>'&&s[i+1]==='>'){i+=arr?1:2;return {...token(arr?'array':'dictionary'),items};}
    const child=atom(depth+1);if(!child)return null;
    items.push(child);
   }
   return null;
  }
  if(c==='<'){
   while(i<s.length&&/^[\da-f\s]$/iu.test(s[i]))i++;
   return s[i++]==='>'?token('hex'):null;
  }
  if(c==='/'||!delim(c)){
   while(i<s.length&&!ws(s[i])&&!delim(s[i]))i++;
   const word=s.slice(from,i);
   if(word==='BI'||word==='ID'||word==='EI')return null;
   return {...token(c==='/'?'name':/^[+-]?(?:\d+\.?\d*|\.\d+)$/u.test(word)?'number':'word'),word};
  }
  return null;
 }
 while(i<s.length){
  space();if(i===s.length)break;
  const t=atom();if(!t)return null;
  out.push(t);
 }
 return out;
}
export function quotedShowOps(tokens){
 return tokens.flatMap((t,i)=>{
  const operand=tokens[i-1];
  if(t.word==='Tj'&&['hex','literal'].includes(operand?.kind))return [{from:operand.from,to:t.to,k:'Tj'}];
  if(t.word==='TJ'&&operand?.kind==='array'&&operand.items.every(x=>['hex','literal','number'].includes(x.kind)))return [{from:operand.from,to:t.to,k:'TJ'}];
  return [];
 });
}
const rect=x=>Array.isArray(x)&&x.length===4&&x.every(Number.isFinite)&&x[0]<x[2]&&x[1]<x[3];
const contains=(a,b)=>a[0]<=b[0]&&a[1]<=b[1]&&a[2]>=b[2]&&a[3]>=b[3];
const collide=(a,b)=>Math.min(a[2],b[2])>Math.max(a[0],b[0])&&Math.min(a[3],b[3])>Math.max(a[1],b[1]);
const digestOk=x=>/^[a-f0-9]{64}$/u.test(x??'');
const digestHex=async data=>Array.from(new Uint8Array(await globalThis.crypto.subtle.digest('SHA-256',data)),v=>v.toString(16).padStart(2,'0')).join('');
const range=x=>Number.isSafeInteger(x?.offset)&&x.offset>=0&&Number.isSafeInteger(x.length)&&x.length>0&&x.length<=4096&&rect(x.bounds)&&digestOk(x.operandSha)&&['Tj','TJ'].includes(x.showKind);

function replacement(glyphs,{fontSize,charSpacing,wordSpacing,horizontal,fontMatrix}){
 if(horizontal!==true||fontMatrix!==.001||![fontSize,charSpacing,wordSpacing].every(Number.isFinite)||fontSize<=0||
    !Array.isArray(glyphs)||!glyphs.length||glyphs.length>256)return null;
 let delta=0,items=0;
 for(const g of glyphs){
  if(typeof g==='number'){if(!Number.isFinite(g)||Math.abs(g)>1000)return null;delta-=g;continue;}
  if(!g||!Number.isFinite(g.width)||g.width<0||typeof g.isSpace!=='boolean')return null;
  delta+=g.width+(charSpacing+(g.isSpace?wordSpacing:0))*1000/fontSize;items++;
 }
 if(!items||!Number.isFinite(delta))return null;
 const n=-delta,fixed=n.toFixed(9);
 // PDF numeric tokens do not accept exponent notation. Expand the finite
 // JS representation exactly for unusual large advances (no numeric cap).
 let operand=fixed;
 if(/[eE]/u.test(fixed)){const m=fixed.match(/^(-?)(\d+)(?:\.(\d+))?[eE]([+-]?\d+)$/u);if(!m)return null;const digits=m[2]+(m[3]??''),point=m[2].length+Number(m[4]);operand=m[1]+(point<=0?'0.'+'0'.repeat(-point)+digits:point>=digits.length?digits+'0'.repeat(point-digits.length):digits.slice(0,point)+'.'+digits.slice(point));if(Number(operand)!==n)return null;}
 return '['+operand+'] TJ';
}

const own=(table,key)=>table&&Object.hasOwn(table,key)?table[key]:null;
function neutralExtState(g){
 const keys=['Type','OPM','OP','op','SA','SM'];
 return g&&Object.keys(g).every(k=>keys.includes(k))&&g.Type==='ExtGState'&&g.OPM===1&&
  g.OP===false&&g.op===false&&g.SA===false&&Number.isFinite(g.SM)&&g.SM>=0&&g.SM<=1;
}
function ordinaryImage(img){
 const names=['type','subtype','bitsPerComponent','colorSpace','imageMask','mask','smask','alternate'];
 return img&&Object.keys(img).every(k=>names.includes(k))&&img.type==='XObject'&&img.subtype==='Image'&&
  img.bitsPerComponent===8&&['DeviceRGB','ICC3RGB'].includes(img.colorSpace)&&
  img.imageMask===false&&img.mask===false&&img.smask===false&&img.alternate===false;
}
function graphicNoninteraction(tokens,graphics,row){
 const frames=[],pass=new Set();
 let insideText=false;
 for(const [i,t] of tokens.entries()){
  const op=t.word;
  if(op==='q'){frames.push(i);continue;}
  if(op==='Q'){if(!frames.length)return null;frames.pop();continue;}
  if(op==='BT')insideText=true;
  if(op==='ET')insideText=false;
  if(op==='gs'){
   const name=tokens[i-1];
   if(name?.kind!=='name'||!neutralExtState(own(graphics?.extStates,name.word)))return null;
   pass.add(i);continue;
  }
  if(op==='cm'&&!frames.length)return null;
  if(op!=='Do')continue;
  const name=tokens[i-1];
  // Exactly q a 0 0 d tx ty cm /Image Do Q. No path, clip, font, nested
  // form or matrix remains pending before or after this isolated paint.
  if(insideText||frames.length!==1||frames[0]!==i-9||tokens[i+1]?.word!=='Q'||tokens[i-2]?.word!=='cm'||
     name?.kind!=='name'||!ordinaryImage(own(graphics?.images,name.word)))return null;
  const params=tokens.slice(i-8,i-2);
  if(params.length!==6||params.some(x=>x.kind!=='number'))return null;
  const [a,b,c,d,x,y]=params.map(v=>Number(v.word));
  if(![a,b,c,d,x,y].every(Number.isFinite)||a<=0||d<=0||b!==0||c!==0||
     collide([x-.5,y-.5,x+a+.5,y+d+.5],row))return null;
  pass.add(i);
 }
 return frames.length||insideText?null:pass;
}
function rawShows(tokens,allowed){
 const slots=new Map(quotedShowOps(tokens).map(op=>[op.to,op]));
 const facts={font:null,fontSize:0,charSpacing:0,wordSpacing:0,hScale:100,mode:0};
 let open=false,explicitMatrix=false,flatnessSet=false;
 const out=[],stack=[];
 for(const [i,t] of tokens.entries()){
  if(t.kind==='dictionary')return null;
  if(t.kind!=='word')continue;
  const op=t.word,num=(j=1)=>tokens[i-j]?.kind==='number'?Number(tokens[i-j].word):NaN;
  if(allowed.has(i))continue;
  if(['BMC','BDC','EMC','Do','gs','W','W*','sh',"'",'"','d0','d1'].includes(op))return null;
  if(op==='q'){if(open)return null;stack.push({...facts,localTransform:false});continue;}
  if(op==='Q'){if(open||!stack.length)return null;const {localTransform,...saved}=stack.pop();Object.assign(facts,saved);continue;}
  if(op==='cm'){if(open||!stack.length)return null;stack.at(-1).localTransform=true;continue;}
  if(op==='i'){const value=num();if(!Number.isFinite(value)||value<0||value>100)return null;flatnessSet=true;continue;}
  if(op==='BT'){if(open)return null;open=true;explicitMatrix=false;continue;}
  if(op==='ET'){if(!open)return null;open=false;continue;}
  if(op==='Tf'){
   if(!open||tokens[i-2]?.kind!=='name'||!Number.isFinite(num()))return null;
   facts.font=tokens[i-2].word;facts.fontSize=num();continue;
  }
  const key={Tc:'charSpacing',Tw:'wordSpacing',Tz:'hScale',Tr:'mode'}[op];
  if(key){const n=num();if(!open||!Number.isFinite(n)||key==='mode'&&n!==0)return null;facts[key]=n;continue;}
  if(op==='Tm'){
   const [a,b,c,d,x,y]=[6,5,4,3,2,1].map(num);
   if(!open||![a,b,c,d,x,y].every(Number.isFinite)||b!==0||c!==0||a<=0||d<=0)return null;
   explicitMatrix=true;continue;
  }
  if(op==='Tj'||op==='TJ'){
   const slot=slots.get(t.to);
   if(!open||!slot||!facts.font||!(facts.hScale>0))return null;
   out.push({...slot,state:{...facts},explicitMatrix,transformed:flatnessSet||stack.some(x=>x.localTransform)});continue;
  }
  if(open&&!['Td','TD','T*','TL','Ts','rg','g','k','RG','G','K','CS','cs','SC','sc','SCN','scn'].includes(op))return null;
 }
 return open||stack.length?null:out;
}

// Non-active decoded-stream planner only. Caller must supply independent glyph
// and geometry inventory, pin the original PDF, and independently reopen a
// staged PDF before it is displayed or saved. No normal route imports this.
async function compileNativeRow({decodedBytes,streamRef,receipt,native,nearby,graphics,nativeUnderline}={},grouped=false){
 if(!(decodedBytes instanceof Uint8Array)||!decodedBytes.length||decodedBytes.length>65536||
    !/^[1-9]\d{0,7} \d{1,5} R$/u.test(streamRef??'')||!Array.isArray(native)||native.length<2||native.length>16||
    !Array.isArray(nearby)||nearby.length>128||!receipt)return null;
 const snapshot=new Uint8Array(decodedBytes);
 let proof;try{proof=structuredClone({receipt,native,nearby,graphics,nativeUnderline});}catch{return null;}
 ({receipt,native,nearby,graphics,nativeUnderline}=proof);
 if(receipt.streamRef!==streamRef||!digestOk(receipt.sha256)||!rect(receipt.sourceRect)||
    !Array.isArray(receipt.spans)||receipt.spans.length!==native.length||
    !native.every(x=>range(x)&&x.streamRef===streamRef&&x.mode===0&&x.textState)||
    !nearby.every(x=>rect(x?.bounds))||!globalThis.crypto?.subtle)return null;
 if(await digestHex(snapshot)!==receipt.sha256)return null;
 // TextDecoder latin1 remaps some bytes; lexical offsets need exact identity.
 const text=Array.from(snapshot,v=>String.fromCharCode(v)).join('');
 const tokens=tokenize(text),admitted=tokens&&graphicNoninteraction(tokens,graphics,receipt.sourceRect),shows=admitted&&rawShows(tokens,admitted);
 if(!shows)return null;
 const edits=[];
 for(const s of receipt.spans){
  if(!range(s)||s.offset+s.length>snapshot.length||!contains(receipt.sourceRect,s.bounds)||
     nearby.some(q=>collide(q.bounds,s.bounds))||await digestHex(snapshot.subarray(s.offset,s.offset+s.length))!==s.operandSha)return null;
  const witness=native.filter(v=>v.offset===s.offset&&v.length===s.length&&v.operandSha===s.operandSha&&v.showKind===s.showKind&&v.bounds.every((x,i)=>x===s.bounds[i]));
  const raw=shows.filter(v=>v.from===s.offset&&v.to===s.offset+s.length&&v.k===s.showKind);
  if(witness.length!==1||raw.length!==1||!raw[0].explicitMatrix||raw[0].transformed||Object.entries(raw[0].state).some(([k,v])=>k!=='mode'&&witness[0].textState[k]!==v))return null;
  const r=replacement(witness[0].glyphs,witness[0].textState);
  if(!r)return null;
  edits.push({start:s.offset,end:s.offset+s.length,r,bounds:s.bounds});
 }
 if(grouped){
  const u=receipt.underline,attested=nativeUnderline;
  if(!u||!attested||attested.uniqueNativePath!==true||attested.streamRef!==streamRef||
     !Number.isSafeInteger(u.offset)||u.offset<0||!Number.isSafeInteger(u.length)||u.length<6||u.length>200||
     !digestOk(u.operandSha)||u.operandSha!==attested.operandSha||u.offset!==attested.offset||u.length!==attested.length||
     !rect(u.bounds)||!rect(attested.bounds)||u.bounds.some((v,i)=>v!==attested.bounds[i])||!contains(receipt.sourceRect,u.bounds)||
     nearby.some(q=>collide(q.bounds,u.bounds))||await digestHex(snapshot.subarray(u.offset,u.offset+u.length))!==u.operandSha)return null;
  const slot=tokens.findIndex(t=>t.from===u.offset);
  if(slot<0||tokens[slot+4]?.word!=='re'||tokens[slot+5]?.word!=='f'||tokens[slot+5]?.to!==u.offset+u.length)return null;
  const dims=tokens.slice(slot,slot+4);
  if(dims.length!==4||dims.some(n=>n.kind!=='number'))return null;
  const [x,y,w,h]=dims.map(t=>Number(t.word));if(!(w>0&&h>0&&h<=2))return null;
  if(!rect(attested.rendererBounds)||[x,y,x+w,y+h].some((v,i)=>v!==u.bounds[i]||Math.fround(v)!==attested.rendererBounds[i]))return null;
  let depth=0,inside=false;
  for(const t of tokens.slice(0,slot)){
   if(t.word==='q')depth++;
   if(t.word==='Q')depth--;
   if(t.word==='BT')inside=true;
   if(t.word==='ET')inside=false;
  }
  if(depth!==0||inside)return null;
  edits.push({start:tokens[slot+5].from,end:tokens[slot+5].to,r:'n',bounds:u.bounds});
 }
 edits.sort((a,b)=>a.start-b.start);
 if(edits.some((e,i)=>edits.slice(0,i).some(a=>a.end>e.start||(!grouped&&collide(a.bounds,e.bounds)))))return null;
 let result=text;
 for(const e of edits.toReversed())result=result.slice(0,e.start)+e.r+result.slice(e.end);
 return result;
}

export function planVerifiedNativeRowOmission(input){return compileNativeRow(input,false);}

// Only a build input: this does not authorize group paint, search/copy, or
// user-visible output. It is paired with independent staged-PDF readback.
export function prepareNativeInkGroupForReview(input){return compileNativeRow(input,true);}

// Private planner input for a no-paint probe. Never use it as a production
// source of provenance until the exact probe and untouched source both reopen.
export function inspectNativeRawShowScope(text,graphics,sourceRect){
 if(!rect(sourceRect))return null;
 const tokens=tokenize(text),admitted=tokens&&graphicNoninteraction(tokens,graphics,sourceRect);
 return admitted?rawShows(tokens,admitted):null;
}
