// Exact public six-box native composite. The single canonical reading is
// independent of visual authority. Each box gets its own source/target/geometry
// binding; the whole group must pass later omission, fit, and pixel proofs.
import {readPublicPrimaryBodyReading} from './public-technical-phrases.mjs';
import {artworkLiteralsMatch,nativeDisplayFrame} from './native-artwork-source.mjs';
import {extractNativePdfPageText} from './native-page-text.mjs';
import {pdfFontTraits} from './pdf-style.mjs';
import {preparePublicReconstructedBodyReading,readPublicReconstructedBodyReading} from './public-reconstructed-body-reading.mjs';
export const telCompositeEdition='74e5101041acbe79c79ffbb571f20b04756fec4f42e5b6223520d47c49321e03';
export const telCompositeBytes=14783623;
const sourceSha='11cbd63957afd6af053a163fb4ac65381ec966b492d3b78f03ccb8522fc3f6c3';
const targetSha='1d0c3387573b099eea7b9d894b9a868efbf22c52df37ff4bc73b5cffc913586c';
const src=[
 '8aa8e57db3e22dad84cb1f086b9343d7460e0a0d1b81e40224506a78a95adde7','b136104fed03118fcf150a55195de387b7e840dcdd1838999a61ccd5adfe386f',
 '791aaee5020091c954e673c10597fbcd1b88853430f5d4f73ff55415a3f2cfef','fcf6cc3ec596acb9a0743289f22e593b0a53d526afc6cc075b4ba1bd1c520e5e',
 'e71488a749c2fae2edd95b66664ff63e484f97a273f0cc4b845707f06ccee4a5','e3c8223feef1f7a2290fa73cca3bd83ca27556122f7b7b867b8dacefa7f807a5'];
const geometry=[
 '379913024b4b122490c467f86443d97da233046ff008e9ee59756133dec04104','f64a1708df989a0d5810f3c29c67f1e40be727b0085c6828b7b92454780af881',
 '680e5c255df24a75557228675ea15d0153b948a2be6b3a02e1835a6ecfc48a00','d55d404e3c5c9c7fa79be4cfcbf3c30a0327fb001ff4aa2aa6cb4d6652bd2f7e',
 'c3d5e4391016227485d54cbe7de5edfc1b644dbb143a4196ad6d833df31314b7','2a4c9ad96559cf0917fb71e087238fe03702875ad23cdcc16d55068312f2e025'];
const translations=[
 '909f967849a7a8fecef2d77c66e7176e07186d13edf068612191d0fa70b45eee','875ae6371d33f2548de9106113c49f346370f9653a30407eefe545d2f555e867',
 '1e671559be608c975d871c9fc0b9f91c6e17f6979554f01dc64c07410bbd7341','05ab4b745381530e6d41a789984465609df22dc0520e171805f4389074b1fbf4',
 '8cdc6e670bbe827769f7b88ea99d8dd74a41c66f9ca5ef79bfca87bf76a9f287','70226fa568092fd448bdfef2be5eff37ab40956585225cf1bd59f67b9547b3f8'];
// Entire unique native item containing adjacent operator409, not only the
// first partial glyph run. Padding is exact and kept outside all six masks.
export const telCompositeScopes=Object.freeze([[107,187.5,362.5,205],[107.5,168.5,339.5,186],[107.5,149.5,267,167],
 [107.5,130.5,337,148],[107.5,111.5,258,129],[107.5,92.5,355,110]].map(Object.freeze));
