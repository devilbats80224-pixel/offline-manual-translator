import {fastExactPhysicalSourceBytesEqual} from './native-paragraph-physical-source.mjs';
// Structural assembly only. No source/paint/Save authority: caller must
// independently prove exact source, protected pixels and every stamped page.
// Keep PDFPage.drawImage/drawRectangle's native operators without its
// shared q/Q streams, normalization of old arrays or implicit /Annots.
import {PDFDocument,PDFArray,PDFDict,PDFName,PDFRawStream,PDFRef,PDFImage,PDFNumber,PngEmbedder,degrees,drawImage,drawRectangle,rgb,pushGraphicsState,popGraphicsState,rectangle,clip,endPath} from 'pdf-lib';
import {proveNativeLogicalRoleCarrierPreservation,proveNativeMultiPageCarrierPreservation} from './native-original-resource-preservation.mjs';
const assemblies=new WeakMap(),sealed=new WeakMap();
const H=async b=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',b)),v=>v.toString(16).padStart(2,'0')).join('');
const plainBytes=b=>b instanceof Uint8Array&&Object.getPrototypeOf(b)===Uint8Array.prototype&&b.buffer instanceof ArrayBuffer&&b.buffer.resizable!==true&&!['length','buffer','byteLength','byteOffset','slice','constructor'].some(k=>Object.hasOwn(b,k));
const exact=(a,b)=>plainBytes(a)&&a.length===b.length&&(fastExactPhysicalSourceBytesEqual(a,b)??Uint8Array.prototype.every.call(b,(v,i)=>a[i]===v));
const N=PDFName.of,zero=degrees(0),limit=512,maxPages=24,maxContentRefs=16,maxOps=512,streamBytes=65536;
const own=(v,k)=>Object.getOwnPropertyDescriptor(v,k)?.value;
const dense=(a,max)=>Array.isArray(a)&&Object.getPrototypeOf(a)===Array.prototype&&a.length>0&&a.length<=max&&Reflect.ownKeys(a).length===a.length+1&&Array.from({length:a.length},(_,i)=>Object.hasOwn(a,String(i))&&Object.hasOwn(Object.getOwnPropertyDescriptor(a,String(i)),'value')).every(Boolean);
const shape=(v,keys)=>v&&typeof v==='object'&&Reflect.ownKeys(v).length===keys.length&&keys.every(k=>Object.hasOwn(Object.getOwnPropertyDescriptor(v,k)??{},'value'));
const num=x=>typeof x==='number'&&Number.isFinite(x)&&Math.abs(x)<16384;
const box=q=>dense(q,4)&&q.length===4&&q.every(num)&&q[0]<q[2]&&q[1]<q[3];
const inside=(q,b)=>box(q)&&box(b)&&q[0]>=b[0]&&q[1]>=b[1]&&q[2]<=b[2]&&q[3]<=b[3];
const equal=(a,b)=>a.every((v,i)=>v===b[i]);
const rect=q=>({x:q[0],y:q[1],width:q[2]-q[0],height:q[3]-q[1]});
const pngEmbed=PngEmbedder.prototype.embedIntoContext,pngAlpha=PngEmbedder.prototype.embedAlphaChannel,imageEmbed=PDFImage.prototype.embed;
function streamDict(stream){
 if(!(stream instanceof PDFRawStream)||Object.getPrototypeOf(stream)!==PDFRawStream.prototype||!(stream.dict instanceof PDFDict)||Object.hasOwn(stream,'getContents'))return null;
 const bytes=stream.getContents(),len=stream.dict.get(N('Length'));
 if(!plainBytes(bytes)||len!==undefined&&(!(len instanceof PDFNumber)||len.asNumber()!==bytes.length))return null;
 return JSON.stringify(stream.dict.keys().filter(k=>String(k)!=='/Length').map(k=>[String(k),String(stream.dict.get(k))]).sort((a,b)=>a[0].localeCompare(b[0])));
}
function streamPin(doc,ref){
 const object=doc.context.lookup(ref),dict=streamDict(object);
 if(dict===null)return null;
 return {ref,object,dict,bytes:object.getContents().slice()};
}
function streamCurrent(doc,pin,identity=true){
 const object=doc.context.lookup(pin.ref);
 return (!identity||object===pin.object)&&streamDict(object)===pin.dict&&exact(object.getContents(),pin.bytes);
}
function sameStream(a,b){
 const x=streamDict(a),y=streamDict(b);
 return x!==null&&x===y&&exact(a.getContents(),b.getContents());
}
function snapshotImage(image){
 const e=own(image,'embedder'),pixels=e&&own(e,'image'),rgb=pixels&&own(pixels,'rgbChannel'),alpha=pixels&&own(pixels,'alphaChannel');
 const width=own(image,'width'),height=own(image,'height');
 if(Object.getPrototypeOf(image)!==PDFImage.prototype||Object.hasOwn(image,'embed')||Object.hasOwn(image,'embedTask')||!e||Object.getPrototypeOf(e)!==PngEmbedder.prototype||Object.hasOwn(e,'embedIntoContext')||Object.hasOwn(e,'embedAlphaChannel')||e.embedIntoContext!==pngEmbed||e.embedAlphaChannel!==pngAlpha||
 !Number.isSafeInteger(width)||!Number.isSafeInteger(height)||width<1||height<1||!Number.isSafeInteger(width*height*4)||own(pixels,'width')!==width||own(pixels,'height')!==height||own(e,'width')!==width||own(e,'height')!==height||own(pixels,'bitsPerComponent')!==8||own(e,'bitsPerComponent')!==8||own(e,'colorSpace')!=='DeviceRGB'||!plainBytes(rgb)||rgb.length!==width*height*3||(alpha!==undefined&&(!plainBytes(alpha)||alpha.length!==width*height)))return null;
 return {e,pixels,rgb,alpha,rgbSeal:rgb.slice(),alphaSeal:alpha?.slice(),width,height,type:own(pixels,'type'),materialized:false};
}
function imageCurrent(image,s){
 return !!s&&Object.getPrototypeOf(image)===PDFImage.prototype&&!Object.hasOwn(image,'embed')&&own(image,'width')===s.width&&own(image,'height')===s.height&&own(image,'embedder')===(s.materialized?undefined:s.e)&&
 Object.getPrototypeOf(s.e)===PngEmbedder.prototype&&!Object.hasOwn(s.e,'embedIntoContext')&&!Object.hasOwn(s.e,'embedAlphaChannel')&&s.e.embedIntoContext===pngEmbed&&s.e.embedAlphaChannel===pngAlpha&&own(s.e,'image')===s.pixels&&
 own(s.e,'width')===s.width&&own(s.e,'height')===s.height&&own(s.e,'bitsPerComponent')===8&&own(s.e,'colorSpace')==='DeviceRGB'&&own(s.pixels,'width')===s.width&&own(s.pixels,'height')===s.height&&own(s.pixels,'bitsPerComponent')===8&&own(s.pixels,'type')===s.type&&own(s.pixels,'rgbChannel')===s.rgb&&exact(s.rgb,s.rgbSeal)&&own(s.pixels,'alphaChannel')===s.alpha&&(s.alpha===undefined||exact(s.alpha,s.alphaSeal));
}
// Verify the native PNG embedder's exact intended bytes independently
// against deterministic pdf-lib streams. Alpha must be the one fresh mask.
function imagePins(doc,image,s){
 const object=doc.context.lookup(image.ref);if(!(object instanceof PDFRawStream))return null;
 const mask=object.dict.get(N('SMask')),pins=[];
 if(s.alphaSeal){if(!(mask instanceof PDFRef)||String(mask)===String(image.ref))return null;
  const actual=doc.context.lookup(mask),expected=doc.context.flateStream(s.alphaSeal,{Type:'XObject',Subtype:'Image',Height:s.height,Width:s.width,BitsPerComponent:8,ColorSpace:'DeviceGray',Decode:[0,1]});
  if(!sameStream(actual,expected))return null;pins.push(streamPin(doc,mask));
 }else if(mask!==undefined)return null;
 const expected=doc.context.flateStream(s.rgbSeal,{Type:'XObject',Subtype:'Image',BitsPerComponent:8,Width:s.width,Height:s.height,ColorSpace:'DeviceRGB',SMask:mask});
 if(!sameStream(object,expected))return null;pins.push(streamPin(doc,image.ref));return pins.every(Boolean)?pins:null;
}

