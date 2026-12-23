import {unchangedNativeSourcePages} from './native-contextual-worker-proof.mjs';
import {fo04PublicEdition,publicCaptionChain} from './publisher-fo04-caption-context.mjs';
const sha=async b=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',b)),x=>x.toString(16).padStart(2,'0')).join('');
const ok=b=>b instanceof Uint8Array&&b.length>14&&b.length<=8*1024*1024;
function nativeIdentity(page,raw){
 if(!Array.isArray(page.view)||raw.items.length>1500)return null;
 const ids=new Map();
 const items=[];
 for(const i of raw.items){
  if(typeof i.str!=='string')return null;
  if(!Array.isArray(i.transform)||i.transform.length!==6||!i.transform.every(Number.isFinite)||![i.width,i.height].every(Number.isFinite))return null;
  if(!ids.has(i.fontName))ids.set(i.fontName,ids.size);
  const st=raw.styles?.[i.fontName];
  items.push([i.str,i.transform,i.width,i.height,i.dir,i.hasEOL,ids.get(i.fontName),st?.fontFamily,st?.ascent,st?.descent,st?.vertical]);
 }
 return JSON.stringify([page.view,page.rotate,items]);
}
// Fresh public bytes are independently verified by SHA. Chained saves must
// supply the immutable original public edition; a typed full raw page/resource
// graph comparison and complete native text/geometry identity are required.
// Neither arbitrary caller hash nor copied page in another document suffices.
export async function verifyPublicCaptionEdition({source,sourceSha,original,edition,pageNumber,open,signal,chain,onDiagnostic}={}){
 let diagnosed=false;const report=v=>{if(diagnosed)return;diagnosed=true;try{onDiagnostic?.(v);}catch{}};const reject=reason=>{report({reason});return null;};
 if(!ok(source)||edition!==fo04PublicEdition||!Number.isInteger(pageNumber)||![4,7,9,10].includes(pageNumber)||typeof open!=='function'||signal?.aborted||await sha(source)!==sourceSha)return reject('source-edition-identity');
 if(sourceSha===edition)return original===undefined&&(!chain||!chain.length)?edition:null;
 const prior=publicCaptionChain(chain,sourceSha,pageNumber);if(!prior)return reject('prior-chain-identity');
 if(!ok(original)||source.length+original.length>8*1024*1024||await sha(original)!==edition||signal?.aborted)return reject('original-source-identity-or-budget');
 let a,b;
 try{
  if(!await unchangedNativeSourcePages(original,source,Array.from({length:11},(_,i)=>i+1).filter(n=>!prior.pages.has(n)),signal,v=>report({...v,stage:'unchanged-page-graph'})))return reject('unchanged-page-graph');
  a=open(original.slice());b=open(source.slice());const [old,current]=await Promise.all([a.promise,b.promise]);
  if(old.numPages!==current.numPages||old.numPages!==11)return reject('page-count');
  const [p,q]=await Promise.all([old.getPage(pageNumber),current.getPage(pageNumber)]);
  const [x,y]=await Promise.all([p.getTextContent(),q.getTextContent()]);
  const identity=nativeIdentity(p,x);
  return !signal?.aborted&&identity!==null&&identity===nativeIdentity(q,y)?edition:reject('current-target-native-identity');
 }catch{return reject('source-edition-exception');}finally{await Promise.allSettled([a,b].filter(Boolean).map(t=>t.destroy()));}
}