export const telCompositeProtectedNeighbor=Object.freeze([108.8023-1,77.60409999999997-12*.22-1,108.8023+235.62120000000002+1,77.60409999999997+12*.88+1]);
const operators=Object.freeze([[391],[393,394,396],[398],[400],[402],[404,405,407]].map(Object.freeze));
const hash=async bytes=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),v=>v.toString(16).padStart(2,'0')).join('');
const textHash=s=>hash(new TextEncoder().encode(s));
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const own=(o,k)=>{const d=o&&Object.getOwnPropertyDescriptor(o,k);return d&&Object.hasOwn(d,'value')?d.value:undefined;};
const coords=b=>['x','y','w','h'].map(k=>own(b,k));
const readBoxes=a=>{
 if(!Array.isArray(a)||a.length!==6)return null;
 const result=[],seen=new Set();
 for(let i=0;i<6;i++){
  const b=own(a,i),text=own(b,'text'),xy=coords(b),noOverlay=own(b,'noOverlay');
  if(!b||seen.has(b)||typeof text!=='string'||!text||text.length>85||noOverlay!==undefined&&noOverlay!==false||
     !xy.every(Number.isFinite)||xy[2]<=0||xy[3]<=0||Object.hasOwn(b,'noOverlay')&&noOverlay!==false)return null;
  seen.add(b);result.push(Object.freeze({text,x:xy[0],y:xy[1],w:xy[2],h:xy[3]}));
 }
 return Object.freeze(result);
};
export function telCompositeWireCandidate(input){
 try{
  if(!input||own(input,'kind')!=='tel-composite'||own(input,'rowIndex')!==13)return null;
  const original=own(input,'original'),localized=own(input,'localized'),current=own(input,'current'),boxes=readBoxes(own(input,'boxes'));
  if(typeof original!=='string'||original.length>300||typeof localized!=='string'||localized!==current||localized.length>360||
     !boxes||boxes.map(b=>b.text).join(' ')!==original||localized.split('；').length!==6)return null;
  return Object.freeze({kind:'tel-composite',rowIndex:13,original,localized,current,boxes});
 }catch{return null;}
}
export function exactTelCompositeRequest({source,sourceSha,scopedPage,contextualOriginal,contextualEdition}={}){
 try{return source instanceof Uint8Array&&source.length===telCompositeBytes&&sourceSha===telCompositeEdition&&
  contextualOriginal===undefined&&contextualEdition===undefined&&scopedPage?.pageNumber===1&&scopedPage.displayRotation===0&&
  Array.isArray(scopedPage.rows)&&scopedPage.rows.length===1&&!!telCompositeWireCandidate(own(scopedPage.rows,0));}catch{return false;}
}
async function validate(row,current=()=>true){
 const targets=row.localized.split('；');
 if(await textHash(row.original)!==sourceSha||!current()||await textHash(row.localized)!==targetSha||!current())return null;
 for(const [i,b] of row.boxes.entries()){
  if(await textHash(b.text)!==src[i]||!current()||await textHash(JSON.stringify([b.x,b.y,b.w,b.h]))!==geometry[i]||!current()||
    await textHash(targets[i])!==translations[i]||!current()||!artworkLiteralsMatch(b.text,targets[i]))return null;
 }
 return Object.freeze(targets);
}
// Host uses the live canonical marker, not a translated unit or untrusted
// string. This does not mark placement: failure retains source-only reading.
export function prepareTelCompositeHostPlan(unit,{section,edition}={}){
 try{
  const marker=readPublicPrimaryBodyReading(unit);
  if(edition!==telCompositeEdition||section?.p!==1||section.view?.rotation!==0||section.units?.[13]!==unit||
    !marker||marker.literal||marker.targetSHA!==targetSha||unit.tr)return null;
  const units=own(section,'units'),boxes=own(unit,'boxes');
  if(!Array.isArray(boxes)||boxes.length!==6)return null;
  const refs=Array.from({length:6},(_,i)=>own(boxes,i)),row=telCompositeWireCandidate({kind:'tel-composite',rowIndex:13,original:unit.orig,
   localized:marker.text,current:marker.text,boxes});
  if(!row)return null;
  const liveShape=()=>{try{return own(section,'units')===units&&own(units,13)===unit&&own(unit,'boxes')===boxes&&refs.length===boxes.length&&refs.every((b,i)=>b===own(boxes,i))&&
   own(unit,'orig')===row.original&&same(readBoxes(boxes),row.boxes)&&!unit.tr;}catch{return false;}};
  const live=()=>liveShape()&&readPublicPrimaryBodyReading(unit)===marker;
  if(!live())return null;
  return Object.freeze({row,current:live,async checked(){try{return !!await validate(row,liveShape)&&live();}catch{return false;}}});
 }catch{return null;}
}
export async function prepareTelCompositeHostRow(unit,args){
 const plan=prepareTelCompositeHostPlan(unit,args);
 return plan&&await plan.checked()?plan:null;
}
// Independently reopen the sealed source in the existing Worker, reconstruct
// actual native row 13, then bind all six real source frames and canonical
// reading. The worker caller must still complete raw omission/fit/pixel proof.
const verified=new WeakMap();
export async function verifyTelCompositeWorker({source,sourceSha:edition,scopedPage,page,OPS}={}){
 try{
  if(!exactTelCompositeRequest({source,sourceSha:edition,scopedPage}))return null;
  const rows=own(scopedPage,'rows'),originalRow=own(rows,0),rawBoxes=own(originalRow,'boxes'),refs=Array.from({length:6},(_,i)=>own(rawBoxes,i));
  const row=telCompositeWireCandidate(originalRow),viewRef=own(scopedPage,'view');
  if(!row||!page||page.rotate!==0||!Array.isArray(viewRef)||!same(page.view,viewRef))return null;
  const view=Object.freeze(viewRef.slice()),sealed=new Uint8Array(source);
  const live=()=>{try{return own(scopedPage,'rows')===rows&&rows.length===1&&own(rows,0)===originalRow&&
   own(originalRow,'boxes')===rawBoxes&&refs.every((b,i)=>own(rawBoxes,i)===b)&&same(telCompositeWireCandidate(originalRow),row)&&
   own(scopedPage,'view')===viewRef&&same(viewRef,view)&&own(scopedPage,'pageNumber')===1&&own(scopedPage,'displayRotation')===0;}catch{return false;}};
  if(await hash(sealed)!==telCompositeEdition||!live())return null;
  const targets=await validate(row,live);if(!targets||!live())return null;
  const raw=await page.getTextContent();if(!live())return null;
  const list=await page.getOperatorList();if(!live())return null;
  const viewport=page.getViewport({scale:2});
  const section=(await extractNativePdfPageText({pg:page,p:1,view:page.getViewport({scale:1}),raw,OPS})).section,original=section.units[13];
  if(!live()||!original||original.orig!==row.original||!same(readBoxes(original.boxes),row.boxes))return null;
  const token=await preparePublicReconstructedBodyReading({source:sealed,edition,pageCount:7,raw,section});
  const proof=readPublicReconstructedBodyReading(token),reading=proof?.readings.find(r=>r.index===13&&r.sourceSHA===sourceSha&&r.targetSHA===targetSha);
  if(!live()||!reading||reading.source!==row.original||reading.target!==row.localized)return null;
  const boxes=[];
  for(const [i,b] of row.boxes.entries()){
   const bound=nativeDisplayFrame({source:b.text,target:targets[i],box:b,items:raw.items,list,ops:OPS,viewport,rotation:0});
   if(!bound||!same(bound.frame.group??[bound.frame.only],operators[i]))return null;
   const traits=Object.freeze(pdfFontTraits(page.commonObjs.get(bound.font)));
   if(typeof traits.bold!=='boolean'||typeof traits.italic!=='boolean')return null;
   boxes.push(Object.freeze({kind:'tel-composite-member',original:b.text,localized:targets[i],box:b,ink:bound.ink,traits}));
  }
  const norm=s=>s.normalize('NFC').replace(/\s/gu,'');
  if(list.fnArray[409]!==OPS.showText)return null;
  const neighborGlyph=list.argsArray[409][0].filter(g=>typeof g!=='number').map(g=>g.unicode).join('');
  const neighbors=raw.items.filter(i=>typeof i.str==='string'&&norm(i.str).includes(norm(neighborGlyph)));
  if(!norm(neighborGlyph)||neighbors.length!==1||await textHash(neighbors[0].str)!=='05835ccb253f5efd06b65dbe4955b4976a2bb40d942e6653700062b56bf5dc13'||
    await textHash(JSON.stringify([neighbors[0].transform,neighbors[0].width,neighbors[0].height]))!=='de23a9f809bd824b7d0b3aa6aa92e173a14babc3e358445e18c1f1e747cd6943'||!live()||source.length!==sealed.length||!sealed.every((b,i)=>b===source[i]))return null;
  const result=Object.freeze({kind:'tel-composite',rowIndex:13,original:row.original,localized:row.localized,boxes:Object.freeze(boxes),protectedScope:telCompositeProtectedNeighbor});
  verified.set(result,{sourceSha:edition,pageNumber:1});return result;
 }catch{return null;}
}
export function isVerifiedTelComposite(value,{sourceSha,pageNumber}={}){
 const b=verified.get(value);return b?.sourceSha===sourceSha&&b.pageNumber===pageNumber;
}

