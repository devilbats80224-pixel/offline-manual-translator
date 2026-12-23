import {verifyPublicCaptionEdition} from './native-public-caption-source.mjs';
import {fo04PublicEdition,publicCaptionChain} from './publisher-fo04-caption-context.mjs';
import {isVerifiedNativeContextualTarget} from './native-contextual-worker-proof.mjs';
import {fenceDisplayScope,fenceJointDisplayScopes} from './display-neighbor-fence.mjs';
// A display-oriented native replacement is staged locally only after typed
// source reading, exact original glyph/ink/font binding, source stream
// omission, transparent CJK foreground and final independent readback.
import {nativeContextualDisplayFrame,nativeDisplayFrame} from './native-artwork-source.mjs';
import {prepareDisplayBoundPageOmission} from './pdf-native-scoped-omission.mjs';
import {paintDisplayNativeCjkCandidate,appendDisplayScopedPageCarriers,paintScopedPageCjkCandidate,appendScopedPageCarriers} from './pdf-native-chinese-carrier.mjs';
import {readScopedNativePlan} from './pdf-native-scoped-literals.mjs';
import {blankCaptionStart,quietMaterialTile} from './pdf-native-scoped-replacement.mjs';
import {pdfFontTraits} from './pdf-style.mjs';
import {renderText,parseGlossary} from './core.mjs';
import {defaultTerms} from './glossary.mjs';
const hash=async b=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',b)),x=>x.toString(16).padStart(2,'0')).join('');
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b),flat=x=>String(x??'').normalize('NFC').replace(/\s+/gu,'');
const number=x=>Number.isFinite(x)&&Math.abs(x)<16384;
const inside=(a,b,e=0)=>a[0]>=b[0]-e&&a[1]>=b[1]-e&&a[2]<=b[2]+e&&a[3]<=b[3]+e;
const overlap=(a,b)=>Math.min(a[2],b[2])>Math.max(a[0],b[0])&&Math.min(a[3],b[3])>Math.max(a[1],b[1]);
const matrix=rotation=>({0:[1,0,0,1],90:[0,1,-1,0],180:[-1,0,0,-1],270:[0,-1,1,0]})[rotation];
function range(points){return [Math.min(...points.map(p=>p[0])),Math.min(...points.map(p=>p[1])),Math.max(...points.map(p=>p[0])),Math.max(...points.map(p=>p[1]))];}
function scopeFromFrame(frame,viewport){
 // A two-pixel safety halo accommodates glyph antialiasing while the
 // independent native item/neighbor and final-pixel checks keep it bounded.
 const [l,t,r,b]=frame.rect,[L,T,R,B]=[l-2,t-2,r+2,b+2];
 return range([[L,T],[L,B],[R,T],[R,B]].map(q=>viewport.convertToPdfPoint(...q)));
}
function nativeItemBounds(item){
 const t=item?.transform,w=item?.width,h=item?.height;
 if(!Array.isArray(t)||t.length!==6||!t.every(number)||![w,h].every(number)||w<=0||h<=0)return null;
 const [a,b,c,d,x,y]=t,n=Math.hypot(a,b),v=Math.hypot(c,d);
 if(!n||!v)return null;
 return range([[0,-h*.22],[w,-h*.22],[0,h*.88],[w,h*.88]].map(([u,t])=>[x+a*u/n+c*t/v,y+b*u/n+d*t/v]));
}
async function readPage(open,bytes,pageNumber,createCanvas,signal){
 let task;
 try{
  task=open(new Uint8Array(bytes));const doc=await task.promise,page=await doc.getPage(pageNumber);
  if(doc.numPages>24||signal?.aborted)return null;
  const items=(await page.getTextContent()).items.filter(i=>typeof i.str==='string'&&i.str.trim()).map(i=>[i.str,i.transform,i.width,i.height]);
  const renders=[];
  for(const scale of [1,1.5]){
   if(signal?.aborted)return null;
   const vp=page.getViewport({scale}),w=Math.ceil(vp.width),h=Math.ceil(vp.height);
   if(!(w>0&&h>0&&w*h<=2_000_000))return null;
   const canvas=createCanvas(w,h);
   try{
    await page.render({canvas,viewport:vp,background:'white'}).promise;
    renders.push({w,h,pixels:canvas.getContext('2d',{willReadFrequently:true}).getImageData(0,0,w,h).data,
     point:(x,y)=>vp.convertToViewportPoint(x,y)});
   }finally{canvas.width=canvas.height=1;}
  }
  return {items,renders,pages:doc.numPages,view:page.view,rotation:page.rotate};
 }finally{if(task)await task.destroy().catch(()=>{});}
}
function delta(a,b,scopes){
 if(a.w!==b.w||a.h!==b.h||a.pixels.length!==b.pixels.length)return null;
 const regions=scopes.map(([l,bot,r,t])=>range([[l,bot],[l,t],[r,bot],[r,t]].map(q=>a.point(...q))));const counts=regions.map(()=>0);
 for(let i=0;i<a.pixels.length;i+=4){
  if(a.pixels[i]===b.pixels[i]&&a.pixels[i+1]===b.pixels[i+1]&&a.pixels[i+2]===b.pixels[i+2]&&a.pixels[i+3]===b.pixels[i+3])continue;
  const x=i/4%a.w,y=Math.floor(i/4/a.w),owners=regions.flatMap(([l,t,r,b],j)=>x>=Math.floor(l)&&x<Math.ceil(r)&&y>=Math.floor(t)&&y<Math.ceil(b)?[j]:[]);
  if(owners.length!==1)return null;
  counts[owners[0]]++;
 }
 return counts.every(n=>n>=20)?counts:null;
}
function sameFrame(a,b){return a.w===b.w&&a.h===b.h&&a.pixels.length===b.pixels.length&&a.pixels.every((v,i)=>v===b.pixels[i]);}
function carrierOwner(item,rows,rotation){
 const [text,tr,w,h]=item;if(!Array.isArray(tr)||tr.length!==6||!tr.every(number)||![w,h].every(number))return -1;
 const axis=matrix(rotation),owners=[];
 for(const [i,row] of rows.entries()){
  const {x,y,size}=row.placement;
  if(flat(text)!==flat(row.localized)||tr.slice(0,4).some((v,j)=>Math.abs(v-axis[j]*size)>.08)||
     Math.abs(tr[4]-x)>.08||Math.abs(tr[5]-y)>.08)continue;
  const [a,b,c,d]=axis;
  const rect=range([[0,-size*.2],[w,-size*.2],[0,size*.9],[w,size*.9]].map(([u,v])=>[x+a*u+c*v,y+b*u+d*v]));
  if(inside(rect,row.box,.2))owners.push(i);
 }
 return owners.length===1?owners[0]:-1;
}
const directCaptionChains=new WeakMap();
export const prepareDisplayNativePageReplacement=args=>{const prior=directCaptionChains.get(args?.publicCaptionPrior);return prepareDisplayNativePageReplacementInternal(args,args?.signal instanceof AbortSignal&&prior?.signal===args.signal?prior.links:undefined);};
// Only the dedicated Worker entry receives host-verified chain wire.
export const prepareWorkerDisplayNativePageReplacement=args=>prepareDisplayNativePageReplacementInternal(args,args?.publicCaptionLinks);
async function prepareDisplayNativePageReplacementInternal({source,sourceSha,pageNumber,displayRotation,targets,open,OPS,createCanvas,signal,onStage,onDiagnostic,publicCaptionEdition,publicCaptionOriginal}={},captionLinks){
 if(!(source instanceof Uint8Array)||source.length<14||source.length>8*1024*1024||
    !/^[a-f0-9]{64}$/u.test(sourceSha??'')||!Number.isSafeInteger(pageNumber)||pageNumber<1||pageNumber>24||
    ![0,90,180,270].includes(displayRotation)||!Array.isArray(targets)||!targets.length||targets.length>192||
    typeof open!=='function'||!OPS||typeof createCanvas!=='function'||signal?.aborted)return null;
 const note=stage=>{try{onStage?.(stage);}catch{}};
 const reject=(rowIndex,reason)=>{try{onDiagnostic?.({rowIndex,reason});}catch{}return null;};
 try{
  const sealed=source.slice();if(await hash(sealed)!==sourceSha)return null;
  const edition=publicCaptionEdition??(sourceSha===fo04PublicEdition&&[4,7,9,10].includes(pageNumber)?sourceSha:null);
  if(!edition&&publicCaptionOriginal!==undefined)return null;
  let trustedEdition=null;
  if(edition){
   note('public-source-edition');
   trustedEdition=await verifyPublicCaptionEdition({source:sealed,sourceSha,original:publicCaptionOriginal,edition,pageNumber,open,signal,chain:captionLinks,onDiagnostic:v=>{try{onDiagnostic?.({rowIndex:-1,...v});}catch{}}});
   if(!trustedEdition)return null;
  }
  note('typed-reading');
  let task,rows=[];
  try{
   task=open(sealed.slice());const doc=await task.promise,page=await doc.getPage(pageNumber);
   if(doc.numPages>24||page.rotate!==displayRotation)return null;
   const viewport=page.getViewport({scale:2}),list=await page.getOperatorList(),items=(await page.getTextContent()).items;
   if(list.fnArray.length>6000||items.length>1500)return null;
   const lines=items.filter(i=>typeof i.str==='string').map(i=>i.str);
   for(const [rowIndex,t] of targets.entries()){
    if(!t||typeof t.original!=='string'||typeof t.localized!=='string')return null;
    if(t.kind==='material'||t.kind==='caption'){
     const typed=displayRotation===0&&readScopedNativePlan({kind:t.kind,source:t.original,localized:t.localized});
     if(!typed||!Array.isArray(t.scope)||t.scope.length!==4||!t.scope.every(number)||!inside(t.scope,page.view)||
       rows.some(r=>overlap(r.box,t.scope))||![t.placement?.x,t.placement?.y,t.placement?.size].every(number))return null;
     rows.push({kind:t.kind,typed,box:t.scope,original:typed.original,localized:typed.target,placement:t.placement,createCanvas});continue;
    }
    if(!t.box)return null;
    if(t.kind==='contextual'){if(!isVerifiedNativeContextualTarget(t,{sourceSha,pageNumber})||displayRotation!==0)return null;}else{
    let calls=0;
    const reading=await renderText(t.original,parseGlossary(defaultTerms('fab')),async()=>{calls++;return '';},
     {maintenanceContext:true,documentMaintenanceContext:true,allowSentenceRetry:false,allowInstructionRetry:false,nativePageLines:lines,documentDigest:trustedEdition,sourcePage:pageNumber});
    if(calls||reading.issue||reading.untranslated||flat(reading.text)!==flat(t.localized))return reject(rowIndex,calls?'model-invoked':reading.issue?'reading-issue':reading.untranslated?'untranslated':'different-approved-text');
    }
    const frame=t.kind==='contextual'?nativeContextualDisplayFrame:nativeDisplayFrame;
    const bound=frame({source:t.original,target:t.localized,box:t.box,items,list,ops:OPS,viewport,rotation:displayRotation});
    if(!bound)return reject(rowIndex,'native-frame-or-ink');
    const expanded=scopeFromFrame(bound.frame,viewport);
    if(!inside(expanded,page.view))return reject(rowIndex,'scope-outside-page');
    const item=items.find(i=>i.str?.trim()===t.original&&i.dir==='ltr');
    const neighbors=items.filter(i=>i!==item&&i.str?.trim()).map(nativeItemBounds);
    if(!item)return reject(rowIndex,'native-item-missing');
    const nativeSource=nativeItemBounds(item),scope=fenceDisplayScope(expanded,nativeSource,neighbors);
    if(!scope)return reject(rowIndex,'neighbor-scope-conflict');
    let font;try{font=page.commonObjs.get(bound.font);}catch{return reject(rowIndex,'font-unavailable');}
    if(!item||!font)return reject(rowIndex,'font-unavailable');
    rows.push({kind:'display',box:scope,nativeSource,original:t.original,localized:t.localized,placement:{x:item.transform[4],y:item.transform[5],size:item.height},
      ink:bound.ink,traits:pdfFontTraits(font),createCanvas});
   }
  }finally{if(task)await task.destroy().catch(()=>{});}
  const boundRows=rows.filter(r=>r.kind==='display'),joint=fenceJointDisplayScopes(boundRows.map(r=>({scope:r.box,source:r.nativeSource})));
  if(!joint)return reject(-1,'joint-scope-conflict');boundRows.forEach((r,i)=>{r.box=joint[i];});
  const scopes=rows.map(r=>r.box);
  if(scopes.some((a,i)=>scopes.some((b,j)=>j!==i&&overlap(a,b))))return null;
  // The source witness already caps raw Tj/TJ slots at192. Bind all
  // disjoint rows to that single immutable transcript; one raw probe and
  // one omission preserve every nonselected native operation. Canvas work
  // below is strictly sequential and disposed per row.
  const special=rows.filter(r=>r.kind!=='display'),display=rows.filter(r=>r.kind==='display');

  note('source-omission');
  const omitted=await prepareDisplayBoundPageOmission({source:sealed,sourceSha,open,OPS,pageNumber,displayRotation,
   targets:rows.map(r=>({scope:r.box,original:r.original})),onStage:stage=>note('omission-'+stage),contextualFontDefaults:targets.every(t=>t.kind==='contextual'&&isVerifiedNativeContextualTarget(t,{sourceSha,pageNumber}))});
  if(!omitted||signal?.aborted)return null;
  const omissionBytes=omitted.bytes,omissionSha=omitted.binding.sha;
  note('omission-raster');
  const original=await readPage(open,sealed,pageNumber,createCanvas,signal),clean=await readPage(open,omissionBytes,pageNumber,createCanvas,signal);
  if(!original||!clean||original.pages!==clean.pages||!same(original.view,clean.view)||original.rotation!==clean.rotation)return null;
  const removed=original.renders.map((r,i)=>delta(r,clean.renders[i],scopes));if(removed.some(x=>!x))return null;
  note('visible-paint');
  let visibleBytes=omissionBytes,visibleSha=omissionSha;const visibleRows=[],typedRows=[];
  if(special.length){
   const variants=special.some(t=>t.kind==='material')?[[0,0],[1.05,-1.05],[1.05,1.05],[2.1,-.55]]:[[0,0]];
   let painted;
   for(const [dx,dy] of variants){
    const planned=special.map(r=>{const caption=r.kind==='caption',damp=caption&&r.typed.literals.grit&&!r.typed.literals.volume;
     return {box:r.box,localized:r.localized,placement:caption?r.placement:{...r.placement,x:r.placement.x+dx,y:r.placement.y+dy},createCanvas,
      ...(caption?{openPaper:geometry=>{const starts=clean.renders.map(frame=>blankCaptionStart(frame,geometry));return starts.every(Number.isFinite)?Math.max(...starts):null;},
      ...(damp?{allowCondensedCaption:true,quietPaper:(...args)=>quietMaterialTile(clean.renders,createCanvas,...args)}:{})}:
      {quietPaper:(...args)=>quietMaterialTile(clean.renders,createCanvas,...args)})};});
    painted=await paintScopedPageCjkCandidate({omissionPdf:visibleBytes,omissionSha:visibleSha,pageNumber,rows:planned,typedPageBatch:true,signal});if(painted)break;
   }
   if(!painted)return null;visibleBytes=painted.visiblePdf;visibleSha=await hash(visibleBytes);typedRows.push(...painted.rows);
  }
  if(display.length){
   if(signal?.aborted)return null;
   // All display rows are embedded into one page resource/content owner;
   // each painter row has one canvas and immediate disposal. No new stream
   // for every four rows and no accumulation of duplicate whole PDFs.
   const painted=await paintDisplayNativeCjkCandidate({omissionPdf:visibleBytes,omissionSha:visibleSha,pageNumber,displayRotation,rows:display,signal,onStage:note});
   if(!painted)return null;
   visibleBytes=painted.visiblePdf;visibleSha=await hash(visibleBytes);visibleRows.push(...painted.rows);
  }
  note('search-layer');
  let final=visibleBytes,finalSha=visibleSha;
  if(typedRows.length){final=await appendScopedPageCarriers({visiblePdf:final,visibleSha:finalSha,pageNumber,rows:typedRows,typedPageBatch:true,signal});if(!final)return null;finalSha=await hash(final);}
  if(visibleRows.length){
   if(signal?.aborted)return null;
   final=await appendDisplayScopedPageCarriers({visiblePdf:final,visibleSha:finalSha,pageNumber,displayRotation,rows:visibleRows,signal});
   if(!final||final.length>32*1024*1024)return null;
   finalSha=await hash(final);
  }
  note('independent-reopen');
  const v=await readPage(open,visibleBytes,pageNumber,createCanvas,signal),f=await readPage(open,final,pageNumber,createCanvas,signal);
  if(!v||!f||[v,f].some(r=>r.pages!==original.pages||r.rotation!==displayRotation||!same(r.view,original.view))||!same(clean.items,v.items))return null;
  note('native-readback');
  const additions=[];let next=0;
  for(const item of f.items){if(next<clean.items.length&&same(item,clean.items[next]))next++;else additions.push(item);}
  if(next!==clean.items.length)return null;
  const typedAdditions=typedRows.map(()=>[]),displayAdditions=[];
  for(const item of additions){
   const [text,tr,w,h]=item;const owners=typedRows.flatMap((r,i)=>tr[4]>=r.box[0]&&tr[4]+w<=r.box[2]+.2&&tr[5]-h*.2>=r.box[1]&&tr[5]+h*.9<=r.box[3]?[i]:[]);
   if(owners.length>1)return null;
   if(owners.length)typedAdditions[owners[0]].push({text,x:tr[4],y:tr[5]});else displayAdditions.push(item);
  }
  for(const [i,entries] of typedAdditions.entries()){
   entries.sort((a,b)=>Math.abs(a.y-b.y)<.1?a.x-b.x:b.y-a.y);
   if(flat(entries.map(e=>e.text).join(''))!==flat(typedRows[i].localized))return null;
  }
  const owners=displayAdditions.map(item=>carrierOwner(item,visibleRows,displayRotation));
  if(owners.length!==display.length||owners.some(x=>x<0)||new Set(owners).size!==display.length)return null;
  note('pixel-proof');
  const changes=[];
  for(const [i,scale] of [1,1.5].entries()){
   const written=delta(clean.renders[i],v.renders[i],scopes),finalDelta=delta(original.renders[i],f.renders[i],scopes);
   if(!written||!finalDelta||!sameFrame(v.renders[i],f.renders[i]))return null;
   // Preserve the existing scoped painter's strict blank-underlay proof.
   const frame=clean.renders[i],next=v.renders[i];
   for(const r of special){const [l,bot,right,top]=r.box,region=range([[l,bot],[l,top],[right,bot],[right,top]].map(q=>frame.point(...q)));
    for(let y=Math.floor(region[1]);y<Math.ceil(region[3]);y++)for(let x=Math.floor(region[0]);x<Math.ceil(region[2]);x++){
     const k=(y*frame.w+x)*4;if([0,1,2,3].some(j=>frame.pixels[k+j]!==next.pixels[k+j])&&Math.min(frame.pixels[k],frame.pixels[k+1],frame.pixels[k+2])<244)return null;
    }
   }
   changes.push({scale,removed:removed[i],written,finalDelta});
  }
  if(signal?.aborted)return null;
  const result={bytes:final,binding:{sourceSha,pageNumber,displayRotation,scopes,sha:await hash(final),changes}};
  const chain=publicCaptionChain(captionLinks??[],sourceSha,pageNumber);if(chain&&signal instanceof AbortSignal)directCaptionChains.set(result,{signal,links:[...chain.links,{sourceSha,finalSha:result.binding.sha,pageNumber}]});
  return result;
 }catch{return null;}
}