function contents(doc,page){
 const leaf=page.node,old=leaf.get(N('Contents')),resolved=old instanceof PDFRef?doc.context.lookup(old):old,refs=resolved instanceof PDFArray?resolved.asArray():[old];
 if(!refs.length||refs.length>maxContentRefs||refs.some(r=>!(r instanceof PDFRef)||!(doc.context.lookup(r) instanceof PDFRawStream))||new Set(refs.map(String)).size!==refs.length)return null;
 return {refs,container:old instanceof PDFRef&&resolved instanceof PDFArray?old:null};
}
// `pages` only transfers ordinary caller-owned synthetic/generated stamps;
// no arbitrary operator input. Images must be newly embedded/unflushed.
// Reject before modifying any page; if applying the vetted plan throws,
// caller discards that document and no receipt is returned.
export function appendOwnedGenericPagePaint(doc,pages){
 try{
  if(!(doc instanceof PDFDocument)||doc.context.trailerInfo.Encrypt!==undefined||!dense(pages,maxPages)||doc.getPageCount()<1||doc.getPageCount()>maxPages)return null;
  const all=doc.getPages(),base=doc.context.enumerateIndirectObjects(),inventory=all.map(p=>contents(doc,p));
  if(!base.length||base.length>limit||inventory.some(v=>!v)||new Set(all.map(p=>String(p.ref))).size!==all.length)return null;
  const plans=[],images=new Set(),owners=new Set(),identities=new Set();let total=0,last=0,rawImageBytes=0;
  for(const row of pages){
   if(!shape(row,['page','operations']))return null;
   const number=own(row,'page'),operations=own(row,'operations');
   if(!Number.isSafeInteger(number)||number<=last||number>all.length||!dense(operations,maxOps)||(total+=operations.length)>maxOps)return null;
   last=number;
   const page=all[number-1],leaf=page.node,old=inventory[number-1],crop=page.getCropBox(),pageBox=[crop.x,crop.y,crop.x+crop.width,crop.y+crop.height];
   if(page.getRotation().angle!==0||!box(pageBox)||old.refs.length+2>maxContentRefs||inventory.some((x,i)=>i!==number-1&&(old.refs.some(r=>x.refs.some(v=>String(v)===String(r)))||old.container&&String(old.container)===String(x.container))))return null;
   const resources=leaf.Resources(),xobjects=resources?.lookup(N('XObject'));
   if(!(resources instanceof PDFDict)||xobjects!==undefined&&!(xobjects instanceof PDFDict))return null;
   const local=resources.clone(doc.context),xd=xobjects?.clone(doc.context)??doc.context.obj({}),ops=[],scopes=[],witnesses=[];
   let imageCount=0;
   for(const op of operations){
    const kind=own(op,'kind'),bounds=own(op,'bounds'),scope=own(op,'scope'),ownerReceipt=own(op,'ownerReceipt'),operationIdentity=own(op,'operationIdentity');let imageSeal=null;
    if(!ownerReceipt||typeof ownerReceipt!=='object'||!operationIdentity||typeof operationIdentity!=='object'||ownerReceipt===operationIdentity||owners.has(ownerReceipt)||identities.has(ownerReceipt)||owners.has(operationIdentity)||identities.has(operationIdentity)||!inside(bounds,pageBox)||!inside(scope,bounds))return null;
    owners.add(ownerReceipt);identities.add(operationIdentity);
    if(kind==='image'){
     if(!shape(op,['kind','bounds','scope','image','clip','ownerReceipt','operationIdentity']))return null;
     const image=own(op,'image'),clipBox=own(op,'clip');
     if(!(image instanceof PDFImage)||image.doc!==doc||!(image.ref instanceof PDFRef)||doc.context.lookup(image.ref)!==undefined||images.has(String(image.ref))||
        clipBox!==null&&(!inside(clipBox,bounds)||!equal(scope,clipBox))||clipBox===null&&!equal(scope,bounds))return null;
     imageSeal=snapshotImage(image);if(!imageSeal||(rawImageBytes+=imageSeal.rgbSeal.length+(imageSeal.alphaSeal?.length??0))>16*1024*1024)return null;
     images.add(String(image.ref));imageCount++;
     const name=Array.from({length:192},(_,i)=>N('LocalGenericOwnedImage'+i)).find(k=>!xd.has(k));if(!name)return null;
     xd.set(name,image.ref);
     if(clipBox){const c=rect(clipBox);ops.push(pushGraphicsState(),rectangle(c.x,c.y,c.width,c.height),clip(),endPath());}
     ops.push(...drawImage(name,{...rect(bounds),rotate:zero,xSkew:zero,ySkew:zero}));
     if(clipBox)ops.push(popGraphicsState());
    }else if(kind==='rectangle'){
     if(!shape(op,['kind','bounds','scope','color','ownerReceipt','operationIdentity'])||!equal(bounds,scope))return null;
     const color=own(op,'color');if(!dense(color,3)||color.length!==3||!color.every(v=>num(v)&&v>=0&&v<=1))return null;
     ops.push(...drawRectangle({...rect(bounds),rotate:zero,xSkew:zero,ySkew:zero,borderWidth:0,color:rgb(...color)}));
    }else return null;
    const clipBox=kind==='image'?own(op,'clip'):null,color=kind==='rectangle'?own(op,'color'):null,image=kind==='image'?own(op,'image'):null;
    const frozen=Object.freeze({kind,bounds:Object.freeze(bounds.slice()),scope:Object.freeze(scope.slice()),clip:clipBox?Object.freeze(clipBox.slice()):null,ownerReceipt,operationIdentity});
    witnesses.push({op,bounds,scope,clipBox,color,image,ref:image?.ref,imageSeal,colorSeal:color?.slice(),frozen});scopes.push(frozen.scope);
   }
   if(imageCount)local.set(N('XObject'),xd);
   const stream='Q\n'+ops.map(String).join('\n')+'\n';
   if(new TextEncoder().encode(stream).length>streamBytes)return null;
   plans.push({page:number,leaf,old,originalResources:String(resources),local:imageCount?local:null,stream,scopes:Object.freeze(scopes),witnesses,operations});
  }
  // Existing global object cap: a PNG may produce two streams (RGB/alpha).
  // Conservative count only; complete graph proof still required after save.
  if(base.length+plans.length*2+images.size*2>limit)return null;
  const freshPins=[];
  for(const plan of plans){
   const start=doc.context.register(doc.context.flateStream('q\n')),end=doc.context.register(doc.context.flateStream(plan.stream));
   freshPins.push(streamPin(doc,start),streamPin(doc,end));if(freshPins.some(p=>!p))return null;
   if(plan.local)plan.leaf.set(N('Resources'),plan.local);
   plan.finalContents=doc.context.obj([start,...plan.old.refs,end]);plan.leaf.set(N('Contents'),plan.finalContents);
   plan.finalResources=plan.leaf.Resources();plan.finalContentsText=String(plan.finalContents);plan.finalResourcesText=String(plan.finalResources);
  }
  const assembly=Object.freeze({pages:Object.freeze(plans.map(p=>Object.freeze({page:p.page,scopes:p.scopes}))),sourceOnly:true,structuralAssembly:true,paintAuthority:false,physicalAcceptance:'held'});
  assemblies.set(assembly,{doc,plans,freshPins,baseRefs:base.map(([r])=>String(r)).sort(),used:false});
  return assembly;
 }catch{return null;}
}