// The upright exact six-box source permits only modest measured width-only
// typesetting after ordinary proportional fitting fails. Vertical point size,
// mask, source and target identity remain unchanged. No other painter can
// acquire this permission from a caller flag.
export const telCompositeWidthFactors=Object.freeze([1,.98,.95,.92,.9]);
// No array iteration or serialization of caller objects can authorize
// optical geometry. Every expected key must have its own data descriptor.
const dataKeys=(object,keys)=>!!object&&typeof object==='object'&&Reflect.ownKeys(object).length===keys.length&&keys.every(k=>{
 const d=Object.getOwnPropertyDescriptor(object,k);return !!d&&Object.hasOwn(d,'value');
});
const denseDataArray=(array,n)=>Array.isArray(array)&&array.length===n&&dataKeys(array,['length',...Array.from({length:n},(_,i)=>String(i))]);
const exactCoords=(a,b)=>denseDataArray(a,b.length)&&b.every((v,i)=>Object.is(own(a,String(i)),v));
function opticalRow(token,row,i){
 const keys=['kind','original','localized','box','placement','ink','traits','createCanvas'],native=Object.hasOwn(row??{},'nativeSource');
 if(!dataKeys(row,native?[...keys,'nativeSource']:keys))return null;
 const member=token.boxes[i],b=member.box,box=own(row,'box'),placement=own(row,'placement'),traits=own(row,'traits'),canvas=own(row,'createCanvas');
 if(own(row,'kind')!=='display'||own(row,'original')!==member.original||own(row,'localized')!==member.localized||
    !exactCoords(box,telCompositeScopes[i])||!dataKeys(placement,['x','y','size'])||!dataKeys(traits,['bold','italic'])||
    own(placement,'x')!==b.x||own(placement,'y')!==b.y||own(placement,'size')!==b.h||
    own(row,'ink')!==member.ink||own(traits,'bold')!==member.traits.bold||own(traits,'italic')!==member.traits.italic||typeof canvas!=='function')return null;
 const nativeSource=native?own(row,'nativeSource'):null;
 if(native&&(!denseDataArray(nativeSource,4)||!Array.from({length:4},(_,j)=>own(nativeSource,String(j))).every(Number.isFinite)))return null;
 const snapshot=Object.freeze({kind:'display',original:member.original,localized:member.localized,
  box:Object.freeze(Array.from({length:4},(_,j)=>own(box,String(j)))),
  placement:Object.freeze({x:own(placement,'x'),y:own(placement,'y'),size:own(placement,'size')}),
  ink:member.ink,traits:Object.freeze({bold:own(traits,'bold'),italic:own(traits,'italic')}),createCanvas:canvas,
  ...(native?{nativeSource:Object.freeze(Array.from({length:4},(_,j)=>own(nativeSource,String(j))))}:{})});
 return {row,box,placement,traits,nativeSource,snapshot};
}
export function prepareTelCompositeOpticalFit(token,input,pageNumber){
 try{
  if(pageNumber!==1||!isVerifiedTelComposite(token,{sourceSha:telCompositeEdition,pageNumber})||!denseDataArray(input,6))return null;
  const originals=Array.from({length:6},(_,i)=>opticalRow(token,own(input,String(i)),i));
  if(originals.some(r=>!r)||new Set(originals.map(r=>r.row)).size!==6)return null;
  const rows=Object.freeze(originals.map(r=>r.snapshot));
  // Re-admit the independently detached exact-data rows themselves; never
  // paint a cloned object whose effective coordinates were not verified.
  if(!denseDataArray(rows,6)||rows.some((row,i)=>!opticalRow(token,row,i)))return null;
  const current=()=>{
   try{return denseDataArray(input,6)&&originals.every((before,i)=>{
    const now=opticalRow(token,own(input,String(i)),i);
    return !!now&&now.row===before.row&&now.box===before.box&&now.placement===before.placement&&now.traits===before.traits&&
     now.nativeSource===before.nativeSource&&now.snapshot.createCanvas===before.snapshot.createCanvas&&
     (!before.nativeSource||exactCoords(now.nativeSource,before.snapshot.nativeSource));
   });}catch{return false;}
  };
  return current()?Object.freeze({rows,current}):null;
 }catch{return null;}
}
export function admitsTelCompositeOpticalFit(token,rows,pageNumber){
 return !!prepareTelCompositeOpticalFit(token,rows,pageNumber);
}
export function exactTelCompositeFit(fit){
 try{return denseDataArray(fit,6)&&Array.from({length:6},(_,i)=>i).every(i=>{
  const r=own(fit,i),points=own(r,'points'),widthFactor=own(r,'widthFactor');
  return dataKeys(r,['points','widthFactor'])&&Number.isFinite(points)&&points>=8&&points<=12&&Number.isInteger(points*4)&&telCompositeWidthFactors.includes(widthFactor);
 });}catch{return false;}
}
// Exact candidate pixels must remain unchanged through all later host paints.
// This is stricter than the legacy scoped direct top-seam accommodation.
export function protectTelCompositeCanvas(canvas,viewport){
 try{
  const w=canvas.width,h=canvas.height,ctx=canvas.getContext('2d',{willReadFrequently:true});
  if(!ctx||!Number.isSafeInteger(w)||!Number.isSafeInteger(h)||w<1||h<1||!Number.isSafeInteger(w*h*4))return null;
  const regions=[...telCompositeScopes,telCompositeProtectedNeighbor].map(([l,b,r,t])=>{
   const [x,y]=viewport.convertToViewportPoint(l,t),[X,Y]=viewport.convertToViewportPoint(r,b);
   const a=Math.floor(x)-1,c=Math.floor(y)-1,d=Math.ceil(X)+1,e=Math.ceil(Y)+1;
   if(![a,c,d,e].every(Number.isSafeInteger)||a<0||c<0||d>w||e>h||a>=d||c>=e)throw Error('invalid composite protected bounds');
   return [a,c,d-a,e-c];
  });
  const pixels=regions.map(box=>new Uint8ClampedArray(ctx.getImageData(...box).data));
  return ()=>{try{return canvas.width===w&&canvas.height===h&&regions.every((box,i)=>{
   const after=ctx.getImageData(...box).data,before=pixels[i];
   return after.length===before.length&&after.every((v,j)=>v===before[j]);
  });}catch{return false;}};
 }catch{return null;}
}