// Host paints other rows only after worker-owned source replacement. Reopen
// candidate and final PDF independently; no downstream stamp may touch the
// proved region or its one-pixel halo, nor reintroduce source text.
export async function verifyDisplayNativeAfterPaint({candidate,output,pageNumber,scopes,open,createCanvas,signal,onStage}={}){
 const note=stage=>{try{onStage?.(stage);}catch{}};
 try{
  note('host-reopen');
  if(!Array.isArray(scopes)||!scopes.length||signal?.aborted)return false;
  const a=await readPage(open,candidate,pageNumber,createCanvas,signal),b=await readPage(open,output,pageNumber,createCanvas,signal);
  if(!a||!b||a.pages!==b.pages||a.rotation!==b.rotation||!same(a.view,b.view)||!same(a.items,b.items)){note('host-native-transcript-drift');return false;}
  note('host-protected-pixels');
  for(const [i,r] of a.renders.entries()){
   const t=b.renders[i];if(r.w!==t.w||r.h!==t.h)return false;
   for(const scope of scopes){
    const [l,bot,right,top]=scope,box=range([[l,bot],[l,top],[right,bot],[right,top]].map(q=>r.point(...q)));
    const L=Math.max(0,Math.floor(box[0])-1),T=Math.max(0,Math.floor(box[1])-1),R=Math.min(r.w,Math.ceil(box[2])+1),B=Math.min(r.h,Math.ceil(box[3])+1);
    if(L>=R||T>=B)return false;
    for(let y=T;y<B;y++)for(let x=L;x<R;x++)for(let j=0;j<4;j++){
     const k=(y*r.w+x)*4+j;if(r.pixels[k]!==t.pixels[k])return false;
    }
   }
  }
  if(signal?.aborted)return false;note('host-reproof-verified');return true;
 }catch{note('host-reproof-exception');return false;}
}