// Private assembly + exact source/derivative structural receipt. No caller-
// selected output bytes; the same private staged PDFDocument serializes its
// exact page plan. Neither this receipt nor its pages grant paint authority.
export async function sealOwnedGenericPagePaint({assembly,candidate,candidateSha,current}={}){
 const r=assemblies.get(assembly);
 if(!r||r.used)return null;r.used=true;
 try{
  if(!plainBytes(candidate)||candidate.length<1||candidate.length>16*1024*1024||!(/^[a-f0-9]{64}$/u).test(candidateSha)||typeof current!=='function')return null;
  const a=candidate.slice();let valid=true;
  const live=()=>{if(!valid)return false;try{return valid=current()===true&&exact(candidate,a)&&r.freshPins.every(p=>streamCurrent(r.doc,p))&&r.plans.every(p=>p.leaf.get(N('Contents'))===p.finalContents&&p.leaf.Resources()===p.finalResources&&String(p.finalContents)===p.finalContentsText&&String(p.finalResources)===p.finalResourcesText&&dense(p.operations,maxOps)&&p.operations.length===p.witnesses.length&&p.witnesses.every((w,i)=>p.operations[i]===w.op&&shape(w.op,w.image?['kind','bounds','scope','image','clip','ownerReceipt','operationIdentity']:['kind','bounds','scope','color','ownerReceipt','operationIdentity'])&&own(w.op,'kind')===w.frozen.kind&&own(w.op,'ownerReceipt')===w.frozen.ownerReceipt&&own(w.op,'operationIdentity')===w.frozen.operationIdentity&&own(w.op,'bounds')===w.bounds&&own(w.op,'scope')===w.scope&&box(w.bounds)&&box(w.scope)&&equal(w.bounds,w.frozen.bounds)&&equal(w.scope,w.frozen.scope)&&(w.image?own(w.op,'image')===w.image&&w.image.ref===w.ref&&imageCurrent(w.image,w.imageSeal)&&own(w.op,'clip')===w.clipBox&&(!w.clipBox||box(w.clipBox)&&equal(w.clipBox,w.frozen.clip)):own(w.op,'color')===w.color&&dense(w.color,3)&&w.color.length===3&&equal(w.color,w.colorSeal))));}catch{return valid=false;}};
  if(!live()||await H(a)!==candidateSha||!live())return null;
  const original=await PDFDocument.load(a,{updateMetadata:false,throwOnInvalidObject:true});
  const keys=original.context.enumerateIndirectObjects().map(([ref])=>String(ref)).sort();
  if(JSON.stringify(keys)!==JSON.stringify(r.baseRefs)||original.getPageCount()!==r.doc.getPageCount()||!r.plans.every(p=>{
   const page=original.getPage(p.page-1),x=contents(original,page);
   return x&&JSON.stringify(x.refs.map(String))===JSON.stringify(p.old.refs.map(String))&&String(page.node.Resources())===p.originalResources;
  })||!live())return null;
  // Materialize only exact pending PNGs and bind all newly created
  // streams before the save. The previous source graph remains untouched.
  for(const p of r.plans)for(const w of p.witnesses)if(w.image){
   if(!live()||r.doc.context.lookup(w.image.ref)!==undefined)return null;
   await imageEmbed.call(w.image);w.imageSeal.materialized=true;
   const pins=imagePins(r.doc,w.image,w.imageSeal);
   if(!pins||pins.some(pin=>r.baseRefs.includes(String(pin.ref))||r.freshPins.some(old=>String(old.ref)===String(pin.ref))))return null;
   r.freshPins.push(...pins);if(!live())return null;
  }
  const expectedRefs=[...r.baseRefs,...r.freshPins.map(p=>String(p.ref))].sort(),complete=d=>JSON.stringify(d.context.enumerateIndirectObjects().map(([ref])=>String(ref)).sort())===JSON.stringify(expectedRefs);
  if(!complete(r.doc)||!live())return null;
  const saved=await r.doc.save({useObjectStreams:false});
  // Save may return an externally retained alias. Immediately own the
  // serialized bytes, before any live callback, asynchronous proof or hash.
  // Every later reopen, proof, digest and receipt uses this private snapshot.
  if(!plainBytes(saved))return null;
  const b=Uint8Array.prototype.slice.call(saved);
  if(!plainBytes(b)||!complete(r.doc)||!live())return null;
  const reopened=await PDFDocument.load(b,{updateMetadata:false,throwOnInvalidObject:true});
  if(!live()||!complete(reopened)||!r.freshPins.every(pin=>streamCurrent(reopened,pin,false))||!r.plans.every(p=>{const leaf=reopened.getPage(p.page-1).node;return String(leaf.get(N('Contents')))===p.finalContentsText&&String(leaf.Resources())===p.finalResourcesText;}))return null;
  const outputSHA=await H(b),selectedPages=assembly.pages.map(p=>p.page);
  if(!live())return null;
  const proof=selectedPages.length===1?await proveNativeLogicalRoleCarrierPreservation({clean:a,cleanSha:candidateSha,candidate:b,selectedPage:selectedPages[0],current:live}):await proveNativeMultiPageCarrierPreservation({clean:a,cleanSha:candidateSha,candidate:b,selectedPages,current:live});
  if(!proof||proof.candidateSHA!==outputSHA||await H(b)!==outputSHA||!live())return null;
  const output=b,token=Object.freeze({sourceOnly:true,structuralAssembly:true,paintAuthority:false,physicalAcceptance:'held'});
  const pages=Object.freeze(r.plans.map(p=>Object.freeze({page:p.page,scopes:p.scopes,operations:Object.freeze(p.witnesses.map(w=>w.frozen))})));
  const matchesOperation=(page,ownerReceipt,operationIdentity,operation)=>live()&&r.plans.some(p=>p.page===page&&p.witnesses.some(w=>w.op===operation&&w.frozen.ownerReceipt===ownerReceipt&&w.frozen.operationIdentity===operationIdentity));
  sealed.set(token,Object.freeze({pages,matchesOperation,candidateSHA:candidateSha,outputSHA,readCandidate:()=>live()?a.slice():null,readOutput:()=>live()?output.slice():null,current:live}));
  return token;
 }catch{return null;}
}
export function readOwnedGenericPagePaint(token){
 const r=sealed.get(token);
 return r?.current()?r:null;
}
