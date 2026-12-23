import {createHash} from 'node:crypto';
import {readFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {createCanvas as canvas} from '@napi-rs/canvas';
import {getDocument,OPS} from 'pdfjs-dist/legacy/build/pdf.mjs';
import {prepareDisplayNativePageReplacement} from '../src/pdf-native-display-replacement.mjs';
import {readFo04CaptionContext,fo04PublicEdition as digest} from '../src/publisher-fo04-caption-context.mjs';
const hash=b=>createHash('sha256').update(b).digest('hex'),norm=s=>s.normalize('NFC').replace(/\s/gu,'');
const pages=[
 {p:4,source:['cleaning','half of','chamber.'],target:['清潔','半個','Chamber。']},
 {p:7,source:['Slit valve','area before','wet clean.'],target:['狹縫閥','區域（','濕式清潔前）']},
 {p:10,source:['Total','amount of','waste','entire','chamber','clean.'],target:['廢棄物','總','量','整個','Chamber','的清潔作業']},
];
const cases=pages.flatMap(g=>g.source.map((source,i)=>({p:g.p,source,target:g.target[i],exempt:!/[\p{Script=Han}]/u.test(g.target[i])})));
const open=data=>getDocument({data,standardFontDataUrl:fileURLToPath(new URL('../node_modules/pdfjs-dist/standard_fonts/',import.meta.url)),disableFontFace:true,useSystemFonts:true,isEvalSupported:false});
function createCanvas(w,h){const c=canvas(w,h);c.toBlob=f=>void c.encode('png').then(b=>f(new Blob([b],{type:'image/png'})));return c;}
class DiagnosticFailure extends Error{}
const require=(v,message)=>{if(!v)throw new DiagnosticFailure(message);};
async function read(bytes,p){const task=open(new Uint8Array(bytes));try{const doc=await task.promise,page=await doc.getPage(p);return {count:doc.numPages,rotation:page.rotate,view:page.view,viewport:page.getViewport({scale:1}),items:(await page.getTextContent()).items.filter(x=>x.str?.trim())};}finally{await task.destroy();}}
function checkNative(old,next,c){
 require(old.count===11&&next.count===11&&old.rotation===next.rotation&&JSON.stringify(old.view)===JSON.stringify(next.view),'page geometry');
 const src=old.items.filter(x=>norm(x.str)===norm(c.source));require(src.length===1,'unique source identity');
 const near=next.items.filter(x=>Math.hypot(x.transform[4]-src[0].transform[4],x.transform[5]-src[0].transform[5])<.2);
 if(c.exempt){require(near.some(x=>norm(x.str).toLowerCase()===norm(c.source).toLowerCase()||norm(x.str)===norm(c.target)),'protected Chamber source retained');return;}
 const current=near.find(x=>norm(x.str)===norm(c.target));
 require(current&&!near.some(x=>norm(x.str)===norm(c.source)),'native translated target or original removal');
 const direction=(item,v)=>{const t=item.transform,s=v.convertToViewportPoint(t[4],t[5]),e=v.convertToViewportPoint(t[4]+t[0],t[5]+t[1]);return [e[0]-s[0],e[1]-s[1]];};
 const a=direction(src[0],old.viewport),b=direction(current,next.viewport);
 require(a[0]*b[0]+a[1]*b[1]>0&&Math.abs(a[0]*b[1]-a[1]*b[0])<.1,'directed native reading');
}
let stage='fixed public source',pageNumber=0;
try{
 require(process.argv.length===3,'exact fixed public path required');
 const input=await readFile(process.argv[2]);
 require(hash(input)===digest,'exact fixed public source digest');
 // Batched chain proof: current bytes change after page 4, but later page
 // source must still be cryptographically bound to immutable original edition.
 stage='native page chain and independent interior/exterior pixels';
 let chain=new Uint8Array(input),previousProof;const signal=new AbortController().signal;
 for(const p of pages.map(g=>g.p)){
  pageNumber=p;const group=cases.filter(c=>c.p===p),baseline=await read(chain,p),lines=baseline.items.map(i=>i.str);
  const targets=group.filter(c=>!c.exempt).map(c=>{
   require(readFo04CaptionContext(c.source,lines,{documentDigest:digest,sourcePage:p})===c.target,'exact approved source group');
   const found=baseline.items.filter(x=>norm(x.str)===norm(c.source));require(found.length===1,'unique source row');const item=found[0];
   return {original:item.str.trim(),localized:c.target,box:{x:item.transform[4],y:item.transform[5],w:item.width,h:item.height}};
  });
  let phase,diagnostic;const chainSHA=hash(chain);
  const proof=await prepareDisplayNativePageReplacement({source:chain,sourceSha:chainSHA,pageNumber:p,displayRotation:baseline.rotation,targets,open,OPS,createCanvas,signal,publicCaptionEdition:digest,...(chainSHA!==digest?{publicCaptionOriginal:new Uint8Array(input),publicCaptionPrior:previousProof}:{}),onStage:x=>{phase=x;},onDiagnostic:v=>{diagnostic=v;}});
  if(!proof&&diagnostic?.stage==='unchanged-page-graph')console.log(JSON.stringify({stage:'source custody diagnostic',page:p,...diagnostic}));
  require(proof,'first failed native stage '+phase+(diagnostic?' row '+diagnostic.rowIndex+' '+diagnostic.reason:''));
  require(proof.binding.changes.every(q=>[q.removed,q.written,q.finalDelta].every(xs=>xs.length===targets.length&&xs.every(n=>n>=20))),'independent pixel proof');
  const next=await read(proof.bytes,p);for(const c of group)checkNative(baseline,next,c);
  chain=proof.bytes;previousProof=proof;console.log(JSON.stringify({stage:'native visible proof',page:p,rows:targets.length,protected:group.length-targets.length,scales:proof.binding.changes.map(q=>q.scale),result:'pass'}));
 }
 console.log(JSON.stringify({stage:'direct native proof only',pages:pages.length,result:'pass'}));
}catch(error){console.error(JSON.stringify({stage,page:pageNumber,expected:'exact original source edition and chained native proof',actual:error instanceof DiagnosticFailure?error.message.slice(0,140):'unexpected native source diagnostic exception'}));process.exitCode=1;}