// Independent visual comparison for a known pixel-proven candidate and
// actual downloaded PDF after other legitimate translations elsewhere.
// Unlike the existing host reproof, does not require unrelated native rows
// to remain identical; protected scope+one pixel halo must remain exact.
export async function verifyDisplayNativeProtectedPixels({candidate,output,pageNumber,scopes,open,createCanvas,signal}={}){
 try{
  if(!Array.isArray(scopes)||!scopes.length||signal?.aborted)return false;
  const a=await readPage(open,candidate,pageNumber,createCanvas,signal),b=await readPage(open,output,pageNumber,createCanvas,signal);
  if(!a||!b||a.pages!==b.pages||a.rotation!==b.rotation||!same(a.view,b.view))return false;
  for(const [i,r] of a.renders.entries()){const t=b.renders[i];if(r.w!==t.w||r.h!==t.h)return false;
   for(const scope of scopes){const [l,bot,right,top]=scope,box=range([[l,bot],[l,top],[right,bot],[right,top]].map(q=>r.point(...q)));
    const L=Math.max(0,Math.floor(box[0])-1),T=Math.max(0,Math.floor(box[1])-1),R=Math.min(r.w,Math.ceil(box[2])+1),B=Math.min(r.h,Math.ceil(box[3])+1);
    if(L>=R||T>=B)return false;
    for(let y=T;y<B;y++)for(let x=L;x<R;x++)for(let j=0;j<4;j++){const k=(y*r.w+x)*4+j;if(r.pixels[k]!==t.pixels[k])return false;}
   }
  }
  return !signal?.aborted;
 }catch{return false;}
}
