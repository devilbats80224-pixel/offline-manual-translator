// Ordinary legacy raster stamps only. The caller owns the actual committed
// visible stamp/target receipt; this helper proves original source omission,
// preserves every existing raw stream except that exact source stream, and
// adds source-only invisible search. Never a native paint or Save approval.
import {PDFDocument,PDFName,PDFDict,PDFArray,PDFRef,PDFRawStream,decodePDFRawStream} from 'pdf-lib';
import {prepareSourceBoundPageOmission} from './pdf-native-scoped-omission.mjs';
import {attachSearchFont} from './visual-draft-pdf.mjs';
import {equalReviewedFixedBytes,reviewedFixedBytes} from './native-reviewed-fixed-bytes.mjs';
const N=PDFName.of,H=async b=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',b)),v=>v.toString(16).padStart(2,'0')).join(''),same=(a,b)=>JSON.stringify(a)===JSON.stringify(b),ascii=b=>new TextDecoder('latin1').decode(b),load=b=>PDFDocument.load(b,{updateMetadata:false,throwOnInvalidObject:true});
const refs=p=>{const v=p.node.get(N('Contents'));return v instanceof PDFArray?v.asArray():[v];};
const raw=(d,r)=>{const o=d.context.lookup(r);if(!(o instanceof PDFRawStream))throw Error('stream');return decodePDFRawStream(o).decode();};
const rect=q=>Array.isArray(q)&&q.length===4&&q.every(Number.isFinite)&&q[0]<q[2]&&q[1]<q[3];
const intersects=(a,b)=>Math.min(a[2],b[2])>Math.max(a[0],b[0])&&Math.min(a[3],b[3])>Math.max(a[1],b[1]);
const contained=(a,b)=>a[0]>=b[0]&&a[1]>=b[1]&&a[2]<=b[2]&&a[3]<=b[3];
// The original graph's aliases and existing raw stream bytes remain the same
// after PDF-lib's ordinary writer adds new resources. Compare actual original
// refs/dictionaries and all reachable nested data, not merely a resource name.
function originalResourceSubset(source,output,p1,p2){
 const a=p1.node.Resources(),b=p2.node.Resources(),seen=new Set();let visits=0;
 if(!(a instanceof PDFDict)||!(b instanceof PDFDict))return false;
 const eq=(x,y)=>{
  if(++visits>20000||!x||!y||String(x)!==String(y))return false;
  if(x instanceof PDFRef){const k=String(x);if(!(y instanceof PDFRef))return false;if(seen.has(k))return true;seen.add(k);return eq(source.context.lookup(x),output.context.lookup(y));}
  if(x instanceof PDFRawStream)return y instanceof PDFRawStream&&String(x.dict)===String(y.dict)&&equalReviewedFixedBytes(x.getContents(),y.getContents())&&eq(x.dict,y.dict);
  if(x instanceof PDFDict)return y instanceof PDFDict&&x.keys().length===y.keys().length&&x.keys().every(k=>eq(x.get(k),y.get(k)));
  if(x instanceof PDFArray)return y instanceof PDFArray&&x.size()===y.size()&&x.asArray().every((v,i)=>eq(v,y.get(i)));
  return true;
 };
 for(const k of a.keys()){
  const x=a.lookup(k),y=b.lookup(k);if(x instanceof PDFDict){if(!(y instanceof PDFDict)||x.keys().some(n=>!eq(x.get(n),y.get(n))))return false;}
  else if(!eq(a.get(k),b.get(k)))return false;
 }
 return true;
}
function onlyOneContentRef(doc,selected){
 let count=0,visits=0;const key=String(selected),seen=new Set();
 function visit(v){if(++visits>250000)throw Error('ref-budget');if(v instanceof PDFRef){if(String(v)===key)count++;return;}if(seen.has(v))return;seen.add(v);if(v instanceof PDFRawStream)visit(v.dict);else if(v instanceof PDFDict)for(const k of v.keys())visit(v.get(k));else if(v instanceof PDFArray)for(const x of v.asArray())visit(x);}
 for(const [,o] of doc.context.enumerateIndirectObjects())visit(o);return count===1;
}
async function allRaw(doc){return new Map(await Promise.all(doc.context.enumerateIndirectObjects().filter(([,o])=>o instanceof PDFRawStream).map(async([r,o])=>[String(r),await H(o.getContents())])));}
async function readText(open,bytes,page){let task;try{task=open(bytes.slice(),{disableFontFace:true});const d=await task.promise,p=await d.getPage(page),q=await p.getTextContent({disableNormalization:true});return {count:d.numPages,view:p.view,rotation:p.rotate,rows:q.items.filter(x=>typeof x.str==='string'&&x.str.trim()).map(x=>[x.str,x.transform,x.width,x.height])};}finally{await task?.destroy?.();}}
const num='([+-]?(?:\\d+\\.?\\d*|\\.\\d+))';
// Exact PDF-lib drawImage grammar: the actual saved stream must contain the
// unique image placement with the same four unrounded stamp arguments.
function actualExtraStampBlocks(doc,page,extra,sourcePage){
 const old=sourcePage.node.Resources().lookup(N('XObject')),xs=page.node.Resources().lookup(N('XObject'));
 if(!(xs instanceof PDFDict))return [];
 const pattern=new RegExp('(?:^|\\n)q\\n1 0 0 1 '+num+' '+num+' cm\\n1 0 0 1 0 0 cm\\n'+num+' 0 0 '+num+' 0 0 cm\\n1 0 0 1 0 0 cm\\n(/Image-\\d+) Do\\nQ(?=\\n|$)','gu'),out=[];
 for(const ref of extra){const data=raw(doc,ref);if(data.length>512*1024)return [];for(const m of ascii(data).matchAll(pattern)){
  const k=N(m[5].slice(1)),o=xs.lookup(k);if(old?.has(k)||!(o instanceof PDFRawStream)||String(o.dict.get(N('Subtype')))!=='/Image')continue;
  out.push({box:{x:Number(m[1]),y:Number(m[2]),width:Number(m[3]),height:Number(m[4])},name:m[5]});
 }}return out;
}
export async function spliceOrdinaryStampedPage({source,sourceSHA,output,pageNumber,rows,open,OPS,current}={}){
 let valid=true;
 try{
  if(!reviewedFixedBytes(source)||!reviewedFixedBytes(output)||source.length>8*1024*1024||output.length>32*1024*1024||!/^([a-f0-9]{64})$/u.test(sourceSHA??'')||!Number.isSafeInteger(pageNumber)||pageNumber<1||pageNumber>24||!Array.isArray(rows)||!rows.length||rows.length>192||typeof open!=='function'||!OPS||typeof current!=='function'||current()!==true)return null;
  const original=source.slice(),candidate=output.slice(),snap=rows.map(r=>({original:r.original,localized:r.localized,scope:r.scope.slice(),stampBox:{x:r.stampBox.x,y:r.stampBox.y,width:r.stampBox.width,height:r.stampBox.height}})),rowSeal=JSON.stringify(snap),live=()=>{try{return valid=valid&&current()===true&&JSON.stringify(rows.map(r=>({original:r.original,localized:r.localized,scope:r.scope,stampBox:{x:r.stampBox.x,y:r.stampBox.y,width:r.stampBox.width,height:r.stampBox.height}})))===rowSeal;}catch{return valid=false;}};
  if(!live()||await H(original)!==sourceSHA||!live()||snap.some(r=>typeof r.original!=='string'||!r.original.trim()||typeof r.localized!=='string'||r.localized.trim()!==r.localized||r.localized.length>120||/[\r\n\t\u0000-\u001f]/u.test(r.localized)||!/\p{Script=Han}/u.test(r.localized)||r.original===r.localized||!rect(r.scope)||!Object.values(r.stampBox).every(Number.isFinite)||r.stampBox.width<=0||r.stampBox.height<=0))return null;
  const boxes=snap.map(r=>[r.stampBox.x,r.stampBox.y,r.stampBox.x+r.stampBox.width,r.stampBox.y+r.stampBox.height]);
  if(snap.some((r,i)=>!intersects(r.scope,boxes[i])||snap.some((q,j)=>i!==j&&(intersects(r.scope,q.scope)||intersects(boxes[i],boxes[j])))))return null;
  const a=await load(original),c=await load(candidate);if(!live()||a.getPageCount()!==c.getPageCount()||pageNumber>a.getPageCount())return null;
  const p=a.getPage(pageNumber-1),page=c.getPage(pageNumber-1),ar=refs(p),cr=refs(page),media=page.getMediaBox();
  if(p.getRotation().angle!==0||page.getRotation().angle!==0||!same(p.getMediaBox(),media)||!same(p.getCropBox(),page.getCropBox())||ar.length!==1||cr.length<2||cr.length>32||[...ar,...cr].some(r=>!(r instanceof PDFRef))||new Set(cr.map(String)).size!==cr.length||boxes.some(q=>!contained(q,[media.x,media.y,media.x+media.width,media.y+media.height]))||!originalResourceSubset(a,c,p,page))return null;
  const sourceBytes=raw(a,ar[0]),matches=cr.filter(r=>equalReviewedFixedBytes(raw(c,r),sourceBytes));if(matches.length!==1||c.getPages().flatMap(refs).filter(r=>String(r)===String(matches[0])).length!==1||!onlyOneContentRef(c,matches[0]))return null;
  const chosen=matches[0],stamps=actualExtraStampBlocks(c,page,cr.filter(r=>r!==chosen),p),used=new Set();
  for(const r of snap){const hit=stamps.filter(s=>same(s.box,r.stampBox));if(hit.length!==1||used.has(hit[0].name))return null;used.add(hit[0].name);}
  // All old native source text in this ordinary image-only derivative must
  // first match the exact original. Mixed native/text derivatives stay on
  // their existing, independently authenticated route.
  const sourceText=await readText(open,original,pageNumber),oldText=await readText(open,candidate,pageNumber);if(!live()||!same(sourceText,oldText))return null;
  const omission=await prepareSourceBoundPageOmission({source:original,sourceSha:sourceSHA,open,OPS,pageNumber,displayRotation:0,targets:snap.map(r=>({scope:r.scope,original:r.original}))});
  if(!live()||omission?.binding?.sourceSha!==sourceSHA||omission.binding.pageNumber!==pageNumber||omission.binding.changedStreams!==1||omission.binding.operators<rows.length||await H(omission.bytes)!==omission.binding.sha)return null;
  const omitted=await load(omission.bytes),orr=refs(omitted.getPage(pageNumber-1));if(orr.length!==1||!live())return null;
  const omittedText=await readText(open,omission.bytes,pageNumber),removed=raw(omitted,orr[0]);if(!live()||equalReviewedFixedBytes(sourceBytes,removed))return null;
  const before=await allRaw(c),oldPageContents=c.getPages().map(p=>refs(p).map(String)),oldPageResources=c.getPages().map(p=>String(p.node.Resources()));if(!live())return null;
  c.context.assign(chosen,c.context.flateStream(removed));
  // Clone only current page Font resources. Shared original resource graphs
  // and the old image dictionary must never be mutated for search text.
  const r=page.node.Resources(),cloned=r.clone(c.context),fonts=r.lookup(N('Font'));if(!(fonts instanceof PDFDict))return null;cloned.set(N('Font'),fonts.clone(c.context));page.node.set(N('Resources'),cloned);
  const commands=[],plans=[];let next=0;
  for(const row of snap){
   const {x,y,width,height}=row.stampBox,size=Number((height*.78).toFixed(6)),baseline=y+Math.max(0,(height-size)*.5),length=[...row.localized].length;
   // Round the invisible carrier inward, not the user's native or painted
   // geometry. No exterior tolerance, no modification to the stamp pixels.
   const px=Math.ceil(x*1e6)/1e6,py=Number(baseline.toFixed(6)),scale=Math.floor((x+width-px)/length/size*100*1e8)/1e8;
   let id;while(next<10000){id=next++;if(!cloned.lookup(N('Font')).has(N('VisualDraftSearch'+id)))break;id=undefined;}if(id===undefined||!Number.isFinite(scale)||size<=0||scale<=0||!/^[0-9]+(?:\.[0-9]+)?$/u.test(scale.toFixed(8)))return null;
   const f=attachSearchFont(c,page,row.localized,id);if(!f)return null;
   plans.push({text:row.localized,x:px,y:py,size,right:x+width,bottom:y,top:y+height});commands.push('q BT '+f.key+' '+size.toFixed(6)+' Tf '+scale.toFixed(8)+' Tz 3 Tr 1 0 0 1 '+px.toFixed(6)+' '+py.toFixed(6)+' Tm <'+f.encoded+'> Tj ET Q\n');
  }
  const sr=c.context.register(c.context.flateStream(new TextEncoder().encode(commands.join(''))));page.node.set(N('Contents'),c.context.obj([...cr,sr]));
  const bytes=await c.save({useObjectStreams:false});if(!live())return null;const d=await load(bytes),selected=d.getPage(pageNumber-1),after=await allRaw(d),dr=refs(selected);
  if(!live()||d.getPageCount()!==c.getPageCount()||!same(dr.slice(0,-1).map(String),cr.map(String))||String(dr.at(-1))!==String(sr)||!equalReviewedFixedBytes(raw(d,chosen),removed)||ascii(raw(d,dr.at(-1)))!==commands.join('')||!same([...before].filter(([k,v])=>after.get(k)!==v).map(([k])=>k),[String(chosen)])||!originalResourceSubset(a,d,p,selected)||String(selected.node.Resources().lookup(N('XObject')))!==String(r.lookup(N('XObject')))||d.getPages().some((q,i)=>i!==pageNumber-1&&(!same(refs(q).map(String),oldPageContents[i])||String(q.node.Resources())!==oldPageResources[i])))return null;
  const finalText=await readText(open,bytes,pageNumber),suffix=finalText.rows.slice(omittedText.rows.length);if(!live()||finalText.count!==omittedText.count||!same(finalText.view,omittedText.view)||finalText.rotation!==omittedText.rotation||!same(finalText.rows.slice(0,omittedText.rows.length),omittedText.rows))return null;
  let offset=0;
  for(const plan of plans){const group=[];while(offset<suffix.length){const q=suffix[offset];if(q[1][5]!==plan.y||q[3]!==plan.size||q[1][4]<plan.x||q[1][4]+q[2]>plan.right||q[1][5]<plan.bottom||q[1][5]+q[3]>plan.top||(!group.length&&q[1][4]!==plan.x))break;if(group.length&&q[1][4]<group.at(-1)[1][4])break;group.push(q);offset++;const parts=group.map(x=>x[0]);if(parts.join('')===plan.text||parts.join(' ')===plan.text)break;}const parts=group.map(x=>x[0]);if(!group.length||parts.join('')!==plan.text&&parts.join(' ')!==plan.text)return null;}
  return offset===suffix.length&&live()&&equalReviewedFixedBytes(source,original)&&equalReviewedFixedBytes(output,candidate)?bytes:null;
 }catch{return null;}
}
